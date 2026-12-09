"""Grip textures: knurling round a cylinder, ribs or hexes on a flat face.

A texture is many small faces, and a B-rep pays for every one of them. Measured on a
30mm knob 20mm tall, a diamond knurl of 40 by 14 pyramids is 2,242 planar faces: 0.24s
to sew and 1.85s to fuse onto the knob. At 60 by 20 it is 4,802 faces and 4.2s to
fuse, and the check pass over that knob ran for 66 minutes, because the face rules walk
every facet. The same knurl as triangles is built
in 3ms and fused in 16ms by manifold, and 120 by 40 pyramids still fuses in 37ms.

So a texture is a `Mesh`, and the part that takes one becomes a mesh part: its own
smaller check pass, no edges left to chamfer. That makes a texture the last step of
a part, after the polish pass and the cuts that want a solid's faces, and each helper
here returns a Mesh to add with `+`.
"""

import contextvars
import math

import numpy as np
import trimesh

from .meshpart import Mesh
from .registry import reject

# Set by the builder around the part's call: a draft build skips the texture, the way
# a part's `draft` flag skips its polish pass.
DRAFT = contextvars.ContextVar("nurb_draft", default=False)

KNURLS = ("diamond", "straight")
PATTERNS = ("ribs", "hex")

# Nozzle widths per pitch, the finest texture that still prints as one: a ridge and a
# valley each need room for a line on both flanks, or the slicer lays one bead across
# the lot and the texture comes out as a smooth wall. 1.6mm on a 0.4 nozzle.
WIDTHS = 4.0

# How far a flat pattern's features reach below z=0, into the face they sit on, so the
# union fuses them instead of leaving them touching.
SINK = 0.4


def finest():
    """The smallest pitch this project's nozzle prints as a texture."""
    from . import checks
    from .meshpart import ROOT

    root = ROOT.get()
    try:
        nozzle = float(checks.nozzle(root)) if root else 0.4
    except Exception:  # a broken printer.toml is the check pass's to report
        nozzle = 0.4
    return WIDTHS * nozzle


def _refuse_fine(pitch):
    least = finest()
    if pitch < least - 1e-9:
        reject(
            f"a {pitch:.3g}mm pitch is finer than this nozzle prints as a texture: the ridges "
            f"merge into a smooth wall. Use {least:g}mm or more"
        )


def knurl(diameter, height, pattern="diamond", pitch=2.0, depth=None):
    """A knurled cylinder `diameter` across its ridges and `height` tall, to add to a part.

    It stands on z=0 centred on the Z axis, like `Cylinder(..., align=(CENTER, CENTER,
    MIN))`, and is solid through, so it fuses onto a knob's body wherever they overlap.
    `pattern` is "diamond" (crossed 45 degree grooves) or "straight" (ridges along the
    axis). `pitch` is ridge to ridge round the outside, and `depth` how far the grooves
    sink, a third of the pitch by default. Refuses a pitch finer than the project's
    nozzle prints. A draft build gets a smooth cylinder at the knurl's mid depth.
    """
    if pattern not in KNURLS:
        raise ValueError(f"knurl pattern {pattern!r} is not one of {', '.join(KNURLS)}")
    depth = pitch / 3 if depth is None else depth
    if min(diameter, height, pitch, depth) <= 0:
        raise ValueError("knurl() needs a positive diameter, height, pitch and depth")
    if depth >= diameter / 4:
        raise ValueError(f"a {depth:g}mm knurl is too deep for a {diameter:g}mm cylinder: keep it under {diameter / 4:g}mm")
    # Rounded down, so the ridges are never finer than asked, and checked as built.
    ridges = max(3, math.floor(math.pi * diameter / pitch))
    _refuse_fine(math.pi * diameter / ridges)
    outer = diameter / 2
    if DRAFT.get():
        smooth = trimesh.creation.cylinder(radius=outer - depth / 2, height=height, sections=96)
        return Mesh(smooth.apply_translation((0, 0, height / 2)))

    around = 2 * ridges  # a ridge and a valley each
    step = math.pi * diameter / around
    rows = max(1, round(height / step)) if pattern == "diamond" else 1
    angles = np.arange(around) * 2 * math.pi / around
    heights = np.linspace(0, height, rows + 1)
    i, j = np.meshgrid(np.arange(around), np.arange(rows + 1), indexing="ij")
    # Diamond: ridge tops on the odd squares of a checkerboard, so each pyramid's four
    # flanks are planar triangles and the valleys run diagonally both ways. Straight:
    # every other column is a ridge.
    high = (i + j) % 2 == 1 if pattern == "diamond" else i % 2 == 1
    radius = np.where(high, outer, outer - depth)
    points = np.stack([radius * np.cos(angles[i]), radius * np.sin(angles[i]), heights[j]], axis=-1).reshape(-1, 3)

    def at(a, b):
        return (a % around) * (rows + 1) + b

    faces = []
    for a in range(around):
        for b in range(rows):
            p, q, r, s = at(a, b), at(a + 1, b), at(a + 1, b + 1), at(a, b + 1)
            # Split each square along the diagonal joining its two valley corners, so the
            # two halves are flanks of two pyramids rather than a fold across one.
            if pattern == "diamond" and (a + b) % 2 == 1:
                faces += [(p, q, s), (q, r, s)]
            else:
                faces += [(p, q, r), (p, r, s)]
    bottom, top = len(points), len(points) + 1
    for a in range(around):
        faces += [(bottom, at(a + 1, 0), at(a, 0)), (top, at(a, rows), at(a + 1, rows))]
    points = np.vstack([points, [(0, 0, 0), (0, 0, height)]])
    return Mesh(trimesh.Trimesh(points, np.array(faces)))


def grip_pattern(width, length, pattern="ribs", pitch=3.0, depth=0.6):
    """Raised grip features filling a `width` by `length` patch of a flat face, to add.

    The patch is centred at the origin in XY and the features stand `depth` above z=0,
    reaching a little below it so they fuse into the face; place it with `Pos`/`Rot` on
    the face and add it. "ribs" are bars along Y, half the `pitch` wide; "hex" is
    hexagonal bumps on a close-packed lattice `pitch` apart. Only whole features are
    laid, so the patch edge never cuts one in half. Refuses a pitch finer than the
    project's nozzle prints, and a patch too small for one feature. A draft build gets
    nothing, the face stays smooth.
    """
    if pattern not in PATTERNS:
        raise ValueError(f"grip_pattern pattern {pattern!r} is not one of {', '.join(PATTERNS)}")
    if min(width, length, pitch, depth) <= 0:
        raise ValueError("grip_pattern() needs a positive width, length, pitch and depth")
    _refuse_fine(pitch)
    if pattern == "ribs":
        bar = pitch / 2
        count = int((width - bar) // pitch) + 1 if width >= bar else 0
        outlines = [
            [(x - bar / 2, -length / 2), (x + bar / 2, -length / 2), (x + bar / 2, length / 2), (x - bar / 2, length / 2)]
            for x in ((k - (count - 1) / 2) * pitch for k in range(count))
        ]
    else:
        from .grille import _lattice

        # A hex three quarters of the pitch across its flats, which leaves a valley a
        # quarter pitch wide between neighbours: as wide as a ridge flank, so it prints.
        across = pitch * 0.75
        corner = across / math.sqrt(3)
        hexagon = [(corner * math.cos(k * math.pi / 3), corner * math.sin(k * math.pi / 3)) for k in range(6)]
        outlines = [
            [(x + cx, y + cy) for cx, cy in hexagon]
            for _, (x, y) in _lattice(width, length, across, pitch - across, 0.0, "rect", "hex")
        ]
    if not outlines:
        reject(f"no whole {pattern} feature {pitch:g}mm apart fits a {width:g} x {length:g}mm patch: make it bigger or the pitch smaller")
    if DRAFT.get():
        return Mesh(trimesh.Trimesh())
    return Mesh(trimesh.util.concatenate([_prism(o, -SINK, depth) for o in outlines]))


def _prism(outline, low, high):
    """A closed prism from a convex outline listed anticlockwise."""
    n = len(outline)
    points = [(x, y, low) for x, y in outline] + [(x, y, high) for x, y in outline]
    faces = []
    for k in range(n):
        m = (k + 1) % n
        faces += [(k, m, n + m), (k, n + m, n + k)]
    for k in range(1, n - 1):
        faces += [(0, k + 1, k), (n, n + k, n + k + 1)]
    return trimesh.Trimesh(np.array(points), np.array(faces))
