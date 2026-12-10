"""Print-in-place: several bodies that leave the printer as one print, already assembled.

A gear cartridge, a captive hinge or a chain prints with its moving bodies in place,
held apart by a gap the slicer keeps open. Everywhere else in nurb, a part in several
bodies is a mistake, two pieces nobody asked for, and the `solids` rule says so. This
is the declaration that the bodies are on purpose, and the gap is what the checks hold
it to: bodies that touch print fused, and a gap under the moving fit prints fused on
the next printer.
"""

MOVING = 0.3  # the fits table's moving pair: the least that frees on any printer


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
    return whole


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


def findings(shape, ctx):
    """The gap between every pair of bodies, and every body on the bed."""
    from build123d import Vector

    from .assembly import _Meshes
    from .checks import FAIL, Finding, _span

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
    meshes = _Meshes()
    placed = [meshes(b) for b in parts]
    boxes = [b.bounding_box() for b in parts]
    for i in range(len(parts)):
        for j in range(i + 1, len(parts)):
            # A chain of links is mostly pairs far apart; their boxes say so without a mesh.
            p, q = boxes[i], boxes[j]
            if any(
                lo2 - hi1 >= gap or lo1 - hi2 >= gap
                for lo1, hi1, lo2, hi2 in zip(p.min, p.max, q.min, q.max)
            ):
                continue
            a, b = placed[i], placed[j]
            overlap = (a ^ b).volume()
            near = 0.0 if overlap > 0.01 else a.min_gap(b, gap + 1)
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
