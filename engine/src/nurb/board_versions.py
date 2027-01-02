"""Which versions of its code a board has had, and which of them really ran there: for the way back when a change breaks it.

A version is noted as it goes on, or as nurb finds it there: the revisions of its programs, and the wires it was written
for. The code itself stays in the project's history. It "worked" once it has said something and a minute went by without an
error while nurb heard it, and no longer once it stopped with one. Kept in boards.json, for the board on this desk.
"""

MOST = 12  # versions of one board, and the last one that worked besides
WHILE = 60  # seconds


def of(program, project, rev):
    """What to note of a program as `board_link.wants` gives it."""
    return {"rev": rev, "project": project, "device": program["device"], "key": program.get("key"), "board": program["board"], "code": program["code"], "signals": program["signals"]}


def sound(versions):
    """What of a file that anybody could have changed is a list of versions."""
    def well(v):
        return isinstance(v, dict) and all(isinstance(v.get(k), kind) for k, kind in (("rev", str), ("project", str), ("device", str), ("board", str), ("code", dict), ("signals", dict), ("first", int | float), ("worked", bool), ("failed", bool)))

    return [v for v in versions if well(v)] if isinstance(versions, list) else []


def _same(one, other):
    return all(one[k] == other[k] for k in ("rev", "project", "device"))


def noted(versions, one, now):
    """With this version as the one that is on the board. One that was there before keeps what is known of it."""
    before = next((v for v in versions if _same(v, one)), {"first": now, "worked": False, "failed": False})
    every = [*(v for v in versions if not _same(v, one)), {**before, **one}]
    good = {(v["project"], v["device"]): v for v in every if v["worked"]}
    return [v for n, v in enumerate(every) if n >= len(every) - MOST or v is good.get((v["project"], v["device"]))]


def known(versions, project, was, rev):
    """Whether `was` is a version of this project's own code that another one, `rev`, takes the place of. nurb's test for the wheels is none."""
    return was != rev and any(v["project"] == project and v["rev"] == was for v in versions)


def back(versions, program, project, rev, broken):
    """The version to go back to from `rev`, or None: the last one that worked when this one is broken, and otherwise the one that
    was on the board before."""
    mine = [v for v in versions if (v["project"], v["device"]) == (project, program["device"]) and v.get("key") in (None, program.get("key"))]
    others = [v for v in mine if v["rev"] != rev]
    if not others or len(others) == len(mine):
        return None
    now = next(v for v in mine if v["rev"] == rev)
    it = next((v for v in reversed(others) if broken and v["worked"]), others[-1])
    return {"rev": it["rev"], "worked": it["worked"], "failed": it["failed"], "at": it["first"], "newer": it["first"] > now["first"], "fits": fits(it, program)}


def fits(it, program):
    """Whether the design still has the board, the program and every wire that this version was written for. New ones don't matter to it."""
    return it["board"] == program["board"] and next(iter(it["code"]), None) == next(iter(program["code"]), None) and all(program["signals"].get(name) == pin for name, pin in it["signals"].items())
