"""What a circuit board of the person's own looks like, front and back, in the color its maker makes it.

It is drawn from the finished ZIP and from nothing else, read as `board_read` reads it. So what somebody holds beside the
picture on the manufacturer's page is what is really in the file they uploaded.
"""

import functools
import io
import zipfile

from . import board_read, canvas

# The board, the traces on the side one looks at, those on the other side, and its edge. `paper` is for a printer with black ink.
COLORS = {"green": ("#2b8a58", "#54b483", "#237549", "#1b5a39"), "purple": ("#5a2d87", "#8455b4", "#47216c", "#32154f"), "paper": ("#ffffff", "#c9cfda", "#e3e7ee", "#15181c")}
GOLD, DARK, PRINT, EDGE = "#d9a441", "#0b0d10", "#ffffff", 0.35
LEAST = 0.45  # mm: a thinner trace can't be seen


@functools.lru_cache(maxsize=8)
def _read(data):
    with zipfile.ZipFile(io.BytesIO(data)) as pack:
        texts = {name.removeprefix("board."): pack.read(name).decode("ascii") for name in pack.namelist()}
    return {**{ending: board_read._gerber(texts[ending]) for ending in board_read.FILES}, "drl": board_read._drills(texts["drl"])}


def size(data):
    rim = _read(data)["GKO"][0]
    return max(max(a, c) for a, _, c, _, _ in rim), max(max(b, d) for _, b, _, d, _ in rim)


def holes(data):
    """Every hole that gets drilled, as a company's page counts them."""
    return _read(data)["drl"]


def drawn(data, scale, color="green", back=False, hole=None, marks=(), page=None):
    """The board on a canvas of its own size times `scale`. `hole` is what is seen through the four in the corners: nothing
    when left out. From behind it is turned over like a page. `marks` are places on it, (x, y, wide, high), to point at. On a
    `page` it is drawn where that one is moved to."""
    layers, (w, h) = _read(data), size(data)
    face, near, far, rim = COLORS[color]
    print_, gold = ("#15181c", "#59616b") if color == "paper" else (PRINT, GOLD)
    page = page or canvas.Canvas(w * scale, h * scale)
    at = lambda x, y: (((w - x) if back else x) * scale, (h - y) * scale)  # noqa: E731
    outline = canvas.poly([at(x, y) for x, y, *_ in layers["GKO"][0]])
    page.fill(outline, face)

    def lines(ending, tint, least=0.0):
        for a, b, c, d, wide in layers[ending][0]:
            if (a, b) != (c, d):
                page.line([("m", at(a, b)), ("l", at(c, d))], tint, max(wide, least) * scale)

    lines("GTL" if back else "GBL", far, LEAST)
    lines("GBL" if back else "GTL", near, LEAST)
    ending = "GBO" if back else "GTO"
    lines(ending, print_)
    for area in layers[ending][1]:
        page.fill(canvas.poly([at(*point) for point in area]), print_)
    open_ = {(a, b): wide for a, b, _, _, wide in layers["GBS" if back else "GTS"][0]}
    for x, y, wide in layers["drl"]:
        ring = next((far_ for (a, b), far_ in open_.items() if abs(a - x) < 0.02 and abs(b - y) < 0.02), None)
        if ring is None:
            continue  # a way to the other side, under the solder mask
        screw = wide > 2
        page.fill(canvas.ring(*at(x, y), ring / 2 * scale), gold)
        page.fill(canvas.ring(*at(x, y), wide / 2 * scale), hole or DARK if screw else "#ffffff" if color == "paper" else DARK)
    page.line(outline, rim, EDGE * scale)
    for x, y, a, b in marks:
        left, top = at(x - 0.6, y + b + 0.6)
        for tint, wide in (("#ffffff", 1.4), ("#15181c", 0.6)):
            page.line(canvas.box(left, top, (a + 1.2) * scale, (b + 1.2) * scale, 1.8 * scale), tint, wide * scale)
    return page
