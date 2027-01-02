"""Compartments: a tray split into pockets, or a set of bins, from one layout string.

A layout is a grid written as text, rows from the back of the tray to the front,
separated by "/": "AAB/CDB" is two rows of three cells, where A spans the back two,
B runs down the right side and C and D sit in front. Cells with the same letter are
one compartment, so a compartment is always a rectangle of cells. The string is the
parameter's keyword default, annotated `Layout`, so the panel draws it as a grid the
person splits and merges, and the agent edits the same text.

Two things come out of one layout. `compartments` is one tray with walls between the
pockets, for a drawer or a desk. `compartment_bins` makes each compartment its own
open bin, sized to a whole number of cells of a fixed pitch, for an organizer case
whose floor takes removable bins: the pitch is the case's, measured, and the bins sit
where they go in the case.
"""

import contextvars
from typing import Annotated

from build123d import Compound, Pos, Rectangle, RectangleRounded, extrude, fillet

from .registry import reject

LAYOUT_TAG = "nurb layout"
# A parameter holding a layout: `layout: Layout = "AB/CD"`. The panel shows it as a grid.
Layout = Annotated[str, LAYOUT_TAG]

# Each layout a part built, with every compartment's inside size, so the panel can print
# millimetres on the plan it draws: [{"layout": "AB/CD", "cells": {"A": [w, d], ...}}].
BUILT = contextvars.ContextVar("nurb_compartments", default=None)


def _record(layout, cells):
    built = BUILT.get()
    if built is not None:
        built.append({"layout": layout, "cells": {n: [round(w, 1), round(d, 1)] for n, (w, d) in cells.items()}})


# Big enough for a drawer organizer at a fine pitch, small enough to click.
MOST = 12
NAMES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


def parse_layout(layout):
    """The grid a layout string describes: (columns, rows, {name: (col0, row0, col1, row1)}).

    Rows count from the back of the tray, so row 0 is the line written first. A
    compartment's span is half-open, `col1` and `row1` one past its last cell. Raises
    ValueError saying what is wrong, since a layout comes from a person or an agent.
    """
    if not isinstance(layout, str):
        raise ValueError(f"a layout is text like \"AB/CD\", not {layout!r}")
    lines = [line.replace(" ", "") for line in layout.replace("\n", "/").split("/")]
    lines = [line for line in lines if line]
    if not lines:
        raise ValueError('a layout needs at least one cell, like "A" or "AB/CD"')
    cols = len(lines[0])
    if any(len(line) != cols for line in lines):
        raise ValueError(f"every row of a layout has the same number of cells, and {layout!r} does not")
    if cols > MOST or len(lines) > MOST:
        raise ValueError(f"a layout is at most {MOST} cells each way, and {layout!r} is {cols} by {len(lines)}")
    spans = {}
    for r, line in enumerate(lines):
        for c, name in enumerate(line):
            if name not in NAMES:
                raise ValueError(f"a layout names its compartments with letters or digits, not {name!r}")
            c0, r0, c1, r1 = spans.get(name, (c, r, c + 1, r + 1))
            spans[name] = (min(c0, c), min(r0, r), max(c1, c + 1), max(r1, r + 1))
    for name, (c0, r0, c1, r1) in spans.items():
        if any(lines[r][c] != name for r in range(r0, r1) for c in range(c0, c1)):
            raise ValueError(f"compartment {name} in {layout!r} is not a rectangle: give each separate area its own letter")
    return cols, len(lines), spans


def _parse(layout, param):
    try:
        return parse_layout(layout)
    except ValueError as e:
        reject(str(e), param=param)


def _outline(width, depth, radius):
    """The outside, seen from above. The kernel has no arc of radius 0 (NURB-DESKTOP-26), so square corners are a plain rectangle."""
    return RectangleRounded(width, depth, radius) if radius > 0.001 else Rectangle(width, depth)


def _pocket(width, depth, height, radius, scoop):
    """A pocket cutter on z=0, rounded at the corners, its floor edges filleted by `scoop`."""
    scoop = min(scoop, width / 2 - 0.01, depth / 2 - 0.01, height - 0.01)
    # A scoop tighter than the corner leaves a pinched, overhanging patch where the two
    # roundings meet, so the corner opens up to the scoop and the patch is a sphere.
    body = extrude(RectangleRounded(width, depth, min(max(radius, scoop), width / 2 - 0.01, depth / 2 - 0.01)), height)
    if scoop > 0:
        body = fillet(body.edges().group_by()[0], scoop)
    return body


def compartments(layout="AB/CD", width=120.0, depth=80.0, height=30.0, wall=1.6, divider=1.2, floor=1.2, radius=3.0, scoop=0.0):
    """A tray `width` by `depth` by `height`, split into the compartments `layout` draws.

    Standing on the bed, centred on the origin, the back row of the layout at +Y. The
    outer wall is `wall` thick, the walls between compartments `divider`, the floor
    `floor`. `radius` rounds the outside corners and, less the wall, the pockets';
    0 leaves the outside square. `scoop` fillets each pocket's floor into its walls so
    small parts slide out on a fingertip; 0 leaves them square. Cells are equal: to make one compartment wider,
    give the layout more columns and let it span several.
    """
    cols, rows, spans = _parse(layout, "layout")
    inner_w, inner_d = width - 2 * wall, depth - 2 * wall
    pitch_x, pitch_y = (inner_w + divider) / cols, (inner_d + divider) / rows
    if min(pitch_x, pitch_y) - divider < 4:
        reject(f"{cols} by {rows} cells leaves pockets under 4mm across in a {width:g} by {depth:g} tray: use fewer cells or a bigger tray", param="layout")
    if floor >= height:
        reject(f"the floor ({floor:g}mm) has to be lower than the tray ({height:g}mm)", param="floor")
    ends = [(c1 - c0, r1 - r0) for c0, r0, c1, r1 in spans.values() if (c0 == 0 or c1 == cols) and (r0 == 0 or r1 == rows)]
    room = wall + min(min(c * pitch_x, r * pitch_y) - divider for c, r in ends) / 2
    # Up to `room` a pocket in the corner follows the outside. Some 2.4 walls further it cuts through it.
    if radius < 0 or radius > min(room + 2.4 * wall, min(width, depth) / 2 - 0.001):
        reject(f"radius goes from 0, for square corners, to under {room:.4g}mm with these compartments, not {radius:g}mm", param="radius")
    tray = extrude(_outline(width, depth, radius), height)
    inside = max(radius - wall, 0.5)
    sizes = {}
    for name, (c0, r0, c1, r1) in spans.items():
        w = (c1 - c0) * pitch_x - divider
        d = (r1 - r0) * pitch_y - divider
        x = -width / 2 + wall + c0 * pitch_x + w / 2
        y = depth / 2 - wall - r0 * pitch_y - d / 2
        tray -= Pos(x, y, floor) * _pocket(w, d, height, inside, min(scoop, height - floor))
        sizes[name] = (w, d)
    _record(layout, sizes)
    return tray


def compartment_bins(layout="AB/CD", cell_x=40.0, cell_y=40.0, height=40.0, clearance=0.5, wall=1.2, floor=1.2, radius=2.0, scoop=0.0):
    """One open bin for each compartment of `layout`, on a grid of `cell_x` by `cell_y` cells.

    For an organizer case whose floor takes removable bins: the cell is the case's
    smallest bin plus the space beside it, so a compartment two cells wide makes a bin
    that takes the place of two small ones. Each bin is its cells less `clearance`, so
    neighbours drop in side by side, `height` tall from the bed to its rim. The bins
    stand where they go in the case, centred on the origin, and print as separate
    pieces: the viewer tints each one, the checks judge each on its own, and a
    download lays them out apart.
    """
    cols, rows, spans = _parse(layout, "layout")
    if clearance < 0 or clearance >= min(cell_x, cell_y) / 2:
        reject(f"clearance is the space between bins, from 0 to under half a cell, not {clearance:g}mm", param="clearance")
    if floor >= height:
        reject(f"the floor ({floor:g}mm) has to be lower than the bin ({height:g}mm)", param="floor")
    if radius < 0:
        reject(f"radius is 0, for square corners, or more, not {radius:g}mm", param="radius")
    bins = []
    sizes = {}
    for name, (c0, r0, c1, r1) in spans.items():
        w = (c1 - c0) * cell_x - clearance
        d = (r1 - r0) * cell_y - clearance
        if min(w, d) - 2 * wall < 4:
            reject(f"a {w:g} by {d:g}mm bin with {wall:g}mm walls has no room inside: make the cells bigger", param="cell_x")
        x = (c0 + (c1 - c0) / 2) * cell_x - cols * cell_x / 2
        y = rows * cell_y / 2 - (r0 + (r1 - r0) / 2) * cell_y
        r = min(radius, w / 2 - 0.01, d / 2 - 0.01)
        shell = extrude(_outline(w, d, r), height)
        shell -= Pos(0, 0, floor) * _pocket(w - 2 * wall, d - 2 * wall, height, max(r - wall, 0.5), min(scoop, height - floor))
        bins.append(Pos(x, y, 0) * shell)
        sizes[name] = (w - 2 * wall, d - 2 * wall)
    _record(layout, sizes)
    if len(bins) == 1:
        return bins[0]
    out = Compound(children=bins)
    # Each bin prints on its own, as a part cut for the bed does.
    out._nurb_pieces = bins
    return out

