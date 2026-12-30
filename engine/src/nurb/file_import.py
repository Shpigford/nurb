"""A file from another program as a design of its own, opened straight from the library with no agent in between.

Each kind of file is a row in KINDS: the module that reads it. Such a module has `bodies(data, filename)`,
which says what is in the file without loading the kernel here, or raises ValueError with what to do instead, and
`source(name, path, bodies)`, the design that starts from the file kept at `path`. STEP is the only kind so far.
"""

import keyword
import pathlib
import re

from . import db, stepfile

KINDS = {suffix: stepfile for suffix in stepfile.SUFFIXES}

# What a design made here calls itself. Taking one of these names would hide the word from its own code.
TAKEN = {"part", "assembly", "import_step"}


def name_for(stem):
    """A file's name as the name of a design: "Motor Mount v2" is motor_mount_v2."""
    name = db.part_name_from(stem)[:60].strip("_")
    if not name:
        return "imported"
    if not name[0].isalpha() or keyword.iskeyword(name) or name in TAKEN:
        name = f"imported_{name}"
    return name


def read(path, limit):
    """What `keep` needs of the file at `path`. The slow half, kept apart so that nothing waits for it."""
    path = pathlib.Path(path).expanduser()
    kind = KINDS.get(path.suffix.lower())
    if kind is None:
        raise ValueError(f"nurb can't import {path.name}. Choose a STEP file, which ends in .step or .stp")
    try:
        size = path.stat().st_size
        if size > limit:
            raise ValueError(
                f"{path.name} is {size / 2**20:.0f} MB, and nurb imports files up to {limit // 2**20} MB. "
                "Export it again with only the part you need"
            )
        data = path.read_bytes()
    except OSError as exc:
        raise ValueError(f"cannot read {path}: {exc.strerror}") from None
    bodies = kind.bodies(data, path.name)
    title = re.sub(r"\s+", " ", re.sub(r"[_\x00-\x1f]+", " ", path.stem)).strip()[: db.NAME_LIMIT] or "Imported"
    return {"filename": path.name, "data": data, "bodies": bodies, "kind": kind, "title": title, "name": name_for(path.stem)}


def keep(conn, found, slot):
    """The file and the design that starts from it, as a new project. `slot` says where a project keeps a file.
    Returns (project id, part id)."""
    with db.transaction(conn):
        project_id = db.create_project(conn, found["title"])
        path, _ = slot(conn, project_id, found["filename"], found["data"])
        db.add_project_file(conn, project_id, path, found["data"])
        source = found["kind"].source(found["name"], path, found["bodies"])
        part_id = db.create_part(conn, project_id, found["name"], source, note=f"Imported {found['filename']}")
        conn.execute("UPDATE parts SET title = ? WHERE id = ?", (found["title"], part_id))
    return project_id, part_id
