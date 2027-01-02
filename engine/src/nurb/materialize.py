"""Rows back into the folder the engine can build.

`builder.build` loads a file and puts the project root on sys.path, so every v2 build
starts by writing the project out to a scratch directory. It is a snapshot, not a merge:
a part deleted in the database must not survive on disk as a file that still imports.
"""

import hashlib
import math
import os
import pathlib
import re
import shutil

from . import db, fit_rooms
from .platform_support import PRIVATE, check_case_collisions, patiently, portable_component, relative_file, temporary_folder


def toml_string(value):
    out = str(value).replace("\\", "\\\\").replace('"', '\\"')
    out = out.replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t")
    return '"' + re.sub(r"[\x00-\x1f\x7f]", lambda m: f"\\u{ord(m.group()):04x}", out) + '"'


def measurements_toml(rows):
    """The measurements file, exactly as the v1 folder wants it."""
    tables = []
    for row in rows:
        name = row["name"]
        value = float(row["value"])
        if not math.isfinite(value):
            raise ValueError(f"{name} is not a finite measurement: {value!r}")
        try:
            unit = row["unit"]
        except (KeyError, IndexError):
            unit = "mm"
        # A bare key stays bare, so a checkout reads like the file the user wrote.
        header = name if re.fullmatch(r"[A-Za-z0-9_-]+", name) else toml_string(name)
        lines = [
            f"[{header}]",
            f"value = {value!r}",
            f"unit = {toml_string(unit)}",
            f"how = {toml_string(row['how'])}",
        ]
        if row["provisional"]:
            lines.append("provisional = true")
        tables.append("\n".join(lines))
    return "\n\n".join(tables) + "\n" if tables else ""


def _project_file_path(root, relative):
    path = relative_file(relative)
    target = root.joinpath(*path.parts)
    if not target.resolve().is_relative_to(root.resolve()):
        raise ValueError(f"not a project file path: {relative!r}")
    return target


def write_project_files(conn, project_id, root, others=()):
    """The files kept as they came. `others` are paths the caller writes too, which may not clash with them."""
    rows = db.project_files_of(conn, project_id)
    targets = [_project_file_path(root, row["path"]) for row in rows]
    names = [row["path"] for row in rows] + ["measurements.toml", "printer.toml", *others]
    for row in db.parts_of(conn, project_id):
        if row["source"] is not None:
            prefix = "" if row["kind"] == "module" else "parts/"
            names.append(f"{prefix}{row['name']}.py")
            if row["kind"] == "part" and row["card_md"]:
                names.append(f"{prefix}{row['name']}.md")
    check_case_collisions(names)
    for row, target in zip(rows, targets):
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(row["content"])
        if row["executable"]:
            target.chmod(target.stat().st_mode | 0o111)


def digest(conn, project_id, cards=True):
    """What `materialize` would write, as one hash, without writing it."""
    return together(says(conn, project_id, cards).values())


def together(said):
    out = hashlib.sha256()
    for one in said:
        out.update(one)
    return out.hexdigest()


def says(conn, project_id, cards=True):
    """What each thing that `materialize` would write says, as {("part", name) or what else it is: a hash}. Without `cards`,
    only what makes the shapes."""
    say = lambda *values: hashlib.sha256(repr(values).encode()).digest()  # noqa: E731
    out = {}
    for row in db.parts_of(conn, project_id):
        kind = "shared" if row["kind"] == "module" else "part"
        out[kind, row["name"]] = say(row["kind"], row["name"], row["source"], *([row["card_md"]] if cards else []))
    for row in db.project_files_of(conn, project_id):
        out["file", row["path"]] = say(row["path"], row["executable"], hashlib.sha256(row["content"]).digest())
    project = db.get_project(conn, project_id)
    rooms = fit_rooms.toml(conn, project_id)
    out["settings", ""] = say(measurements_toml(db.measurements_of(conn, project_id)), project and project["printer_toml"], rooms)
    return out


def trial_folder(project_id):
    """A throwaway folder for copies of one project, where that project's build worker can read them."""
    trials = db.home() / "scratch" / f"{project_id}.trials"
    trials.mkdir(parents=True, exist_ok=True, mode=PRIVATE)
    return temporary_folder(trials)


def _clear(folder, stay):
    """Empty a folder, but for the folders in `stay`, which are only emptied themselves. Windows deletes no folder that
    anything has open, and to look into one or change who may read it is enough for that."""
    for child in list(folder.iterdir()):
        if not child.is_dir() or child.is_symlink() or child.is_junction():
            child.unlink()
        elif child in stay:
            _clear(child, stay)
        else:
            shutil.rmtree(child)


def materialize(conn, project_id, into=None, revision_id=None):
    """The project written out as the folder the engine builds from. `revision_id`
    pins one part to that revision, rather than whatever is current by the time
    this runs, so a build records the source it actually built.

    The project's programs are left out: a build has no use for them, and somebody's code for a
    board stays out of reach of the one place that runs code.

    Written from the start again while Windows says that another program has something of it open, and `HeldOpen`
    when that doesn't end."""
    return patiently(lambda: _write_out(conn, project_id, into, revision_id), HELD_SECONDS)


HELD_SECONDS = 5


def _write_out(conn, project_id, into, revision_id):
    private = into is None and not os.environ.get("NURB_HOME")
    directory_mode = PRIVATE if private else 0o777
    if into:
        root = pathlib.Path(into)
    else:
        scratch = db.home() / "scratch"
        scratch.mkdir(parents=True, exist_ok=True, mode=directory_mode)
        if private:
            scratch.chmod(0o700)
        root = scratch / project_id
    parts = root / "parts"
    if root.is_symlink():
        raise ValueError(f"materialization directory is a symlink: {root}")
    if root.exists():
        files = conn.execute("SELECT path FROM project_files WHERE project_id = ?", (project_id,))
        _clear(root, {parts, *(folder for row in files for folder in (root / row["path"]).parents)})
    parts.mkdir(parents=True, exist_ok=True, mode=directory_mode)
    if private:
        root.chmod(0o700)
        parts.chmod(0o700)
    write_project_files(conn, project_id, root)

    pinned = None
    if revision_id is not None:
        pinned = conn.execute(
            "SELECT part_id, source, card_md FROM part_revisions WHERE id = ?", (revision_id,)
        ).fetchone()
    for row in db.parts_of(conn, project_id):
        if pinned is not None and row["id"] == pinned["part_id"]:
            row = {**dict(row), "source": pinned["source"], "card_md": pinned["card_md"]}
        if row["source"] is None:
            continue
        name, kind = row["name"], row["kind"]
        # The name becomes a path here, so it is checked here too.
        if kind == "part":
            if not db.PART_NAME.match(name) or not portable_component(name):
                raise ValueError(f"not a part name: {name!r}")
            (parts / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
            if row["card_md"]:
                (parts / f"{name}.md").write_text(row["card_md"], encoding="utf-8", newline="\n")
        elif kind == "module":
            if not name.isidentifier() or not portable_component(name):
                raise ValueError(f"not a part name: {name!r}")
            (root / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
        elif kind == db.PARTS_MODULE_KIND:
            if not name.isidentifier() or not name.startswith("_") or not portable_component(name):
                raise ValueError(f"not a parts module name: {name!r}")
            (parts / f"{name}.py").write_text(row["source"], encoding="utf-8", newline="\n")
        else:
            raise ValueError(f"not a part kind: {kind!r}")

    (root / "measurements.toml").write_text(
        measurements_toml(db.measurements_of(conn, project_id)), encoding="utf-8"
    )
    project = db.get_project(conn, project_id)
    if project and project["printer_toml"]:
        (root / "printer.toml").write_text(project["printer_toml"], encoding="utf-8", newline="\n")
    if rooms := fit_rooms.toml(conn, project_id):
        (root / fit_rooms.FILENAME).write_text(rooms, encoding="utf-8", newline="\n")
    if private:
        for candidate in root.rglob("*"):
            if candidate.is_symlink():
                continue
            candidate.chmod(
                0o700 if candidate.is_dir() or candidate.stat().st_mode & 0o111 else 0o600
            )
    return root
