"""A part bigger than the bed, cut into pieces that each fit it.

A wall mount for a nail gun runs 350mm across, and most beds are 256. The part is
still one design: one set of sliders, one conversation, one thing on the wall. So it
stays one part, and the cut happens after it builds, against the project's own bed,
which the part file does not know and should not hard-code: change the printer and
the pieces change with it.

Each cut gets holes for alignment pins across it, sized for a length of 1.75mm
filament, which every person with a printer already owns: push a short piece into
the holes on both sides, glue the faces, and the pieces line up. A pin only goes
where the cut face is thick enough to hold the hole with a wall around it, so a thin
shell gets glue alone, and says so.

A dovetail or a puzzle joint is the other way to line pieces up, with nothing to
cut and nothing to lose: the cut itself steps out into tongues on one side and
sockets a snug clearance larger on the other, standing up, so the pieces slide
together from above and print flat.
"""

import itertools
import math

import numpy as np

# Kept clear of the bed's edges, so a piece does not sit on the skirt or the purge.
MARGIN = 10.0
# For 1.75mm filament: enough play that a pin slides in on a typical printer.
PIN_HOLE = 2.0
# How far a pin reaches into each piece.
PIN_DEPTH = 8.0
# Wall left around a pin hole, from the hole's edge to the face's edge.
PIN_WALL = 2.0
JOINTS = ("pins", "dovetail", "puzzle", "glue")
# A dovetail's neck and reach across a cut, a puzzle tab's, and the wall each keeps
# from the edge of the cut face.
TONGUE = {"dovetail": (8.0, 6.0), "puzzle": (6.0, 10.0)}
TONGUE_WALL = 1.5


def split_for_bed(shape, pins=True, joint="pins"):
    """Mark a part to print in pieces that each fit the project's bed.

    Return it last, after show_with: `return split_for_bed(show_with(mount, drill))`.
    The part shows assembled with each piece tinted, the checks judge each piece on
    its own, and a download lays the pieces out apart. A part that already fits is
    left whole. `joint` is how the pieces line up across each cut: "pins", holes for
    short lengths of 1.75mm filament; "dovetail" or "puzzle", tongues that slide into
    sockets from above; or "glue", flat faces. `pins=False` is the older "glue".
    """
    if joint not in JOINTS:
        raise ValueError(f"split_for_bed joint {joint!r} is not one of {', '.join(JOINTS)}")
    shape._nurb_split = {"joint": joint if pins else "glue"}
    return shape


def apply(shape, bed):
    """The part cut for `bed` when it asked to be, else the part unchanged.

    The pieces stay where they sit in the assembled part, as a Compound that
    carries them in `_nurb_pieces`, with whatever was shown beside the part. An
    assembly stays as it is drawn, and its scene keeps the pieces its parts print as.
    """
    from build123d import Compound

    scene = getattr(shape, "_nurb_scene", None)
    if scene is not None:
        scene.cut = {id(i.solid): parts for i in scene.instances if (parts := _of_part(i.solid, bed))}
        return shape
    asked = getattr(shape, "_nurb_split", None)
    if asked is None or getattr(shape, "_nurb_made", None) is not None:
        return shape
    from .color import bodies
    from .meshpart import Mesh
    from .text import lettering

    if isinstance(shape, Mesh):
        raise ValueError("split_for_bed cuts a solid part, and this one is a mesh: make it fit the bed, or model it as a solid")
    if bodies(shape) is not None or lettering(shape) is not None:
        raise ValueError(
            "split_for_bed cannot keep colors or lettering yet, and a cut would print them in "
            "one filament: leave out add_color and add_text on a part that splits, or make it fit the bed"
        )
    shown = getattr(shape, "_nurb_shown", None)
    pieces = cut(shape, bed, joint=asked["joint"])
    if len(pieces) < 2:
        return shape
    out = Compound(children=pieces)
    out._nurb_pieces = pieces
    out._nurb_joint = asked["joint"]
    if shown:
        out._nurb_shown = shown
        if hasattr(shape, "_nurb_fit"):
            out._nurb_fit = shape._nurb_fit
    if getattr(shape, "_nurb_hardware", None) is not None:
        from .builder import Hardware, placed_hardware

        # Where it stands now, since the pieces' compound does not carry the part's move.
        placed = placed_hardware(shape)
        out._nurb_hardware = Hardware(placed, placed=True)
        from .magnets import embedded_in

        # Each piece prints on its own, so it carries the embedded magnets it holds: its
        # wall check fills their cavities and its own bed sets their pause height.
        for piece in pieces:
            held = [(spec, piece.location.inverse() * at) for spec, at in placed if embedded_in(piece, spec, at)]
            if held:
                # In the piece's own frame, so the hardware follows it onto a plate.
                piece._nurb_hardware = Hardware(held)
    printing = getattr(shape, "_nurb_print", None)
    if printing is not None:
        from dataclasses import replace

        # Each piece prints on its own, so it carries the vase mode, the supports and the regions, which
        # stand where the part does now and get clipped to each piece in turn.
        moved = shape.location if printing.frame is None else shape.location * printing.frame.inverse()
        regions = [(settings, None if region is None else moved * region) for settings, region in printing.regions]
        out._nurb_print = replace(printing, pauses=set())
        for piece in pieces:
            heights = lower(printing.pauses, shape, piece)
            out._nurb_print.pauses.update(heights)
            piece._nurb_print = replace(printing, regions=regions, frame=piece.location, pauses=heights)
    return out


def lower(pauses, shape, piece):
    """The heights to pause at in a piece of `shape`. A cut can leave it with a different bottom, and
    the pause stays at the same plane of the model."""
    if not pauses:
        return set()
    box = piece.bounding_box()
    offset = box.min.Z - shape.bounding_box().min.Z
    return {round(h - offset, 2) for h in pauses if 0 < h - offset < box.size.Z}


def _of_part(solid, bed):
    """The pieces a part placed in an assembly prints as, or None when it prints whole."""
    from . import checks

    if getattr(solid, "_nurb_split", None) is None:
        return None

    def cut_up():
        try:
            return getattr(apply(solid, bed), "_nurb_pieces", None)
        except ValueError:
            return None  # its own page says why, and the assembly says that it doesn't fit

    return checks.once(solid, ("pieces", tuple(bed)), cut_up)


def counts(size, bed, reach=0.0):
    """How many pieces across X and Y: the fewest, with every piece inside the bed's
    usable area as it lies, `reach` more for a joint's tongues. Not turned: the
    download lays pieces out unturned, so a piece that only fits turned would hang off
    a rectangular bed."""
    usable = [max(1.0, b - 2 * MARGIN - reach) for b in bed[:2]]
    best = None
    for nx, ny in itertools.product(range(1, 9), repeat=2):
        cell = (size[0] / nx, size[1] / ny)
        fits = cell[0] <= usable[0] and cell[1] <= usable[1]
        if fits and (best is None or nx * ny < best[0] * best[1] or (nx * ny == best[0] * best[1] and max(nx, ny) < max(best))):
            best = (nx, ny)
    if best is None:
        raise ValueError(
            f"a {size[0]:.0f} x {size[1]:.0f}mm part needs more than 64 pieces on a "
            f"{bed[0]:.0f} x {bed[1]:.0f}mm bed; make it smaller"
        )
    return best


def cut(shape, bed, joint="pins"):
    """The part in pieces that each fit `bed`, ordered along X then Y, in place."""
    from build123d import Align, Box, Pos

    from .joints import SNUG

    box = shape.bounding_box()
    size = (box.size.X, box.size.Y)
    tongue = TONGUE.get(joint)
    nx, ny = counts(size, bed, tongue[1] if tongue else 0.0)
    if nx * ny == 1:
        return [shape]
    xs = [box.min.X + box.size.X * i / nx for i in range(nx + 1)]
    ys = [box.min.Y + box.size.Y * j / ny for j in range(ny + 1)]
    z0, height = box.min.Z - 1, box.size.Z + 2
    holes = _pin_holes(shape, xs[1:-1], ys[1:-1]) if joint == "pins" else None
    if tongue:
        steps = _steps(shape, joint, xs, ys, z0, height, SNUG)
    pieces = []
    for j in range(ny):
        for i in range(nx):
            x0 = xs[i] - (1 if i == 0 else 0)
            x1 = xs[i + 1] + (1 if i == nx - 1 else 0)
            y0 = ys[j] - (1 if j == 0 else 0)
            y1 = ys[j + 1] + (1 if j == ny - 1 else 0)
            cell = Pos(x0, y0, z0) * Box(x1 - x0, y1 - y0, height, align=(Align.MIN, Align.MIN, Align.MIN))
            if tongue:
                cell = _stepped(cell, steps, (xs[i], xs[i + 1]), (ys[j], ys[j + 1]))
            piece = shape & cell
            if holes is not None:
                piece = piece - holes
            for solid in piece.solids():
                if solid.volume > 1.0:
                    # Neighbours across a cut get different tints in the viewer.
                    solid._nurb_tint = (i + j) % 2
                    solid._nurb_cell = (i, j)
                    # What really holds it: a wall too thin for a pin hole is left with glue.
                    solid._nurb_joint = "glue" if joint == "pins" and holes is None else joint
                    pieces.append(solid)
    return pieces


def _steps(shape, joint, xs, ys, z0, height, clearance):
    """Every tongue across every cut, as (axis, at, span, tongue, socket): the tongue
    grows into the next piece, the one past the cut, and the socket is cut from it.
    Chosen per span, the stretch of a cut between two neighbouring cuts, so every
    piece gets its own and none reaches across another cut into a third piece."""
    from build123d import Align, Box, Pos, Rot

    from .joints import head_width, tongues

    width, depth = TONGUE[joint]
    tongue, socket = tongues(joint, width, depth, height, clearance)
    across = head_width(joint, width, depth) / 2 + TONGUE_WALL
    # Where the tongue lands past the cut, and a thin slice of the cut face it grows from.
    side = 2 * across
    ahead = Box(depth + 1, side, height, align=(Align.MIN, Align.CENTER, Align.MIN))
    behind = Pos(-0.5, 0, 0) * Box(0.5, side, height, align=(Align.MIN, Align.CENTER, Align.MIN))
    out = []
    for axis, positions, spans in (("x", xs[1:-1], ys), ("y", ys[1:-1], xs)):
        for at in positions:
            found = _tongue_spots(shape, axis, at, across)
            for span in zip(spans[:-1], spans[1:]):

                def placed(u):
                    return Pos(at, u, z0) if axis == "x" else Pos(u, at, z0) * Rot(0, 0, 90)

                def whole(u):
                    # The part must run on unchanged where the tongue lands: a slot or a
                    # hole there trims the tongue to loose bits, or the socket cuts a
                    # scrap off the next piece.
                    face = shape & (placed(u) * behind)
                    past = shape & (placed(u) * ahead)
                    return bool(face) and bool(past) and past.volume >= 0.99 * face.volume * (depth + 1) / 0.5

                # Next to another cut, keep clear of that cut's own sockets as well.
                low = span[0] + across + (depth if span[0] != spans[0] else 0)
                high = span[1] - across - (depth if span[1] != spans[-1] else 0)
                inside = [u for u in found if low <= u <= high]
                for u in _spread(inside, 2 * across, whole):
                    out.append((axis, at, span, placed(u) * tongue, placed(u) * socket))
    return out


def _stepped(cell, steps, xr, yr):
    """A piece's cell with its tongues added across its far cuts and sockets cut at its
    near ones, keeping only those along its own stretch of each cut."""
    for axis, at, span, tongue, socket in steps:
        if span != (yr if axis == "x" else xr):
            continue
        cuts = xr if axis == "x" else yr
        if abs(cuts[1] - at) < 1e-6:
            cell = cell + tongue
        elif abs(cuts[0] - at) < 1e-6:
            cell = cell - socket
    return cell


def _tongue_spots(shape, axis, at, across):
    """Every position along the cut at `axis = at`, 1mm apart, where the cut face at
    some height runs `across` mm to each side without a gap."""
    keep = [1, 2] if axis == "x" else [0, 2]
    found = []
    for segments in _cut_faces(shape, axis, at, keep):
        low, high = segments.reshape(-1, 2).min(axis=0), segments.reshape(-1, 2).max(axis=0)
        grid = np.array(list(itertools.product(np.arange(low[0], high[0], 1.0), np.arange(low[1], high[1], 1.0))))
        if not len(grid):
            continue
        fits = np.ones(len(grid), dtype=bool)
        for t in np.linspace(-across, across, 9):
            fits &= _inside(grid + np.array([t, 0.0]), segments)
        found.extend(float(u) for u in grid[fits][:, 0])
    return sorted(set(found))


def _spread(found, apart, keep, most=3):
    """Up to `most` of `found` that `keep` accepts, the first at one end and each next
    as far as possible from the rest, never closer than `apart`."""
    chosen, left = [], list(found)
    while left and len(chosen) < most:
        best = max(left, key=lambda p: min((abs(p - c) for c in chosen), default=-p))
        left.remove(best)
        if chosen and min(abs(best - c) for c in chosen) < apart:
            break
        if keep(best):
            chosen.append(best)
    return sorted(chosen)


def _cut_faces(shape, axis, at, keep):
    """Each face of the cut at `axis = at`, as its boundary's segments in 2D."""
    index = 0 if axis == "x" else 1
    try:
        faces = (shape & _slab(shape, axis, at)).faces()
    except Exception:
        return []
    out = []
    for face in faces:
        normal = tuple(face.normal_at())
        if abs(tuple(face.center())[index] - at) > 1e-3 or abs(normal[index]) < 0.99:
            continue
        segments = []
        for edge in face.edges():
            count = max(2, math.ceil(edge.length / 0.5) + 1)
            points = np.array([tuple(p) for p in edge.positions(np.linspace(0, 1, count))])[:, keep]
            segments.append(np.stack([points[:-1], points[1:]], axis=1))
        out.append(np.concatenate(segments))
    return out


def _pin_holes(shape, xs, ys):
    """One solid of every pin hole across every cut, or None when no cut has room."""
    from build123d import Cylinder, Pos, Rot

    holes = []
    for axis, positions in (("x", xs), ("y", ys)):
        for at in positions:
            for point in _pin_spots(shape, axis, at):
                pin = Cylinder(PIN_HOLE / 2, 2 * PIN_DEPTH)
                turned = Rot(0, 90, 0) * pin if axis == "x" else Rot(90, 0, 0) * pin
                holes.append(Pos(*point) * turned)
    if not holes:
        return None
    out = holes[0]
    for hole in holes[1:]:
        out = out + hole
    return out


def _pin_spots(shape, axis, at, most=3):
    """Where pins go across the cut at `axis = at`: points with a full wall all round,
    spread as far apart as the face allows. Worked in the cut's own 2D, with numpy,
    because a scan-shaped cut has hundreds of edges and asking the kernel point by
    point takes minutes."""
    index = 0 if axis == "x" else 1
    keep = [1, 2] if axis == "x" else [0, 2]
    reach = PIN_HOLE / 2 + PIN_WALL
    spots = []
    for segments in _cut_faces(shape, axis, at, keep):
        low, high = segments.reshape(-1, 2).min(axis=0), segments.reshape(-1, 2).max(axis=0)
        grid = np.array(list(itertools.product(np.arange(low[0], high[0], 2.0), np.arange(low[1], high[1], 2.0))))
        if not len(grid):
            continue
        inside = _inside(grid, segments) & (_distance(grid, segments) >= reach)
        for u, v in grid[inside]:
            point = [0.0, 0.0, 0.0]
            point[index], point[keep[0]], point[keep[1]] = at, float(u), float(v)
            spots.append(tuple(point))
    if len(spots) <= most:
        return spots
    # The first pin at one end, then each next one as far as possible from the rest.
    chosen = [min(spots)]
    while len(chosen) < most:
        chosen.append(max(spots, key=lambda p: min(math.dist(p, c) for c in chosen)))
    return chosen


def _inside(points, segments):
    """Even-odd: a point is inside when a ray along +u crosses the boundary an odd number of times."""
    a, b = segments[:, 0], segments[:, 1]
    px, py = points[:, 0:1], points[:, 1:2]
    straddles = (a[:, 1] > py) != (b[:, 1] > py)
    with np.errstate(divide="ignore", invalid="ignore"):
        cross = a[:, 0] + (py - a[:, 1]) * (b[:, 0] - a[:, 0]) / (b[:, 1] - a[:, 1])
    return (straddles & (px < cross)).sum(axis=1) % 2 == 1


def _distance(points, segments):
    """Each point's distance to the nearest boundary segment."""
    a, b = segments[:, 0], segments[:, 1]
    ab = b - a
    length = (ab * ab).sum(axis=1)
    rel = points[:, None, :] - a[None, :, :]
    t = np.clip((rel * ab[None]).sum(axis=2) / np.where(length == 0, 1, length)[None], 0, 1)
    closest = a[None] + t[..., None] * ab[None]
    return np.linalg.norm(points[:, None, :] - closest, axis=2).min(axis=1)


def _slab(shape, axis, at):
    from build123d import Align, Box, Pos

    box = shape.bounding_box()
    big = 2 * max(box.size.X, box.size.Y, box.size.Z) + 10
    if axis == "x":
        return Pos(at, box.center().Y, box.center().Z) * Box(0.0002, big, big, align=(Align.MIN, Align.CENTER, Align.CENTER))
    return Pos(box.center().X, at, box.center().Z) * Box(big, 0.0002, big, align=(Align.CENTER, Align.MIN, Align.CENTER))
