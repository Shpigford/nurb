"""Flat pieces that push into each other: finger joints, tabs in slots and crossed dividers, for a laser or a CNC router.

All three are one thing. Two pieces are drawn at full size, so that they run through each other where they
meet, and that shared bit is dealt out along the joint in turns. Nothing is left in both and nothing is lost,
and every finger is as deep as the other sheet is thick, because it is made from it.
"""

import math

# A finger is about this many times as wide as the sheet is thick, and never narrower than one.
WIDE = 3.0
LEAST = 8.0
MOST = 99


def interlock(a, b, fingers=None):
    """Two flat pieces that meet at a right angle, cut so they push into each other. Returns both.

    Draw each at full size first, so they overlap where they meet. The overlap is dealt out along the
    joint in turns, and `a` gets the first and, with an odd number, the last.

    fingers: how many turns there are, a's and b's together. Left out, an odd number that suits the sheet.
        3 puts one tab of b through a slot in a. 2 is for pieces that cross, like dividers: a slot halfway
        down each, open at the top in a.
    """
    from build123d import Box, Plane, Pos, Solid, Vector

    if fingers is not None and (isinstance(fingers, bool) or not isinstance(fingers, int) or not 2 <= fingers <= MOST):
        raise ValueError(f"interlock(): fingers is a whole number from 2 to {MOST}, not {fingers!r}")
    for piece in (a, b):
        if getattr(piece, "_nurb_made", None) is not None:
            raise ValueError("interlock() cuts both pieces, so call made() on what it returns")
    ways, thick = zip(*(_sheet(piece) for piece in (a, b)))
    if abs(ways[0].dot(ways[1])) > 1e-4:
        raise ValueError("interlock() is for two pieces at a right angle, because both are cut straight down")
    both = a & b
    bodies = both.solids() if both else []
    if not bodies:
        raise ValueError("interlock(): the two pieces don't overlap. Draw each at full size, so that one runs into the other by the thickness of the sheet")
    along = ways[0].cross(ways[1]).normalized()
    # Up, or else away from the viewer's left: the same end is first however the pieces were drawn.
    if next(v for v in (along.Z, along.Y, along.X) if abs(v) > 1e-6) < 0:
        along = -along
    gone = ([], [])
    for body in bodies:
        marks = [Vector(v).dot(along) for v in body.vertices()]
        low, high = min(marks), max(marks)
        for way, deep in zip(ways, thick):
            through = [Vector(v).dot(way) for v in body.vertices()]
            if max(through) - min(through) < deep - 1e-3:
                raise ValueError(f"interlock(): the pieces overlap by {max(through) - min(through):.2f} mm, and one is {deep:.2f} mm thick. Draw each so it runs all the way through the other")
        long = high - low
        many = fingers or _suits(long, max(thick))
        if many > 1 and long / many < max(thick) * 0.999:
            raise ValueError(f"interlock(): {many} fingers on a joint {long:.1f} mm long are {long / many:.1f} mm wide, narrower than the {max(thick):.1f} mm sheet, and would snap. Use fewer")
        middle, size = body.center(), 4 * body.bounding_box().diagonal
        for k in range(many):
            from_, to = low + long * k / many, low + long * (k + 1) / many
            at = middle + along * ((from_ + to) / 2 - middle.dot(along))
            slab = Plane(at, z_dir=along).location * Box(size, size, to - from_)
            gone[(k + 1) % 2].append(body & slab)
    out = []
    for piece, cells, name in zip((a, b), gone, ("first", "second")):
        left = piece.cut(*(solid for cell in cells for solid in cell.solids()))
        left = left if hasattr(left, "solids") and not isinstance(left, (list, tuple)) else None
        if left is None or len(left.solids()) != 1:
            raise ValueError(f"interlock() cuts the {name} piece apart. Make it bigger than the joint, or use other fingers")
        out.append(left)
    return tuple(out)


def _suits(long, thick):
    many = max(3, math.floor(long / max(WIDE * thick, LEAST)))
    many -= 1 - many % 2
    return 1 if long < 3 * thick else min(many, MOST)


def _sheet(piece):
    """(which way a flat piece faces, how thick it is)."""
    from build123d import GeomType

    flat = [f for f in piece.faces() if f.geom_type == GeomType.PLANE] if hasattr(piece, "faces") else []
    if not flat:
        raise ValueError("interlock() needs two flat pieces")
    big = max(flat, key=lambda f: f.area)
    way = big.normal_at(big.center())
    marks = [v.center().dot(way) for v in piece.vertices()]
    return way, max(marks) - min(marks)
