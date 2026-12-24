"""A piece for the laser, read off its solid in the build: the lines cut right through it, and the shallow
recesses in one face, which are engraved. The kernel's half of `laser.py`.

A laser cuts straight down and right through, and burns away a little of the top. So the piece has to be
two flat faces, square walls and nothing else but recesses in one face, and its volume has to add up to that.
"""

from . import checks, outlines

# The deepest a recess is engraving and not a pocket, in mm, and as a share of the sheet.
DEEP = 1.0
SHARE = 0.5


def read(solid):
    """What to cut and engrave, seen from the engraved side, or {"problem": why nurb can't say}. The same as
    `panels.read` gives, with `engraved` [{loops, deep}]: each loop a closed line, and what is inside an odd
    number of them is burned."""
    from . import panels
    from .meshpart import Mesh

    if isinstance(solid, Mesh) or not hasattr(solid, "wrapped"):
        return {"problem": "it is a mesh, and a laser file needs a solid with flat faces"}
    found = checks.kept(solid, "laser", lambda: _read(solid.moved(solid.location.inverse())))
    if "at" not in found:
        return found
    found = {**found, "at": panels._matrix(solid.location) @ found["at"]}
    # With nothing to engrave, the side that looks up lies up, or else the one that looks to the front, as on
    # an order: a cut-out letter reads right, and the good face of a sheet ends up where it is seen.
    x, y, z = (float(v) for v in found["at"][:3, 2])
    if not found["engraved"] and (z if abs(z) > 0.3 else -y if abs(y) > 0.3 else x) < 0:
        _turn_over(found)
    return found


def _read(solid):
    from . import panels

    try:
        return _described(solid)
    except panels._Cannot as why:
        return {"problem": str(why)}
    except Exception as exc:
        return {"problem": f"nurb could not read its shape ({type(exc).__name__})"}


def _described(solid):
    from build123d import GeomType, Location, Plane, extrude

    from . import panels

    no = panels._Cannot
    bodies = solid.solids()
    if len(bodies) != 1:
        raise no(f"it is {len(bodies)} separate pieces under one name. Leave a bridge to what falls out, like the middle of a cut-out O, or mark each piece with its own made()")
    body = bodies[0]
    planes = [f for f in body.faces() if f.geom_type == GeomType.PLANE]
    if not planes:
        raise no("it isn't flat")
    biggest = max(planes, key=lambda f: f.area)
    up = biggest.normal_at(biggest.center())
    ground = Plane(origin=biggest.center(), z_dir=up).location
    laid = body.moved(ground.inverse())
    box = laid.bounding_box()
    low, high, thick = box.min.Z, box.max.Z, box.size.Z
    level = [(f, f.normal_at(f.center()).Z, f.center().Z) for f in laid.faces() if f.geom_type == GeomType.PLANE and abs(f.normal_at(f.center()).Z) > 1 - 1e-7]
    sides = {1: [f for f, way, z in level if way > 0 and abs(z - high) < 1e-3], -1: [f for f, way, z in level if way < 0 and abs(z - low) < 1e-3]}
    floors = [(f, 1 if way > 0 else -1, high - z if way > 0 else z - low) for f, way, z in level if low + 1e-3 < z < high - 1e-3]
    facing = {way for _, way, _ in floors}
    if len(facing) > 1:
        raise no("it has something cut partway in from both faces, and a laser burns one face. Keep it all on one")
    front = facing.pop() if facing else 1
    back = sides[-front]
    if len(back) != 1 or not sides[front]:
        raise no("it isn't flat and one thickness, so a laser can't cut it")
    back = back[0]
    if deep := max((d for *_, d in floors), default=0.0):
        if deep > max(DEEP, 0.0) + 1e-6 or deep > SHARE * thick + 1e-6:
            raise no(f"it has something cut {deep:.1f} mm deep, partway through. A laser cuts right through. Up to {min(DEEP, SHARE * thick):.1f} mm deep is engraving")
    # Every wall straight down and every other face level: then it is its back face, all the way up, less the recesses.
    if not all(_square(f) for f in laid.faces()):
        raise no("it isn't flat with square edges. A laser cuts straight down, so leave out bevels, rounded edges, countersinks and holes in an edge")
    plain = extrude(back, amount=thick, dir=(0, 0, front)) if floors else laid
    out = panels._read(plain.solid() if hasattr(plain, "solid") else plain, prism=True)
    if "problem" in out:
        raise no(out["problem"].replace("can't be cut from sheet", "a laser can't cut it").replace("so it a laser", "so a laser"))
    out.pop("curved", None)
    out["engraved"] = []
    if floors:
        frame = _plane(out["at"]).location.inverse()
        free = []
        for f, way, d in sorted(floors, key=lambda row: -row[0].area):
            here = f.moved(frame)
            over = here.normal_at(here.center()).Z < 0
            here = here.moved(Location((0, 0, -here.center().Z)))
            loops = [panels._traced(wire, free) for wire in (here.outer_wire(), *here.inner_wires())]
            loops = [outlines.ring(c) if (c := outlines.circle(loop)) else loop for loop in loops]
            out["engraved"].append({"loops": loops, "deep": round(d, 3)})
        if over:
            _turn_over(out)
        out["engraved"].sort(key=lambda e: tuple(round(min(p[k] for loop in e["loops"] for p in loop), 1) for k in (0, 1)))
    out["at"] = panels._matrix(ground) @ out["at"]
    return out


def _square(face):
    """Is this face level, or a wall that goes straight down?"""
    from build123d import GeomType

    from . import panels

    if face.geom_type == GeomType.PLANE:
        lean = abs(face.normal_at(face.center()).Z)
        return lean < 1e-5 or lean > 1 - 1e-7
    if face.geom_type == GeomType.CYLINDER:
        return face.axis_of_rotation is not None and abs(face.axis_of_rotation.direction.Z) > 1 - 1e-6
    return panels._upright(face)


def _plane(at):
    from build123d import Plane, Vector

    return Plane(Vector(*map(float, at[:3, 3])), x_dir=Vector(*map(float, at[:3, 0])), z_dir=Vector(*map(float, at[:3, 2])))


def _turn_over(out):
    """The same piece described from its other face, which is the one that lies up in the laser."""
    import numpy as np

    length, thick = out["size"][0], out["thick"]
    over = lambda loop: outlines.turned_over(loop, length)  # noqa: E731
    out["outline"], out["openings"] = over(out["outline"]), [over(loop) for loop in out["openings"]]
    out["rounds"] = [[length - u, v, r] for u, v, r in out["rounds"]]
    out["holes"] = [{**h, "at": [length - h["at"][0], h["at"][1]]} for h in out["holes"]]
    out["engraved"] = [{**e, "loops": [over(loop) for loop in e["loops"]]} for e in out["engraved"]]
    flip = np.array([[-1, 0, 0, length], [0, 1, 0, 0], [0, 0, -1, thick], [0, 0, 0, 1]], dtype=float)
    out["at"] = out["at"] @ flip
