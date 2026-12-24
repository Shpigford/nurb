"""A flat outline as a DXF, the file cutting services and laser programs open, and that file read back.

ezdxf writes it, and `read` is a small reader of our own. So a file is never judged by the code that
made it: what it holds is what the numbers in it say.
"""

import io
import math

from . import outlines

INCH = 25.4
# $INSUNITS, the header that says what one unit in the file is.
UNITS = {"in": (1, INCH), "mm": (4, 1.0)}


class Wrong(ValueError):
    """The file isn't one closed outline with holes in it."""


def write(loops, rounds, unit, layer="0"):
    """A DXF at true size: each loop one closed line with real arcs in it, each round hole a circle."""
    import ezdxf

    code, mm = UNITS[unit]
    doc = ezdxf.new("R2000", units=code)
    doc.header["$MEASUREMENT"] = 0 if unit == "in" else 1
    if layer != "0":
        doc.layers.add(layer)
    space, how = doc.modelspace(), {"layer": layer}
    for loop in loops:
        if whole := outlines.circle(loop):
            rounds = [*rounds, whole]
            continue
        points = []
        for n, c in enumerate(loop):
            after = loop[(n + 1) % len(loop)]
            if len(c) == 2:
                points.append((c[0] / mm, c[1] / mm, 0.0))
                continue
            start, sweep = outlines.turn(c, after)
            # A bulge is a quarter of the turn as a tangent, which is only well behaved up to half a circle.
            many = math.ceil(sweep / math.pi - 1e-9)
            for k in range(many):
                at = start + c[5] * sweep * k / many
                x, y = (c[0], c[1]) if k == 0 else (c[2] + c[4] * math.cos(at), c[3] + c[4] * math.sin(at))
                points.append((x / mm, y / mm, c[5] * math.tan(sweep / many / 4)))
        space.add_lwpolyline(points, format="xyb", close=True, dxfattribs=how)
    for u, v, r in rounds:
        space.add_circle((u / mm, v / mm), r / mm, dxfattribs=how)
    points = [p for loop in loops for p in outlines.corners(loop, 0.001)] + [p for u, v, r in rounds for p in ((u - r, v - r), (u + r, v + r))]
    # Some programs zoom to these, and without them they say nothing.
    low, high = ((*(pick(axis) / mm for axis in zip(*points)), 0.0) for pick in (min, max))
    space.reset_extents(low, high)
    # ezdxf takes a corner at (0, 0) for none at all and leaves the header saying nothing.
    doc.header["$EXTMIN"], doc.header["$EXTMAX"] = low, high
    out = io.StringIO()
    doc.write(out)
    return out.getvalue().encode("ascii")


def _tags(data):
    lines = data.decode("ascii").splitlines()
    return [(int(code), value.strip()) for code, value in zip(lines[::2], lines[1::2])]


def read(data):
    """What a DXF from `write` holds, in mm: {unit, loops, rounds}. Anything else in its drawing raises Wrong."""
    tags = _tags(data)
    sections, name = {}, None
    for n, (code, value) in enumerate(tags):
        if (code, value) == (0, "SECTION"):
            name = tags[n + 1][1]
            sections[name] = []
        elif (code, value) == (0, "ENDSEC"):
            name = None
        elif name and tags[n - 1] != (0, "SECTION"):
            sections[name].append((code, value))
    header = sections.get("HEADER", [])
    said = next((int(header[n + 1][1]) for n, tag in enumerate(header) if tag == (9, "$INSUNITS")), None)
    unit = next((unit for unit, (code, _) in UNITS.items() if code == said), None)
    if unit is None:
        raise Wrong("it doesn't say what its units are")
    mm = UNITS[unit][1]
    entities, blocks = [], sections.get("BLOCKS", [])
    for code, value in sections.get("ENTITIES", []):
        if code == 0:
            entities.append((value, []))
        else:
            entities[-1][1].append((code, value))
    if any(code == 0 and value not in ("BLOCK", "ENDBLK") for code, value in blocks):
        raise Wrong("it has something in it besides the outline")
    out = {"unit": unit, "loops": [], "rounds": []}
    for kind, body in entities:
        one = dict(body)
        if one.get(67) == "1":
            raise Wrong("it has something in it besides the outline")
        if kind == "CIRCLE":
            out["rounds"].append([float(one[10]) * mm, float(one[20]) * mm, float(one[40]) * mm])
        elif kind == "LWPOLYLINE":
            if not int(one.get(70, 0)) & 1:
                raise Wrong("one of its lines doesn't close")
            points = []
            for code, value in body:
                if code == 10:
                    points.append([float(value) * mm, 0.0, 0.0])
                elif code == 20:
                    points[-1][1] = float(value) * mm
                elif code == 42:
                    points[-1][2] = float(value)
            out["loops"].append(_unbulged(points))
        else:
            raise Wrong(f"it has a {kind.lower()} in it, which is no outline and no hole")
    return out


def _unbulged(points):
    loop = []
    for n, (x, y, bulge) in enumerate(points):
        if abs(bulge) < 1e-12:
            loop.append([x, y])
            continue
        ex, ey, _ = points[(n + 1) % len(points)]
        # The center stands off the middle of the straight line between the ends.
        off = (1 - bulge * bulge) / (4 * bulge)
        cx, cy = (x + ex) / 2 - (ey - y) * off, (y + ey) / 2 + (ex - x) * off
        loop.append([x, y, cx, cy, math.hypot(x - cx, y - cy), 1 if bulge > 0 else -1])
    return loop


def checked(found):
    """Raises Wrong when lines are doubled, cross, touch or lie outside the outline. Returns (outline, openings) with
    every hole among the openings."""
    import numpy as np

    loops = [*found["loops"], *(outlines.ring(r) for r in found["rounds"])]
    if not loops:
        raise Wrong("there is nothing in it")
    loops.sort(key=lambda loop: -abs(outlines.area(loop)))
    if any(abs(outlines.area(loop)) < 1e-4 for loop in loops):
        raise Wrong("one of its lines goes nowhere")
    outer, *inner = loops
    points = [outlines.sampled(loop, 0.5)[0] for loop in loops]
    boxes = [(p.min(axis=0), p.max(axis=0)) for p in points]
    for n, hole in enumerate(inner, 1):
        if not _within(points[n], outer).all():
            raise Wrong("a hole reaches outside the outline")
        for m in range(1, n):
            apart = np.maximum(boxes[n][0] - boxes[m][1], boxes[m][0] - boxes[n][1]).max()
            if apart > 0:
                continue
            if outlines.gap(hole, loops[m], 0.5)[0] < 0.01 or _within(points[n][:1], loops[m])[0] or _within(points[m][:1], hole)[0]:
                raise Wrong("two of its holes are in one place")
        if outlines.gap(hole, outer, 0.5)[0] < 0.01:
            raise Wrong("a hole touches the outline")
    return outer, inner


def _within(points, loop):
    import numpy as np

    ring = outlines.sampled(loop, 0.2)[0]
    after = np.roll(ring, -1, axis=0)
    u, v = points[:, 0, None], points[:, 1, None]
    cross = (ring[:, 1] > v) != (after[:, 1] > v)
    with np.errstate(divide="ignore", invalid="ignore"):
        at = (after[:, 0] - ring[:, 0]) * (v - ring[:, 1]) / (after[:, 1] - ring[:, 1]) + ring[:, 0]
    return (cross & (u < at)).sum(axis=1) % 2 == 1
