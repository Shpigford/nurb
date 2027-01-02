"""Which version of a fit something was made with.

A fit gets a new number when something new wouldn't go together any more with what is out there: a print file that somebody
saved, a link, a published project. Until then it stays the version it is, however often somebody changes it.

So nothing has to be counted while somebody designs. Each fit that goes out is written down with its mark (`goes_on._mark`),
and the number of the fit as it is now follows from that: the one its mark had, or the next. That holds for every way a fit can
change: its shared file, a measurement it names, an undo, or a second computer. `SYSTEM` in the file says the number only where
it goes out, in the copy that does (`numbered`), and an agent never writes one."""

import ast
import json

from . import db, systems


def _id(project_id, fit, version):
    return f"{project_id}:{fit}:{version}"  # the same on a second computer, so both have one row


def out(conn, project_id, fit):
    """{version: mark} of what went out of this project."""
    rows = conn.execute("SELECT version, mark FROM fit_versions WHERE project_id = ? AND fit = ? ORDER BY version", (project_id, fit))
    return {row["version"]: row["mark"] for row in rows}


def of(conn, project_id, fit, said, mark):
    """The version of a fit that looks like this now. `said` is the number in the file, which counts for a design that came with one.
    A fit of somebody else's system has the number it came with, whatever went out of here: they count it."""
    if "." in fit or conn.execute("SELECT 1 FROM system_links WHERE project_id = ? AND made = 'other'", (project_id,)).fetchone():
        return said
    gone = out(conn, project_id, fit)
    same = [version for version, was in gone.items() if was == mark]
    if same:
        return max(same)
    return max(said, *gone) + 1 if gone else said


def _rows(conn, part_id):
    run = db.latest_ok_run(conn, part_id)
    return (json.loads(run["stats"] or "{}").get("fits") or []) if run else []


def handed_out(conn, project_id, part_ids):
    """These parts leave: as a file to print, a link or a published project. What they fit with keeps its number from now on."""
    if not systems.OPEN:
        return
    with db.transaction(conn):
        for row in [row for part_id in part_ids for row in _rows(conn, part_id)]:
            version = of(conn, project_id, row["fit"], row["version"], row["mark"])
            conn.execute(
                "INSERT INTO fit_versions (id, project_id, fit, version, mark, gone_at) SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM fit_versions WHERE id = ?)",
                (_id(project_id, row["fit"], version), project_id, row["fit"], version, row["mark"], db.now(), _id(project_id, row["fit"], version)),
            )


def now(conn, project_id):
    """{fit: version} for each fit that a built part of this project uses."""
    found = {}
    for part in db.parts_of(conn, project_id):
        if part["kind"] == "part" and not part["archived"]:
            for row in _rows(conn, part["id"]):
                found[row["fit"]] = of(conn, project_id, row["fit"], row["version"], row["mark"])
    return found


def numbered(source, versions):
    """A shared file with these version numbers in its SYSTEM, for a copy that goes out. Nothing else in it changes."""
    said = systems._line(source)
    fits = said and next((value for key, value in zip(said.keys, said.values) if getattr(key, "value", None) == "fits"), None)
    if not isinstance(fits, ast.Dict):
        return source
    raw, changes = source.encode(), []
    starts = [0]
    for line in raw.splitlines(keepends=True):
        starts.append(starts[-1] + len(line))
    at = lambda line, column: starts[line - 1] + column  # noqa: E731  -- Python counts columns in bytes
    for key, fit in zip(fits.keys, fits.values):
        version = versions.get(getattr(key, "value", None))
        if version is None or not isinstance(fit, ast.Dict) or not fit.keys:
            continue
        held = next((value for name, value in zip(fit.keys, fit.values) if getattr(name, "value", None) == "version"), None)
        if held is not None:
            changes.append((at(held.lineno, held.col_offset), at(held.end_lineno, held.end_col_offset), str(version)))
        elif version != 1:
            last = fit.values[-1]
            changes.append((at(last.end_lineno, last.end_col_offset),) * 2 + (f', "version": {version}',))
    for start, end, text in sorted(changes, reverse=True):
        raw = raw[:start] + text.encode() + raw[end:]
    return raw.decode()


def replaced(source, said, name, text):
    """The source with another value for `name` in this dictionary of it, or with one when it has none. Nothing else changes."""
    raw, starts = source.encode(), [0]
    for line in raw.splitlines(keepends=True):
        starts.append(starts[-1] + len(line))
    held = next((value for key, value in zip(said.keys, said.values) if getattr(key, "value", None) == name), None)
    if held is not None:
        start, end = starts[held.lineno - 1] + held.col_offset, starts[held.end_lineno - 1] + held.end_col_offset
    else:
        last = said.values[-1]
        start = end = starts[last.end_lineno - 1] + last.end_col_offset
        text = f', "{name}": {text}'
    return (raw[:start] + text.encode() + raw[end:]).decode()


def kept(before, after):
    """Refuse a shared file whose agent wrote a version number. `before` is the file as it was, or None for a new one."""
    was = {name: fit["version"] for name, fit in _fits(before).items()}
    for name, fit in _fits(after).items():
        if fit["version"] != was.get(name, 1):
            raise systems.Unreadable(f"{name}: \"version\" is {was.get(name, 1)}. nurb counts it by itself once something with this fit is printed or published, so leave it as it was")


def _fits(source):
    said = systems._line(source or "")
    try:
        fits = ast.literal_eval(said)["fits"] if said is not None else {}
        return {name: {"version": fit.get("version", 1)} for name, fit in fits.items()}
    except (ValueError, KeyError, TypeError, AttributeError):
        return {}
