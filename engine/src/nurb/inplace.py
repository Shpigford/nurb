"""Print-in-place: several bodies that leave the printer as one print, already assembled.

A gear cartridge, a captive hinge or a chain prints with its moving bodies in place,
held apart by a gap the slicer keeps open. Everywhere else in nurb, a part in several
bodies is a mistake, two pieces nobody asked for, and the `solids` rule says so. This
is the declaration that the bodies are on purpose, and the gap is what the checks hold
it to: bodies that touch print fused, and a gap under the moving fit prints fused on
the next printer.
"""

import contextvars

MOVING = 0.3  # the fits table's moving pair: the least that frees on any printer

# The hinges drawn during this build. A body loses its attributes to the next boolean, so
# they are held here, and print_in_place finds whose knuckles they are from the geometry.
JOINTS = contextvars.ContextVar("nurb_joints", default=None)


def joined(**hinge):
    """Remember a hinge add_hinge drew, for print_in_place to turn into motion."""
    held = JOINTS.get()
    if held is not None:
        held.append(hinge)


def print_in_place(*bodies, gap=MOVING):
    """Bodies that print together already assembled, at least `gap` mm apart everywhere.

    Every body stands on the bed, because one that starts in the air has nothing to
    print on, and the gap is checked between every pair. Polish each body before
    passing it in; the result is the part to return. The set prints in one filament.
    """
    from build123d import Compound, Solid

    solids = [s for b in bodies for s in ([b] if isinstance(b, Solid) else b.solids())]
    if len(solids) < 2:
        raise ValueError("print_in_place() needs two or more bodies; one body is an ordinary part")
    if gap < MOVING:
        raise ValueError(
            f"a {gap}mm gap prints fused on most printers: bodies that move apart need "
            f"{MOVING}mm or more, the fits table's moving pair"
        )
    whole = Compound(children=solids)
    whole._nurb_in_place = float(gap)
    made = JOINTS.get() or []
    whole._nurb_hinges, lost = _hinges(solids, made)
    if lost:
        whole._nurb_still = [f"{lost} of the {len(made)} hinges drawn here {'joins' if lost == 1 else 'join'} no two of these bodies in a way that can swing, so {'it is' if lost == 1 else 'they are'} neither checked nor shown moving. A body has to stay where add_hinge() left it"]
    return whole


def _hinges(solids, made):
    """(each hinge that joins two of these bodies: its axis and travel, and which bodies swing; how many do not).

    A body that was moved after add_hinge has no knuckle where the hinge was drawn, and one
    that is hinged all the way round a loop cannot swing by itself. Neither is a motion."""
    from build123d import Vector

    def owner(points):
        held = [i for i, s in enumerate(solids) if all(s.is_inside(Vector(*p)) for p in points)]
        return held[0] if len(held) == 1 else None

    links, lost = [], 0
    for hinge in made:
        fixed, moving = (owner([p for o, p in hinge["knuckles"] if o == who]) for who in ("fixed", "moving"))
        if fixed is None or moving is None or fixed == moving:
            lost += 1
            continue
        # Two hinges on one line, as at both ends of a lid, are one motion.
        twin = next((k for k in links if {k["fixed"], k["moving"]} == {fixed, moving} and _same_line(k, hinge)), None)
        if twin is None:
            links.append(dict(hinge, fixed=fixed, moving=moving))
        else:
            twin["reach"] = max(twin["reach"], hinge["reach"])
            if twin["moving"] == moving and (twin["axis"] - hinge["axis"]).length < 1e-6:
                twin["through"] = (max(twin["through"][0], hinge["through"][0]), min(twin["through"][1], hinge["through"][1]))
    out = []
    for link in links:
        swings, more = {link["moving"]}, True
        while more:  # what hangs off the moving body goes with it
            near = {e for k in links if k is not link for e in (k["fixed"], k["moving"]) if swings & {k["fixed"], k["moving"]}}
            more = bool(near - swings)
            swings |= near
        if link["fixed"] in swings:
            lost += 1
            continue
        lo, hi = link["through"]
        out.append(dict(
            origin=tuple(link["origin"]), axis=tuple(link["axis"]), reach=link["reach"],
            through=(min(0.0, float(lo)), max(0.0, float(hi))), moving=sorted(swings),
            # Held by no hinge, a captive peg or a chain: it can go along with either side.
            loose=sorted(set(range(len(solids))) - {e for k in links for e in (k["fixed"], k["moving"])}),
        ))
    return out, lost


def _same_line(a, b):
    way, across = a["axis"], b["origin"] - a["origin"]
    return way.cross(b["axis"]).length < 1e-6 and across.cross(way).length < 1e-3


def bodies(shape):
    """The bodies of a print-in-place part where they are now, each wrapped as a part.

    Read from the shape at check time, so a set turned over after it was declared is
    judged as it prints. Handed a bare solid, OCCT measures a point inside it as zero
    from the solid where the wall rule wants the distance to the surface, and spends
    five times as long getting there; wrapped, it answers like any part.
    """
    from build123d import Compound

    held = getattr(shape, "_nurb_bodies", None)
    if held is not None and held[0] == shape.location:
        return held[1]  # as the build left them, carrying their lettering
    return [Compound(children=[s]) for s in shape.solids()]


def checked_bodies(shape, check):
    """A translated copy of a clean body is clean. Recheck failures so their
    coordinates belong to each copy, and lettering because it carries its own rules."""
    clean = set()
    for i, body in enumerate(bodies(shape), 1):
        solid = body.solids()[0].wrapped
        rotation = solid.Location().Transformation().VectorialPart()
        axes = tuple(rotation.Column(i).Coord() for i in (1, 2, 3))
        key = (solid.TShape(), solid.Orientation(), axes)
        plain = getattr(body, "_nurb_text", None) is None
        if plain and key in clean:
            continue
        findings = check(body)
        if plain and not findings:
            clean.add(key)
        for finding in findings:
            yield i, finding


def findings(shape, ctx, meshes=None):
    """The gap between every pair of bodies, and every body on the bed."""
    from build123d import Vector

    from .assembly import _Meshes
    from .checks import FAIL, Finding, _box, _span

    gap = shape._nurb_in_place
    parts = bodies(shape)
    up = Vector(*ctx.up).normalized()
    floor = min(_span(b, up)[0] for b in parts)
    found = []
    for i, body in enumerate(parts, 1):
        lift = _span(body, up)[0] - floor
        if lift > 0.05:
            found.append(
                Finding(
                    "in_place",
                    FAIL,
                    f"body {i} starts {lift:.2f}mm above the bed, with nothing under it to print on",
                    plain=f"one of the pieces starts {lift:.1f}mm in the air, so it has nothing to print on",
                    value=lift,
                    where=tuple(round(v, 2) for v in body.center()),
                )
            )
    meshes = meshes or _Meshes()
    # Mesh the underlying solids: each wrapper is unique even when all
    # the links in a chain share the same geometry.
    placed = {}

    def mesh(i):
        if i not in placed:
            placed[i] = meshes(parts[i].solids()[0])
        return placed[i]

    boxes = [_box(b) for b in parts]
    for i in range(len(parts)):
        for j in range(i + 1, len(parts)):
            # A chain of links is mostly pairs far apart; their boxes say so without a mesh.
            p, q = boxes[i], boxes[j]
            if any(
                lo2 - hi1 >= gap or lo1 - hi2 >= gap
                for lo1, hi1, lo2, hi2 in zip(p.min, p.max, q.min, q.max)
            ):
                continue
            a, b = mesh(i), mesh(j)
            overlap = (a ^ b).volume()
            # min_gap returns the search radius when nothing is closer.
            # Searching beyond the declared gap only adds triangle pairs.
            near = 0.0 if overlap > 0.01 else a.min_gap(b, gap)
            if near >= gap - 0.02:
                continue
            centre = (parts[i].center() + parts[j].center()) * 0.5
            said = "overlap" if overlap > 0.01 else f"are {near:.2f}mm apart"
            found.append(
                Finding(
                    "in_place",
                    FAIL,
                    f"bodies {i + 1} and {j + 1} {said}, under the {gap:g}mm print_in_place() declares, so they print fused",
                    plain=f"two of the pieces sit closer than {gap:g}mm and will print stuck together",
                    value=near,
                    where=tuple(round(v, 2) for v in centre),
                )
            )
    return found
