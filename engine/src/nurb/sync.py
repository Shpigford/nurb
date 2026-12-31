"""Sync between a person's computers, through a folder they already sync.

The database cannot sit in a synced folder: a sync service copying an open SQLite
file corrupts it. So each computer writes its library as one snapshot,
`<device>.nurblib`, into the folder, and merges every other computer's snapshot into
its own. A computer only ever writes its own file, so the sync service never has two
writers to reconcile, and the folder can be iCloud, Dropbox, OneDrive or Syncthing.

The merge is row by row. Nearly everything only ever gains rows with random ids, so
most of it is a union; a row both computers changed keeps the newer change. A change
anywhere in a part also stamps the part and its project, so a delete on one computer
loses to work done on the other after it, and brings the whole part back with it.
The stamps and the delete notes are kept by triggers (see db._stamp_tables).
"""

import contextlib
import functools
import json
import os
import pathlib
import platform
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time

from . import db, engine_run, fit_tests, programs
from .platform_support import patiently

SUFFIX = ".nurblib"
SNAPSHOT = re.compile(r"^[0-9a-f]{32}\.nurblib\Z")
ICLOUD = re.compile(r"^\.([0-9a-f]{32})\.nurblib\.icloud\Z")
# A computer that has not written its copy in this long was most likely replaced. Its
# copy still merges, but it is not named as synced and never asks for attention.
RETIRED = 30 * 24 * 3600
# Added to the version of a snapshot that holds a program for a board. A nurb from before programs has the
# same database and couldn't build that project, so it is told to update, as for a new database. A library
# without one still syncs with it.
WITH_PROGRAMS = 1000

# Rows that share one of these with a row of another id are the same thing made on two
# computers. Parts are named by a person, so a clash there is theirs to settle; the
# rest keep the newer row. The last column is the one a rename changes.
NATURAL_KEYS = {
    "parts": ("project_id", "kind", "name"),
    "measurements": ("project_id", "name"),
    "project_files": ("project_id", "path"),
    "attachments": ("project_id", "name"),
    "labels": ("part_id", "name"),
    "views": ("part_id", "name"),
}

# Per home: what the last sync found in each other computer's snapshot, by file name,
# and when. Memory is enough for those; what was last pushed lives in sync.json so a
# quiet launch does not rewrite and re-upload an unchanged library.
_states = {}
# Serializes sync work without holding the serve's main database lock during folder I/O.
_sync_lock = threading.RLock()


class Waiting(Exception):
    """A snapshot that cannot be merged yet. `again` says whether to retry it before
    its file changes: a half-arrived copy, yes; another nurb version, no."""

    def __init__(self, said, again=True):
        super().__init__(said)
        self.again = again


def _state():
    return _states.setdefault(str(db.home()), {"seen": {}, "at": None, "problem": None})


def _settings_file():
    return db.home() / "sync.json"


def _save(saved):
    file = _settings_file()
    scratch = file.with_name(file.name + ".tmp")
    scratch.write_text(json.dumps(saved), encoding="utf-8")
    patiently(lambda: os.replace(scratch, file))


@functools.cache
def _machine():
    """The hardware's own id, or None where there is none to read. Not uuid.getnode():
    on a Mac it can answer 02:00:00:00:00:00, the same on every one."""
    try:
        if sys.platform == "win32":
            import winreg

            with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Cryptography", 0, winreg.KEY_READ | winreg.KEY_WOW64_64KEY) as key:
                value, _ = winreg.QueryValueEx(key, "MachineGuid")
                return str(value).strip() or None
        if sys.platform == "darwin":
            out = subprocess.run(
                ["ioreg", "-rd1", "-c", "IOPlatformExpertDevice"], capture_output=True, encoding="utf-8", timeout=5
            ).stdout
            found = re.search(r'"IOPlatformUUID" = "([0-9A-F-]+)"', out)
            return found and found.group(1)
        return pathlib.Path("/etc/machine-id").read_text(encoding="utf-8").strip() or None
    except (OSError, subprocess.SubprocessError, UnicodeDecodeError):
        return None


def settings():
    """This computer's id and its sync folder. Never synced: both are about this computer.

    The id is tied to the hardware it was made on, because Migration Assistant and a
    restored backup copy this file to a new computer, and two computers with one id
    would each skip the other's snapshot as their own.
    """
    file = _settings_file()
    try:
        saved = json.loads(file.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        saved = {}
    if not isinstance(saved, dict):
        saved = {}
    machine = _machine()
    if not saved.get("device") or (machine and saved.get("machine") != machine):
        saved.update(device=db.new_id(), machine=machine, pushed=None)
        _save(saved)
    return saved


def set_folder(folder):
    """Sync through `folder`, or stop syncing when it is None."""
    if folder is not None:
        root = pathlib.Path(folder).expanduser()
        if not root.is_dir():
            raise ValueError(f"{root} is not a folder on this computer. Choose a folder your other computers also sync.")
        resolved = root.resolve()
        if resolved == db.home().resolve():
            raise ValueError("Choose a synced folder outside nurb's own data folder.")
        folder = str(resolved)
    with _sync_lock:
        saved = settings()
        saved["folder"] = folder
        saved["pushed"] = None
        _save(saved)
        _states.pop(str(db.home()), None)


def computer_name():
    """What the person calls this computer: "Chris's MacBook Pro", not its hostname."""
    if sys.platform == "darwin":
        try:
            named = subprocess.run(
                ["scutil", "--get", "ComputerName"], capture_output=True, encoding="utf-8", timeout=2
            ).stdout.strip()
        except (OSError, subprocess.SubprocessError, UnicodeDecodeError):
            named = ""
        if named:
            return named
    return platform.node().split(".")[0] or "This computer"


def status():
    """What Settings shows: where, when, with whom, and anything that needs the person."""
    state = _state()
    seen = list(state["seen"].values())
    problems = [state["problem"]] if state["problem"] else []
    for entry in seen:
        problems.extend(entry["problems"])
    return {
        "folder": settings().get("folder"),
        "synced_at": state["at"],
        "computers": sorted({entry["name"] for entry in seen if entry["name"]}),
        "problems": problems,
    }


def _mark_stale(table, row, stale):
    if table in ("measurements", "project_files", "rooms") or (table == "parts" and row["kind"] not in ("part", db.CODE_KIND)):
        stale.add(row["project_id"])


def sync(conn, lock=None):
    """Merge every other computer's snapshot into this library, then write this one's.

    Merging first means this computer's snapshot carries what it just learned, so a
    third computer hears about the second even if they never see each other's file.
    """
    guard = lock if lock is not None else contextlib.nullcontext()
    with _sync_lock:
        folder = settings().get("folder")
        if not folder:
            return status()
        state = _state()
        root = pathlib.Path(folder)
        if not root.is_dir():
            state["problem"] = f"The sync folder {folder} is missing. Choose it again, or choose another."
            return status()
        state["problem"] = None
        device = settings()["device"]
        try:
            entries = sorted(root.iterdir())
        except OSError as exc:
            state["problem"] = f"Could not read the sync folder {folder}: {exc.strerror or exc}."
            return status()
        changed, present, stale_projects, evicted = 0, set(), set(), False
        for snapshot in entries:
            placeholder = ICLOUD.match(snapshot.name)
            if placeholder and placeholder.group(1) != device:
                evicted = True
                continue
            if not SNAPSHOT.match(snapshot.name) or snapshot.stem == device:
                continue
            try:
                stat = snapshot.stat()
            except FileNotFoundError:
                continue
            present.add(snapshot.name)
            mark = (stat.st_mtime_ns, stat.st_size)
            retired = time.time() - stat.st_mtime > RETIRED
            seen = state["seen"].get(snapshot.name)
            if seen and seen["mark"] == mark:
                if retired:
                    seen.update(name=None, problems=[])
                continue
            try:
                try:
                    name, count, problems, stale = merge_file(conn, snapshot, lock=lock)
                except sqlite3.Error as exc:
                    # Most likely a long build holding the database; the merge rolled back.
                    raise Waiting(
                        f"Could not bring in {snapshot.name} this time ({exc}). Sync tries it again next time."
                    ) from None
            except Waiting as waiting:
                state["seen"][snapshot.name] = {
                    "mark": None if waiting.again else mark,
                    "name": None if retired else seen and seen["name"],
                    "problems": [] if retired and not waiting.again else [str(waiting)],
                }
                continue
            # A snapshot that left a problem is read again next time: the fix may be made
            # here, and the other computer has no reason to write a new copy.
            state["seen"][snapshot.name] = {
                "mark": None if problems else mark,
                "name": None if retired else name,
                "problems": problems,
            }
            changed += count
            stale_projects |= stale
        for gone in set(state["seen"]) - present:
            del state["seen"][gone]
        if evicted:
            state["problem"] = (
                "Some synced files are only in iCloud. Right-click the sync folder in Finder and choose Keep Downloaded."
            )
        if stale_projects:
            with guard:
                for project_id in stale_projects:
                    part_ids = [
                        row["id"]
                        for row in conn.execute(
                            "SELECT id FROM parts WHERE project_id = ? AND kind = 'part' AND archived = 0"
                            " AND current_revision_id IS NOT NULL"
                            " AND EXISTS (SELECT 1 FROM build_runs WHERE revision_id = parts.current_revision_id)",
                            (project_id,),
                        ).fetchall()
                    ]
                    if part_ids:
                        engine_run.want_rebuild(part_ids, project_id)
        if changed:
            # The same nudge a reconnected page gets: everyone refetches, and the builder
            # wakes for the parts that arrived without a build.
            db.changed("project", "", "")
        try:
            push(conn, lock=lock)
        except (OSError, sqlite3.Error) as exc:
            state["problem"] = f"Could not write this computer's copy into {folder}: {exc}"
            return status()
        state["at"] = db.now()
        return status()


def push(conn, lock=None):
    """Write this computer's snapshot, unless nothing changed since the last one.

    An upgrade is a change even with no new writes: the other computers read the
    snapshot's schema version, and a stale one reads to them as an older nurb.
    """
    guard = lock if lock is not None else contextlib.nullcontext()
    with _sync_lock:
        saved = settings()
        folder = saved.get("folder")
        if not folder or not pathlib.Path(folder).is_dir():
            return
        device = saved["device"]
        root = pathlib.Path(folder)
        target = root / f"{device}{SUFFIX}"
        schema = len(db.MIGRATIONS)
        with guard:
            if conn.execute("SELECT 1 FROM parts WHERE kind = ?", (db.CODE_KIND,)).fetchone():
                schema += WITH_PROGRAMS
            writes = conn.execute("SELECT n FROM changes").fetchone()[0]
            if saved.get("pushed") == [writes, schema] and target.exists():
                return
            live = conn.execute("PRAGMA database_list").fetchone()["file"]
        # Written beside the target and renamed over it, so the sync service never picks
        # up half a file under the name the other computers read. Read from `live` on a
        # separate WAL connection so slow cloud-folder writes do not hold the serve lock.
        scratch = root / f".{device}{SUFFIX}.tmp"
        scratch.unlink(missing_ok=True)
        try:
            with contextlib.closing(sqlite3.connect(scratch, autocommit=True)) as out:
                out.execute("PRAGMA busy_timeout = 5000")
                out.execute("ATTACH ? AS live", (live,))
                out.execute("BEGIN")
                writes = out.execute("SELECT n FROM live.changes").fetchone()[0]
                for table in [*db.SYNCED, "deleted"]:
                    select = f"CREATE TABLE main.{table} AS SELECT * FROM live.{table}"
                    if table == "projects":
                        out.execute(select + " WHERE id != ?", (db.LIBRARY_CHAT,))
                    elif table in db.SYNCED and db.SYNCED[table][1] == ("projects", "project_id"):
                        out.execute(select + " WHERE project_id != ?", (db.LIBRARY_CHAT,))
                    else:
                        out.execute(select)
                out.execute("CREATE TABLE main.snapshot (device TEXT, name TEXT, written_at TEXT)")
                out.execute("INSERT INTO main.snapshot VALUES (?, ?, ?)", (device, computer_name(), db.now()))
                out.execute("COMMIT")
                # Read from what was written: a program can land after the look above.
                held = out.execute("SELECT 1 FROM main.parts WHERE kind = ?", (db.CODE_KIND,)).fetchone()
                schema = len(db.MIGRATIONS) + (WITH_PROGRAMS if held else 0)
                out.execute("DETACH live")
                out.execute(f"PRAGMA user_version = {schema}")
            patiently(lambda: os.replace(scratch, target), 10)  # the sync service may be reading the one before
        except BaseException:
            scratch.unlink(missing_ok=True)
            raise
        saved["pushed"] = [writes, schema]
        _save(saved)


def merge_file(conn, snapshot, lock=None):
    """Merge one snapshot file. Returns (computer name, rows changed, problems, stale projects)."""
    guard = lock if lock is not None else contextlib.nullcontext()
    with tempfile.TemporaryDirectory() as scratch:
        # A copy, so the sync service can replace the file mid-merge without harm.
        # Copying and checking stay off `lock` so an evicted cloud file never stalls the UI.
        copy = pathlib.Path(scratch) / "snapshot.db"
        try:
            shutil.copyfile(snapshot, copy)
        except OSError as exc:
            raise Waiting(
                f"Could not read {snapshot.name} yet ({exc.strerror}). Keep the sync folder downloaded on this computer."
            ) from None
        with contextlib.closing(sqlite3.connect(copy, autocommit=True)) as remote:
            remote.row_factory = sqlite3.Row
            name = _check(remote, snapshot)
            stale = set()
            with guard:
                count, problems = merge(conn, remote, stale=stale)
            return name, count, problems, stale


def _check(remote, snapshot):
    try:
        ok = remote.execute("PRAGMA quick_check").fetchone()[0] == "ok"
        version = remote.execute("PRAGMA user_version").fetchone()[0]
        name = remote.execute("SELECT name FROM snapshot").fetchone()[0]
    except sqlite3.DatabaseError:
        ok = False
    if not ok:
        raise Waiting(f"The copy in {snapshot.name} has not finished arriving. Sync tries it again next time.")
    # Two versions never merge: a newer one's rows may mean something this one cannot
    # read, and upgrading an older copy here would stamp its rows as new.
    if version >= WITH_PROGRAMS:
        version -= WITH_PROGRAMS
    if version > len(db.MIGRATIONS):
        raise Waiting(f"{name} runs a newer nurb. Update nurb on this computer to sync with it.", again=False)
    if version < len(db.MIGRATIONS):
        raise Waiting(
            f"{name} runs an older nurb. Update nurb there, or remove {snapshot.name} from the sync folder.",
            again=False,
        )
    return name


def merge(conn, remote, stale=None):
    """Merge an open snapshot into conn. Returns (rows changed, problems)."""
    changed, problems = 0, []
    stale_projects = stale if stale is not None else set()
    with db.transaction(conn):
        conn.execute("INSERT INTO syncing VALUES (?)", (db.now(),))
        changed += _apply_deletes(conn, remote, stale_projects)
        gone = {(t, i): at for t, i, at in conn.execute("SELECT tbl, id, at FROM deleted")}
        for table, (key, _) in db.SYNCED.items():
            here = {
                row_id: (updated, touched)
                for row_id, updated, touched in conn.execute(f"SELECT {key}, updated_at, touched_at FROM {table}")
            }
            # Rows whose fields are newer there, and rows only worked on more recently
            # there (a part whose label changed), which take just the later touched_at.
            fields, touched = set(), {}
            for row_id, updated, touched_at in remote.execute(f"SELECT {key}, updated_at, touched_at FROM {table}"):
                if row_id in here:
                    if updated > here[row_id][0]:
                        fields.add(row_id)
                    elif touched_at > here[row_id][1]:
                        touched[row_id] = touched_at
                elif touched_at > gone.get((table, row_id), ""):
                    # Absent here: new, or deleted here before the other computer last
                    # worked on it, in which case the work wins and it comes back.
                    fields.add(row_id)
            for row_id, touched_at in touched.items():
                conn.execute(f"UPDATE {table} SET touched_at = ? WHERE {key} = ?", (touched_at, row_id))
            changed += len(touched)
            newly_named = _named_elsewhere(conn, remote, here, fields) if table == "parts" else []
            if not fields and not newly_named:
                continue
            columns = [r[1] for r in conn.execute(f"PRAGMA table_info({table})")]
            incoming = [
                dict(row)
                for row in remote.execute(f"SELECT {', '.join(columns)} FROM {table}").fetchall()
                if row[key] in fields
            ]
            for values in incoming:
                if values[key] in here:
                    values["touched_at"] = max(values["touched_at"], here[values[key]][1])
                    if table == "parts":
                        _keep_newer_source(conn, remote, values)
            updating = [v for v in incoming if v[key] in here] + newly_named
            inserting = [v for v in incoming if v[key] not in here]
            if table in NATURAL_KEYS and updating:
                changed += _apply_natural_updates(conn, table, key, columns, updating, problems, stale_projects)
            else:
                changed += _apply_rows(conn, table, key, columns, updating, True, problems, stale_projects)
            changed += _apply_rows(conn, table, key, columns, inserting, False, problems, stale_projects)
        conn.execute("DELETE FROM syncing")
        if changed:
            stale_projects.update(fit_tests.reconcile(conn))
            # What arrived is news for a third computer too.
            conn.execute("UPDATE changes SET n = n + 1")
    return changed, problems


def _keep_newer_source(conn, remote, values):
    # A newer parts row may be newer only for its title or name. Its current revision
    # still wins only if that revision is the newer one; otherwise keep this one's, and
    # stamp the row now so the merged row goes back out whole.
    sql = "SELECT r.id, r.created_at FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?"
    mine = conn.execute(sql, (values["id"],)).fetchone()
    theirs = remote.execute(sql, (values["id"],)).fetchone()
    if mine and theirs and mine[1] > theirs[1]:
        values["current_revision_id"] = mine[0]
        values["updated_at"] = db.now()
    if values["kind"] == db.CODE_KIND:
        # The designs already say the new name of a program, so an edit made elsewhere later must not bring the old one back.
        if _renamed(conn, values["id"]) > _renamed(remote, values["id"]):
            values["name"] = conn.execute("SELECT name FROM parts WHERE id = ?", (values["id"],)).fetchone()[0]
            values["updated_at"] = db.now()


def _renamed(conn, part_id):
    """When the program last got a new name, or ''."""
    return conn.execute("SELECT MAX(created_at) FROM part_revisions WHERE part_id = ? AND note LIKE 'Renamed from %'", (part_id,)).fetchone()[0] or ""


def _named_elsewhere(conn, remote, here, fields):
    """The programs here that the other computer renamed before this one's last edit: the row as it is here, with that name."""
    out = []
    for theirs in remote.execute("SELECT id, name FROM parts WHERE kind = ?", (db.CODE_KIND,)).fetchall():
        if theirs["id"] in here and theirs["id"] not in fields and _renamed(remote, theirs["id"]) > _renamed(conn, theirs["id"]):
            mine = conn.execute("SELECT * FROM parts WHERE id = ?", (theirs["id"],)).fetchone()
            out.append({**dict(mine), "name": theirs["name"], "updated_at": db.now()})
    return out


def _apply_rows(conn, table, key, columns, rows, exists, problems, stale_projects):
    changed = 0
    for values in rows:
        landed = _put(conn, table, key, columns, values, exists, problems)
        if landed:
            changed += landed
            _mark_stale(table, values, stale_projects)
    return changed


def _apply_natural_updates(conn, table, key, columns, updating, problems, stale_projects):
    # Free every name about to change before any lands, so a swap made on the other
    # computer (a to b, b to a) arrives whole. If a failed row's old name was already
    # taken by another update, roll back just this batch and retry without the failed rows.
    column = NATURAL_KEYS[table][-1]
    while updating:
        conn.execute("SAVEPOINT sync_updates")
        renamed = {}
        for values in updating:
            row_id = values[key]
            renamed[row_id] = conn.execute(f"SELECT {column} FROM {table} WHERE {key} = ?", (row_id,)).fetchone()[0]
            conn.execute(f"UPDATE {table} SET {column} = {column} || ? WHERE {key} = ?", (f"\0{row_id}", row_id))
        batch_problems, failed, batch_changed, batch_stale = [], set(), 0, set()
        for values in updating:
            landed = _put(conn, table, key, columns, values, True, batch_problems)
            if landed:
                batch_changed += landed
                _mark_stale(table, values, batch_stale)
            else:
                failed.add(values[key])
        try:
            for row_id in failed:
                conn.execute(f"UPDATE {table} SET {column} = ? WHERE {key} = ?", (renamed[row_id], row_id))
        except sqlite3.IntegrityError:
            conn.execute("ROLLBACK TO SAVEPOINT sync_updates")
            conn.execute("RELEASE SAVEPOINT sync_updates")
            problems.extend(batch_problems)
            updating = [v for v in updating if v[key] not in failed]
            continue
        conn.execute("RELEASE SAVEPOINT sync_updates")
        problems.extend(batch_problems)
        stale_projects |= batch_stale
        return batch_changed
    return 0


def _apply_deletes(conn, remote, stale_projects):
    changed = 0
    for table, row_id, at in remote.execute("SELECT tbl, id, at FROM deleted").fetchall():
        if table not in db.SYNCED:
            continue
        key = db.SYNCED[table][0]
        noted = conn.execute("SELECT at FROM deleted WHERE tbl = ? AND id = ?", (table, row_id)).fetchone()
        if noted and noted[0] >= at:
            continue
        extra = (
            ", project_id, kind"
            if table == "parts"
            else ", project_id"
            if table in ("measurements", "project_files")
            else ""
        )
        row = conn.execute(f"SELECT touched_at{extra} FROM {table} WHERE {key} = ?", (row_id,)).fetchone()
        if row and row[0] >= at:
            # Worked on here after the other computer deleted it: the work wins.
            continue
        if row:
            changed += conn.execute(f"DELETE FROM {table} WHERE {key} = ?", (row_id,)).rowcount
            _mark_stale(table, row, stale_projects)
        # Kept even for a row this computer never had, so an older snapshot from a third
        # computer cannot bring it back.
        conn.execute("INSERT OR REPLACE INTO deleted (tbl, id, at) VALUES (?, ?, ?)", (table, row_id, at))
    return changed


def _put(conn, table, key, columns, row, exists, problems):
    values = [row[c] for c in columns]
    if exists:
        sql = f"UPDATE {table} SET {', '.join(f'{c} = ?' for c in columns)} WHERE {key} = ?"
        values.append(row[key])
    else:
        sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({', '.join('?' * len(columns))})"
    try:
        return _write(conn, sql, values, table, row[key], exists)
    except sqlite3.IntegrityError as exc:
        if "UNIQUE" not in str(exc):
            # Its parent was deleted here, or never arrived because it clashed.
            return 0
    if table == "parts" and row["kind"] == db.CODE_KIND:
        return _set_apart(conn, sql, columns, row, exists)
    if table == "parts":
        project = conn.execute("SELECT name FROM projects WHERE id = ?", (row["project_id"],)).fetchone()
        where = f" in {project['name']}" if project else ""
        problems.append(
            f"A part called {row['title'] or row['name']} was made{where} on two computers. Rename one of them and it will sync."
        )
        return 0
    natural = NATURAL_KEYS[table]
    other = conn.execute(
        f"SELECT {key}, updated_at FROM {table} WHERE {' AND '.join(f'{c} = ?' for c in natural)}",
        [row[c] for c in natural],
    ).fetchone()
    if other[1] >= row["updated_at"]:
        return 0
    conn.execute(f"DELETE FROM {table} WHERE {key} = ?", (other[0],))
    conn.execute(
        "INSERT OR REPLACE INTO deleted (tbl, id, at) VALUES (?, ?, ?)", (table, other[0], row["updated_at"])
    )
    return _write(conn, sql, values, table, row[key], exists)


def _set_apart(conn, sql, columns, row, exists):
    """Two computers each made a program under one name. Nothing is dropped or merged: the one with the smallest id
    keeps the name, and the other's comes from its own row, so any number of computers end the same in any order.
    Neither goes on a board until somebody chose (see `programs.twins`)."""
    other = conn.execute(
        "SELECT id FROM parts WHERE project_id = ? AND kind = ? AND name = ?", (row["project_id"], row["kind"], row["name"])
    ).fetchone()[0]
    if other < row["id"]:
        row = {**row, "name": programs.set_apart(row["name"], row["id"])}
    else:
        conn.execute("UPDATE parts SET name = ? WHERE id = ?", (programs.set_apart(row["name"], other), other))
    return _write(conn, sql, [row[c] for c in columns] + ([row["id"]] if exists else []), "parts", row["id"], exists)


def _write(conn, sql, values, table, row_id, exists):
    conn.execute(sql, values)
    if not exists:
        conn.execute("DELETE FROM deleted WHERE tbl = ? AND id = ?", (table, row_id))
    return 1
