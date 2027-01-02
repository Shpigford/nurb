"""The v2 store: one SQLite file holding projects, parts, revisions and builds.

A v1 project is a folder; a v2 project is rows. The folder is still the only thing the
engine can build, so it is regenerated on demand (see materialize.py) and the database
stays the source of truth.
"""

import ast
import contextlib
import contextvars
import datetime
import functools
import json
import math
import os
import pathlib
import random
import re
import sqlite3
import stat
import sys
import threading
import time
import uuid

from . import part_names, programs
from .platform_support import portable_component

# What a part may be called. It becomes a filename and a Python module name, so the
# rule is the intersection of both, and it is re-checked wherever a name meets a path.
PART_NAME = re.compile(r"^[a-z][a-z0-9_]*\Z")
PARTS_MODULE_KIND = "parts_module"
# A program for a board (see programs.py). A row like a part's, so its revisions, its sync and its
# deletion are a part's too. It needed no migration, which would have kept every older nurb out of
# the whole library; one that finds this kind can't build that project, and leaves the row alone.
CODE_KIND = "code"
# What the first revision of a program says when somebody else wrote it. Approving a project clears its
# own mark, and whoever puts a program on a board has to know this for good. A revision syncs, and stays.
CAME_IN = "Came with a shared or imported project"

# A local transcript owner. Real project ids are hex, including those accepted by phones.
LIBRARY_CHAT = "library"

MIGRATIONS = [
    """
    CREATE TABLE projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        printer_toml TEXT,
        created_at TEXT NOT NULL
    );

    CREATE TABLE parts (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'part',
        -- Not a foreign key: parts and part_revisions point at each other, and a
        -- circular reference cannot be satisfied by either insert on its own.
        current_revision_id TEXT,
        created_at TEXT NOT NULL,
        UNIQUE (project_id, name, kind)
    );

    CREATE TABLE part_revisions (
        id TEXT PRIMARY KEY,
        part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
        source TEXT NOT NULL,
        card_md TEXT,
        params TEXT NOT NULL DEFAULT '[]',
        parent_id TEXT,
        note TEXT,
        created_at TEXT NOT NULL
    );
    CREATE INDEX part_revisions_part ON part_revisions (part_id);

    CREATE TABLE build_runs (
        id TEXT PRIMARY KEY,
        revision_id TEXT NOT NULL REFERENCES part_revisions(id) ON DELETE CASCADE,
        status TEXT NOT NULL,
        error TEXT,
        findings TEXT NOT NULL DEFAULT '[]',
        inspect_report TEXT NOT NULL DEFAULT '[]',
        stats TEXT NOT NULL DEFAULT '{}',
        params TEXT NOT NULL DEFAULT '[]',
        overrides TEXT NOT NULL DEFAULT '{}',
        glb BLOB,
        render BLOB,
        started_at TEXT NOT NULL,
        finished_at TEXT
    );
    CREATE INDEX build_runs_revision ON build_runs (revision_id, started_at);

    CREATE TABLE measurements (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        value REAL NOT NULL,
        unit TEXT NOT NULL DEFAULT 'mm',
        how TEXT NOT NULL,
        provisional INTEGER NOT NULL DEFAULT 0,
        value_changed_at TEXT NOT NULL,
        UNIQUE (project_id, name)
    );

    CREATE TABLE project_files (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        path TEXT NOT NULL,
        content BLOB NOT NULL,
        UNIQUE (project_id, path)
    );

    CREATE TABLE messages (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        role TEXT NOT NULL,
        content TEXT,
        payload TEXT NOT NULL DEFAULT '{}',
        sequence_number INTEGER NOT NULL,
        created_at TEXT NOT NULL
    );
    CREATE INDEX messages_project ON messages (project_id, sequence_number);

    CREATE TABLE pinned_specs (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        spec TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    """,
    """
    CREATE TABLE attachments (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        mime TEXT NOT NULL,
        bytes BLOB NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (project_id, name)
    );
    CREATE INDEX attachments_project ON attachments (project_id);
    """,
    """
    -- project_files was added to the first migration after databases already existed
    -- at schema 2, and a migration that has run never runs again; those databases
    -- reach this one without the table.
    CREATE TABLE IF NOT EXISTS project_files (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        path TEXT NOT NULL,
        content BLOB NOT NULL,
        UNIQUE (project_id, path)
    );
    ALTER TABLE project_files ADD COLUMN executable INTEGER NOT NULL DEFAULT 0;
    UPDATE project_files SET executable = 1 WHERE path = 'viewer.command';
    """,
    """
    -- stress is unused since the stress tool was removed. A migration that has run
    -- never runs again, so the column stays where user databases already have it.
    ALTER TABLE build_runs ADD COLUMN stress TEXT;
    ALTER TABLE build_runs ADD COLUMN slice TEXT;
    """,
    """
    -- Sync with a hosted account, since removed; migration 8 drops these columns.
    ALTER TABLE projects ADD COLUMN sync_id TEXT;
    ALTER TABLE projects ADD COLUMN hosted_id TEXT;
    ALTER TABLE projects ADD COLUMN account_id TEXT;
    ALTER TABLE projects ADD COLUMN backup INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE projects ADD COLUMN synced_at TEXT;
    ALTER TABLE projects ADD COLUMN sync_digest TEXT;
    ALTER TABLE projects ADD COLUMN pull_cursor TEXT;
    ALTER TABLE projects ADD COLUMN conflict TEXT;

    ALTER TABLE parts ADD COLUMN visibility TEXT NOT NULL DEFAULT 'private';
    ALTER TABLE parts ADD COLUMN hosted_revision_id TEXT;
    ALTER TABLE parts ADD COLUMN synced_revision_id TEXT;
    ALTER TABLE parts ADD COLUMN public_url TEXT;
    """,
    """
    -- Sync again, dropped in migration 8.
    ALTER TABLE projects ADD COLUMN upgrade TEXT;
    """,
    """
    -- The part is the unit. A project with folder = 0 is an invisible container for
    -- exactly one part, so only a real folder is something the user sees and names.
    ALTER TABLE projects ADD COLUMN folder INTEGER NOT NULL DEFAULT 0;
    -- Which part a turn of the transcript was about, so a part carries its own chat.
    ALTER TABLE messages ADD COLUMN part TEXT;

    -- Everything that already exists was made when a project was the unit: anything
    -- but a single part is a folder, or it would vanish from the rail on upgrade.
    UPDATE projects SET folder = 1
     WHERE (SELECT COUNT(*) FROM parts WHERE project_id = projects.id AND kind = 'part') <> 1;
    """,
    """
    -- Sync with a hosted account is gone, so the columns migrations 5 and 6 added for
    -- it go too. Those migrations stay, because a migration that has run never runs
    -- again and a fresh database has to reach the same schema number.
    ALTER TABLE projects DROP COLUMN sync_id;
    ALTER TABLE projects DROP COLUMN hosted_id;
    ALTER TABLE projects DROP COLUMN account_id;
    ALTER TABLE projects DROP COLUMN backup;
    ALTER TABLE projects DROP COLUMN synced_at;
    ALTER TABLE projects DROP COLUMN sync_digest;
    ALTER TABLE projects DROP COLUMN pull_cursor;
    ALTER TABLE projects DROP COLUMN conflict;
    ALTER TABLE projects DROP COLUMN upgrade;
    ALTER TABLE parts DROP COLUMN visibility;
    ALTER TABLE parts DROP COLUMN hosted_revision_id;
    ALTER TABLE parts DROP COLUMN synced_revision_id;
    ALTER TABLE parts DROP COLUMN public_url;
    """,
    """
    -- What a person calls the part, exactly as typed ("Drill Bits"). The name stays the
    -- part's file name, lowercase with underscores, which a title cannot be.
    ALTER TABLE parts ADD COLUMN title TEXT;
    """,
    """
    -- What a person calls a spot on the part ("lip", "hook"), so they and the agent can
    -- name the same place. A point and its surface normal in the part's own mm, never a
    -- B-rep face: face ids do not survive an edit, and a point can be checked against
    -- whatever the next build made.
    CREATE TABLE labels (
        id TEXT PRIMARY KEY,
        part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
        nx REAL NOT NULL, ny REAL NOT NULL, nz REAL NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (part_id, name)
    );
    """,
    # A hidden container that an agent built a whole set into, before a second part
    # turned one into a folder (see _fold_container), shows up in the library.
    lambda conn: [
        _fold_container(conn, row[0])
        for row in conn.execute("SELECT id FROM projects WHERE folder = 0").fetchall()
    ],
    """
    -- A part shared as a link on nurb.app. The token is the only key that replaces or
    -- takes down the link, so it lives here and nowhere else. run_id is the build the
    -- link shows, which is how the page knows the part has moved on since.
    CREATE TABLE IF NOT EXISTS shares (
        part_id TEXT PRIMARY KEY REFERENCES parts(id) ON DELETE CASCADE,
        share_id TEXT NOT NULL,
        token TEXT NOT NULL,
        run_id TEXT,
        shared_at TEXT NOT NULL
    );
    """,
    "ALTER TABLE build_runs ADD COLUMN fit_export TEXT;",
    """
    -- A folder's print plate: how many of each part go on it, which are left off, and
    -- whether a set too big for one plate is split across several. Keyed by part id,
    -- so a rename keeps its place on the plate.
    ALTER TABLE projects ADD COLUMN plate TEXT;
    """,
    # Sync between a person's computers (see sync.py), kept by triggers so no write in
    # this file has to know about it. A later migration that UPDATEs these tables
    # restamps every row it touches, which makes those rows win the next merge.
    lambda conn: _stamp_tables(conn),
    # Set on a project that arrived with someone else's code in it, a shared link or an
    # imported folder, until the person says to build it (see engine_run.needs_approval).
    lambda conn: _add_needs_approval(conn),
    # A part the person hid without deleting it: kept in the database and materialized so
    # assemblies that place it still build, while hidden from active lists and the plate.
    lambda conn: _add_archived(conn),
    lambda conn: _add_fit_history(conn),
    lambda conn: _add_label_roles(conn),
    # Local like build_runs. A later save cannot reproduce a download's exact mesh.
    """
    CREATE TABLE print_exports (
        id TEXT PRIMARY KEY,
        part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
        revision_id TEXT NOT NULL REFERENCES part_revisions(id) ON DELETE CASCADE,
        inputs TEXT NOT NULL,
        metadata TEXT NOT NULL,
        geometry BLOB NOT NULL
    );
    CREATE INDEX print_exports_part ON print_exports(part_id);
    """,
    lambda conn: _add_share_snapshot(conn),
    # build123d 0.15 on OCCT 8 builds some parts differently, and a run from the old
    # kernel would keep showing a shape that Download no longer makes. Every part
    # rebuilds on first start. Runs are local and follow from the source, so none is lost.
    # What built before is kept, so one crash report can say how the library came through.
    """
    CREATE TABLE kernel_rebuild (revision_id TEXT PRIMARY KEY, volume REAL, findings INTEGER);
    INSERT INTO kernel_rebuild
        SELECT build_runs.revision_id, json_extract(build_runs.stats, '$.volume'), json_array_length(build_runs.findings)
        FROM build_runs
        JOIN parts ON parts.current_revision_id = build_runs.revision_id
        WHERE build_runs.status = 'ok' AND build_runs.overrides = '{}'
        AND parts.kind = 'part' AND parts.archived = 0
        GROUP BY build_runs.revision_id;
    DELETE FROM build_runs;
    """,
    # Parts saved before their size check finished. The background builder works through
    # them, so the page can say so until it has. `presets` is 1 when a shared edit owes
    # the part's saved sizes a check too, not only its defaults.
    """
    CREATE TABLE unfinished_checks (
        part_id TEXT PRIMARY KEY REFERENCES parts(id) ON DELETE CASCADE,
        token TEXT NOT NULL,
        presets INTEGER NOT NULL
    );
    """,
    # Named camera views saved with a part ("Latch").
    lambda conn: _add_views(conn),
    # Keep trusting shared or imported projects the person already built and used, now
    # that every platform asks before building someone else's code (not only the ones
    # with no build sandbox). A part that has run here already has nothing left to gate.
    lambda conn: _trust_built_projects(conn),
    # What a part was opened from, for its credit.
    lambda conn: _add_origins(conn),
    # Which project on nurb.app a design is.
    lambda conn: _add_publications(conn),
    # The circuit boards of a design that somebody saved a file of, and the one they ordered.
    lambda conn: _add_own_boards(conn),
    # Where somebody is in the steps of a design, for this computer and the phones paired with it. Never synced: the thing
    # itself lies on one bench. `moved` is in milliseconds, and `coded` says that its code went on while they waited.
    """
    CREATE TABLE places (
        part_id TEXT PRIMARY KEY REFERENCES parts(id) ON DELETE CASCADE,
        says TEXT NOT NULL,
        moved INTEGER NOT NULL,
        coded INTEGER NOT NULL DEFAULT 0
    );
    """,
    # What nurb found of the parts somebody owns, for one project: see on_hand.py. Never synced, and nothing that copies, exports,
    # shares or publishes a design may read it.
    """
    CREATE TABLE on_hand (
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        what TEXT NOT NULL,
        name TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY (project_id, what, name)
    );
    """,
    # What each version of a fit was that went out: see fit_versions.py.
    lambda conn: _add_fit_versions(conn),
    # The sizes of a real product that somebody said is theirs, with the page each is from: see found.py. Never synced.
    """
    CREATE TABLE found (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        measurement TEXT NOT NULL,
        state TEXT NOT NULL,
        link TEXT NOT NULL,
        says TEXT NOT NULL,
        at TEXT NOT NULL,
        UNIQUE (project_id, measurement)
    );
    """,
    # How much room each fit of a system gets on somebody's own printer.
    lambda conn: _add_rooms(conn),
    # What each finished print of a part had to go together with: see refit.py.
    lambda conn: _add_printed_fits(conn),
    # Which system on nurb.app a project is, or makes parts for: see system_desk.py.
    lambda conn: _add_system_links(conn),
]


def _add_system_links(conn):
    from . import system_desk

    system_desk.add_table(conn)


def _trust_built_projects(conn):
    conn.execute(
        "UPDATE projects SET needs_approval = 0 WHERE needs_approval = 1 AND id IN ("
        " SELECT p.project_id FROM parts p"
        " JOIN part_revisions r ON r.part_id = p.id"
        " JOIN build_runs b ON b.revision_id = r.id)"
    )

# The tables a library is made of, parents before children so a merged row finds its
# parent already there, each with its key and the parent a change to it also changes.
# build_runs is not here: a build follows from its source, so each computer makes its
# own, and the geometry would be most of every snapshot.
SYNCED = {
    "projects": ("id", None),
    "parts": ("id", ("projects", "project_id")),
    "part_revisions": ("id", ("parts", "part_id")),
    "measurements": ("id", ("projects", "project_id")),
    "project_files": ("id", ("projects", "project_id")),
    "messages": ("id", ("projects", "project_id")),
    "pinned_specs": ("id", ("projects", "project_id")),
    "attachments": ("id", ("projects", "project_id")),
    "labels": ("id", ("parts", "part_id")),
    "shares": ("part_id", ("parts", "part_id")),
    "views": ("id", ("parts", "part_id")),
    "origins": ("part_id", ("parts", "part_id")),
    "publications": ("id", ("parts", "part_id")),
    "own_boards": ("id", ("parts", "part_id")),
    "fit_versions": ("id", ("projects", "project_id")),
    "rooms": ("id", ("projects", "project_id")),
    "printed_fits": ("id", ("parts", "part_id")),
    "system_links": ("id", ("projects", "project_id")),
}

# One format for every stamp, so comparing two of them as strings compares the times.
STAMP = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"


def _touch(parent, row):
    """Mark the part and project above a changed row as worked on, so a delete on
    another computer can tell that this one kept working on it and lose to that work.

    A separate column from updated_at: a chat turn must not make this computer's copy
    of the project's own fields, its name, look newer than a rename made elsewhere."""
    if parent is None:
        return ""
    table, column = parent
    sql = f" UPDATE {table} SET touched_at = {STAMP} WHERE id = {row}.{column};"
    if table == "parts":
        sql += f" UPDATE projects SET touched_at = {STAMP} WHERE id = (SELECT project_id FROM parts WHERE id = {row}.{column});"
    return sql


def _stamp_tables(conn):
    # `deleted` holds one note per row a person deleted. `syncing` has a row only while
    # a merge applies another computer's rows, which carry their own stamps and notes,
    # so the triggers stand aside. `changes` counts this computer's own writes, which
    # is how sync knows whether there is anything new to share.
    conn.execute(
        "CREATE TABLE deleted (tbl TEXT NOT NULL, id TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (tbl, id))"
    )
    conn.execute("CREATE TABLE syncing (since TEXT)")
    conn.execute("CREATE TABLE changes (n INTEGER NOT NULL)")
    conn.execute("INSERT INTO changes VALUES (0)")
    # A table that a later migration adds is stamped there, once it exists.
    for table in SYNCED:
        if conn.execute("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", (table,)).fetchone():
            _stamp_table(conn, table)


def _stamp_table(conn, table):
    key, parent = SYNCED[table]
    local = "NOT EXISTS (SELECT 1 FROM syncing)"
    count = " UPDATE changes SET n = n + 1;"
    # updated_at: when this row's own fields last changed. touched_at: when anything
    # in it, or under it, last did.
    conn.execute(f"ALTER TABLE {table} ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''")
    conn.execute(f"ALTER TABLE {table} ADD COLUMN touched_at TEXT NOT NULL DEFAULT ''")
    # Pre-existing rows take epoch rather than now, so upgrading a second computer
    # later cannot make its unedited rows beat real edits made after the first upgraded.
    conn.execute(
        f"UPDATE {table} SET updated_at = '1970-01-01T00:00:00.000Z', touched_at = '1970-01-01T00:00:00.000Z'"
    )
    stamp = f" UPDATE {table} SET updated_at = {STAMP}, touched_at = {STAMP} WHERE {key} = NEW.{key};"
    conn.execute(
        f"CREATE TRIGGER {table}_inserted AFTER INSERT ON {table} WHEN {local} BEGIN"
        f" DELETE FROM deleted WHERE tbl = '{table}' AND id = NEW.{key};"
        f"{stamp}{_touch(parent, 'NEW')}{count} END"
    )
    _updated_trigger(conn, table)
    # A row whose parent is already gone went with it in a cascade. The parent's
    # note covers it, and a note of its own would outlive an edit that brings the
    # parent back, taking the part's history with it.
    alive = f" AND EXISTS (SELECT 1 FROM {parent[0]} WHERE id = OLD.{parent[1]})" if parent else ""
    conn.execute(
        f"CREATE TRIGGER {table}_deleted AFTER DELETE ON {table} WHEN {local}{alive} BEGIN"
        f" INSERT OR REPLACE INTO deleted (tbl, id, at) VALUES ('{table}', OLD.{key}, {STAMP});"
        f"{_touch(parent, 'OLD')}{count} END"
    )


def _updated_trigger(conn, table):
    """Only writes to the row's own fields stamp it: a child marking its part as worked
    on sets touched_at alone, which must not look like an edit to the part. A later
    migration that adds a column recreates this trigger with it (a test checks)."""
    key, parent = SYNCED[table]
    stamp = f" UPDATE {table} SET updated_at = {STAMP}, touched_at = {STAMP} WHERE {key} = NEW.{key};"
    fields = [r[1] for r in conn.execute(f"PRAGMA table_info({table})") if r[1] not in ("updated_at", "touched_at")]
    conn.execute(f"DROP TRIGGER IF EXISTS {table}_updated")
    conn.execute(
        f"CREATE TRIGGER {table}_updated AFTER UPDATE OF {', '.join(fields)} ON {table}"
        f" WHEN NOT EXISTS (SELECT 1 FROM syncing) BEGIN"
        f"{stamp}{_touch(parent, 'NEW')} UPDATE changes SET n = n + 1; END"
    )


def _add_needs_approval(conn):
    conn.execute("ALTER TABLE projects ADD COLUMN needs_approval INTEGER NOT NULL DEFAULT 0")
    _updated_trigger(conn, "projects")


def _add_share_snapshot(conn):
    # Keep the public size and contents even when its build has been pruned.
    conn.execute("ALTER TABLE shares ADD COLUMN snapshot TEXT")
    _updated_trigger(conn, "shares")


def _add_label_roles(conn):
    conn.execute("ALTER TABLE labels ADD COLUMN role TEXT")
    _updated_trigger(conn, "labels")


def _add_fit_history(conn):
    # The design describes its clearance. The print history belongs to this computer.
    conn.execute("ALTER TABLE measurements ADD COLUMN fit_family TEXT")
    conn.execute("ALTER TABLE measurements ADD COLUMN fit_axis TEXT")
    conn.execute("ALTER TABLE measurements ADD COLUMN fit_origin TEXT")
    _updated_trigger(conn, "measurements")
    conn.execute("""
        CREATE TABLE fit_observations (
            export_id TEXT PRIMARY KEY,
            revision_id TEXT NOT NULL REFERENCES part_revisions(id) ON DELETE CASCADE,
            measurement_id TEXT REFERENCES measurements(id) ON DELETE CASCADE,
            printer TEXT, material TEXT NOT NULL, nozzle TEXT NOT NULL,
            family TEXT, axis TEXT, start_mm REAL, selected_mm REAL,
            outcome TEXT NOT NULL DEFAULT 'fits', printed_mm REAL,
            stepped INTEGER NOT NULL, reported_at TEXT NOT NULL
        )
    """)


def _add_origins(conn):
    # What to credit for a part that was opened from a link. It goes along when the part moves, and with it when it goes.
    conn.execute("""
        CREATE TABLE origins (
            part_id TEXT PRIMARY KEY REFERENCES parts(id) ON DELETE CASCADE,
            host TEXT NOT NULL, source_id TEXT NOT NULL,
            version INTEGER, title TEXT, name TEXT, license TEXT,
            created_at TEXT NOT NULL
        )
    """)
    _stamp_table(conn, "origins")


def _add_views(conn):
    # The spot looked at and the way from it to the camera, in the part's own coordinates,
    # and how many mm the picture spans. `by` is who saved it, "agent" or "person".
    conn.execute("""
        CREATE TABLE views (
            id TEXT PRIMARY KEY,
            part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
            dx REAL NOT NULL, dy REAL NOT NULL, dz REAL NOT NULL,
            across REAL NOT NULL,
            by TEXT NOT NULL,
            created_at TEXT NOT NULL,
            UNIQUE (part_id, name)
        )
    """)
    _stamp_table(conn, "views")


def _add_publications(conn):
    # Which project a design is, on which host. Only that: whether it is public is asked from the site each time. `id` is
    # made of the other two, so two computers that both learn it have one row.
    conn.execute("""
        CREATE TABLE publications (
            id TEXT PRIMARY KEY,
            part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
            host TEXT NOT NULL,
            project TEXT NOT NULL
        )
    """)
    _stamp_table(conn, "publications")
    # One press of Publish on this computer, written down before the site is asked, so that asking again after a lost
    # answer or a restart is the same press. Never synced: another computer's press is another one.
    conn.execute("""
        CREATE TABLE publish_presses (
            part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
            host TEXT NOT NULL,
            key TEXT NOT NULL,
            mark TEXT NOT NULL,
            after INTEGER NOT NULL,
            PRIMARY KEY (part_id, host)
        )
    """)


def _add_own_boards(conn):
    # `mark` says which board it is, whatever it is called: see board_orders.py. The file itself stays, because the one
    # that comes by mail has to be shown when the design has changed since.
    conn.execute("""
        CREATE TABLE own_boards (
            id TEXT PRIMARY KEY,
            part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
            number INTEGER NOT NULL,
            mark TEXT NOT NULL,
            revision_id TEXT NOT NULL,
            file BLOB NOT NULL,
            name TEXT NOT NULL,
            saved_at TEXT NOT NULL,
            ordered_at TEXT,
            maker TEXT
        )
    """)
    _stamp_table(conn, "own_boards")


def _add_fit_versions(conn):
    # The id is the project, the fit and the number, so two computers that write the same one have one row.
    conn.execute("""
        CREATE TABLE fit_versions (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            fit TEXT NOT NULL,
            version INTEGER NOT NULL,
            mark TEXT NOT NULL,
            gone_at TEXT NOT NULL
        )
    """)
    _stamp_table(conn, "fit_versions")


def _add_rooms(conn):
    from . import fit_rooms

    fit_rooms.add_table(conn)


def _add_printed_fits(conn):
    # The revision is only named: a print stays what it is when the version it came from is gone.
    conn.execute("""
        CREATE TABLE printed_fits (
            id TEXT PRIMARY KEY,
            part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
            revision_id TEXT NOT NULL,
            fits TEXT NOT NULL,
            finished_at TEXT NOT NULL
        )
    """)
    conn.execute("CREATE INDEX printed_fits_part ON printed_fits(part_id)")
    _stamp_table(conn, "printed_fits")


def _add_archived(conn):
    conn.execute("ALTER TABLE parts ADD COLUMN archived INTEGER NOT NULL DEFAULT 0")
    _updated_trigger(conn, "parts")


# What a run can carry besides its geometry: it is measured from one build, so it
# hangs off that run and dies with it rather than outliving the shape it describes.
RUN_RESULTS = ("slice", "fit_export")


_home_lock = threading.Lock()
_hardened_home = None


def home():
    """Where nurb keeps its own state, next to the machine's config.toml."""
    global _hardened_home
    override = os.environ.get("NURB_HOME")
    if override:
        return pathlib.Path(override)
    from . import checks

    root = checks.global_file().parent
    # Several serve threads ask for the home. Repair legacy state once, even
    # when they start together: scratch can contain thousands of slicer presets.
    with _home_lock:
        root.mkdir(parents=True, exist_ok=True, mode=0o700)
        info = root.stat()
        identity = (root, info.st_dev, info.st_ino)
        if stat.S_IMODE(info.st_mode) != 0o700 and (not _WINDOWS or identity != _hardened_home):
            root.chmod(0o700)
        if identity != _hardened_home:
            _harden_existing_state(root)
            _hardened_home = identity
    return root


def _harden_existing_state(root):
    """Repair older default state created under the process umask.

    NURB_HOME is deliberately excluded by `home`: an explicit override may be a shared location whose group permissions belong to its owner.
    """
    for candidate in root.glob("nurb.db*"):
        if candidate.is_file() and not candidate.is_symlink():
            _chmod_if_present(candidate, 0o600)
    for name in ("serve.json", "serve.json.tmp", "serve.lock", "serve.log"):
        candidate = root / name
        if candidate.is_file() and not candidate.is_symlink():
            _chmod_if_present(candidate, 0o600)
    scratch = root / "scratch"
    if scratch.is_dir() and not scratch.is_symlink():
        _chmod_if_present(scratch, 0o700)
        for candidate in scratch.rglob("*"):
            if candidate.is_symlink():
                continue
            _chmod_if_present(candidate, 0o700 if candidate.is_dir() else 0o600)


_WINDOWS = os.name == "nt"


def _chmod_if_present(candidate, mode):
    # Builds delete their scratch files and the serve renames its .tmp while this
    # runs, so a file listed a moment ago can be gone; nothing is left to harden.
    # Windows answers "Access is denied" for a file whose delete is still pending,
    # and its chmod only flips the read-only bit, so there is nothing to lose there.
    try:
        if stat.S_IMODE(candidate.stat().st_mode) != mode:
            candidate.chmod(mode)
    except FileNotFoundError:
        pass
    except PermissionError:
        if not _WINDOWS:
            raise


def path():
    return home() / "nurb.db"


def _read_journal_mode(conn, deadline_seconds=10.0):
    """This database's journal mode, waiting briefly for a holder that is still dying.

    SQLite reports a file another process has not finished releasing as a disk I/O
    error rather than as busy, so a plain read raises where a short wait succeeds.
    Only that error is retried; anything else is a real problem and propagates, and a
    file that is genuinely unreadable fails the same way every time and still raises.
    """
    deadline = time.monotonic() + deadline_seconds
    while True:
        try:
            return conn.execute("PRAGMA journal_mode").fetchone()[0]
        except sqlite3.OperationalError as error:
            if "disk i/o" not in str(error).lower() or time.monotonic() >= deadline:
                raise
            time.sleep(0.1)


# A row of build_runs has the model and its picture in front of these, and SQLite walks through all of both to reach them.
# Listing a library of 1,000 parts read every model in it from the disk. Read by `_SUMMARY`. It changes no data and every
# nurb can work with a library that has it, so it is no migration: an older nurb would refuse the library, and sync would
# stop until each computer is updated. Where it is there already this only reads, and waits for nobody who writes.
_BEHIND_GLB = "CREATE INDEX IF NOT EXISTS build_runs_behind_glb ON build_runs (id, started_at, finished_at, slice, fit_export)"


def connect(db_path=None, check_same_thread=True):
    p = pathlib.Path(db_path) if db_path else path()
    p.parent.mkdir(parents=True, exist_ok=True)
    private = db_path is None and not os.environ.get("NURB_HOME")
    if private:
        # Creating the file ourselves avoids a window where SQLite's umask-derived
        # mode exposes a new database before the chmod below.
        p.touch(mode=0o600, exist_ok=True)
        p.chmod(0o600)
    # Autocommit first: journal_mode cannot change inside a transaction, and
    # foreign_keys is a silent no-op there. busy_timeout goes before the other pragmas
    # rather than after them, so a statement that contends for the database waits for
    # its holder instead of failing on contact.
    conn = sqlite3.connect(p, autocommit=True, check_same_thread=check_same_thread)
    conn.execute("PRAGMA busy_timeout = 5000")
    # Reading journal_mode takes no lock; writing it asks for an exclusive one even
    # when the file is already WAL, where it is a no-op conversion. A build worker
    # holds this database open on purpose, so every reconnect was taking an exclusive
    # lock to change nothing. Read the mode, and convert only when it is not WAL yet.
    #
    # The read is also where a dying holder shows up. A worker that will not stop is
    # force-killed, and the kernel releases its file handles a moment later; a connect
    # landing in that window gets "disk I/O error" from this statement rather than
    # "database is locked", so busy_timeout does not cover it. Measured on Windows over
    # rounds of start-a-worker, write, kill, connect-immediately: 5 of 15 plain
    # connects failed, 0 of 15 with the wait. Every one of those failures landed on
    # this read - never on the write, never on migrate(), never on the first read
    # afterwards - which is why the wait sits here and nowhere else.
    #
    # Deleting the -wal and -shm files instead was measured too and is worse (5 of 10
    # failed) and unsafe regardless: a WAL can hold committed transactions that SQLite
    # would otherwise recover, so removing it can lose a person's work.
    if _read_journal_mode(conn) != "wal":
        conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.row_factory = sqlite3.Row
    migrate(conn)
    conn.execute(_BEHIND_GLB)

    if private:
        for candidate in (p, pathlib.Path(f"{p}-wal"), pathlib.Path(f"{p}-shm")):
            if candidate.exists():
                candidate.chmod(0o600)
    return conn


@contextlib.contextmanager
def transaction(conn):
    """One atomic write while ordinary reads remain fresh across processes."""
    outer = not conn.in_transaction
    if outer:
        conn.execute("BEGIN IMMEDIATE")
        held, _held.events = getattr(_held, "events", None), []
    try:
        yield conn
    except BaseException:
        if outer:
            conn.execute("ROLLBACK")
            _held.events = held
        raise
    else:
        if outer:
            conn.execute("COMMIT")
            queued, _held.events = _held.events, held
            for event in queued:
                changed(*event)


COPIES = "library-before-{}.db"  # beside the library, by the version that changed it


def _keep_before(conn):
    """The library as the older nurb left it, which is the only way back: that one can't open what this one makes of it.
    The last two such copies stay. Without room for one the update goes on, because somebody still has to get at their parts."""
    from . import __version__

    file = conn.execute("PRAGMA database_list").fetchone()[2]
    if not file:
        return
    kept = pathlib.Path(file).with_name(COPIES.format(__version__))
    if kept.exists():  # begun by this version already, and cut short: the first copy is the untouched one
        return
    part = kept.with_suffix(".part")
    try:
        part.unlink(missing_ok=True)
        part.touch(mode=0o600)
        with contextlib.closing(sqlite3.connect(part)) as copy:
            conn.backup(copy)
        os.replace(part, kept)
        for old in sorted(kept.parent.glob(COPIES.format("*")), key=lambda f: f.stat().st_mtime, reverse=True)[2:]:
            old.unlink()
    except (OSError, sqlite3.Error) as why:
        print(f"no copy of the library before this update: {why}", file=sys.stderr, flush=True)
        with contextlib.suppress(OSError):
            part.unlink(missing_ok=True)


def migrate(conn):
    have = conn.execute("PRAGMA user_version").fetchone()[0]
    if have > len(MIGRATIONS):
        raise RuntimeError(
            "Your library was saved by a newer nurb. Update nurb to open it."
        )
    if 0 < have < len(MIGRATIONS):
        _keep_before(conn)
    for i, sql in enumerate(MIGRATIONS, start=1):
        if i <= have:
            continue
        if callable(sql):
            with transaction(conn):
                sql(conn)
                conn.execute(f"PRAGMA user_version = {i}")
            continue
        try:
            conn.executescript(
                f"BEGIN IMMEDIATE;\n{sql}\nPRAGMA user_version = {i};\nCOMMIT;"
            )
        except BaseException:
            if conn.in_transaction:
                conn.execute("ROLLBACK")
            raise


# Who to tell when a row lands. The serve subscribes one listener and fans the
# events out to the connected pages; nothing else in the engine listens, and nothing
# here knows what a websocket is.
listeners = []

# Events raised while an outer transaction is still open, so a listener never hears
# about a row it cannot read yet. An import wraps a project and all its parts in one
# transaction, and the nested writes announce themselves from inside it; the builder
# woke, read on its own connection, saw nothing, and the parts stayed unbuilt (#339).
_held = threading.local()


def changed(kind, row_id, project_id):
    """Announce a write, once the transaction it belongs to has committed."""
    queued = getattr(_held, "events", None)
    if queued is not None:
        if (kind, row_id, project_id) not in queued:
            queued.append((kind, row_id, project_id))
        return
    _announce(kind, row_id, project_id)


# How many changes were announced. A page that reads hears with its answer how many that read has seen, so it reads
# once for all that came together. Starting at the time keeps the numbers of a serve that started again higher.
_announced = int(time.time() * 1000)
_counting = threading.Lock()


def announced():
    return _announced


def _announce(kind, row_id, project_id):
    global _announced
    with _counting:
        _announced += 1
    for listener in list(listeners):
        # The bus is a nudge to whoever is watching, never part of the write. A serve
        # shutting down closes its loop under a build thread's feet, and a page that
        # misses an event redraws on its next read; a failed build is forever.
        with contextlib.suppress(Exception):
            listener(kind, row_id, project_id)


def new_id():
    return uuid.uuid4().hex


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def measurement_names(source):
    """Literal names read with `measured()` or `fit_steps()`, in first-use order."""
    return list(_measurement_names(source))


@functools.lru_cache(maxsize=1024)
def _measurement_names(source):
    try:
        tree = ast.parse(source or "")
    except (SyntaxError, ValueError):
        return ()

    found = []
    calls = sorted(
        (
            node
            for node in ast.walk(tree)
            if isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id in ("measured", "fit_steps")
        ),
        key=lambda node: (node.lineno, node.col_offset),
    )
    for call in calls:
        value = call.args[0] if call.args else next(
            (keyword.value for keyword in call.keywords if keyword.arg == "name"), None
        )
        if not isinstance(value, ast.Constant) or not isinstance(value.value, str):
            continue
        if value.value not in found:
            found.append(value.value)
    return tuple(found)


# A name is a label in a sidebar row, never a paragraph.
NAME_LIMIT = 100


def create_project(conn, name, printer_toml=None, folder=False, project_id=None, needs_approval=False):
    project_id = project_id or new_id()
    with transaction(conn):
        conn.execute(
            "INSERT INTO projects (id, name, printer_toml, folder, created_at) VALUES (?, ?, ?, ?, ?)",
            (project_id, name, printer_toml, int(folder), now()),
        )
        if needs_approval:
            conn.execute("UPDATE projects SET needs_approval = 1 WHERE id = ?", (project_id,))
    changed("project", project_id, project_id)
    return project_id


def promote_to_folder(conn, project_id, name):
    """Turn a one-part container into a folder the user can see, and name it.

    A container's chat has no part names on it, and in a folder an unnamed row is the
    folder's own conversation, so the turns so far are stamped with the part they were about.
    """
    name = (name or "").strip()
    if not name:
        raise ValueError("a folder needs a name")
    with transaction(conn):
        project = get_project(conn, project_id)
        if project is None:
            raise ValueError(f"no project {project_id!r}")
        conn.execute("UPDATE projects SET folder = 1, name = ? WHERE id = ?", (name, project_id))
        parts = conn.execute(
            "SELECT name FROM parts WHERE project_id = ? AND kind = 'part'", (project_id,)
        ).fetchall()
        if not project["folder"] and len(parts) == 1:
            conn.execute(
                "UPDATE messages SET part = ? WHERE project_id = ? AND part IS NULL",
                (parts[0]["name"], project_id),
            )
    changed("project", project_id, project_id)
    return name


def make_system(conn, project_id, name):
    """A new system gets its name before it has a part. What was said so far is about all of it, so it becomes the project's
    own chat, and the empty part that the first message had started goes."""
    with transaction(conn):
        empty = [row["name"] for row in parts_of(conn, project_id) if row["kind"] == "part" and row["current_revision_id"] is None]
        conn.execute("UPDATE projects SET folder = 1, name = ? WHERE id = ?", (name, project_id))
        for row in conn.execute("SELECT id, part, payload FROM messages WHERE project_id = ?", (project_id,)).fetchall():
            if row["part"] is None or row["part"] in empty:
                conn.execute("UPDATE messages SET part = NULL, payload = ? WHERE id = ?", (json.dumps({**(json.loads(row["payload"] or "{}") or {}), "scoped": True}), row["id"]))
        conn.execute("DELETE FROM parts WHERE project_id = ? AND kind = 'part' AND current_revision_id IS NULL", (project_id,))
    changed("project", project_id, project_id)
    return name


def move_part(conn, part_id, project_id):
    """Carry a part into another project. Returns the project it came from.

    Revisions follow by part_id and need no help. The turns of the transcript that were
    about this part move with it, renumbered onto the end of the target's transcript,
    because sequence_number is only unique within one project. A hidden container has one
    chat with no part names on it, so all of it goes, stamped with this part's name.

    Measurements belong to the project, so they are copied rather than moved: all of a
    hidden container's, or the ones this part reads out of a folder its siblings still use.
    A name the target already has keeps the target's number.
    """
    with transaction(conn):
        part = conn.execute(
            "SELECT p.project_id, p.name, p.kind, j.folder, r.source FROM parts p"
            " JOIN projects j ON j.id = p.project_id"
            " LEFT JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?",
            (part_id,),
        ).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        if get_project(conn, project_id) is None:
            raise ValueError(f"no project {project_id!r}")
        was = part["project_id"]
        if was == project_id:
            return was
        _refuse_taken(conn, project_id, part)
        _carry_reads(conn, was, project_id, part["source"], everything=not part["folder"])
        conn.execute(
            "UPDATE pinned_specs SET project_id=? WHERE project_id=? AND json_extract(spec,'$.part_name')=?",
            (project_id, was, part["name"]),
        )
        conn.execute("UPDATE parts SET project_id = ? WHERE id = ?", (project_id, part_id))
        last = conn.execute(
            "SELECT COALESCE(MAX(sequence_number), 0) FROM messages WHERE project_id = ?",
            (project_id,),
        ).fetchone()[0]
        mine = "" if part["folder"] else " OR part IS NULL"
        moving = conn.execute(
            f"SELECT id FROM messages WHERE project_id = ? AND (part = ?{mine}) ORDER BY sequence_number, created_at",
            (was, part["name"]),
        ).fetchall()
        for offset, row in enumerate(moving, start=1):
            conn.execute(
                "UPDATE messages SET project_id = ?, part = ?, sequence_number = ? WHERE id = ?",
                (project_id, part["name"], last + offset, row["id"]),
            )
    changed("part", part_id, project_id)
    changed("project", was, was)
    changed("project", project_id, project_id)
    return was


def move_design(conn, part_id, project_id):
    """Carry a part into another project with the parts it places and their fit tests, so that it still builds there.

    One that a design left behind places as well is copied and stays where it is too: taken away, it would break that one.
    Returns the copies, each under the id of the part it was made from.
    """
    from . import fit_tests, shared

    part = conn.execute("SELECT project_id, name FROM parts WHERE id = ?", (part_id,)).fetchone()
    if part is None:
        raise ValueError(f"no part {part_id!r}")
    if part["project_id"] == project_id:
        return {}
    rows = {row["name"]: row for row in parts_of(conn, part["project_id"]) if row["kind"] == "part"}

    def with_pieces(names):
        found, left = {}, list(names)
        while left:
            name = left.pop()
            if name in rows and name not in found:
                found[name] = True
                left += shared.placed(rows[name]["source"])
        return found

    going = with_pieces([part["name"]])
    going |= {name: True for name, row in rows.items() if fit_tests.is_coupon(row) and going.keys() & set(shared.cut(row["source"]))}
    there = {row["name"]: row for row in parts_of(conn, project_id)}
    for name in going:
        if name in there and part_names.called(there[name]).casefold() != (called := part_names.called(rows[name])).casefold():
            # Two different parts to the person, and only their files are called the same.
            with transaction(conn):
                rename_part(conn, rows[name]["id"], free_name(name, {*there, *(row["name"] for row in parts_of(conn, part["project_id"]))}), title=called)
                return move_design(conn, part_id, project_id)
    needed = with_pieces([name for name in rows if name not in going])
    copies = {}
    with transaction(conn):
        # The parts of an assembly share one conversation, and `move_part` takes along what was said about one part at a time.
        said = [row["id"] for row in conn.execute("SELECT id FROM messages WHERE project_id = ? ORDER BY sequence_number, created_at", (part["project_id"],))]
        last = conn.execute("SELECT COALESCE(MAX(sequence_number), 0) FROM messages WHERE project_id = ?", (project_id,)).fetchone()[0]
        for name in going:
            if name in needed:
                copies[rows[name]["id"]] = _copy_part(conn, rows[name], project_id)
            else:
                move_part(conn, rows[name]["id"], project_id)
        for message_id in said:
            last += conn.execute("UPDATE messages SET sequence_number = ? WHERE id = ? AND project_id = ?", (last + 1, message_id, project_id)).rowcount
    return copies


def _copy_part(conn, part, project_id):
    """The part as it is now, in another project, without its history."""
    _refuse_taken(conn, project_id, part)
    _carry_reads(conn, part["project_id"], project_id, part["source"], everything=False)
    part_id = create_part(conn, project_id, part["name"], part["source"], card_md=part["card_md"])
    conn.execute("UPDATE parts SET title = ? WHERE id = ?", (part["title"], part_id))
    if credit := origin_of(conn, part["id"]):
        add_origin(conn, part_id, dict(credit))
    return part_id


def _refuse_taken(conn, project_id, part):
    taken = conn.execute("SELECT archived, title FROM parts WHERE project_id = ? AND name = ? AND kind = ?", (project_id, part["name"], part["kind"])).fetchone()
    if taken is not None:
        what = "an archived part" if taken["archived"] else "a part"
        raise ValueError(f"that project already has {what} called {taken['title'] or part['name']}; rename one of them first")


def _carry_reads(conn, was, project_id, source, everything):
    """Take along whatever the source reads, and what the shared files it uses read."""
    for text in (source, *_carry_shared(conn, was, project_id, source)):
        for carry in (_carry_meshes, _carry_programs, _carry_measurements):
            carry(conn, was, project_id, text, everything=everything)


def _carry_shared(conn, was, project_id, source):
    """Copy the shared files a moving part imports, and those they import, because its siblings may use them too. Returns their sources."""
    from . import shared

    files = {row["name"]: row for row in parts_of(conn, was) if row["kind"] == "module"}
    there = {row["name"]: row["source"] for row in parts_of(conn, project_id) if row["kind"] == "module"}
    found, left = {}, [source]
    while left:
        for name in shared.imported(left.pop()):
            if name in files and name not in found:
                found[name] = files[name]["source"]
                left.append(found[name])
    for name, text in found.items():
        if name not in there:
            create_part(conn, project_id, name, text, kind="module")
        elif there[name] != text:
            raise ValueError(f"that project already has a different shared file called {name}, so the part would come out different there; move it somewhere else")
    return list(found.values())


def _carry_measurements(conn, was, project_id, source, everything):
    """Copy a hidden container's measurements, or the ones this part reads out of a folder."""
    reads = measurement_names(source)
    for row in measurements_of(conn, was):
        if not everything and row["name"] not in reads:
            continue
        conn.execute(
            "INSERT OR IGNORE INTO measurements"
            " (id, project_id, name, value, unit, how, provisional, value_changed_at, fit_family, fit_axis, fit_origin)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (new_id(), project_id, row["name"], row["value"], row["unit"], row["how"],
             row["provisional"], row["value_changed_at"], row["fit_family"], row["fit_axis"], row["fit_origin"]),
        )


def _carry_meshes(conn, was, project_id, source, everything):
    """Copy the kept meshes, scans and artwork a moving part opens, so it still builds where it lands.

    Like measurements: all of a hidden container's, or the ones this part names out of
    a folder its siblings still use. A copy, because a sibling may open the same file.
    A different file already kept under the name, in any case, stops the move rather
    than letting the part open the wrong triangles in its new home.
    """
    rows = conn.execute(
        "SELECT path, content FROM project_files WHERE project_id = ?"
        " AND (path LIKE 'meshes/%' OR path LIKE 'objects/%' OR path LIKE 'artwork/%')", (was,)
    ).fetchall()
    # A scan is read by name, scanned("phone"), not by its path, and so is artwork.
    scans = {
        f"objects/{name}{kind}"
        for name in re.findall(r"""scanned\(\s*["']([a-z][a-z0-9_]*)["']""", source or "")
        for kind in (".stl", ".step")
    }
    scans |= {
        f"artwork/{name}.{kind}"
        for name in re.findall(r"""artwork\([^"']*?["']([a-z][a-z0-9_]*)["']""", source or "")
        for kind in ("svg", "png")
    }
    for row in rows:
        if not everything and row["path"] not in (source or "") and row["path"] not in scans:
            continue
        there = conn.execute(
            "SELECT path, content FROM project_files WHERE project_id = ? AND lower(path) = lower(?)",
            (project_id, row["path"]),
        ).fetchone()
        if there is None:
            add_project_file(conn, project_id, row["path"], row["content"])
        elif there["content"] != row["content"]:
            raise ValueError(
                f"that project already keeps a different {there['path']}; attach the file again "
                "there under another name, or move the part somewhere else"
            )


def _carry_programs(conn, was, project_id, source, everything):
    """Take the programs of a moving part along. A hidden container's go with their history, since nobody can open
    it again; out of a folder it is a copy of the ones the part puts on its boards, which a sibling may use too."""
    mine = {row["name"]: row for row in programs_of(conn, was)}
    if everything:
        mine |= {row["name"]: row for row in programs_of(conn, was, hidden=True)}
    else:
        wanted = programs.needed(source, {name: row["source"] for name, row in mine.items()})
        mine = {name: mine[name] for name in wanted}
    there = {row["name"]: row["source"] for row in programs_of(conn, project_id)}
    for name, row in mine.items():
        if name in there:
            if there[name] != row["source"]:
                raise ValueError(f"that project already has a different program called {name}; change the name of one of them first")
        elif everything:
            conn.execute("UPDATE parts SET project_id = ? WHERE id = ?", (project_id, row["id"]))
        else:
            create_part(conn, project_id, name, row["source"], kind=CODE_KIND, note=CAME_IN if came_in(conn, row["id"]) else None)


def _check_name(name, kind):
    if kind == CODE_KIND:
        if problem := programs.name_problem(name):
            raise ValueError(problem)
    ok = PART_NAME.match(name) if kind == "part" else str(name).isidentifier()
    if not ok or not portable_component(name):
        raise ValueError(f"not a part name: {name!r}")


def create_part(conn, project_id, name, source, card_md=None, kind="part", note=None):
    _check_name(name, kind)
    part_id, revision_id, stamp = new_id(), new_id(), now()
    with transaction(conn):
        conn.execute(
            "INSERT INTO parts (id, project_id, name, kind, title, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (part_id, project_id, name, kind, part_names.given(source) if kind == "part" else None, stamp),
        )
        conn.execute(
            "INSERT INTO part_revisions (id, part_id, source, card_md, note, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (revision_id, part_id, source, card_md, note, stamp),
        )
        conn.execute(
            "UPDATE parts SET current_revision_id = ? WHERE id = ?", (revision_id, part_id)
        )
        if kind == "part":
            _fold_container(conn, project_id)
            _name_after_design(conn, project_id, name, source)
    changed("part", part_id, project_id)
    return part_id


def folder_name(names):
    """What a set of parts is called together: the words their names share ("vise_body",
    "vise_jaw" is "Vise"), or the first part's name when they share none."""
    words = [name.split("_") for name in names]
    shared = []
    for column in zip(*words):
        if len(set(column)) > 1:
            break
        shared.append(column[0])
    spoken = " ".join(shared or words[0])
    return spoken[:1].upper() + spoken[1:]


def _fold_container(conn, project_id):
    """A hidden container holds one part. When a second lands in it, the agent is
    building a set, so the container becomes a folder the library shows, named for
    the set rather than by its placeholder. Its conversation was opened from the first
    part and is reopened from there, so its turns take that part's name: left unnamed,
    they would become the folder's own chat, which the person never opened."""
    if conn.execute("SELECT folder FROM projects WHERE id = ?", (project_id,)).fetchone()[0]:
        return
    names = [
        row[0]
        for row in conn.execute(
            "SELECT name FROM parts WHERE project_id = ? AND kind = 'part' ORDER BY created_at",
            (project_id,),
        )
    ]
    if len(names) > 1:
        conn.execute(
            "UPDATE projects SET folder = 1, name = ? WHERE id = ?", (folder_name(names), project_id)
        )
        conn.execute(
            "UPDATE messages SET part = ? WHERE project_id = ? AND part IS NULL", (names[0], project_id)
        )
        changed("project", project_id, project_id)


def _name_after_design(conn, project_id, name, source, was=""):
    """A project nurb named after its first pieces ("Basil base") takes the name of the design that places them
    ("Basil waterer"), which an agent writes last. Only as that design arrives, so a name somebody gives it later stays."""
    if "@assembly" not in (source or "") or "@assembly" in (was or ""):
        return
    from . import shared

    row = conn.execute("SELECT folder, name FROM projects WHERE id = ?", (project_id,)).fetchone()
    used = shared.placed(source)
    if not row["folder"] or not used:
        return
    first = [r[0] for r in conn.execute("SELECT name FROM parts WHERE project_id = ? AND kind = 'part' ORDER BY created_at LIMIT 2", (project_id,))]
    if row["name"] in {folder_name(first), *(folder_name([one]) for one in used)}:
        conn.execute("UPDATE projects SET name = ? WHERE id = ?", (folder_name([name]), project_id))
        changed("project", project_id, project_id)


# A part the person has started describing, before any agent has written it.
DRAFT_NAME = "new_part"
DRAFT_NAMES = re.compile(rf"^{DRAFT_NAME}(_\d+)?\Z")
DRAFT_TITLE_WORDS = 8


def draft_title(text):
    """The first words a person typed about a part, which name its card until it has a name."""
    words = (text or "").split()
    if not words:
        return None
    title = " ".join(words[:DRAFT_TITLE_WORDS])
    if len(words) > DRAFT_TITLE_WORDS:
        title = title.rstrip(",.;:!?") + "…"
    return title[:NAME_LIMIT]


def create_draft_part(conn, project_id, title=None, *, part_id=None):
    """A part with no revision yet, so it is in the library from the first prompt.
    Returns (part_id, name)."""
    part_id = part_id or new_id()
    with transaction(conn):
        # A deleted part's turns stay behind under its name, and a draft that took
        # the name would open on someone else's conversation.
        taken = {
            row[0]
            for row in conn.execute(
                "SELECT name FROM parts WHERE project_id = ?"
                " UNION SELECT part FROM messages WHERE project_id = ? AND part IS NOT NULL",
                (project_id, project_id),
            )
        }
        # A random number rather than the next free one: two computers syncing a folder
        # would each start at new_part, and the turns of one would land in the other's.
        name = None
        while name is None or name in taken:
            name = f"{DRAFT_NAME}_{random.randrange(10**6)}"
        conn.execute(
            "INSERT INTO parts (id, project_id, name, kind, title, created_at) VALUES (?, ?, ?, 'part', ?, ?)",
            (part_id, project_id, name, title, now()),
        )
    changed("part", part_id, project_id)
    return part_id, name


def title_draft(conn, project_id, part, title):
    """A short name for a draft, from a quick model, in place of its prompt's opening
    words. Only while it is still a draft: once the agent writes it, its own name wins.
    `part` is the draft's name in a folder; None means the project's newest draft."""
    title = (title or "").strip()[:NAME_LIMIT]
    if not title:
        return False
    with transaction(conn):
        row = (
            conn.execute(
                "SELECT * FROM parts WHERE project_id = ? AND name = ? AND kind = 'part'"
                " AND current_revision_id IS NULL",
                (project_id, part),
            ).fetchone()
            if part
            else draft_of(conn, project_id)
        )
        if row is None or not DRAFT_NAMES.match(row["name"]):
            return False
        conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, row["id"]))
    changed("part", row["id"], project_id)
    return True


# Set while the library's agent has a call running. Its turn is a copy in the chat of the
# part it is about, and the turn of an agent in the project itself never is.
library_call = contextvars.ContextVar("library_call", default=False)


def asked(conn, project_id):
    """The message this project's running turn answers: what the person last said here."""
    return conn.execute(
        "SELECT *, json_extract(payload, '$.scoped') AS scoped FROM messages"
        " WHERE project_id = ? AND role = 'user' AND (? OR json_extract(payload, '$.from_library') IS NULL)"
        " ORDER BY sequence_number DESC LIMIT 1",
        (project_id, library_call.get()),
    ).fetchone()


def active_chat(conn, project_id):
    """One desktop turn runs at a time per project. Its tools belong to the chat that asked, even when they write a sibling."""
    row = asked(conn, project_id)
    return row if row and row["scoped"] else None


def chat_for_undo(conn, project_id, chat=None):
    """Where a line with Undo goes when a change was for several parts: the part whose chat it is, or None for the project's own. `chat` is the
    one it was asked in, else it's the one that asked last. The chat of a part that is gone is closed, and nobody would see Undo there."""
    chat = chat or active_chat(conn, project_id)
    there = chat and any(row["name"] == chat["part"] and row["kind"] == "part" and not row["archived"] for row in parts_of(conn, project_id))
    return chat["part"] if there else None


def draft_of(conn, project_id):
    """The project's newest part with no source yet, or None. An older draft is one the
    person walked away from; the newest is the one being described now."""
    return conn.execute(
        "SELECT * FROM parts WHERE project_id = ? AND kind = 'part' AND archived = 0 AND current_revision_id IS NULL"
        " ORDER BY created_at DESC LIMIT 1",
        (project_id,),
    ).fetchone()


def adopt_draft(conn, part_id, name, source, note=None):
    """An agent's first source for a draft, under the name the agent chose. The id stays,
    so the card and the open workspace keep the part, and the conversation follows the
    name. The opening words of the prompt give way to the agent's name; a title the
    person typed stays."""
    with transaction(conn):
        row = conn.execute(
            "SELECT p.project_id, p.name, j.folder FROM parts p JOIN projects j ON j.id = p.project_id"
            " WHERE p.id = ?",
            (part_id,),
        ).fetchone()
        if row is None:
            raise ValueError(f"no part {part_id!r}")
        if DRAFT_NAMES.match(row["name"]):
            conn.execute("UPDATE parts SET title = NULL WHERE id = ?", (part_id,))
        if row["folder"] and not conn.execute(
            "SELECT 1 FROM messages WHERE project_id = ? AND part = ? AND json_extract(payload, '$.scoped') = 1",
            (row["project_id"], row["name"]),
        ).fetchone():
            # The steps the agent took before it named the part (reading the guide,
            # pinning the plan) carry no part name, and in a folder an unnamed row is
            # the folder's own conversation. They are this part's, from its first prompt on.
            conn.execute(
                "UPDATE messages SET part = ? WHERE project_id = ? AND part IS NULL"
                " AND json_extract(payload, '$.scoped') IS NOT 1 AND sequence_number >"
                " (SELECT MIN(sequence_number) FROM messages WHERE project_id = ? AND part = ?)",
                (row["name"], row["project_id"], row["project_id"], row["name"]),
            )
        rename_part(conn, part_id, name)
        add_revision(conn, part_id, source, note=note)


def add_revision(conn, part_id, source, card_md=None, note=None):
    revision_id = new_id()
    with transaction(conn):
        row = conn.execute(
            "SELECT p.project_id, p.current_revision_id, p.name, p.kind, p.title, r.source FROM parts p"
            " LEFT JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?", (part_id,)
        ).fetchone()
        if row is None:
            raise ValueError(f"no part {part_id!r}")
        if row["kind"] == "part":
            _name_after_design(conn, row["project_id"], row["name"], source, row["source"])
            was, title = part_names.given(row["source"]), part_names.given(source)
            if title != was and row["title"] in (None, was):  # one that a person typed stays
                conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, part_id))
        conn.execute(
            "INSERT INTO part_revisions (id, part_id, source, card_md, parent_id, note, created_at)"
            " VALUES (?, ?, ?, ?, ?, ?, ?)",
            (revision_id, part_id, source, card_md, row["current_revision_id"], note, now()),
        )
        conn.execute(
            "UPDATE parts SET current_revision_id = ? WHERE id = ?", (revision_id, part_id)
        )
    changed("part", part_id, row["project_id"])
    return revision_id


def params_of(conn, part_id):
    """The part's parameter rows, from the newest build that reported any.

    A build that raised before the signature was read stores none, so without the
    fallback one failed edit takes the whole parameter panel away and every later
    slider move is refused with "build it once first" about a part built all day.
    """
    row = conn.execute(
        "SELECT b.params FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
        " WHERE r.part_id = ? AND b.params != '[]' ORDER BY b.started_at DESC LIMIT 1",
        (part_id,),
    ).fetchone()
    return json.loads(row["params"]) if row is not None else []


def edit_card(conn, part_id, change, note=None, own=False):
    """Write the card as `change(card_md)` gives it back, as a new revision, so the history has it. Returns its id.

    The design is the same, so its last builds come along: nothing is out of date, no price has to be asked for
    again, and the page stays on the sizes it was on. A card that comes back as it was writes nothing. With `own`, the page
    goes to the part's own sizes instead, as the ones it was on are gone.
    """
    with transaction(conn):
        row = conn.execute(
            "SELECT p.current_revision_id, r.source, r.card_md FROM parts p"
            " JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?",
            (part_id,),
        ).fetchone()
        if row is None:
            raise ValueError(f"no part {part_id!r}")
        card_md = change(row["card_md"])
        if card_md == row["card_md"]:
            return row["current_revision_id"]
        revision_id = add_revision(conn, part_id, row["source"], card_md=card_md, note=note)
        _carry_builds(conn, row["current_revision_id"], revision_id, own)
    return revision_id


def _carry_builds(conn, was, revision_id, only_own=False):
    """Give a revision that changes no shape the build before it at the design's own sizes, and the newest one."""
    own = conn.execute(_SHOWN_RUN.format(columns="id, started_at, finished_at", revision="?"), (was,)).fetchone()
    newest = conn.execute(
        "SELECT id, started_at, finished_at FROM build_runs WHERE revision_id = ? ORDER BY started_at DESC LIMIT 1", (was,)
    ).fetchone()
    runs = [run for run in (own, newest) if run is not None]
    if own is not None and (only_own or own["id"] == newest["id"]):
        runs.pop()
    columns = [r["name"] for r in conn.execute("PRAGMA table_info(build_runs)")]
    kept = ", ".join(c for c in columns if c not in ("id", "revision_id", "started_at", "finished_at"))
    # Older than any build that starts from here on, also on a clock with coarse ticks.
    at = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(microseconds=len(runs))
    for run in runs:
        ran = _when(run["finished_at"] or run["started_at"]) - _when(run["started_at"])
        conn.execute(
            f"INSERT INTO build_runs (id, revision_id, started_at, finished_at, {kept})"
            f" SELECT ?, ?, ?, ?, {kept} FROM build_runs WHERE id = ?",
            (new_id(), revision_id, at.isoformat(timespec="microseconds"), (at + ran).isoformat(timespec="microseconds"), run["id"]),
        )
        at += datetime.timedelta(microseconds=1)


_when = datetime.datetime.fromisoformat


def set_run_result(conn, run_id, column, payload):
    """Store a print result on the build it came from."""
    if column not in RUN_RESULTS:
        raise ValueError(f"a run carries {' and '.join(RUN_RESULTS)}, not {column!r}")
    with transaction(conn):
        row = conn.execute(
            "SELECT p.project_id AS project_id FROM build_runs b"
            " JOIN part_revisions r ON r.id = b.revision_id"
            " JOIN parts p ON p.id = r.part_id WHERE b.id = ?",
            (run_id,),
        ).fetchone()
        if row is None:
            raise ValueError(f"no build run {run_id!r}")
        conn.execute(
            f"UPDATE build_runs SET {column} = ? WHERE id = ?", (json.dumps(payload), run_id)
        )
    changed("build", run_id, row["project_id"])


def delete_project(conn, project_id):
    """Remove a project and everything under it; every child table cascades."""
    with transaction(conn):
        removed = conn.execute("DELETE FROM projects WHERE id = ?", (project_id,)).rowcount
    if not removed:
        raise ValueError(f"no project {project_id!r}")
    changed("project", project_id, project_id)


def archive_part(conn, part_id, archived=True):
    """Hide a part without deleting it, or bring it back. Returns (project_id, archived)."""
    flag = bool(archived)
    with transaction(conn):
        row = conn.execute(
            "SELECT project_id FROM parts WHERE id = ? AND kind = 'part'",
            (part_id,),
        ).fetchone()
        if row is None:
            raise ValueError(f"no part {part_id!r}")
        project_id = row["project_id"]
        conn.execute("UPDATE parts SET archived = ? WHERE id = ?", (int(flag), part_id))
    changed("part", part_id, project_id)
    changed("project", project_id, project_id)
    return project_id, flag


def delete_part(conn, part_id):
    """Remove a part and every revision under it. The last part in a hidden container
    takes the container with it, because an empty container has nothing left to show.
    Count the siblings: nothing stops an agent writing a second part into a container.
    Returns (project_id, whether the whole project went)."""
    with transaction(conn):
        row = conn.execute(
            "SELECT p.project_id, j.folder,"
            " (SELECT COUNT(*) FROM parts s WHERE s.project_id = p.project_id"
            "  AND s.kind = 'part' AND s.id != p.id) AS siblings"
            " FROM parts p JOIN projects j ON j.id = p.project_id WHERE p.id = ?",
            (part_id,),
        ).fetchone()
        if row is None:
            raise ValueError(f"no part {part_id!r}")
        project_id = row["project_id"]
        whole = not row["folder"] and not row["siblings"]
        if whole:
            conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        else:
            conn.execute(
                "DELETE FROM pinned_specs WHERE project_id=? AND json_extract(spec,'$.part_name')="
                "(SELECT name FROM parts WHERE id=? AND kind='part')", (project_id, part_id),
            )
            conn.execute("DELETE FROM parts WHERE id = ?", (part_id,))
    if whole:
        changed("project", project_id, project_id)
    else:
        changed("part", part_id, project_id)
    return project_id, whole


def rename_project(conn, project_id, name):
    """Call a project something else. The name is a label, so nothing on disk moves."""
    name = (name or "").strip()
    if not name:
        raise ValueError("a project needs a name")
    with transaction(conn):
        updated = conn.execute(
            "UPDATE projects SET name = ? WHERE id = ?", (name, project_id)
        ).rowcount
    if not updated:
        raise ValueError(f"no project {project_id!r}")
    changed("project", project_id, project_id)
    return name


def part_name_from(text):
    """What a person typed, as a part name: "Bench Hook" is bench_hook."""
    return re.sub(r"[^a-z0-9]+", "_", (text or "").strip().lower()).strip("_")


def rename_function(source, old, new):
    """The source with the function called `old` renamed to `new`, its first definition only."""
    return re.sub(rf"^def {re.escape(old)}\(", f"def {new}(", source, count=1, flags=re.M)


def _rewire_uses(source, names):
    """The source with every use("old") or cut_from("old", ...) for an old name in
    `names` saying its new name.

    One pass over the source, so a swap (a to b while b goes to a) cannot rewrite a
    name it has just written. use() opens parts/{name}.py and accepts dashes for
    underscores, so either spelling is matched.
    """
    if not names:
        return source
    spelled = "|".join(re.escape(old).replace("_", "[_-]") for old in names)
    called = re.compile(rf"""\b(use|cut_from)\(\s*(["'])({spelled})\2""")
    return called.sub(lambda m: f"{m[1]}({m[2]}{names[m[3].replace('-', '_')]}{m[2]}", source)


def rename_part(conn, part_id, name, title=None):
    """Call a part something else. The title is what a person typed and is saved as is;
    the name is its file's name, so when it changes the transcript's turns follow it, and
    the function that carries @part takes the name in a new revision, so the source an
    agent reads agrees with the part it opened."""
    if not PART_NAME.match(name or "") or not portable_component(name):
        raise ValueError(f"{name or 'that'} can't be a part name: start with a letter, then use letters, numbers and underscores")
    with transaction(conn):
        part = conn.execute("SELECT project_id, name, kind FROM parts WHERE id = ?", (part_id,)).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        old = part["name"]
        if title is not None:
            conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title.strip() or None, part_id))
        if old == name:
            changed("part", part_id, part["project_id"])
            return name
        taken = conn.execute(
            "SELECT archived FROM parts WHERE project_id = ? AND name = ? AND kind = ?",
            (part["project_id"], name, part["kind"]),
        ).fetchone()
        if taken:
            what = "an archived part" if taken["archived"] else "a part"
            raise ValueError(f"this project already has {what} called {name}")
        if part["kind"] == "part":
            conn.execute(
                "UPDATE pinned_specs SET spec=json_set(spec,'$.part_name',?)"
                " WHERE project_id=? AND json_extract(spec,'$.part_name')=?",
                (name, part["project_id"], old),
            )
        conn.execute("UPDATE parts SET name = ? WHERE id = ?", (name, part_id))
        conn.execute(
            "UPDATE messages SET part = ? WHERE project_id = ? AND part = ?", (name, part["project_id"], old)
        )
        current = conn.execute(
            "SELECT part_revisions.source, part_revisions.card_md FROM parts"
            " JOIN part_revisions ON part_revisions.id = parts.current_revision_id WHERE parts.id = ?",
            (part_id,),
        ).fetchone()
    source = current["source"] if current else None
    renamed = rename_function(source or "", old, name)
    if source and renamed != source:
        add_revision(conn, part_id, renamed, card_md=current["card_md"], note=f"Renamed from {old}")
    else:
        changed("part", part_id, part["project_id"])
    # A caller still saying the old name would stop building.
    for row in parts_of(conn, part["project_id"]):
        if row["id"] == part_id or not row["source"]:
            continue
        rewired = _rewire_uses(row["source"], {old: name})
        if rewired != row["source"]:
            add_revision(conn, row["id"], rewired, card_md=row["card_md"], note=f"{old} renamed to {name}")
    return name


def free_name(base, taken):
    name, n = base, 1
    while name in taken:
        n += 1
        name = f"{base}_{n}"
    return name


def call_part(conn, part_id, words):
    """Call a part what a person typed, in any language. Its file takes a plain name from that, and keeps the one it has when there is none in it.
    Returns the file's name."""
    words = " ".join((words or "").split())
    if not words:
        raise ValueError("A part needs a name.")
    if len(words) > NAME_LIMIT:
        raise ValueError(f"That name is too long. Use at most {NAME_LIMIT} characters.")
    with transaction(conn):
        part = conn.execute(
            "SELECT p.project_id, p.name, r.source FROM parts p LEFT JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?", (part_id,)
        ).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        others = conn.execute("SELECT name, title, kind, archived FROM parts WHERE project_id = ? AND id != ?", (part["project_id"], part_id)).fetchall()
        for one in others:
            if one["kind"] == "part" and part_names.called(one).casefold() == words.casefold():
                raise ValueError(f"This project already has {'an archived part' if one['archived'] else 'a part'} called {words}.")
        base = part_names.file_name(words)
        if base is None:
            # The agent's first write takes the title off a part that still has a placeholder's name.
            base = "my_part" if DRAFT_NAMES.match(part["name"]) else part["name"]
        # What its own code calls is as good as taken: a part called "Hinge" can have a hinge() in it.
        taken = {one["name"] for one in others} | set(re.findall(r"\b([a-z]\w*)\s*\(", part["source"] or "")) - {part["name"]}
        return rename_part(conn, part_id, free_name(base, taken), title=words)


def part_called(conn, project_id, words):
    """The file's name of the part that a person sees under these words, or None."""
    return next((row["name"] for row in parts_of(conn, project_id) if row["kind"] == "part" and part_names.called(row).casefold() == words.strip().casefold()), None)


def renamed_to(conn, project_id, name, within=datetime.timedelta(minutes=15)):
    """What the part called `name` a moment ago is called now, or None.

    A rename can land while an agent is mid-turn and still saying the old name. The window
    frees the name again, so a new part can have it once no turn could still mean the old one.
    """
    since = (datetime.datetime.now(datetime.timezone.utc) - within).isoformat()
    row = conn.execute(
        "SELECT p.name FROM part_revisions r JOIN parts p ON p.id = r.part_id"
        " WHERE p.project_id = ? AND r.note = ? AND r.created_at > ?"
        " AND NOT EXISTS (SELECT 1 FROM parts s WHERE s.project_id = ? AND s.name = ?)"
        " ORDER BY r.created_at DESC LIMIT 1",
        (project_id, f"Renamed from {name}", since, project_id, name),
    ).fetchone()
    return row["name"] if row else None


def set_printer(conn, project_id, printer_toml):
    """Return whether a provisional fit was reset along with the printer."""
    from . import fit_tests

    with transaction(conn):
        updated = conn.execute(
            "UPDATE projects SET printer_toml = ? WHERE id = ?", (printer_toml, project_id)
        ).rowcount
        reset = fit_tests.reset_suggestions(conn, project_id, printer_toml)
        # A stored print time was priced for the old choice, and a number that outlived
        # its settings is worse than none: the row prices again instead.
        conn.execute(
            "UPDATE build_runs SET slice = NULL WHERE slice IS NOT NULL AND revision_id IN"
            " (SELECT r.id FROM part_revisions r JOIN parts p ON p.id = r.part_id WHERE p.project_id = ?)",
            (project_id,),
        )
    if not updated:
        raise ValueError(f"no project {project_id!r}")
    changed("project", project_id, project_id)
    return reset


def plate_of(conn, project_id):
    """The folder's plate settings: {"parts": {row key: {"count", "on"}}, "split", "finer", "declined"}, a
    row key being a part id, or a part id, a slash and a variant (`plate.key`). A part
    with no entry goes on the plate once at its defaults."""
    row = conn.execute("SELECT plate FROM projects WHERE id = ?", (project_id,)).fetchone()
    if row is None:
        raise ValueError(f"no project {project_id!r}")
    saved = json.loads(row["plate"]) if row["plate"] else {}
    return {"parts": saved.get("parts", {}), "split": bool(saved.get("split", False)), "finer": bool(saved.get("finer", False)), "declined": bool(saved.get("declined", False))}


def set_plate(conn, project_id, plate):
    with transaction(conn):
        updated = conn.execute(
            "UPDATE projects SET plate = ? WHERE id = ?", (json.dumps(plate), project_id)
        ).rowcount
    if not updated:
        raise ValueError(f"no project {project_id!r}")
    changed("project", project_id, project_id)


def set_measurement(conn, project_id, name, value, how, unit="mm", provisional=False, *, fit_family=None, fit_axis=None):
    # Only a physical change dates the value. Any explicit edit supersedes an offer.
    with transaction(conn):
        conn.execute("""
            INSERT INTO measurements
                (id, project_id, name, value, unit, how, provisional, value_changed_at, fit_family, fit_axis)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(project_id, name) DO UPDATE SET
                value = excluded.value, unit = excluded.unit, how = excluded.how, provisional = excluded.provisional,
                fit_family = excluded.fit_family, fit_axis = excluded.fit_axis, fit_origin = NULL,
                value_changed_at = CASE WHEN value != excluded.value OR unit != excluded.unit
                                        THEN excluded.value_changed_at ELSE value_changed_at END
        """, (new_id(), project_id, name, float(value), unit, how, int(provisional), now(), fit_family, fit_axis))
    changed("project", project_id, project_id)


def set_label(conn, part_id, name, point, normal, role=None):
    """Put a label on a spot, or move the one of that name there."""
    name = (name or "").strip()
    if not name:
        raise ValueError("a label needs a name")
    if len(name) > NAME_LIMIT:
        raise ValueError(f"a label's name is at most {NAME_LIMIT} characters")
    point = [float(v) for v in point]
    normal = [float(v) for v in normal]
    if len(point) != 3 or len(normal) != 3 or not all(math.isfinite(v) for v in (*point, *normal)):
        raise ValueError("a label needs a finite point and normal")
    with transaction(conn):
        part = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        conn.execute(
            "INSERT INTO labels (id, part_id, name, x, y, z, nx, ny, nz, created_at, role)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            " ON CONFLICT (part_id, name) DO UPDATE SET"
            " x = excluded.x, y = excluded.y, z = excluded.z,"
            " nx = excluded.nx, ny = excluded.ny, nz = excluded.nz, role = excluded.role",
            (new_id(), part_id, name, *point, *normal, now(), json.dumps(role) if role else None),
        )
    changed("part", part_id, part["project_id"])
    return name


def rename_label(conn, part_id, name, to):
    to = (to or "").strip()
    if not to:
        raise ValueError("a label needs a name")
    if len(to) > NAME_LIMIT:
        raise ValueError(f"a label's name is at most {NAME_LIMIT} characters")
    with transaction(conn):
        part = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        if to != name and conn.execute(
            "SELECT 1 FROM labels WHERE part_id = ? AND name = ?", (part_id, to)
        ).fetchone():
            raise ValueError(f"this part already has a label called {to}")
        updated = conn.execute(
            "UPDATE labels SET name = ? WHERE part_id = ? AND name = ?", (to, part_id, name)
        ).rowcount
    if not updated:
        raise ValueError(f"no label called {name}")
    changed("part", part_id, part["project_id"])
    return to


def delete_label(conn, part_id, name):
    with transaction(conn):
        part = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        removed = conn.execute(
            "DELETE FROM labels WHERE part_id = ? AND name = ?", (part_id, name)
        ).rowcount
    if not removed:
        raise ValueError(f"no label called {name}")
    changed("part", part_id, part["project_id"])


def labels_of(conn, part_id):
    return conn.execute(
        "SELECT * FROM labels WHERE part_id = ? ORDER BY created_at, name", (part_id,)
    ).fetchall()


# How many views an agent may keep on one part, and how many a part holds in all.
AGENT_VIEWS = 3
VIEWS = 12


def views_of(conn, part_id):
    """A part's saved views, oldest first."""
    return [
        {"name": r["name"], "at": [r["x"], r["y"], r["z"]], "from": [r["dx"], r["dy"], r["dz"]], "across": r["across"], "by": r["by"]}
        for r in conn.execute("SELECT * FROM views WHERE part_id = ? ORDER BY created_at, name", (part_id,))
    ]


def save_view(conn, part_id, name, at, way, across, by):
    """Keep a camera view under a name, or point the view of that name somewhere else.
    `by` is "agent" or "person". An agent never changes a view a person saved."""
    name = (name or "").strip()
    if not name:
        raise ValueError("a view needs a name")
    if len(name) > NAME_LIMIT:
        raise ValueError(f"a view's name is at most {NAME_LIMIT} characters")
    at, way, across = [float(v) for v in at], [float(v) for v in way], float(across)
    if len(at) != 3 or len(way) != 3 or not all(math.isfinite(v) for v in (*at, *way, across)):
        raise ValueError("a view needs a spot and a direction, three finite numbers each")
    if math.hypot(*way) < 1e-6:
        raise ValueError("the direction to the camera cannot be zero")
    if not 1 <= across <= 5000:
        raise ValueError("a view spans 1 to 5000 mm")
    with transaction(conn):
        part = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
        if part is None:
            raise ValueError(f"no part {part_id!r}")
        views = views_of(conn, part_id)
        was = next((v for v in views if v["name"] == name), None)
        if by == "agent" and was and was["by"] != "agent":
            raise ValueError(f"the person saved a view called {name}; give yours another name")
        if not was and by == "agent" and sum(v["by"] == "agent" for v in views) >= AGENT_VIEWS:
            raise ValueError(f"you can keep {AGENT_VIEWS} views on a part; delete one first or reuse its name")
        if not was and len(views) >= VIEWS:
            raise ValueError(f"a part holds {VIEWS} views; remove one first")
        conn.execute(
            "INSERT INTO views (id, part_id, name, x, y, z, dx, dy, dz, across, by, created_at)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            " ON CONFLICT (part_id, name) DO UPDATE SET"
            " x = excluded.x, y = excluded.y, z = excluded.z, dx = excluded.dx, dy = excluded.dy, dz = excluded.dz,"
            " across = excluded.across, by = excluded.by",
            (new_id(), part_id, name, *at, *way, across, by, now()),
        )
    changed("part", part_id, part["project_id"])


def delete_view(conn, part_id, name, by):
    with transaction(conn):
        found = conn.execute(
            "SELECT views.by, parts.project_id FROM views JOIN parts ON parts.id = part_id WHERE part_id = ? AND views.name = ?",
            (part_id, name),
        ).fetchone()
        if found is None:
            raise ValueError(f"no view called {name}")
        if by == "agent" and found["by"] != "agent":
            raise ValueError(f"the person saved {name}, so only they can remove it")
        conn.execute("DELETE FROM views WHERE part_id = ? AND name = ?", (part_id, name))
    changed("part", part_id, found["project_id"])


def add_origin(conn, part_id, source):
    """Remember what this part was opened from: `host` and `id`, which mean nothing without each other, and as far as
    it's known `version`, `title`, `name` (who made it) and `license`. All of it is somebody else's words."""

    def said(key):
        value = source.get(key)
        return " ".join(value.split())[:NAME_LIMIT] or None if isinstance(value, str) else None

    if not said("host") or not said("id"):
        return
    version = source.get("version")
    with transaction(conn):
        conn.execute(
            "INSERT INTO origins (part_id, host, source_id, version, title, name, license, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (part_id, said("host"), said("id"), version if type(version) is int and 0 < version < 2**31 else None,
             said("title"), said("name"), said("license"), now()),
        )


def origin_of(conn, part_id):
    """What to credit for this part, or None."""
    return conn.execute("SELECT host, source_id AS id, version, title, name, license FROM origins WHERE part_id = ?", (part_id,)).fetchone()


def publication_of(conn, part_id, host):
    """The id of the project this design is on that host, or None."""
    row = conn.execute("SELECT project FROM publications WHERE part_id = ? AND host = ?", (part_id, host)).fetchone()
    return row["project"] if row else None


def published_parts(conn):
    """The ids of the designs that have a page on nurb.app, as far as this library knows without asking there."""
    return {row["part_id"] for row in conn.execute("SELECT part_id FROM publications")}


def set_publication(conn, part_id, host, project):
    if publication_of(conn, part_id, host) == project:
        return
    with transaction(conn):
        conn.execute(
            "INSERT INTO publications (id, part_id, host, project) VALUES (?, ?, ?, ?)"
            " ON CONFLICT (id) DO UPDATE SET project = excluded.project",
            (f"{part_id} {host}", part_id, host, project),
        )


def drop_publication(conn, part_id, host):
    with transaction(conn):
        conn.execute("DELETE FROM publications WHERE part_id = ? AND host = ?", (part_id, host))


def press_of(conn, part_id, host, mark, after, new):
    """The key of the press that sends this list, `new` when it is another list than the one last sent."""
    row = conn.execute("SELECT * FROM publish_presses WHERE part_id = ? AND host = ?", (part_id, host)).fetchone()
    if row is not None and (row["mark"], row["after"]) == (mark, after):
        return row["key"]
    with transaction(conn):
        conn.execute("INSERT OR REPLACE INTO publish_presses (part_id, host, key, mark, after) VALUES (?, ?, ?, ?, ?)", (part_id, host, new, mark, after))
    return new


def end_press(conn, part_id, host):
    with transaction(conn):
        conn.execute("DELETE FROM publish_presses WHERE part_id = ? AND host = ?", (part_id, host))


# What `projects.needs_approval` holds: 0 for a project that never asks, 1 for one that waits for the person's yes, and this for
# somebody else's that they opened with one click. It asks as well as soon as there are no walls around its build.
ONLY_BEHIND_WALLS = 2


def open_behind_walls(conn, project_id):
    """Somebody else's project that builds without a question as long as there are walls."""
    with transaction(conn):
        conn.execute("UPDATE projects SET needs_approval = ? WHERE id = ?", (ONLY_BEHIND_WALLS, project_id))
    changed("project", project_id, project_id)


def approve_project(conn, project_id):
    """The person said to build this project's code, so nothing asks again."""
    with transaction(conn):
        conn.execute("UPDATE projects SET needs_approval = 0 WHERE id = ?", (project_id,))
    changed("project", project_id, project_id)


def get_project(conn, project_id):
    if project_id == LIBRARY_CHAT:
        return None
    return conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()


_CURRENT = (
    "SELECT p.*, r.source AS source, r.card_md AS card_md"
    " FROM parts p LEFT JOIN part_revisions r ON r.id = p.current_revision_id"
    " WHERE p.project_id = ? AND p.kind {} ? ORDER BY p.name"
)


def parts_of(conn, project_id):
    """The project's parts and shared files: all that a build reads. Never its programs, so nothing
    that builds, checks or lists designs can meet one. Those are `programs_of`."""
    return conn.execute(_CURRENT.format("!="), (project_id, CODE_KIND)).fetchall()


def programs_of(conn, project_id, hidden=False):
    """The programs the project keeps for its boards, by name. With `hidden`, the ones somebody deleted instead."""
    return [row for row in conn.execute(_CURRENT.format("="), (project_id, CODE_KIND)) if bool(row["archived"]) == hidden]


# The last revision of a program somebody deleted. Its versions stay, so going back to a message brings it back.
DELETED = "Deleted"


def _users_of_program(conn, project_id, name):
    """(designs and shared files that run it, programs that import it), or a ValueError where the text can't tell."""
    runs, imported = [], []
    for row in parts_of(conn, project_id):
        try:
            if programs.run_by(row["source"], name):
                runs.append(row)
        except SyntaxError:
            raise ValueError(f"{row['name']} can't be read, so nurb can't tell whether it runs {name}. Fix it first.") from None
        except programs.Unsure as exc:
            raise ValueError(f"line {exc.line} of {row['name']} works out which program it runs, so nurb can't tell whether it is {name}. Write the name there as plain text first.") from None
    for row in programs_of(conn, project_id):
        try:
            if row["name"] != name and programs.imported_by(row["source"], name):
                imported.append(row)
        except SyntaxError:
            raise ValueError(f"{row['name']} can't be read, so nurb can't tell whether it imports {name}. Fix it first.") from None
        except programs.Unsure as exc:
            raise ValueError(f"line {exc.line} of {row['name']} works out what it imports, so nurb can't tell whether it is {name}. Write a plain import there first.") from None
    return runs, imported


def _rewritten(program_id, old, new):
    from . import weeks  # it reads this module

    weeks.rewritten(program_id, old, new)


def rename_program(conn, program_id, new):
    """Call a program something else, everywhere the project says its name, or change nothing. Returns the ids of the parts that changed."""
    _check_name(new, CODE_KIND)
    with transaction(conn):
        row = conn.execute("SELECT project_id, name FROM parts WHERE id = ? AND kind = ?", (program_id, CODE_KIND)).fetchone()
        project_id, old = row["project_id"], row["name"]
        if any(other["name"] == new for other in [*parts_of(conn, project_id), *programs_of(conn, project_id)]):
            raise ValueError(f"this project already has something called {new}; pick another name")
        runs, imported = _users_of_program(conn, project_id, old)
        said = f"{old} renamed to {new}"
        conn.execute("UPDATE parts SET name = ? WHERE id = ?", (new, program_id))
        add_revision(conn, program_id, conn.execute("SELECT r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?", (program_id,)).fetchone()[0], note=f"Renamed from {old}")
        for user in runs:
            add_revision(conn, user["id"], programs.with_new_name(user["source"], old, new, design=True), card_md=user["card_md"], note=said)
        again = [(user, programs.with_new_name(user["source"], old, new, design=False)) for user in imported]
        for user, source in again:
            add_revision(conn, user["id"], source, note=said)
    for user, source in again:
        _rewritten(user["id"], user["source"], source)
    return [user["id"] for user in runs]


def hide_program(conn, program_id, unless_used=True):
    """Delete a program for the person, and keep its row and its versions. Its name becomes free."""
    with transaction(conn):
        row = conn.execute(
            "SELECT p.project_id, p.name, r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ? AND p.kind = ?", (program_id, CODE_KIND)
        ).fetchone()
        if unless_used:
            runs, imported = _users_of_program(conn, row["project_id"], row["name"])
            if runs or imported:
                raise ValueError(f"{(runs or imported)[0]['name']} still {'runs' if runs else 'imports'} {row['name']}. Take that out first.")
        add_revision(conn, program_id, row["source"], note=DELETED)
        conn.execute("UPDATE parts SET archived = 1, name = ? WHERE id = ?", (programs.set_apart(row["name"], program_id), program_id))
    changed("part", program_id, row["project_id"])


def choose_program(conn, project_id, name, keep):
    """Settle which of the programs that two computers called `name` counts. The others are deleted as `hide_program` does it."""
    with transaction(conn):
        rows = {row["name"]: row for row in programs_of(conn, project_id)}
        among = [name, *programs.twins(name, rows)]
        if len(among) < 2 or name not in rows:
            raise ValueError(f"there is only one program called {name}, so there is nothing to choose")
        if keep not in among:
            raise ValueError(f"choose one of {', '.join(among)}")
        for other in among:
            if other != keep:
                hide_program(conn, rows[other]["id"], unless_used=False)
        if keep != name:
            conn.execute("UPDATE parts SET name = ? WHERE id = ?", (name, rows[keep]["id"]))
    changed("part", rows[keep]["id"], project_id)


def came_in(conn, program_id):
    """Did somebody else write this program? A change made to it here doesn't make it one's own."""
    return conn.execute("SELECT 1 FROM part_revisions WHERE part_id = ? AND note = ?", (program_id, CAME_IN)).fetchone() is not None


def measurements_of(conn, project_id):
    return conn.execute(
        "SELECT * FROM measurements WHERE project_id = ? ORDER BY name", (project_id,)
    ).fetchall()


def add_project_file(conn, project_id, path, content, executable=False):
    with transaction(conn):
        conn.execute(
            "INSERT INTO project_files (id, project_id, path, content, executable) VALUES (?, ?, ?, ?, ?)",
            (new_id(), project_id, path, content, bool(executable)),
        )


def set_project_file(conn, project_id, path, content):
    """Write one project file, replacing the one at that path."""
    with transaction(conn):
        conn.execute(
            "INSERT INTO project_files (id, project_id, path, content) VALUES (?, ?, ?, ?)"
            " ON CONFLICT (project_id, path) DO UPDATE SET content = excluded.content",
            (new_id(), project_id, path, content),
        )


def delete_project_file(conn, project_id, path):
    with transaction(conn):
        conn.execute("DELETE FROM project_files WHERE project_id = ? AND path = ?", (project_id, path))


def project_file(conn, project_id, path):
    return conn.execute(
        "SELECT path, content FROM project_files WHERE project_id = ? AND path = ?", (project_id, path)
    ).fetchone()


def project_files_of(conn, project_id):
    return conn.execute(
        "SELECT path, content, executable FROM project_files WHERE project_id = ? ORDER BY path",
        (project_id,),
    ).fetchall()


def mesh_paths(conn, project_id):
    """The meshes kept with a project, as the paths a part opens them by."""
    return [
        row["path"]
        for row in conn.execute(
            "SELECT path FROM project_files WHERE project_id = ? AND path LIKE 'meshes/%' ORDER BY path",
            (project_id,),
        )
    ]


def add_attachment(conn, project_id, name, mime, data):
    """Store one reference image, replacing any earlier one of the same name."""
    attachment_id = new_id()
    with transaction(conn):
        conn.execute(
            "INSERT INTO attachments (id, project_id, name, mime, bytes, created_at)"
            " VALUES (?, ?, ?, ?, ?, ?)"
            " ON CONFLICT (project_id, name) DO UPDATE SET"
            " mime = excluded.mime, bytes = excluded.bytes, created_at = excluded.created_at",
            (attachment_id, project_id, name, mime, data, now()),
        )
        row = conn.execute(
            "SELECT id FROM attachments WHERE project_id = ? AND name = ?", (project_id, name)
        ).fetchone()
    return row["id"]


def attachments_of(conn, project_id):
    return conn.execute(
        "SELECT * FROM attachments WHERE project_id = ? ORDER BY created_at, name",
        (project_id,),
    ).fetchall()


def add_message(conn, project_id, role, content, payload, part=None, message_id=None, at=None):
    message_id = message_id or new_id()
    with transaction(conn):
        if project_id == LIBRARY_CHAT:
            conn.execute(
                "INSERT OR IGNORE INTO projects (id, name, created_at) VALUES (?, 'Library', ?)",
                (LIBRARY_CHAT, now()),
            )
        seq = conn.execute(
            "SELECT COALESCE(MAX(sequence_number), 0) + 1 FROM messages WHERE project_id = ?",
            (project_id,),
        ).fetchone()[0]
        conn.execute(
            "INSERT INTO messages (id, project_id, role, content, payload, part, sequence_number, created_at)"
            " VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (message_id, project_id, role, content, json.dumps(payload), part, seq, at or now()),
        )
    changed("message", message_id, project_id)
    return message_id


def done_by_person(conn, project_id, part, before, pieces=()):
    """What the person did to the part themselves since the last thing they said about it, in
    order. An agent's own conversation never held it, so its next turn is told. `pieces` are the
    parts an assembly places, which it talks about too."""
    since = conn.execute(
        "SELECT COALESCE(MAX(sequence_number), 0) FROM messages WHERE project_id=? AND part IS ? AND role='user' AND sequence_number<?",
        (project_id, part, before),
    ).fetchone()[0]
    rows = conn.execute(
        "SELECT part, content FROM messages WHERE project_id=? AND role='event' AND content != '' AND sequence_number>? AND sequence_number<?"
        " ORDER BY sequence_number", (project_id, since, before),
    )
    return [row["content"] for row in rows if row["part"] == part or row["part"] in pieces]


# One build without its model and picture, and without passing through them either. SQLite would take the other index by itself.
_SUMMARY = (
    "SELECT run.id, run.revision_id, run.status, run.error, run.findings, run.stats, run.params, run.overrides,"
    " behind.started_at, behind.finished_at, behind.slice, behind.fit_export"
    " FROM build_runs run JOIN build_runs behind INDEXED BY build_runs_behind_glb ON behind.id = run.id WHERE run.id = "
)


def latest_run(conn, part_id, revision_id=None, *, summary=False):
    """The part's newest build attempt, whatever its status, across every revision.

    Pass `revision_id` to ask about one revision only. A reader that reports current
    state needs that: a revision commits before its build runs, so an older revision's
    passing run would otherwise stand in for source that has since changed.
    """
    read = _SUMMARY if summary else "SELECT * FROM build_runs WHERE id = "
    if revision_id is not None:
        return conn.execute(
            f"{read}(SELECT id FROM build_runs WHERE revision_id = ? ORDER BY started_at DESC LIMIT 1)",
            (revision_id,),
        ).fetchone()
    return conn.execute(
        f"{read}(SELECT b.id FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
        " WHERE r.part_id = ? ORDER BY b.started_at DESC LIMIT 1)",
        (part_id,),
    ).fetchone()


def latest_ok_run(conn, part_id):
    """The part's newest build that produced geometry, whatever revision made it.

    A picture outlives a failed edit: `look` shows the last build that worked and says
    it is stale, rather than going blank because the source is mid-repair.

    The newest is found first and read after: sorting whole rows reads every model the
    part ever had, which on a big one is half a second for each question.
    """
    return conn.execute(
        "SELECT * FROM build_runs WHERE id = ("
        "SELECT b.id FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
        " WHERE r.part_id = ? AND b.status = 'ok' AND b.glb IS NOT NULL"
        " ORDER BY b.started_at DESC LIMIT 1)",
        (part_id,),
    ).fetchone()


def revision_ordinal(conn, revision_id):
    """Which revision of its part this is, counting from one. There is no ordinal
    column; the order is the order they were written, and two written in the same
    instant are told apart by insertion order, so no two revisions share a number."""
    row = conn.execute(
        "SELECT part_id, created_at, rowid FROM part_revisions WHERE id = ?", (revision_id,)
    ).fetchone()
    if row is None:
        return None
    return conn.execute(
        "SELECT COUNT(*) FROM part_revisions WHERE part_id = ?"
        " AND (created_at < ? OR (created_at = ? AND rowid <= ?))",
        (row["part_id"], row["created_at"], row["created_at"], row["rowid"]),
    ).fetchone()[0]


# Everything about a run but its bytes, for a reader that shows an older one.
RUN_SUMMARY = "id, revision_id, status, error, findings, stats, params, overrides, started_at, finished_at"

# The build that shows what a revision was: its newest one with geometry, at the
# source's own defaults when there is one. A slider drag builds under the same
# revision, and a revision is what its source said, not where a thumb was left. Never
# another revision's run: looking back at rev 3 and seeing rev 5 would be a picture of
# the wrong thing labelled as the right one.
_SHOWN_RUN = (
    "SELECT {columns} FROM build_runs WHERE revision_id = {revision} AND status = 'ok' AND glb IS NOT NULL"
    " ORDER BY overrides != '{{}}', started_at DESC LIMIT 1"
)


def revision_run(conn, revision_id):
    """The run that shows this revision, without its bytes, or None."""
    return conn.execute(_SHOWN_RUN.format(columns=RUN_SUMMARY, revision="?"), (revision_id,)).fetchone()


def shown_run(conn, part_id, revision):
    """The same for a revision about one saved set of sizes too, which is shown at those."""
    move, _ = saved_move(conn, revision)
    if move is None:
        return revision_run(conn, revision["id"])
    at = _run_at(_runs_by_sizes(conn, part_id), revision, move)
    return conn.execute(f"{_SUMMARY}?", (at,)).fetchone()


def default_slice(conn, revision_id):
    """The slicer's price for the revision at its source's own defaults, as stored JSON,
    or None. A plate prints a part at its defaults, so a slider drag's price is not it."""
    row = conn.execute(
        "SELECT slice FROM build_runs WHERE revision_id = ? AND status = 'ok' AND overrides = '{}'"
        " ORDER BY started_at DESC LIMIT 1",
        (revision_id,),
    ).fetchone()
    return row["slice"] if row else None


def revision_status(shown, attempted):
    """What a revision came to: "ok" when a run shows it, "error" when it was tried and
    nothing built, "unbuilt" when nothing ever tried."""
    return "ok" if shown else "error" if attempted else "unbuilt"


def list_revisions(conn, part_id):
    """Every revision of the part, newest first: id, note, created_at, its ordinal, whether
    it is the one in force, its status, and the id of the run that shows it."""
    # The same order revision_ordinal counts in, so the two never disagree.
    rows = conn.execute(
        "SELECT r.id, r.note, r.source, r.card_md, r.created_at, r.id = p.current_revision_id AS current,"
        " ROW_NUMBER() OVER (ORDER BY r.created_at, r.rowid) AS ordinal,"
        f" ({_SHOWN_RUN.format(columns='id', revision='r.id')}) AS run_id,"
        " EXISTS (SELECT 1 FROM build_runs WHERE revision_id = r.id) AS attempted,"
        " (SELECT m.id || ' ' || COALESCE(m.content, '') FROM messages m WHERE m.project_id = p.project_id"
        "  AND m.role = 'user' AND m.created_at <= r.created_at ORDER BY m.sequence_number DESC LIMIT 1) AS turn"
        " FROM part_revisions r JOIN parts p ON p.id = r.part_id"
        " WHERE r.part_id = ? ORDER BY r.created_at DESC, r.rowid DESC",
        (part_id,),
    ).fetchall()
    project = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()
    numbers = message_numbers(conn, project["project_id"]) if project else {}
    entries = [
        {
            "id": row["id"],
            "note": row["note"],
            "created_at": row["created_at"],
            "ordinal": row["ordinal"],
            "current": bool(row["current"]),
            "status": revision_status(row["run_id"], row["attempted"]),
            "run_id": row["run_id"],
            "prompt": row["turn"].partition(" ")[2] or None if row["turn"] else None,
            # The chat's number for that message, so the history and the chat name it alike.
            "message": numbers.get(row["turn"].partition(" ")[0]) if row["turn"] else None,
        }
        for row in rows
    ]
    _group_by_turn(entries, [row["turn"] for row in rows])
    _name_changes(entries, rows)
    runs = None
    for entry, row, before in zip(entries, rows, rows[1:]):
        if move := _saved_move(before, row):
            # Its picture is that saved size, and not the part at its own.
            runs = _runs_by_sizes(conn, part_id) if runs is None else runs
            entry["run_id"] = _run_at(runs, row, move)
            entry["status"] = revision_status(entry["run_id"], False)
            entry["variant"] = {"name": move["name"], "deleted": move["now"] is None}
    return entries


def _saved_move(before, now):
    """What a revision did to one saved set of sizes, or None when it did something else. See `variants.moved`."""
    from . import variants

    if before is None or before["source"] != now["source"] or (now["note"] or "").startswith("Renamed from "):
        return None
    return variants.moved(before["card_md"], now["card_md"])


def saved_move(conn, revision):
    """The same for one revision, with the revision before it."""
    before = conn.execute("SELECT * FROM part_revisions WHERE id = ?", (revision["parent_id"],)).fetchone()
    return _saved_move(before, revision), before


def _runs_by_sizes(conn, part_id):
    """Every build of the part that has a shape, newest first, with the value each size had."""
    out = []
    for run in conn.execute(
        "SELECT b.id, b.revision_id, b.overrides, b.params, r.source FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
        " WHERE r.part_id = ? AND b.status = 'ok' AND b.glb IS NOT NULL ORDER BY b.started_at DESC", (part_id,)
    ):
        own = {p["name"]: p.get("default") for p in json.loads(run["params"])}
        out.append((run["id"], run["revision_id"], run["source"], own, own | json.loads(run["overrides"])))
    return out


def _run_at(runs, revision, move):
    """The build of that saved size, as this revision left it: its own, or an earlier one of the same design at the same sizes."""
    wanted = (move["now"] or move["was"]).get("params", {})
    found = [run for run in runs if run[2] == revision["source"] and run[4] == run[3] | {k: v for k, v in wanted.items() if k in run[3]}]
    return next((run[0] for run in found if run[1] == revision["id"]), found[0][0] if found else None)


# "from the sliders" is what older revisions say.
_SET_BY_HAND = re.compile(r"^Applied .* (from the sliders|by hand)$")


def _change(note, before, now):
    """What one revision changed, in words: its sizes when a person set them, the
    writer's own note, or the sizes that moved. None when nothing says."""
    from . import edit, variants

    sizes = lambda: edit.changed(before["source"], now["source"]) if before is not None else None  # noqa: E731
    note = (note or "").strip()
    if not note.startswith("Restored ") and (move := _saved_move(before, now)):
        return variants.said(move)
    if not note or _SET_BY_HAND.match(note):
        return sizes() or note or None
    # A note can carry a part's name as the code spells it.
    return re.sub(r"(?<=[A-Za-z0-9])_(?=[A-Za-z0-9])", " ", note)


def revision_change(conn, revision):
    _, before = saved_move(conn, revision)
    return _change(revision["note"], before, revision)


def _name_changes(entries, rows):
    """Give each revision `change`, and each group `group_change`: what its first edit was
    for, or what its sizes came to. The edits after the first mostly correct it."""
    for at, entry in enumerate(entries):
        entry["change"] = _change(entry["note"], rows[at + 1] if at + 1 < len(entries) else None, rows[at])
    start = 0
    while start < len(entries):
        end = start
        while end + 1 < len(entries) and entries[end + 1]["group"] == entries[start]["group"]:
            end += 1
        steps = entries[start : end + 1]
        name = next((step["change"] for step in reversed(steps) if step["note"]), None)
        if len(steps) > 1 and end + 1 < len(entries) and (size := _ONE_SIZE.match(steps[0]["note"] or "")):
            name = _change(None, rows[end + 1], rows[start]) or f"{size[1][:1].upper()}{size[1][1:]} changed and put back"
        if name is None and end + 1 < len(entries):
            shown = next((at for at in range(start, end + 1) if entries[at]["status"] == "ok"), start)
            name = _change(None, rows[end + 1], rows[shown])
        for step in steps:
            step["group_change"] = name or ("First version" if end + 1 == len(entries) else None)
        start = end + 1


# What a person did by hand rather than asked for: each is one step of its own, never
# folded into the agent's work on a message.
_BY_HAND = re.compile(r"^(Applied .* (from the sliders|by hand)|[\d.]+ mm hole by hand|Rounded [\d.]+ mm by hand|(Made|Saved|Deleted) .* by hand|Restored (.* from )?rev \d+|Renamed from .*|.* renamed to .*|Set .* from the project panel)$")
# One size set again and again is one thing somebody did, and its row opens to the steps.
_ONE_SIZE = re.compile(r"^Applied (.*) by hand$")
_AGAIN = datetime.timedelta(minutes=2)
# An agent outside the app stores no messages, so a long pause also ends a turn.
_TURN_GAP = datetime.timedelta(minutes=30)


def _group_by_turn(entries, turns):
    """Give each revision `group`: the id of the oldest revision made for the same chat
    message. One message usually takes the agent several edits and builds, and a person
    thinks in what they asked for, not in each edit."""
    group, last_turn, last_at, last_note = None, None, None, None
    for entry, turn in zip(reversed(entries), reversed(turns)):
        at = datetime.datetime.fromisoformat(entry["created_at"])
        by_hand = bool(_BY_HAND.match(entry["note"] or ""))
        again = _ONE_SIZE.match(entry["note"] or "") and entry["note"] == last_note and at - last_at <= _AGAIN
        if again:
            pass
        elif by_hand or group is None or turn != last_turn or at - last_at > _TURN_GAP:
            group = entry["id"]
        entry["group"] = group
        if by_hand:
            entry["prompt"] = entry["message"] = None
        last_turn, last_at, last_note = (object() if by_hand else turn), at, entry["note"]


def get_revision(conn, part_id, revision_id):
    """One revision of this part, or None. Asking for another part's is the same as
    asking for one that does not exist."""
    return conn.execute(
        "SELECT * FROM part_revisions WHERE id = ? AND part_id = ?", (revision_id, part_id)
    ).fetchone()


def _names_then(conn, project_id, since):
    """Part id -> (its name at `since`, its name now, its kind), for each part or program renamed after `since`.

    A rename writes "Renamed from <old>" on the part it renamed, the same record
    renamed_to() reads, so a part's first such note after `since` names what it was
    called then, however many renames followed.
    """
    rows = conn.execute(
        "SELECT r.part_id, r.note, p.name, p.kind FROM part_revisions r JOIN parts p ON p.id = r.part_id"
        " WHERE p.project_id = ? AND r.note LIKE 'Renamed from %' AND r.created_at > ?"
        " ORDER BY r.created_at, r.rowid",
        (project_id, since),
    ).fetchall()
    names = {}
    for row in rows:
        names.setdefault(row["part_id"], (row["note"][len("Renamed from ") :], row["name"], row["kind"]))
    return names


def restored_source(conn, part, old):
    # Renames since then rewrote the current sources, and the old one still says the
    # names of its day: its own function, which must match the part file it is written
    # to, and any sibling it opens with use(). The same two rewrites rename_part makes.
    names = _names_then(conn, part["project_id"], old["created_at"])
    then, now, _ = names.pop(part["id"], (part["name"], part["name"], None))
    code = {was: name for was, name, kind in names.values() if was != name and kind == CODE_KIND}
    source = old["source"]
    for was, name in code.items():
        with contextlib.suppress(SyntaxError, programs.Unsure):  # the check says what no longer fits
            source = programs.with_new_name(source, was, name, design=part["kind"] != CODE_KIND)
    if part["kind"] != "part":
        return source
    source = rename_function(source, then, now) if then != now else source
    return _rewire_uses(source, {was: name for was, name, kind in names.values() if was != name and kind != CODE_KIND})


def programs_run_by(conn, part):
    """The programs this design puts on its boards, itself or through a shared file, with what they import."""
    rows = {row["name"]: row for row in programs_of(conn, part["project_id"])}
    if not rows:
        return []
    code = {name: row["source"] for name, row in rows.items()}
    sources = [row["source"] for row in parts_of(conn, part["project_id"]) if row["id"] == part["id"] or row["kind"] == "module"]
    return [rows[name] for name in dict.fromkeys(name for source in sources for name in programs.needed(source, code))]


def program_change(program, revision, first):
    """What one version of a program changed, in the words of the design's history."""
    name = program["name"].replace("_", " ")
    note = re.sub(r"(?<=[A-Za-z0-9])_(?=[A-Za-z0-9])", " ", (revision["note"] or "").strip()).rstrip(".")
    small = note[:1].lower() + note[1:]
    if note.startswith(("Renamed from ", "Restored rev ")):
        return f"Code: {name} {small}"
    if note and note != CAME_IN:
        return f"Code: {small}"
    return f"Code: {name}, first version" if first else f"Code: {name} changed"


_FOLLOWED = re.compile(r"[a-z][a-z0-9_]* renamed to [a-z][a-z0-9_]*")


def with_programs(conn, part, entries):
    """The design's history with the versions of its programs in it, message by message, newest first."""
    blocks = []
    lists = [entries]
    said = {row["note"] for row in entries}
    for program in programs_run_by(conn, part):
        every = list_revisions(conn, program["id"])
        # A new name is one thing somebody did, though each text that says it got a version of its own.
        rows = [
            row for row in every
            if not _FOLLOWED.fullmatch(note := row["note"] or "") and not (note.startswith("Renamed from ") and f"{note[13:]} renamed to {program['name']}" in said)
        ]
        for row in rows:
            row.update(program=program["name"], status="ok", change=program_change(program, row, row is every[-1]))
        by_group = {row["group"]: row for row in reversed(rows)}
        for row in rows:
            row["group_change"] = by_group[row["group"]]["change"]
        lists.append(rows)
    for rows in lists:
        for row in rows:
            if blocks and blocks[-1][0] is rows and blocks[-1][1][-1]["group"] == row["group"]:
                blocks[-1][1].append(row)
            else:
                blocks.append((rows, [row]))
    blocks.sort(key=lambda block: block[1][0]["created_at"], reverse=True)
    return [row for _, block in blocks for row in block]


def restore_program(conn, program_id, revision_id):
    """Bring an earlier version of a program back as the newest one. The design stays as it is. Returns the new revision's id."""
    with transaction(conn):
        row = conn.execute(
            "SELECT p.*, r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ? AND p.kind = ?", (program_id, CODE_KIND)
        ).fetchone()
        old = get_revision(conn, program_id, revision_id)
        if row is None or old is None:
            raise LookupError("this program has no such revision")
        source, ordinal = restored_source(conn, row, old), revision_ordinal(conn, revision_id)
        if source == row["source"]:
            raise ValueError(f"{row['name']} already says what it said in rev {ordinal}")
        revision = add_revision(conn, program_id, source, note=f"Restored rev {ordinal}")
    _rewritten(program_id, old["source"], source)
    return revision


def restored_size(conn, old):
    """(name, the card that has it) for a revision about one saved set of sizes, or None for any other. The name comes
    back as that revision left it, and one that was deleted there as it was before."""
    move, before = saved_move(conn, old)
    return move and (move["name"], old["card_md"] if move["now"] is not None else before["card_md"])


def restore_revision(conn, part_id, revision_id, expected=None):
    """Bring an earlier revision back as the newest one. Nothing is rewound: the old
    source is written again on top, so the revisions in between stay in the
    history and the restore can itself be undone the same way.

    `expected` is the revision the person was looking at as current when they chose
    to restore. If another edit has landed since, the restore would silently bury it,
    so it is refused instead. Returns the new revision's id.

    A revision about one saved set of sizes brings back that one, and leaves the design and the others alone.
    """
    from . import variants

    with transaction(conn):
        part = conn.execute(
            "SELECT id, project_id, name, kind, current_revision_id FROM parts WHERE id = ? AND kind = 'part'", (part_id,)
        ).fetchone()
        if part is None:
            raise LookupError("no such part")
        old = get_revision(conn, part_id, revision_id)
        if old is None:
            raise LookupError("this part has no such revision")
        ordinal = revision_ordinal(conn, revision_id)
        if expected is not None and expected != part["current_revision_id"]:
            raise RevisionMoved(
                f"{part['name']} changed while you were looking. Open the history again and pick the revision to restore."
            )
        if size := restored_size(conn, old):
            name, card = size
            restored = edit_card(conn, part_id, lambda now: variants.bring(now, name, card), note=f"Restored {name} from rev {ordinal}")
            if restored == part["current_revision_id"]:
                raise ValueError(f"{name} is already like that.")
            return restored
        if revision_id == part["current_revision_id"]:
            raise ValueError(f"rev {ordinal} is already the current revision")
        source = restored_source(conn, part, old)
        # The card as it is now, not as it was: it carries the part's variants, which
        # are about the part rather than its source, and bringing old code back must
        # not take the person's saved variants away with it.
        card_md = conn.execute(
            "SELECT card_md FROM part_revisions WHERE id = ?", (part["current_revision_id"],)
        ).fetchone()["card_md"]
        # Inside the same transaction, so no edit can land between the check and the write.
        return add_revision(conn, part_id, source, card_md=card_md, note=f"Restored rev {ordinal}")


class RevisionMoved(Exception):
    """The current revision is not the one the caller saw."""


def said_in(conn, project_id):
    """What the person wrote in a project, the oldest first."""
    return [row["content"] for row in conn.execute("SELECT content FROM messages WHERE role = 'user' AND project_id = ? ORDER BY sequence_number", (project_id,)) if row["content"]]


def message_numbers(conn, project_id):
    """Message id -> the number the chat shows beside it, counting from one.

    Only what was said is numbered: a message with words or files in it, and not a line
    about what the person did. The page reads
    these instead of counting for itself, so the number a person quotes is the one an
    agent can look up.
    """
    rows = conn.execute(
        "SELECT id, content, payload FROM messages WHERE project_id = ? AND role != 'event' ORDER BY sequence_number, created_at",
        (project_id,),
    ).fetchall()
    numbers = {}
    for row in rows:
        if row["content"] or ((json.loads(row["payload"] or "{}") or {}).get("files") or []):
            numbers[row["id"]] = len(numbers) + 1
    return numbers


def rewind_changes(conn, project_id, message_id):
    message = conn.execute(
        "SELECT created_at FROM messages WHERE id = ? AND project_id = ?", (message_id, project_id)
    ).fetchone()
    if message is None:
        raise LookupError("this project has no such message")
    at = message["created_at"]
    changes, later = [], []
    for row in [*parts_of(conn, project_id), *programs_of(conn, project_id), *_deleted_since(conn, project_id, at)]:
        then = conn.execute(
            "SELECT id, source, card_md, created_at FROM part_revisions WHERE part_id = ? AND created_at <= ?"
            " ORDER BY created_at DESC, rowid DESC LIMIT 1",
            (row["id"], at),
        ).fetchone()
        if then is None:
            if row["kind"] in ("part", CODE_KIND):
                later.append(row["name"])
            continue
        if row["kind"] == CODE_KIND and row["archived"]:
            changes.append((row, then, None))
            continue
        if then["id"] == row["current_revision_id"]:
            continue
        card = _sizes_then(conn, row, then)
        if then["source"] == row["source"] and card == row["card_md"]:
            continue
        changes.append((row, then, card))
    return changes, later


def _deleted_since(conn, project_id, at):
    """The programs that were there at `at` and are deleted now."""
    return [
        row for row in programs_of(conn, project_id, hidden=True)
        if not conn.execute("SELECT 1 FROM part_revisions WHERE part_id = ? AND note = ? AND created_at <= ?", (row["id"], DELETED, at)).fetchone()
    ]


def _sizes_then(conn, row, then):
    """The part's card with its saved sizes as they were at an earlier revision. Only those the history has a row for,
    so whatever this takes away can be brought back; one from before it kept them stays as it is."""
    from . import variants

    if row["kind"] != "part" or then["card_md"] == row["card_md"]:
        return row["card_md"]
    told = set()
    rows = conn.execute("SELECT * FROM part_revisions WHERE part_id = ? ORDER BY created_at, rowid", (row["id"],)).fetchall()
    for before, now in zip(rows, rows[1:]):
        if move := _saved_move(before, now):
            told |= {move["name"], move["old"]}
    card = row["card_md"]
    for name in [v["name"] for v in (*variants.of(row["card_md"]), *variants.of(then["card_md"])) if v["name"] in told]:
        card = variants.bring(card, name, then["card_md"])
    return card


def _bring_program_back(conn, row):
    """A deleted program under its name again, unless that has gone to another one since."""
    name = row["name"].removesuffix(programs.set_apart("", row["id"]))
    taken = {other["name"] for other in [*parts_of(conn, row["project_id"]), *programs_of(conn, row["project_id"])]}
    conn.execute("UPDATE parts SET archived = 0, name = ? WHERE id = ?", (row["name"] if name in taken else name, row["id"]))


def rewind_project(conn, project_id, message_id, check=None):
    """Put every part, shared file and program back the way it stood when the message was written.

    A part restore brings back one part's source, while a change often spans a part and
    the shared files it imports. This restores each of them in one step. As with a
    single restore nothing is rewound: each one that changed gets its old source written
    again on top, so going back can itself be undone. Parts made after the message are
    left alone. Returns (restored, later): the ids that changed, and the names that did
    not exist yet.
    """
    changes, later = rewind_changes(conn, project_id, message_id)
    validate = None
    # A program changes no shape, so there is nothing to build for one.
    if check and any(row["kind"] != CODE_KIND for row, _, _ in changes):
        validate = check({(row["kind"], row["name"]): restored_source(conn, row, then) for row, then, _ in changes if then["source"] != row["source"] and row["kind"] != CODE_KIND})
    with transaction(conn):
        # A scratch build may have released the store while checking these files.
        if validate:
            validate()
        if changes != rewind_changes(conn, project_id, message_id)[0]:
            raise RevisionMoved("The project changed during the check. Open the history again.")
        restored, again = [], []
        for row, then, card in changes:
            if row["kind"] == "part":
                note = f"Restored rev {revision_ordinal(conn, then['id'])}"
                if then["source"] == row["source"]:
                    edit_card(conn, row["id"], lambda _, card=card: card, note=note)
                else:
                    add_revision(conn, row["id"], restored_source(conn, row, then), card_md=card, note=note)
            else:
                if row["kind"] == CODE_KIND and row["archived"]:
                    _bring_program_back(conn, row)
                source = restored_source(conn, row, then)
                add_revision(conn, row["id"], source, note=f"Restored rev {revision_ordinal(conn, then['id'])}")
                if row["kind"] == CODE_KIND:
                    again.append((row["id"], then["source"], source))
            restored.append(row["id"])
    for program_id, old, new in again:
        _rewritten(program_id, old, new)
    return restored, later
