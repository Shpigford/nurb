"""The files a manufacturer makes a circuit board from: Gerber for copper, solder mask, print and outline, and Excellon for the
holes, in one ZIP, under names that every maker knows.

Everything is in mm, x to the right and y up, seen from above. The back is written as if one looked through the board, as
these files want it, so its words are mirrored here and read right on the board.

`board_read.py` opens the finished ZIP again and holds it against the design. `saved` is the only way to a file, and it gives
none with a fault in it.
"""

import io
import math
import re
import zipfile

from . import canvas, footprints, letterhead, own_board
from .board_traces import BOTTOM, TOP, VIA, VIA_HOLE

OPENING = 0.1  # how much larger the hole in the solder mask is than the copper in it
LINE = 0.15
SCREW = 4.1  # the copper round a screw hole. A hole without any leaves a manufacturer guessing whether it was meant
NAME = 3.0, 1.6  # the project's name in the free strip below the Pico, at most and at least
BACK = "Solder on this side", 4.0
LAYERS = {"GTL": "Copper,L1,Top", "GBL": "Copper,L2,Bot", "GTS": "Soldermask,Top", "GBS": "Soldermask,Bot", "GTO": "Legend,Top", "GBO": "Legend,Bot", "GKO": "Profile,NP"}


class _Gerber:
    def __init__(self, kind):
        self.kind, self.tools, self.body, self.tool = kind, {}, [], None

    def _take(self, across):
        across = round(across, 3)
        n = self.tools.setdefault(across, 10 + len(self.tools))
        if n != self.tool:
            self.tool = n
            self.body.append(f"D{n}*")

    def dot(self, at, across):
        self._take(across)
        self.body.append(f"{_at(at)}D03*")

    def line(self, points, across):
        self._take(across)
        self.body += [f"{_at(points[0])}D02*", *(f"{_at(p)}D01*" for p in points[1:])]

    def area(self, points):
        self.body += ["G36*", f"{_at(points[0])}D02*", *(f"{_at(p)}D01*" for p in (*points[1:], points[0])), "G37*"]

    def text(self):
        head = ["%TF.GenerationSoftware,nurb,nurb*%", "%TF.Part,Single*%", f"%TF.FileFunction,{self.kind}*%", f"%TF.FilePolarity,{'Negative' if 'mask' in self.kind else 'Positive'}*%", "%FSLAX46Y46*%", "%MOMM*%", "%LPD*%"]
        return "\n".join([*head, *(f"%ADD{n}C,{across:.3f}*%" for across, n in self.tools.items()), "G01*", *self.body, "M02*", ""])


def _at(point):
    return "X{:d}Y{:d}".format(*(round(v * 1e6) for v in point))


def _drills(tools):
    """Excellon, its numbers with a point in them, so nobody has to guess what a zero means. All holes are in one file, because
    a manufacturer's page can overlook a second one, and a screw goes through a hole with metal in it just as well."""
    rows = ["M48", "; #@! TF.FileFunction,MixedPlating,1,2", "FMAT,2", "METRIC", *(f"T{n}C{across:.3f}" for n, (across, _) in enumerate(tools, 1)), "%", "G90", "G05"]
    for n, (_, holes) in enumerate(tools, 1):
        rows += [f"T{n}", *(f"X{x:.3f}Y{y:.3f}" for x, y in holes)]
    return "\n".join([*rows, "M30", ""])


def _outline(size, r, steps=12):
    w, h = size
    out = []
    for cx, cy, start in ((w - r, r, -90), (w - r, h - r, 0), (r, h - r, 90), (r, r, 180)):
        out += [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in (math.radians(start + 90 * n / steps) for n in range(steps + 1))]
    return [*out, out[0]]


# ---- words


def _inside(point, ring):
    x, y = point
    return sum((a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(ring, ring[1:] + ring[:1])) % 2 == 1


def _whole(rings):
    """The rings of a letter as areas without holes in them: each hole is joined to its edge by a cut, which every reader of
    these files understands."""
    outer = [ring for ring in rings if sum(_inside(ring[0], other) for other in rings if other is not ring) % 2 == 0]
    out = []
    for ring in outer:
        area = list(ring)
        for hole in (one for one in rings if one not in outer and _inside(one[0], ring)):
            i, j = min(((i, j) for i in range(len(area)) for j in range(len(hole))), key=lambda ij: math.dist(area[ij[0]], hole[ij[1]]))
            area = [*area[: i + 1], *hole[j:], *hole[: j + 1], *area[i:]]
        out.append(area)
    return out


def _letters(text, size):
    """Its areas, from 0, 0 at the start of the line it stands on."""
    from manifold3d import CrossSection, FillRule

    x, out = 0.0, []
    for path, part in canvas._runs(text, True):
        for ch in part:
            shape, far = canvas._letter(path, ch)
            rings, ring = [], []
            for what, at in shape:
                if what == "m" and ring:
                    rings.append(ring)
                    ring = []
                ring.append((what, at))
            rings = [canvas.flattened(one, 5) for one in (*rings, ring) if one]
            # The strokes of many letters lie over each other, and an area may not cross itself.
            rings = CrossSection([[(a * size, b * size) for a, b in ring] for ring in rings], FillRule.NonZero).to_polygons()
            out += [[(x + a, b) for a, b in area] for area in _whole([[tuple(map(float, p)) for p in ring] for ring in rings])]
            x += far * size
    return out


def _write(gerber, word, mirrored=False):
    long = canvas.wide(word.says, word.size)
    for area in _letters(word.says, word.size):
        points = [(x - long / 2, y - own_board.CAPITAL / 2 * word.size) for x, y in area]
        if word.turned:
            points = [(-y, x) for x, y in points]
        if mirrored:
            points = [(-x, y) for x, y in points]
        gerber.area([(word.at[0] + x, word.at[1] + y) for x, y in points])


def name_of(laid, project, number):
    """"Thirsty plant, board 1" in the strip below the Pico. The file has the same number, and so has the design's history, so
    somebody sees in the manufacturer's picture which file it is."""
    x0, room = own_board.INSET + own_board.HEAD, laid.size[0] - 2 * (own_board.INSET + own_board.HEAD)
    project = " ".join("".join(ch for ch in project if letterhead.has(ch) or ch.isspace()).split())
    says = lambda name: f"{name}, board {number}" if name else f"Board {number}"  # noqa: E731
    while canvas.wide(says(project), NAME[1]) > room:
        project = project.rstrip("…")[:-1].rstrip() + "…"
    return own_board.Word(says(project), (x0 + room / 2, laid.module[1] / 2), min(NAME[0], room / canvas.wide(says(project), 1)))


# ---- the files


def write(made, project, number):
    """{file name: text} for a board that was laid out: see `own_board.made`."""
    laid = made.laid
    out = {ending: _Gerber(kind) for ending, kind in LAYERS.items()}
    for side, ending in ((TOP, "GTL"), (BOTTOM, "GBL")):
        for hole in laid.holes:
            out[ending].dot(hole.at, footprints.RING)
        for at in laid.screws:
            out[ending].dot(at, SCREW)
        for via in made.vias:
            out[ending].dot(via.at, VIA)
        for trace in made.traces:
            if trace.side == side:
                out[ending].line(trace.points, trace.width)
    for ending in ("GTS", "GBS"):
        for hole in laid.holes:
            out[ending].dot(hole.at, footprints.RING + OPENING)
        for at in laid.screws:
            out[ending].dot(at, SCREW + OPENING)
    for word in (*laid.words, name_of(laid, project, number)):
        _write(out["GTO"], word)
    for x, y, a, b in (laid.module, *laid.frames):
        out["GTO"].line([(x, y), (x + a, y), (x + a, y + b), (x, y + b), (x, y)], LINE)
    x, y, long, deep = laid.module
    tip, end = own_board.ARROW
    middle = y + deep / 2
    out["GTO"].line([(end, middle), (tip, middle)], 2 * LINE)
    out["GTO"].line([(tip + 1, middle + 1), (tip, middle), (tip + 1, middle - 1)], 2 * LINE)
    _write(out["GBO"], own_board.Word(BACK[0], (x + long / 2, middle), BACK[1]), mirrored=True)
    out["GKO"].line(_outline(laid.size, own_board.CORNER), 0.1)
    files = {f"board.{ending}": gerber.text() for ending, gerber in out.items()}
    tools = (footprints.HOLE, [hole.at for hole in laid.holes]), (VIA_HOLE, [via.at for via in made.vias]), (own_board.HOLE, laid.screws)
    files["board.drl"] = _drills([one for one in tools if one[1]])
    return files


def packed(files):
    """The ZIP, the same bytes for the same board."""
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as pack:
        for name in sorted(files):
            pack.writestr(zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0)), files[name], zipfile.ZIP_DEFLATED)
    return out.getvalue()


class Faulty(ValueError):
    """The finished files are not the design. `wrong` says how, for whoever has to find out why."""

    def __init__(self, wrong):
        super().__init__("nurb's check of the finished files found a fault, so there is no file: " + "; ".join(wrong))
        self.wrong = wrong


def saved(record, project, number):
    """The ZIP for the board of this design, read back and held against it. Raises `own_board.Refused` when there is no
    board, and `Faulty` when the files are wrong. There is no other way to them."""
    from . import board_read

    made = own_board.made(record)
    data = packed(write(made, project, number))
    if wrong := board_read.faults(data, record, own_board.loud(record), name_of(made.laid, project, number).says):
        raise Faulty(wrong)
    return data


def called(project, number):
    """"thirsty-plant-board-1.zip"."""
    import unicodedata

    plain = unicodedata.normalize("NFKD", project).encode("ascii", "ignore").decode().lower()
    return "-".join([*re.findall(r"[a-z0-9]+", plain)[:6], f"board-{number}.zip"])
