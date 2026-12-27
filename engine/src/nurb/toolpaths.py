"""What a nozzle will really draw, as a small picture from above, read out of a slicer's file.

The offer of a finer nozzle shows the same letters twice, drawn with each, so nobody has to take
nurb's word for it. Every line is as wide as the slicer made it and in its own filament's color.
"""

import io
import math
import re

SIZE = (492, 280)  # twice what the page shows
SHARPER = 3  # drawn this much larger, then shrunk
UNSAID = "#d9dce1"  # a filament nobody gave a color

_WORD = re.compile(r"([XYZEIJ])(-?\d*\.?\d+)")
_WIDTH = re.compile(r"; ?(?:LINE_)?WIDTH: ?([\d.]+)")
_HEIGHT = re.compile(r"; ?Z(?:_HEIGHT)?: ?([\d.]+)")
_TOOL = re.compile(r"T(\d{1,2})\b")


def lines(gcode):
    """[(z, filament slot from 0, width, [(x, y), ...])] for every line that puts plastic down."""
    x = y = e = 0.0
    z, width, slot, absolute, out = 0.0, 0.4, 0, True, []
    for said in gcode.splitlines():
        if said.startswith(";"):
            if hit := _WIDTH.match(said):
                width = float(hit[1])
            elif hit := _HEIGHT.match(said):
                z = float(hit[1])
            continue
        if hit := _TOOL.match(said):
            slot = int(hit[1]) if int(hit[1]) < 32 else slot
            continue
        if said.startswith(("M82", "M83")):
            absolute = said.startswith("M82")
            continue
        code = said.split(";")[0].split(" ", 1)[0]
        if code not in ("G0", "G1", "G2", "G3", "G92"):
            continue
        to = {k: float(v) for k, v in _WORD.findall(said.split(";")[0])}
        if code == "G92":
            e = to.get("E", e)
            continue
        there = to.get("X", x), to.get("Y", y)
        pushed = to.get("E", e if absolute else 0.0) - (e if absolute else 0.0)
        if absolute:
            e = to.get("E", e)
        if pushed > 0 and there != (x, y):
            path = [(x, y)]
            if code in ("G2", "G3"):
                cx, cy = x + to.get("I", 0.0), y + to.get("J", 0.0)
                radius, start, end = math.hypot(x - cx, y - cy), math.atan2(y - cy, x - cx), math.atan2(there[1] - cy, there[0] - cx)
                sweep = (end - start) % (2 * math.pi) if code == "G3" else -((start - end) % (2 * math.pi))
                steps = max(2, int(abs(sweep) * 8))
                path += [(cx + radius * math.cos(start + sweep * i / steps), cy + radius * math.sin(start + sweep * i / steps)) for i in range(1, steps)]
            out.append((z, slot, width, [*path, there]))
        x, y = there
    return out


def _moved(drawn, piece):
    """How far from its place a slicer draws `piece`, (x0, y0, x1, y1): an X1 or a P1 takes its
    nozzle's 2 mm off every coordinate, and other printers don't."""
    near = [
        spot for _, _, _, path in drawn for spot in path
        if piece[0] - 4 <= spot[0] <= piece[2] + 4 and piece[1] - 4 <= spot[1] <= piece[3] + 4
    ]
    if not near:
        return 0.0, 0.0
    xs, ys = zip(*near)
    return (min(xs) + max(xs) - piece[0] - piece[2]) / 2, (min(ys) + max(ys) - piece[1] - piece[3]) / 2


def picture(gcode, window, colors, piece=None):
    """A PNG of `window`, (x0, y0, x1, y1) on the bed, or None when nothing is drawn in it.
    `piece` is where the piece itself stands, to find it by.

    What lies lower is a little darker, which is how letters show that are raised or cut in and
    have the part's own color."""
    from PIL import Image, ImageDraw

    drawn = lines(gcode)
    dx, dy = _moved(drawn, piece) if piece else (0.0, 0.0)
    x0, y0, x1, y1 = window[0] + dx, window[1] + dy, window[2] + dx, window[3] + dy
    wide, high = SIZE[0] * SHARPER, SIZE[1] * SHARPER
    scale = wide / (x1 - x0)

    def crosses(path):
        xs, ys = zip(*path)
        return min(xs) <= x1 and max(xs) >= x0 and min(ys) <= y1 and max(ys) >= y0

    # By height, because a slicer finishes one filament before it goes back for the next.
    seen = sorted((line for line in drawn if crosses(line[3])), key=lambda line: line[0])
    if not seen:
        return None
    top = seen[-1][0]
    canvas = Image.new("RGB", (wide, high), UNSAID)
    draw = ImageDraw.Draw(canvas)
    for z, slot, width, path in seen:
        color = (colors[slot] if colors and slot < len(colors) else None) or UNSAID
        dim = 1 - 0.3 * min(1.0, (top - z) / 0.6)
        ink = tuple(round(int(color[i : i + 2], 16) * dim) for i in (1, 3, 5))
        spots, thick = [((x - x0) * scale, high - (y - y0) * scale) for x, y in path], max(1, round(width * scale))
        draw.line(spots, fill=ink, width=thick, joint="curve")
        for px, py in (spots[0], spots[-1]):
            draw.ellipse([px - thick / 2, py - thick / 2, px + thick / 2, py + thick / 2], fill=ink)
    out = io.BytesIO()
    canvas.resize(SIZE, Image.LANCZOS).save(out, "PNG", optimize=True)
    return out.getvalue()
