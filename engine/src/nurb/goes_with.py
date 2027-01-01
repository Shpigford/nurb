"""The parts of a system that a part can't be used without, in the right number: the pins and keys of a holder, or the brackets it hangs on.
`arrange.needs` has the rule. Here it is asked for one part at the size it has, for its Print view, for the project's print plate and for its
page on nurb.app. All of it only while `systems.OPEN`."""

import json

from . import db, engine_run, part_names, variants


class Needs:
    """What the parts of one project need. Read once from the library, and asked afterwards without it."""

    def __init__(self, conn, project_id):
        from . import wholes  # which loads what draws the pictures

        self.system = wholes.of(conn, project_id)
        self.parts = wholes._parts(conn, project_id)[1] if self.system else []
        self.titles = {row["name"]: part_names.called(row) for row in db.parts_of(conn, project_id) if row["kind"] == "part"}

    def of(self, name, fits=None):
        """{part: how many} for this part, as it is built now or with the `fits` of another size."""
        from . import arrange

        if not self.system:
            return {}
        parts = [part | {"fits": fits} if part["name"] == name and fits is not None else part for part in self.parts]
        return arrange.needs(self.system, parts).get(name, {})

    def told(self, wanted):
        return [{"name": self.titles.get(name, name), "count": many} for name, many in wanted.items()]


def fits_at(conn, part, values):
    """The fits of a saved size, when nurb has built it as it is, or None."""
    for run in conn.execute("SELECT overrides, stats FROM build_runs WHERE revision_id = ? AND status = 'ok' ORDER BY started_at DESC LIMIT 50", (part["current_revision_id"],)):
        if json.loads(run["overrides"] or "{}") == values:
            return json.loads(run["stats"] or "{}").get("fits") or []
    return None


def counts(conn, project_id, rows, chosen):
    """{part id: how many} of the parts that the others on the print plate can't be used without, for whoever hasn't said a number. `rows` are
    the parts of the plate, and `chosen` gives [(saved size or None, count, on)] for one of them, as somebody left it."""
    needs, by, out = Needs(conn, project_id), {row["name"]: row["id"] for row in rows}, {}
    for row in rows if needs.system else ():
        for size, count, on in chosen(row):
            if not on or not count or not (usual := needs.of(row["name"])):
                continue
            values = size and next((one["values"] for one in variants.of(row["card_md"]) if one["name"] == size), None)
            fits = fits_at(conn, row, values) if values else None
            for name, many in (usual if fits is None else needs.of(row["name"], fits)).items():
                if name in by:
                    out[by[name]] = out.get(by[name], 0) + many * count
    return out


def printed(identity, wanted):
    """The print files with exactly these parts, for any printer. ValueError when one of them doesn't fit on the bed."""
    (first, many), *rest = wanted.items()
    database, project, _ = identity
    plates = engine_run.print_geometry((database, project, first), beside=[[first, many - 1], *map(list, rest)], want="files")["plates"]
    if any(plate["3mf"] is None for plate in plates):
        raise ValueError("One of them doesn’t fit on the bed.")
    return [plate["3mf"] for plate in plates]


def several(name, many):
    """ "2 locking keys", with a name as somebody typed it. One with a number or a comma in it stays as it is: "2 × Pin, short". The page on
    nurb.app and the workbench say it the same way."""
    if not name.replace(" ", "").isalpha():
        return f"{many} × {name}"
    low = name[0].lower() + name[1:] if name[1:2].islower() else name
    return f"{many} {low}" if many == 1 else f"{many} {low}es" if low.endswith(("s", "x", "ch", "sh")) else f"{many} {low}s"


def said(told):
    """ "2 pins and 2 locking keys" """
    words = [several(one["name"], one["count"]) for one in told]
    return words[0] if len(words) == 1 else f"{', '.join(words[:-1])} and {words[-1]}"


def too(told):
    """The same as a sentence for the steps on paper, or None."""
    if not told:
        return None
    return f"Print {'this' if (one := sum(row['count'] for row in told) == 1) else 'these'} too: {said(told)}. It can’t be used without {'it' if one else 'them'}."
