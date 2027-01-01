"""A flat piece on paper at true size, to lay on the real thing before anybody pays for it. A piece bigger
than the paper goes over several pages with marks to line them up, and every page has a ruler to hold a
real one against, because a printer that scales the page by 3% makes a drawing that is only nearly right.

The finished PDF is opened again: every line of the piece is read off its pages and has to be where the
piece has it, or there is no page.
"""

import math

from . import cutlist, making, outlines, sheets

POINT = 72 / 25.4
# What home printers leave white at the edge, in mm: a quarter inch, so 8 in fits across US Letter. The foot has the
# ruler, and stays further off the bottom, where they need more.
EDGE, FOOT, BOTTOM = 6.3, 35.0, 12.0
# How much of the next page each page shows, so two can be laid over each other.
LAP = 10.0
# More sheets than this is no way to check a size.
MOST = 40
CUT, MARK = 1.1, 0.5
DASHES = {"fold": (6, 3), "skive": (1, 2.5), "arrow": None}


def pages(size, paper):
    """((the page's size in points), columns, rows, (a page's own piece of the drawing in mm)): the way round that takes the fewest."""
    long, short = cutlist.PAPERS[paper]
    best = None
    for wide, high in ((short, long), (long, short)):
        room = wide / POINT - 2 * EDGE, high / POINT - 2 * EDGE - FOOT
        if size[0] <= room[0] and size[1] <= room[1]:
            many = 1, 1
        else:
            room = room[0] - 2 * LAP, room[1] - 2 * LAP
            many = math.ceil(size[0] / room[0] - 1e-9), math.ceil(size[1] / room[1] - 1e-9)
        if best is None or many[0] * many[1] < best[1] * best[2]:
            best = (wide, high), *many, room
    return best


def _clipped(points, low, high):
    """The parts of a line of points inside a box, as lines of their own."""
    out, now = [], []
    for a, b in zip(points, points[1:]):
        t0, t1, d = 0.0, 1.0, (b[0] - a[0], b[1] - a[1])
        for axis in (0, 1):
            for way, room in ((-d[axis], a[axis] - low[axis]), (d[axis], high[axis] - a[axis])):
                if abs(way) < 1e-12:
                    if room < 0:
                        t0, t1 = 1.0, 0.0
                elif way < 0:
                    t0 = max(t0, room / way)
                else:
                    t1 = min(t1, room / way)
        if t0 >= t1:
            if now:
                out.append(now)
            now = []
            continue
        p, q = [(a[0] + t * d[0], a[1] + t * d[1]) for t in (t0, t1)]
        if not now or t0 > 0:
            if now:
                out.append(now)
            now = [p]
        now.append(q)
        if t1 < 1:
            out.append(now)
            now = []
    return [*out, now] if now else out


def pdf(row, outer, inner, title, said, paper, sunk=(), marks=(), note=None):
    """The page or pages. `outer` and `inner` are the loops of the file, `said` the line under the name, and
    `sunk` each wider mouth of a hole as (u, v, how wide, what it says: "Countersink 11 mm"). `marks` are open lines that
    nobody cuts, as (a kind in `DASHES`, points), and `note` is written on the piece: (u, v, how wide it may be, words)."""
    size = [max(p[axis] for p in outlines.corners(outer)) - min(p[axis] for p in outlines.corners(outer)) for axis in (0, 1)]
    sheet, columns, rows, room = pages(size, paper)
    if columns * rows > MOST:
        raise sheets.Refused(f"{row['name']} would take {columns * rows} pages. Check it with a tape measure instead.")
    ink = cutlist._Paper(sheet)
    one = columns * rows == 1
    lines = [[*points, points[0]] for points in (outlines.corners(loop, 0.01) for loop in (outer, *inner))]
    middles = [c for loop in inner if (c := outlines.circle(loop))]
    # The drawing stands in the middle of the pages together.
    spare = (columns * room[0] - size[0]) / 2, (rows * room[1] - size[1]) / 2
    for down in range(rows):
        for across in range(columns):
            ink.page()
            n = down * columns + across + 1
            lap = 0.0 if one else LAP
            corner = across * room[0] - spare[0], (rows - 1 - down) * room[1] - spare[1]
            # Where the drawing's own (0, 0) is on this page, in points from its top left.
            x0, y0 = (EDGE + lap - corner[0]) * POINT, (EDGE + lap + room[1] + corner[1]) * POINT
            at = lambda p: (x0 + p[0] * POINT, y0 - p[1] * POINT)  # noqa: E731
            low, high = (corner[0] - lap, corner[1] - lap), (corner[0] + room[0] + lap, corner[1] + room[1] + lap)
            for line in lines:
                for part in _clipped(line, low, high):
                    ink.path([at(p) for p in part], line=CUT)
            for u, v, r in middles:
                arm = min(4.0, r * 0.6)
                for a, b in (((u - arm, v), (u + arm, v)), ((u, v - arm), (u, v + arm))):
                    for part in _clipped([a, b], low, high):
                        ink.path([at(p) for p in part], line=MARK)
            for kind, points in marks:
                for part in _clipped(points, low, high):
                    ink.path([at(p) for p in part], line=MARK, dash=DASHES[kind])
            for u, v, wide, words in sunk:
                ring = outlines.corners(outlines.ring([u, v, wide / 2]), 0.05)
                for part in _clipped([*ring, ring[0]], low, high):
                    ink.path([at(p) for p in part], line=MARK, dash=(3, 2))
                x, y = at((u, v + wide / 2))
                if low[0] < u < high[0] and low[1] < v < high[1]:
                    ink.text(x, y - 3, words, 7.5, align="middle")
            if note and low[0] < note[0] < high[0] and low[1] < note[1] < high[1]:
                x, y = at(note[:2])
                said_there = ink.wrap(note[3], note[2] * POINT, 10)
                for k, words in enumerate(said_there):
                    ink.text(x, y + (k - len(said_there) / 2 + 0.7) * 13.5, words, 10, align="middle")
            if not one:
                _joins(ink, at, corner, room, across, down, columns, rows)
            _foot(ink, row, title, said, n, columns, rows, across, down)
    data = ink.bytes()
    verify(data, outer, inner, size, paper)
    return data


def _joins(ink, at, corner, room, across, down, columns, rows):
    """The lines two pages share, with the same letter on both."""
    x, y = corner
    names = lambda n: making.LETTERS[n % len(making.LETTERS)]  # noqa: E731
    sides = [
        (across > 0, (x, y), (x, y + room[1]), down * (columns - 1) + across - 1),
        (across < columns - 1, (x + room[0], y), (x + room[0], y + room[1]), down * (columns - 1) + across),
        (down > 0, (x, y + room[1]), (x + room[0], y + room[1]), rows * (columns - 1) + (down - 1) * columns + across),
        (down < rows - 1, (x, y), (x + room[0], y), rows * (columns - 1) + down * columns + across),
    ]
    for there, a, b, n in sides:
        if not there:
            continue
        ink.path([at(a), at(b)], line=MARK, ink=0x80, dash=(5, 3))
        for part in (0.2, 0.8):
            u, v = a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part
            ink.path([at((u - 4, v)), at((u, v + 4)), at((u + 4, v)), at((u, v - 4))], close=True, line=MARK)
            cx, cy = at((u, v))
            ink.text(cx, cy + 2.9, names(n), 8, True, align="middle")


def _foot(ink, row, title, said, n, columns, rows, across, down):
    wide, high = ink.size
    left, top = BOTTOM * POINT, high - (EDGE + FOOT) * POINT + 8
    name = cutlist.printable(row["name"], "Piece")
    many = columns * rows
    words = "Print at 100%, also called actual size. Hold a ruler against these lines first." + ("" if many == 1 else " Cut each page along its dashed lines and tape them edge to edge, so the diamonds with the same letter meet.")
    end = wide - BOTTOM * POINT
    ink.path([(left, top), (end, top)], line=0.4, ink=cutlist.RULE)
    room = end - left - 16 - ink.text(end, top + 15, f"Page {n} of {many}" if many > 1 else "True size", 9, ink=cutlist.SOFT, align="right")
    ink.text(left, top + 15, cutlist._cut(ink, name if title.casefold() == name.casefold() else f"{name} · {title}", room, 11, True), 11, True)
    if len(ink.wrap(said, end - left, 9)) < 2:
        ink.text(left, top + 28, said, 9, ink=cutlist.SOFT)
        ink.words(left, top + 41, words, end - left - (0 if many == 1 else 60), 9)
    else:  # closer together, so that all of it stays over the ruler
        after = ink.words(left, top + 26, said, end - left - 60, 8.5, ink=cutlist.SOFT, step=1.2)
        ink.words(left, after, words, end - left - 60, 8.5, step=1.2)
    base = high - BOTTOM * POINT - 6
    ink.mark(end, base + 3)
    # One line with two scales, mm above it and inches below.
    for way, unit, step, count, label in ((-1, POINT * 10, 5, 10, "100 mm"), (1, 18.0, 4, 16, "4 in")):
        ink.path([(left, base), (left + unit * count, base)], line=0.7)
        for k in range(count + 1):
            ink.path([(left + k * unit, base), (left + k * unit, base + way * (9 if k % step == 0 else 5))], line=0.7)
        ink.text(left + 18 * 16 + 5, base + (-3 if way < 0 else 9), label, 9, True)
    if many > 1:
        cell = min(8.0, 44 / columns, 30 / rows)
        x, y = end - cell * columns, top + 22
        for r in range(rows):
            for c in range(columns):
                ink.box(x + c * cell, y + r * cell, cell, cell, line=0.4, fill=0x60 if (c, r) == (across, down) else None)


# ---- reading it back ----


def read(data):
    """[(width in points, [[(x, y)], ...])]: the piece's own lines on every page, in points from the bottom left."""
    import ctypes

    import pypdfium2
    import pypdfium2.raw as raw

    out = []
    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            lines, wide = [], ctypes.c_float()
            for obj in page.get_objects(filter=[raw.FPDF_PAGEOBJ_PATH]):
                raw.FPDFPageObj_GetStrokeWidth(obj, ctypes.byref(wide))
                if abs(wide.value - CUT) > 0.01:
                    continue
                points = []
                for k in range(raw.FPDFPath_CountSegments(obj)):
                    x, y = ctypes.c_float(), ctypes.c_float()
                    raw.FPDFPathSegment_GetPoint(raw.FPDFPath_GetPathSegment(obj, k), ctypes.byref(x), ctypes.byref(y))
                    points.append((x.value, y.value))
                lines.append(points)
            out.append((page.get_size(), lines))
    return out


def verify(data, outer, inner, size, paper):
    """Raises Refused unless the pages, laid side by side, show every line of the piece and nothing else, at true size."""
    import numpy as np
    from scipy.spatial import cKDTree

    wrong = lambda why: sheets.Refused(f"The page came out different from the design: {why}. Ask for a change in the chat, and nurb tries again.")  # noqa: E731
    sheet, columns, rows, room = pages(size, paper)
    found = read(data)
    if len(found) != columns * rows:
        raise wrong("a page is missing")
    loops, drawn = [outer, *inner], []
    lap = 0.0 if columns * rows == 1 else LAP
    for n, ((wide, high), lines) in enumerate(found):
        if abs(wide - sheet[0]) > 0.5 or abs(high - sheet[1]) > 0.5:
            raise wrong("the paper is another size")
        down, across = divmod(n, columns)
        x = across * room[0] - (columns * room[0] - size[0]) / 2 - EDGE - lap
        y = (rows - 1 - down) * room[1] - (rows * room[1] - size[1]) / 2 - EDGE - FOOT - lap
        for points in lines:
            p = np.array(points) * 25.4 / 72 + (x, y)
            drawn.append(p[:-1] + 0.0)
            steps = np.linalg.norm(np.diff(p, axis=0), axis=1)
            # A long straight run says nothing between its ends, so it gets points of its own.
            for a, b, far in zip(p, p[1:], steps):
                drawn.append(a + (b - a) * np.linspace(0, 1, max(2, int(far / 0.5) + 2))[:, None])
    if not drawn:
        raise wrong("it is empty")
    marks = np.concatenate(drawn)
    if np.min([outlines.between(marks, loop, 0.5) for loop in loops], axis=0).max() > 0.05:
        raise wrong("a line is in the wrong place")
    for loop in loops:
        # Every place on the piece has ink within the half mm the points above are apart.
        if cKDTree(marks).query(outlines.sampled(loop, 0.5)[0])[0].max() > 0.35:
            raise wrong("a line is missing")
