"""What somebody made for real: all steps of putting it together done, or its print finished. And whether nurb has asked
about it, "Publish it?" or how it went, which it does once for a project.

Most things are made without nurb seeing it. So it also keeps when a file to print or cut was last saved, and the page asks
"Did you make it?" a day later. A saved file alone never counts as made.

It stands beside the words for publishing, on this computer alone. A printer says only what a file is called, so a print
counts for a design only when nurb handed out a file of that name lately, for one design and no other. Where that isn't clear,
nothing is remembered: "Your fruit bowl is printed" would be believed."""

import datetime
import pathlib
import re

from . import db, publish_desk

FILE = "finished.json"
LATELY = datetime.timedelta(days=14)


def _now():
    return datetime.datetime.now(datetime.UTC)


def _folder():
    return db.home() / "publishing"


def _stem(name):
    """What a file is called, without where it is and what kind it is."""
    return re.sub(r"(\.gcode|\.3mf)+$", "", pathlib.PurePosixPath(name.replace("\\", "/")).name.casefold())


def _calls(names):
    """What a printer calls a job, also without the number a second download gets and the plate a slicer adds."""
    stems = {_stem(name) for name in names if name}
    return stems | {re.sub(r"( \d+|_plate_\d+)$", "", stem) for stem in stems}


def _keep(part_id, **more):
    publish_desk._write(part_id, FILE, publish_desk._read(part_id, FILE) | more)


def of(part_id):
    """{"steps": {"count", "on"}, "printed"}, each only when it happened."""
    said = publish_desk._read(part_id, FILE)
    return {key: said[key] for key in ("steps", "printed") if key in said}


def every():
    """The same for each design that has something, by its id."""
    return {path.parent.name: found for path in _folder().glob(f"*/{FILE}") if (found := of(path.parent.name))}


def asked(part_ids):
    """Has nurb asked about one of these, which are a project, or shall it never ask?"""
    return (_folder() / "never").exists() or any(publish_desk._read(id, FILE).get("asked") for id in part_ids)


def ask_no_more(part_id=None):
    """Not about this design's project, or with none about any."""
    if part_id:
        return _keep(part_id, asked=True)
    _folder().mkdir(parents=True, exist_ok=True, mode=0o700)
    (_folder() / "never").touch()


def saved(part_ids):
    """A file to print or cut was saved, of each of these."""
    for part_id in part_ids:
        _keep(part_id, saved=_now().isoformat())


def last_saved(part_ids):
    """When that was last, for any of these, which are a design and its pieces. None when it never was."""
    said = [publish_desk._read(part_id, FILE) for part_id in part_ids]
    return max((on for one in said for on in (one.get("saved"), one.get("file", {}).get("on")) if on), default=None)


def made(conn, part_id):
    """Does nurb know that this part exists for real: printed, or built into something that is?"""
    from . import shared

    part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
    if part is None:
        return False
    rows = [row for row in db.parts_of(conn, part["project_id"]) if row["kind"] == "part"]
    ids, owners, name = {row["name"]: row["id"] for row in rows}, shared.owners_of(rows), part["name"]
    holds = {part_id}
    while (name := owners.get(name)) in ids and ids[name] not in holds:
        holds.add(ids[name])
    return any(of(one) for one in holds) or conn.execute("SELECT 1 FROM printed_fits WHERE part_id = ? LIMIT 1", (part_id,)).fetchone() is not None


def unprinted(conn, part_id, findings):
    """The findings for the page. That an old clip will crack is no news to somebody who has it in their hand."""
    if any(one.get("rule") == "snap_cracks" for one in findings) and made(conn, part_id):
        return [one for one in findings if one.get("rule") != "snap_cracks"]
    return findings


def steps_done(part_id, count):
    _keep(part_id, steps={"count": count, "on": _now().isoformat()})


def handed(part_id, project_id, name):
    """The whole design went out as this one file to print."""
    _keep(part_id, file={"name": name, "project": project_id, "on": _now().isoformat()})


def plate_handed(part_ids, project_id, name):
    """These designs went out together as this one file."""
    for part_id in part_ids:
        _keep(part_id, file={"name": name, "project": project_id, "on": _now().isoformat(), "with": sorted(part_ids)})


def said_printed(part_id, printed):
    """The person says that they have it, or that they don't."""
    if printed:
        return _keep(part_id, printed=_now().isoformat())
    publish_desk._write(part_id, FILE, {key: value for key, value in publish_desk._read(part_id, FILE).items() if key not in ("printed", "file")})


def print_done(names):
    """[(design, project)] whose print a printer has just finished, by what it calls the job. Several only when they went out as one file."""
    stems, lately, found = _calls(names), (_now() - LATELY).isoformat(), []
    for path in _folder().glob(f"*/{FILE}"):
        file = publish_desk._read(path.parent.name, FILE).get("file")
        if file and file["on"] > lately and _stem(file["name"]) in stems:
            found.append((path.parent.name, file["project"], tuple(file.get("with", ())) or path.parent.name))
    if len({together for *_, together in found}) != 1:
        return []
    for part_id, *_ in found:
        _keep(part_id, printed=_now().isoformat())
    return [(part_id, project) for part_id, project, _ in found]
