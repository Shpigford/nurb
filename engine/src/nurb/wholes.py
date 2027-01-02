"""A system as the page shows it: the picture of all of it, which parts are printed, and what is left to print with what those parts
hang on. `arrange` puts the parts in place, and this reads what it takes from the library. All of it only while `systems.OPEN`.

What is printed is what `printed_fits` has, the one record of it (`refit`): a print that nurb saw finish, or the person saying so."""

import hashlib
import json

import mcp_types as types
import numpy as np

from . import arrange, db, engine_run, fit_rooms, fit_tests, goes_with, making, plate, refit, saved_sizes, shared, systems

VERSION = 8  # of how a whole is arranged and drawn, for the pictures that are kept
_shapes = {}


def _said(conn, project_id):
    rows = db.parts_of(conn, project_id)
    return rows, {row["name"]: row["source"] or "" for row in rows if row["kind"] == "module"}, {row["name"]: float(row["value"]) for row in db.measurements_of(conn, project_id)}


def of(conn, project_id):
    """The system of a project, or None. While it is closed there is none."""
    if not systems.OPEN:
        return None
    _, sources, numbers = _said(conn, project_id)
    found = systems.find(sources, numbers)
    return None if found and found.get("below") else found  # one that only stands on somebody else's so far has nothing of its own


def _reach(name, uses, seen=()):
    """Everything that is in a put-together view, also by way of another one."""
    for used in uses.get(name, ()):
        if used not in seen and used != name:
            seen = (*seen, used)
            seen = (*seen, *(one for one in _reach(used, uses, seen) if one not in seen))
    return seen


def inside(system, parts):
    """{a piece: the put-together view it comes with}. A view that says with `fit_at` where it hangs is one part of the system, and its
    pieces are made for it. What other parts need too, like a bracket, stays a part by itself. `parts` have "name", "fits", "asks", "bbox"
    and "source"."""
    uses = {part["name"]: shared.placed(part["source"] or "") for part in parts}
    fits = {part["name"]: part["fits"] for part in parts}
    out = {}
    for view in parts:
        if uses[view["name"]] and view["fits"]:
            for piece in _reach(view["name"], uses):
                if piece in fits:
                    out.setdefault(piece, view["name"])
    needs = arrange.needs(system, parts)
    stays = {*system["first"], (system["base"] or {}).get("part"), *(name for part, wanted in needs.items() if part not in out for name in wanted)}
    return {piece: view for piece, view in out.items() if piece not in stays}


def owners(conn, project_id, rows):
    """`shared.owners` for the print plate of a system, or None for a project that isn't one. A view that doesn't say where it hangs only shows
    parts together: they print by themselves, and the view doesn't."""
    if of(conn, project_id) is None:
        return None
    system, members, _ = _parts(conn, project_id)
    pieces, sources = inside(system, _all(conn, project_id)), {row["name"]: row["source"] or "" for row in rows}
    uses = {name: shared.placed(source) for name, source in sources.items()}
    hangs = {part["name"] for part in members if part["fits"]}
    scenes = {name for name in sources if uses[name] and name not in hangs and {*hangs, *pieces} & set(_reach(name, uses))}
    rest = shared.owners({name: source for name, source in sources.items() if name not in scenes and name not in hangs and name not in pieces})
    return rest | pieces | dict.fromkeys(scenes)


def _all(conn, project_id):
    """Every part of the project with what its last good build says, scenes too."""
    out = []
    for row in db.parts_of(conn, project_id):
        if row["kind"] != "part" or row["archived"] or fit_tests.tries_a_system(row["name"]):
            continue
        run = conn.execute(
            "SELECT b.id, b.stats FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id"
            " WHERE r.part_id = ? AND b.status = 'ok' AND b.glb IS NOT NULL ORDER BY b.started_at DESC LIMIT 1", (row["id"],)).fetchone()
        stats = json.loads(run["stats"] or "{}") if run else {}
        out.append({
            "id": row["id"], "name": row["name"], "run": run and run["id"], "fits": stats.get("fits") or [], "bbox": stats.get("bbox"), "asks": systems.asks(row["source"]),
            "source": row["source"], "together": bool(stats.get("assembles") or shared.placed(row["source"] or "")), "unprinted": making.nothing_printed(stats),
        })
    return out


def _parts(conn, project_id):
    """(the parts of a system with their last good build, what else its shared files say). The test print is no part of it. A put-together view
    that says where it hangs is one, in the place of its pieces, and any other is only a scene."""
    _, sources, numbers = _said(conn, project_id)
    system, every = systems.find(sources, numbers), _all(conn, project_id)
    pieces = inside(system, every)
    out = [part for part in every if part["name"] not in pieces and (part["fits"] or not part["together"])]
    first = {name: n for n, name in enumerate(system["first"])}
    out.sort(key=lambda part: first.get(part["name"], len(first)))
    return system, out, hashlib.sha256(json.dumps([VERSION, sorted(sources.items()), sorted(numbers.items())]).encode()).hexdigest()


def _printed(conn, project_id, parts):
    """The names of those with a finished print, as `refit` writes them down. One nurb never heard of counts as not printed."""
    has = {row["part_id"] for row in conn.execute("SELECT DISTINCT f.part_id FROM printed_fits f JOIN parts p ON p.id = f.part_id WHERE p.project_id = ?", (project_id,))}
    return {part["name"] for part in parts if part["id"] in has}


def _key(parts, files, printed):
    return hashlib.sha256(json.dumps([files, [[part["name"], part["run"]] for part in parts], sorted(printed)]).encode()).hexdigest()[:32]


def _mostly(parts, printed):
    """The printed ones for the picture, or None while there are none, or nothing else: then colors would say nothing, and all have theirs."""
    names = {part["name"] for part in parts}
    return printed if printed and printed != names else None


def told(conn, project_id):
    """What the page needs of a system, without drawing anything."""
    system, parts, files = _parts(conn, project_id)
    printed = _printed(conn, project_id, parts)
    needs, every = arrange.needs(system, parts), _all(conn, project_id)
    pieces = inside(system, every)
    base, first = system["base"], next(iter(system["fits"].values()))
    built = [part for part in parts if part["run"]]
    return {
        "whole": system["whole"], "first": system["first"], **({"invented": system["invented"]} if system["invented"] else {}), "base": base and {key: base[key] for key in ("name", "how", "part") if key in base},
        "fits": [{
            "name": name, "says": fit["says"], "stays": fit["stays"],
            "steps": [None if step is None else round(step["long"], 3) for step in fit["steps"]] if fit is first or not fit["follows"] else None,
        } for name, fit in system["fits"].items()],
        "parts": {part["id"]: {"printed": part["name"] in printed, **({"needs": needs[part["name"]]} if part["name"] in needs else {})} for part in parts},
        # Made for a view that is a part itself, so the page has no place for them beside it.
        "pieces": [part["id"] for part in every if part["name"] in pieces],
        "picture": _key(built, files, printed) if any(part["fits"] for part in built) else None,
        "your_fit": fit_rooms.settled(conn, project_id),
    }


def _bought_shapes(conn, project_id, system, files):
    """What the bought base gives and takes, which only the project's own code can draw, so the walled worker does. {} when it can't be had
    now, and None when nobody needs it."""
    wants = [name for name, fit in system["fits"].items() if not fit["follows"] and any(fit["steps"])]
    if not wants or not system["base"] or system["base"]["how"] == "printed":
        return None
    if files not in _shapes:
        database = conn.execute("PRAGMA database_list").fetchone()["file"]
        with engine_run.store_released():
            try:
                made = {name: {side: _sound(*said) for side, said in sides.items()} for name, sides in engine_run.fit_shapes(database, project_id).items() if name in wants}
            except Exception as why:
                print(f"a system's picture without its base: {type(why).__name__}: {why}", flush=True)
                return {}
        while len(_shapes) > 16:
            _shapes.pop(next(iter(_shapes)))
        _shapes[files] = made
    return _shapes[files]


def _sound(points, faces):
    """Triangles from a design's own code, held against what triangles are."""
    points, faces = np.array(points, dtype=float).reshape(-1, 3), np.array(faces, dtype=np.int64).reshape(-1, 3)
    if not 0 < len(faces) <= 200_000 or not np.isfinite(points).all() or np.abs(points).max() > 1e4 or faces.min() < 0 or faces.max() >= len(points):
        raise ValueError("no triangles to draw")
    return points, faces


def _whole(conn, project_id, parts, system, files, public=False):
    shapes = _bought_shapes(conn, project_id, system, files)
    parts = [with_glb(conn, part) | {"public": public} for part in parts]
    with engine_run.store_released():
        whole = arrange.arrange(system, [with_meshes(part) for part in parts], shapes)
    whole.bare = shapes == {}  # good enough to look at now, and nothing to keep
    return whole


def with_glb(conn, part):
    if "glb" in part:
        return part
    row = conn.execute("SELECT glb FROM build_runs WHERE id = ?", (part["run"],)).fetchone()
    return part | {"glb": row["glb"]}


def with_meshes(part):
    """A part as `arrange` takes it, from the GLB of a build."""
    from . import in_use

    loaded = in_use._open(part["glb"])
    names = [(node, loaded.graph[node][1]) for node in loaded.graph.nodes_geometry]
    meshes = [(name, in_use._triangles(loaded, node, paint=False)) for node, name in names if name.split("@")[0] != "context"]
    return {"name": part["name"], "fits": part["fits"], "meshes": meshes, "beside": in_use.beside(part, loaded=loaded)}


def _runs(found):
    flat = found.ravel()
    starts = np.concatenate([[0], np.flatnonzero(np.diff(flat.astype(int))) + 1])
    return np.stack([flat[starts], np.diff(np.append(starts, len(flat)))], axis=1).ravel().tolist()


def _now(conn, project_id):
    """(the system, its parts, its built parts, the printed ones, what its picture goes by), or None while nothing that fits is built."""
    if of(conn, project_id) is None:
        return None
    system, parts, files = _parts(conn, project_id)
    printed, built = _printed(conn, project_id, parts), [part for part in parts if part["run"]]
    return (system, files, built, printed, _key(built, files, printed)) if any(part["fits"] for part in built) else None


def picture(conn, project_id, dark=False, density=1):
    """The whole as it is now, as PNG bytes with `density` pixels to a point, or None. Kept on disk, so a library full of systems opens at
    once, and only the newest of each density: one of a system that has changed since is never asked for again."""
    if (now := _now(conn, project_id)) is None:
        return None
    system, files, built, printed, key = now
    kind = f"whole-{project_id}-{density}"
    if png := saved_sizes.kept(f"{kind}-{key}", dark):
        return png
    whole = _whole(conn, project_id, built, system, files)
    with engine_run.store_released():
        png = arrange.picture(whole, _mostly(built, printed), dark, density)
        if not whole.bare:
            saved_sizes.keep(f"{kind}-{key}", dark, png, instead=kind)
    return png


def where(conn, project_id, density=1):
    """Which part is where on that picture: {"key", "across", "parts": their ids, "left": those without a place, "where": [number,
    how many pixels in a row, …] for every pixel of that density, a number being its part's from 1 and 0 nothing}. None without a picture."""
    if (now := _now(conn, project_id)) is None:
        return None
    system, files, built, printed, key = now
    whole = _whole(conn, project_id, built, system, files)
    with engine_run.store_released():
        found, names = arrange.where(whole, _mostly(built, printed), density)
    ids = {part["name"]: part["id"] for part in built}
    return {"key": key, "across": found.shape[1], "parts": [ids[name] for name in names], "left": [ids[name] for name in whole.left if name in ids], "where": _runs(found)}


def public(conn, project_id, part_ids=None, runs=None):
    """(GLB, [x, y, z] in mm) of the arranged whole for somebody else's eyes: each part in its own color, and nothing that says which are
    printed. `part_ids` are the parts that go along, all of them when it is left out. `runs` are the builds to take instead of the last
    ones, {part id: {"glb", "stats"}}, for whoever built them anew at the starting room. (None, None) when nothing in it fits together."""
    if of(conn, project_id) is None:
        return None, None
    system, parts, files = _parts(conn, project_id)
    if runs:
        for part in parts:
            if (run := runs.get(part["id"])) is not None:
                stats = run["stats"]
                part.update(glb=run["glb"], fits=(json.loads(stats) if isinstance(stats, str) else stats).get("fits") or [])
    parts = [part for part in parts if ("glb" in part or part["run"]) and (part_ids is None or part["id"] in part_ids)]
    if not any(part["fits"] for part in parts):
        return None, None
    whole = _whole(conn, project_id, parts, system, files, public=True)
    with engine_run.store_released():
        return arrange.glb(whole) if whole.pieces else (None, None)


def bought(conn, project_id):
    """The GLB of a small piece of what somebody buys for this system, or None."""
    system, _, files = _parts(conn, project_id)
    if not system["base"] or system["base"]["how"] != "bought":
        return None
    shapes = _bought_shapes(conn, project_id, system, files)
    with engine_run.store_released():
        whole = arrange.bought(system, shapes)
        return whole and arrange.glb(whole)[0]


def rest(conn, project_id):
    """{part id: how many} of what isn't printed, with what those parts can't be used without in the right number, and as much of a printed base as they
    stand on while there is none yet."""
    system, parts, files = _parts(conn, project_id)
    printed, ids = _printed(conn, project_id, parts), {part["name"]: part["id"] for part in parts}
    needs, holders = arrange.needs(system, parts), {}
    left = [part for part in parts if part["name"] not in printed and part["run"] and not part.get("unprinted")]
    for part in parts:
        for name, many in needs.get(part["name"], {}).items():
            if part in left or name not in printed:  # a holder is printed, and its pins aren't
                holders[name] = holders.get(name, 0) + many
    out = {part["id"]: holders.get(part["name"], 1) for part in left} | {ids[name]: many for name, many in holders.items()}
    base = arrange.base_part(system, parts)
    if base is not None and base in left:
        whole = _whole(conn, project_id, left, system, files)
        out[base["id"]] = max(1, sum(piece.role == "base" and piece.part == base["name"] for piece in whole.pieces))
    return out


def put_on_plate(conn, project_id):
    """The print plate holds exactly the rest. Returns it."""
    wanted = rest(conn, project_id)
    _, rows, _ = plate.items(conn, project_id)
    # A lid and its box that hang nowhere are on the plate as what they make together.
    there, names = {row["name"]: row["id"] for row in rows}, {row["id"]: row for row in db.parts_of(conn, project_id)}
    owner = shared.owners_of(names.values())
    for id in [id for id in wanted if id not in there.values()]:
        if (made := there.get(owner.get(names[id]["name"]))) is not None:
            wanted.setdefault(made, 1)
            del wanted[id]
    chosen = {row["id"]: {"count": wanted.get(row["id"], 1), "on": row["id"] in wanted} for row in rows}
    saved = db.plate_of(conn, project_id)["parts"]
    # Saved sizes that were on it are no part of the rest.
    chosen |= {key: {"on": False} for key in saved if "/" in key and key.partition("/")[0] in chosen}
    # Split at once when it needs more than one: nobody who wants all of it has another choice.
    plate.change(conn, project_id, chosen, split=True)
    return {id: many for id, many in wanted.items() if id in chosen}


def part_on_plate(conn, part_id, count):
    """The print plate holds so many of this part, and what they can't be used without."""
    part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
    _, rows, _ = plate.items(conn, part["project_id"])
    wanted = {part["name"]: count} | {name: many * count for name, many in goes_with.Needs(conn, part["project_id"]).of(part["name"]).items()}
    chosen = {row["id"]: {"count": wanted[row["name"]], "on": True} if row["name"] in wanted else {"on": False} for row in rows}
    saved = db.plate_of(conn, part["project_id"])["parts"]
    chosen |= {key: {"on": False} for key in saved if "/" in key and key.partition("/")[0] in chosen}
    plate.change(conn, part["project_id"], chosen, split=True)


# ---------------------------------------------------------------- what the agent can do about it


TOOL = types.Tool.model_validate({
    "name": "mark_printed",
    "title": "Remember what is printed",
    "description": "Which parts of a system the person has printed, and what is left to print with what those parts hang on. With `parts`, first remember that these are printed, or with `printed` false that they aren't. Only when the person says so in their own words, never because a file was exported. Without `parts` it only answers.",
    "inputSchema": {
        "type": "object", "additionalProperties": False, "required": ["project_id"],
        "properties": {
            "project_id": {"type": "string", "description": "From list_projects or create_project."},
            "parts": {"type": "array", "items": {"type": "string"}, "maxItems": 200, "description": "Names of parts, as get_project has them."},
            "printed": {"type": "boolean", "description": "False when they aren't printed after all. True when left out."},
        },
    },
    "annotations": {"readOnlyHint": False, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
})


def mark(conn, args):
    """What mark_printed answers. ValueError says what is wrong."""
    project_id = args["project_id"]
    if of(conn, project_id) is None:
        raise ValueError("this project has no SYSTEM in a shared file, so there is no whole to print")
    _, parts, _ = _parts(conn, project_id)
    ids = {part["name"]: part["id"] for part in parts}
    if strange := [name for name in args.get("parts") or () if name not in ids]:
        raise ValueError(f"no part of this system is called {', '.join(strange)}. It has {', '.join(ids)}")
    for name in args.get("parts") or ():
        say_printed(conn, ids[name], project_id, args.get("printed", True))
    printed, names = _printed(conn, project_id, parts), {id: name for name, id in ids.items()}
    return {"printed": sorted(printed), "not_printed": sorted(set(ids) - printed), "left_to_print": {names[id]: many for id, many in rest(conn, project_id).items()}}


def say_printed(conn, part_id, project_id, printed):
    """The person has it as it is built now, or doesn't have it after all."""
    if not printed:
        with db.transaction(conn):
            conn.execute("DELETE FROM printed_fits WHERE part_id = ?", (part_id,))
        return db.changed("part", part_id, project_id)
    run = db.latest_ok_run(conn, part_id)
    if run is None:
        raise ValueError("nurb has no build of this part, so there was nothing to print")
    found = refit._fits(conn, part_id)  # with the room each fit got
    refit._printed(conn, part_id, refit._keeping(conn, found) if found else {"revision": run["revision_id"], "fits": []})
