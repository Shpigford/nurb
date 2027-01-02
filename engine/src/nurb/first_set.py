"""The first small set of a new system, until its test print is answered: the test, the base, one useful part, and a picture of them
together. The parts say themselves where they hold each other (`stats.fits`), so nobody places anything."""

import functools
import hashlib
import json

import numpy as np

from . import around, arrange, db, fit_rooms, pick_joint, systems

BASE, PART = pick_joint.TONES[0], pick_joint.TONES[1]
WIDE, TALL = 900, 460
MOST = 40  # places of the base that are looked at


def of(conn, project_id, folder):
    """What the page shows in place of the list of parts, or None: for a system that has only its first parts, and whose fit nobody
    has settled on this printer."""
    if not systems.OPEN or not folder:
        return None
    system = fit_rooms._system(conn, project_id)
    if system is None or not system["first"] or system.get("below"):
        return None
    built = {part["name"]: (part, stats) for part, stats in fit_rooms._built(conn, project_id)}
    test = next((name for name, (_, stats) in built.items() if stats.get("room_steps")), None)
    names = [part["name"] for part in db.parts_of(conn, project_id) if part["kind"] == "part" and not part["archived"] and part["source"]]
    if set(names) - set(system["first"]) - {test}:
        return None
    if test and all(one["chosen"] for one in (fit_rooms.question(conn, *built[test]) or {"fits": [{"chosen": None}]})["fits"]):
        return None
    if not any(fit["room"] for fit in system["fits"].values()) and names and all(name in built and built[name][1] for name in names):
        return None  # no fit in it has anything to settle, so this is only for while its parts are being made
    picked = pick_joint.last_picked(conn, project_id)
    if not names and not picked:
        return None
    base = (system["base"] or {}).get("part")
    order = [name for name in dict.fromkeys([test, base, *system["first"], *names]) if name in names]
    set_ = _placed(system, {name: stats for name, (_, stats) in built.items() if name != test})
    many = {name: sum(one == name for one, _ in set_) for name in names}
    runs = _runs(conn, [built[name][0] for name in dict.fromkeys(name for name, _ in set_)])
    ready = bool(set_) and len(runs) == len({name for name, _ in set_})
    address = lambda ids, name="": f"/api/first-set/{project_id}.png?mark={hashlib.sha256(json.dumps([ids, name]).encode()).hexdigest()[:24]}{f'&part={name}' if name else ''}"  # noqa: E731
    own = _runs(conn, [built[name][0] for name in order if name in built])
    return {
        **({"picture": address([sorted(runs.items()), around.mark(conn, project_id)])} if ready else {"picked": picked} if picked else {}),
        "test": test,
        "parts": [{
            "name": name, "many": max(1, many.get(name, 1)), **({"picture": address(own[name], name)} if name in own else {}),
            **({"tries": built[test][1]["room_steps"]} if name == test else {}),
        } for name in order],
    }


def _runs(conn, parts):
    out = {}
    for part in parts:
        run = db.latest_ok_run(conn, part["id"])
        if run is not None and run["glb"] is not None:
            out[part["name"]] = run["id"]
    return out


def _whole(place):
    return np.vstack([np.array(place, dtype=float).reshape(3, 4), (0, 0, 0, 1)])


def _onto(there, here):
    """Where a part goes so that its place `here` is the place `there` of another one."""
    return _whole(there) @ np.linalg.inv(_whole(here))


def _sides(stats, side):
    return [row for row in stats.get("fits") or () if row["side"] == side]


def _neighbors(stats):
    """Where the same part goes on beside or on top of itself, one for each way it is held."""
    out = []
    for gives in _sides(stats, "gives"):
        turn = np.array(gives["places"][0]).reshape(3, 4)[:, :3]
        for takes in _sides(stats, "takes"):
            if takes["fit"] == gives["fit"] and np.abs(np.array(takes["places"][0]).reshape(3, 4)[:, :3] - turn).max() < 1e-3 and takes["count"] == gives["count"]:
                out.append(_onto(gives["places"][0], takes["places"][0]))
    return out


def _solid(mesh):
    """The part as something that can be held against another one, or its box when its triangles don't close."""
    import manifold3d

    from . import goes_on

    solid = goes_on._solid(mesh.vertices, mesh.faces)
    if solid.status() == manifold3d.Error.NoError and not solid.is_empty():
        return solid
    low, high = mesh.bounds
    return manifold3d.Manifold.cube(tuple(high - low)).translate(tuple(low))


def _in_another(solid, at, others):
    """Whether a part would stand in one that is there already."""
    here = solid.transform(at[:3])
    return any((here ^ other).volume() > 0.1 * min(here.volume(), other.volume()) for other in others)


def _placed(system, stats, solids=None):
    """[(part, where it is)] of the picture: the base, laid out as far as one part needs, and that part on it or beside it. With
    `solids`, each part as `_solid` has it, nothing stands in another one."""
    base = (system["base"] or {}).get("part")
    useful = next((name for name in [*system["first"], *stats] if name in stats and name != base), None)
    if base not in stats:
        if useful is None:
            return []
        return [(useful, np.eye(4)), *((useful, at) for at in _neighbors(stats[useful])[:1])]
    out = [(base, np.eye(4)), *((base, at) for at in (_neighbors(stats[base])[:2] if system["whole"] == "desk" else ()))]
    there = [solids[base].transform(at[:3]) for _, at in out] if solids else []
    if useful is None:
        return out
    box = np.array(stats[useful].get("bbox") or (0, 0, 0), dtype=float)
    middle = np.mean([at[:3, 3] for _, at in out], axis=0) + np.array([*(np.array(stats[base].get("bbox") or (0, 0, 0), dtype=float)[:2] / 2), 0])
    best = None
    for mine in stats[useful].get("fits") or ():
        for theirs in stats[base].get("fits") or ():
            if theirs["fit"] != mine["fit"] or theirs["side"] == mine["side"]:
                continue
            for _, copy in out:
                for place in theirs["places"][:MOST]:
                    at = copy @ _onto(place, mine["places"][0])
                    away = float(np.linalg.norm((at @ [*(box[:2] / 2), 0, 1])[:3] - middle))
                    if (best is None or away < best[0] - 1e-6) and not (solids and _in_another(solids[useful], at, there)):
                        best = away, at
    return [*out, (useful, best[1])] if best else out


@functools.lru_cache(maxsize=16)
def _drawn(mark, dark, pieces, turn, wide, tall):
    import trimesh

    from . import raster

    meshes = []
    for n, (glb, at, tone, *said) in enumerate(pieces):
        solid = raster._split(glb)[0]
        mesh = trimesh.Trimesh(solid.vertices, solid.faces, process=False)
        if said:
            rows, fits = json.loads(said[0])
            mesh = trimesh.util.concatenate([one for _, one in arrange.together({"meshes": [("", mesh)], "fits": rows}, fits)["meshes"]])
        mesh.apply_transform(np.array(at).reshape(4, 4))
        points = np.asarray(mesh.vertices) @ np.array(turn).reshape(3, 3).T
        meshes.append((f"color-{tone[1:]}-{n}", trimesh.Trimesh(points, np.asarray(mesh.faces), process=False)))
    return raster.encode_png(raster.frame(raster.Shot(meshes), raster.VIEW, wide * 2, tall * 2, shadow=None, page=raster.PAGE[dark], sharp=2))


def shot(conn, project_id, only=None):
    """What `picture` needs, read under the store's lock, or None. `only` is one part by itself, in the color it has among the others."""
    from . import raster

    system = fit_rooms._system(conn, project_id) if systems.OPEN else None
    if system is None:
        return None
    built = {part["name"]: (part, stats) for part, stats in fit_rooms._built(conn, project_id)}
    parts = {name: stats for name, (_, stats) in built.items() if not stats.get("room_steps")}
    names = [only] if only else list(dict.fromkeys(name for name, _ in _placed(system, parts)))
    glbs = {name: bytes(run["glb"]) for name in names if name in built and (run := db.latest_ok_run(conn, built[name][0]["id"])) is not None and run["glb"]}
    if not names or len(glbs) < len(names):
        return None
    base = (system["base"] or {}).get("part")
    gray = {base} | ({name for name in built if built[name][1].get("room_steps")})
    if only:
        set_, turn = [(only, np.eye(4))], np.eye(3)
    else:
        set_ = _placed(system, parts, {name: _solid(raster._split(glb)[0]) for name, glb in glbs.items()})
        first = next(iter(parts[set_[0][0]].get("fits") or ()), None)
        turn = pick_joint._upright(system["whole"], np.array(first["places"][0]).reshape(3, 4)[:, :3]) if first else np.eye(3)
    if not only and base is None and (thing := around.beside(conn, project_id, system, parts[set_[0][0]])):
        glb, at, turn = thing
        return ((glb, tuple(np.eye(4).ravel()), BASE), (glbs[set_[0][0]], tuple(at.ravel()), PART)), tuple(turn.ravel())
    # A pin that prints beside its holder is in its hole here.
    said = {name: (json.dumps([parts[name].get("fits") or [], {key: {"steps": fit["steps"], "follows": fit["follows"]} for key, fit in system["fits"].items()}]),) if not only else () for name in glbs}
    return tuple((glbs[name], tuple(at.ravel()), BASE if name in gray or (base is None and n == 0 and not only) else PART, *said[name]) for n, (name, at) in enumerate(set_)), tuple(turn.ravel())


def picture(found, mark, dark, small=False):
    return _drawn(mark, dark, *found, *((420, 260) if small else (WIDE, TALL)))
