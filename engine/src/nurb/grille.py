"""Vent and grille cutters: a region filled with whole cells, cut in one boolean.

A vent laid out by hand drifts. Its spacing is worked out once, then the panel
changes size, and the outer cells either hang off the edge as half-holes that print
as ragged notches or slide off the face completely, where OCCT cuts nothing and says
nothing. So the layout here is computed from the region every build: cells that
would cross the margin are dropped, never clipped, and a region too small for even
one cell is refused rather than returned empty.

The cells are never fused. They do not touch, so the cutter is a compound of
separate prisms and the part pays for one cut. Fusing 263 hex cells on a lid first
measured 138 seconds; the single cut against the compound measured 1.7.
"""

import math

from build123d import Circle, Compound, Pos, RegularPolygon, SlotOverall, extrude

from .registry import reject

SHAPES = ("hex", "round", "slot")

# Two extrusion lines and their overlap: 1.0mm on a 0.4 nozzle, the stock min_wall.
LINES = 2.5


def _default_wall():
    """The thinnest web this project prints without the min_wall rule objecting: its
    min_wall, or two and a half nozzle widths on a nozzle big enough to need more."""
    from . import checks
    from .meshpart import ROOT

    root = ROOT.get()
    try:
        min_wall = checks.printer(root).min_wall if root else checks.Context().min_wall
        nozzle = float(checks.nozzle(root)) if root else 0.4
    except Exception:  # a broken printer.toml is the check pass's to report
        min_wall, nozzle = checks.Context().min_wall, 0.4
    return max(min_wall, LINES * nozzle)


def grille(width, height, depth, shape="hex", cell=6.0, wall=None, margin=None, outline="rect"):
    """A vent cutter: whole `shape` cells filling a `width` by `height` region, to subtract.

    The region is centred at the origin in XY and the cutter is `depth` thick, centred
    on z=0 like a Box, so make it a little thicker than the panel it goes through and
    place it with `Pos`/`Rot`. `cell` is a hex's width across its flats, a round hole's
    diameter, or a slot's width. `wall` is the web between cells and defaults to the
    project's min_wall, or more on a nozzle wider than 0.4, so the web does not read as
    a thin wall; a card that raises min_wall for its part is not seen here, so pass
    that number as `wall`. `margin` is the solid kept between the outermost cells and the region's
    edge, `wall` by default. Cells that would cross it are dropped, never cut partial.

    `outline="circle"` fills a circle `width` across instead, and `height` must match.
    On an upright wall with `height` pointing up, a hex's roof is a flat one side long,
    a short bridge, where a point would lean its two roof faces past 45 degrees, and a
    slot runs upward so only its rounded end is roof. Refuses, through `reject`, a region
    too small for a single cell.
    """
    if shape not in SHAPES:
        raise ValueError(f"grille shape {shape!r} is not one of {', '.join(SHAPES)}")
    if outline not in ("rect", "circle"):
        raise ValueError(f"grille outline {outline!r} is not 'rect' or 'circle'")
    if outline == "circle" and abs(width - height) > 1e-9:
        raise ValueError(
            f"a circular grille is {width:g} across, but height is {height:g}: pass the diameter as both"
        )
    if min(width, height, depth, cell) <= 0:
        raise ValueError("grille() needs a positive width, height, depth and cell")
    wall = _default_wall() if wall is None else wall
    margin = wall if margin is None else margin
    if wall <= 0 or margin < 0:
        raise ValueError("grille() needs a positive wall and a margin of zero or more")

    if shape == "slot":
        cells = _slots(width, height, cell, wall, margin, outline)
    else:
        cells = _lattice(width, height, cell, wall, margin, outline, shape)
    if not cells:
        reject(
            f"no whole {shape} cell {cell:g}mm wide fits a {width:g} x {height:g}mm vent "
            f"with {margin:g}mm of margin: make the vent bigger or the cells smaller"
        )
    # One prism per distinct cell, placed by copy: extruding each cell, and above all
    # `both=True`, which fuses its two halves, made the cutter cost more than the cut.
    prisms = {}
    for face, _ in cells:
        if id(face) not in prisms:
            prisms[id(face)] = Pos(0, 0, -depth / 2) * extrude(face, depth)
    return Compound([Pos(x, y) * prisms[id(face)] for face, (x, y) in cells])


def _lattice(width, height, cell, wall, margin, outline, shape):
    """Hex or round cells on the close-packed lattice, at whichever offset fits most."""
    pitch = cell + wall  # centre to centre, which leaves exactly `wall` between flats
    across = pitch * math.sqrt(3) / 2  # column spacing
    if shape == "hex":
        face = RegularPolygon(cell / math.sqrt(3), 6)  # corners on +-X, a flat on top
        half = (cell / math.sqrt(3), cell / 2)
        corners = [(v.X, v.Y) for v in face.vertices()]
    else:
        face = Circle(cell / 2)
        half = (cell / 2, cell / 2)
        corners = None
    reach_x, reach_y = width / 2 - margin, height / 2 - margin
    radius = width / 2 - margin

    def fits(x, y):
        if outline == "rect":
            return abs(x) + half[0] <= reach_x + 1e-9 and abs(y) + half[1] <= reach_y + 1e-9
        if corners is None:
            return math.hypot(x, y) + cell / 2 <= radius + 1e-9
        return all(math.hypot(x + cx, y + cy) <= radius + 1e-9 for cx, cy in corners)

    columns = int(width / across) + 2
    rows = int(height / pitch) + 2
    best = []
    for shift_x in (0.0, across / 2):
        for shift_y in (0.0, pitch / 2):
            centres = [
                (i * across + shift_x, j * pitch + shift_y + (pitch / 2 if i % 2 else 0.0))
                for i in range(-columns, columns + 1)
                for j in range(-rows, rows + 1)
            ]
            kept = [c for c in centres if fits(*c)]
            if len(kept) > len(best):
                best = kept
    if best and outline == "rect":
        # Centre what was kept, so the leftover margin is even on opposite edges.
        mid_x = (min(x for x, _ in best) + max(x for x, _ in best)) / 2
        mid_y = (min(y for _, y in best) + max(y for _, y in best)) / 2
        best = [(x - mid_x, y - mid_y) for x, y in best]
    return [(face, centre) for centre in best]


def _slots(width, height, cell, wall, margin, outline):
    """Slots `cell` wide running along Y, as long as the region allows at each column.

    A slot shorter than twice its width is a round hole at the edge of a row of slots,
    which reads as a mistake, so it is dropped with the rest of what does not fit.
    """
    pitch = cell + wall
    span = width - 2 * margin
    count = int((span + wall) // pitch)
    cells = []
    for i in range(count):
        x = (i - (count - 1) / 2) * pitch
        if outline == "rect":
            length = height - 2 * margin
        else:
            reach = width / 2 - margin - cell / 2  # the end caps' centres stay this close
            if abs(x) >= reach:
                continue
            length = 2 * math.sqrt(reach**2 - x**2) + cell
        if length >= 2 * cell - 1e-9:
            cells.append((SlotOverall(length, cell, rotation=90), (x, 0.0)))
    return cells
