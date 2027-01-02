"""Flat drawings made of filled and stroked shapes and words, drawn once and shown anywhere: a picture with a
clear background for the app and the phones, at any size.

It writes one PDF page of plain paths and PDFium draws it, which nurb already carries. Letters are drawn as shapes,
in the same type as every page nurb makes. Up is up on the screen: y grows downward, in points.
"""

import contextlib
import functools
import io
import itertools
import math
import threading

import numpy as np

from . import letterhead

ROUND = 0.5522847498  # how far a quarter circle's handles reach


def rgb(color):
    return tuple(int(color[i : i + 2], 16) / 255 for i in (1, 3, 5))


def mix(a, b, much):
    """`a` with `much` of `b` in it."""
    return "#" + "".join(f"{round((x + (y - x) * much) * 255):02x}" for x, y in zip(rgb(a), rgb(b)))


# ---- shapes, as lists of (what, numbers), so one can be moved before it is drawn


def poly(points, close=True):
    points = [(float(x), float(y)) for x, y in points]
    return [("m", points[0]), *(("l", p) for p in points[1:]), *([("h", ())] if close else [])]


def box(x, y, w, h, r=0.0):
    r = min(r, w / 2, h / 2)
    if r <= 0:
        return poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])
    k = r * (1 - ROUND)
    return [
        ("m", (x + r, y)), ("l", (x + w - r, y)), ("c", (x + w - k, y, x + w, y + k, x + w, y + r)),
        ("l", (x + w, y + h - r)), ("c", (x + w, y + h - k, x + w - k, y + h, x + w - r, y + h)),
        ("l", (x + r, y + h)), ("c", (x + k, y + h, x, y + h - k, x, y + h - r)),
        ("l", (x, y + r)), ("c", (x, y + k, x + k, y, x + r, y)), ("h", ()),
    ]


def ring(x, y, r):
    return box(x - r, y - r, 2 * r, 2 * r, r)


def bend(points, r):
    """A line through the points with every corner rounded, as the way a wire lies."""
    out = [("m", tuple(points[0]))]
    for a, b, c in zip(points, points[1:], points[2:]):
        la, lc = math.dist(a, b), math.dist(b, c)
        q = min(r, la / 2, lc / 2)
        if q < 1e-6:
            continue
        p, n = (b[0] + (a[0] - b[0]) * q / la, b[1] + (a[1] - b[1]) * q / la), (b[0] + (c[0] - b[0]) * q / lc, b[1] + (c[1] - b[1]) * q / lc)
        out += [("l", p), ("c", (p[0] + (b[0] - p[0]) * ROUND, p[1] + (b[1] - p[1]) * ROUND, n[0] + (b[0] - n[0]) * ROUND, n[1] + (b[1] - n[1]) * ROUND, *n))]
    return [*out, ("l", tuple(points[-1]))]


def flattened(path, steps=10):
    """The points of a path, its curves in short pieces."""
    out = []
    for what, at in path:
        if what in "ml":
            out.append(at)
        elif what == "c":
            p = [out[-1], at[:2], at[2:4], at[4:]]
            for i in range(1, steps + 1):
                t, u = i / steps, 1 - i / steps
                w = (u**3, 3 * u * u * t, 3 * u * t * t, t**3)
                out.append(tuple(sum(k * q[n] for k, q in zip(w, p)) for n in (0, 1)))
    return out


# ---- letters


# The points of a letter where it stands, by how many numbers there are.
_put = {
    0: lambda p, at, size: (),
    2: lambda p, at, size: (at + p[0] * size, -p[1] * size),
    6: lambda p, at, size: (at + p[0] * size, -p[1] * size, at + p[2] * size, -p[3] * size, at + p[4] * size, -p[5] * size),
}


@functools.lru_cache(8)
def _font(path):
    from fontTools.ttLib import TTFont

    font = TTFont(path)
    return font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm


# A font unpacks a letter the first time somebody asks for it, and two threads at once find it half unpacked.
_unpacking = threading.Lock()


@functools.lru_cache(2048)
def _letter(path, ch):
    """(its shape, how far the next one is), one unit high."""
    from fontTools.pens.basePen import decomposeQuadraticSegment
    from fontTools.pens.recordingPen import DecomposingRecordingPen

    with _unpacking:
        glyphs, names, em = _font(path)
        glyph = glyphs[names[ord(ch)]]
        pen = DecomposingRecordingPen(glyphs)
        glyph.draw(pen)
        out, at = [], (0, 0)
        for what, pts in pen.value:
            if what == "qCurveTo" and pts[-1] is None:  # a loop with no corner on it
                pts = [*pts[:-1], ((pts[0][0] + pts[-2][0]) / 2, (pts[0][1] + pts[-2][1]) / 2)]
                at = pts[-1]
                out.append(("m", at))
            if what in ("moveTo", "lineTo"):
                at = pts[0]
                out.append(("m" if what == "moveTo" else "l", at))
            elif what == "qCurveTo":
                for q, end in decomposeQuadraticSegment(pts):
                    out.append(("c", (at[0] + (q[0] - at[0]) * 2 / 3, at[1] + (q[1] - at[1]) * 2 / 3, end[0] + (q[0] - end[0]) * 2 / 3, end[1] + (q[1] - end[1]) * 2 / 3, *end)))
                    at = end
            elif what == "curveTo":
                out.append(("c", tuple(v for p in pts for v in p)))
                at = pts[-1]
            else:
                out.append(("h", ()))
        return [(what, tuple(v / em for v in at)) for what, at in out], glyph.width / em


def _runs(text, bold):
    return [run for run in letterhead.runs(text, letterhead.BOLD if bold else letterhead.REGULAR) if run[0]]


def wide(text, size, bold=True):
    return sum(_letter(path, ch)[1] for path, part in _runs(text, bold) for ch in part) * size


# ---- the canvas


@functools.cache
def _one_at_a_time():
    """The pages of a PDF are drawn side by side in threads, also where no serve has seen to this."""
    from . import pdfium

    pdfium.one_at_a_time()


# A line of a path by what it does: to a point, straight or bent, or back to where it began.
_LINES = {"m": "%.3f %.3f m", "l": "%.3f %.3f l", "c": "%.3f %.3f %.3f %.3f %.3f %.3f c", "h": " h"}


class Canvas:
    def __init__(self, width, height):
        self.size = width, height
        self.out, self.forms, self.alphas = [], [], {}
        self.along = [(1.0, 0.0, 0.0, 1.0)]  # how what is drawn now is turned and scaled, the innermost last

    def _alpha(self, much):
        much = round(max(0.0, min(1.0, much)), 3)
        self.out.append(f"/A{self.alphas.setdefault(much, len(self.alphas))} gs")

    def _path(self, path):
        # All numbers in one go: a picture of the wiring has a hundred thousand of them.
        self.out.append("\n".join([_LINES[what] for what, _ in path]) % tuple(itertools.chain.from_iterable([at for _, at in path])))

    def fill(self, path, color, alpha=1.0, holes=False):
        self._alpha(alpha)
        self.out.append("{:.4f} {:.4f} {:.4f} rg".format(*rgb(color)))
        self._path(path)
        self.out.append("f*" if holes else "f")

    def line(self, path, color, width, alpha=1.0, flat=False, dash=None):
        self._alpha(alpha)
        self.out.append("{:.4f} {:.4f} {:.4f} RG".format(*rgb(color)) + f" {width:.3f} w {0 if flat else 1} J 1 j [{' '.join(f'{d:.2f}' for d in dash or ())}] 0 d")
        self._path(path)
        self.out.append("S")

    def text(self, x, y, text, size, color, bold=True, anchor="middle", turn=0, alpha=1.0):
        """`y` is the baseline. Returns how wide it is. Words on a thing that lies upside down turn round where they stand."""
        long = wide(text, size, bold)
        with self.moved(*spin(turn), x, y):
            at = {"left": 0, "middle": -long / 2, "right": -long}[anchor]
            letters = []
            for path, part in _runs(text, bold):
                for ch in part:
                    shape, step = _letter(path, ch)
                    letters += [(what, _put[len(p)](p, at, size)) for what, p in shape]
                    at += step * size
            if letters:
                over = self.along[-1][0] < -0.3 * math.hypot(*self.along[-1][:2])
                with self.moved(-1, 0, 0, -1, 2 * at - long, -0.72 * size) if over else contextlib.nullcontext():
                    self.fill(letters, color, alpha)
        return long

    @contextlib.contextmanager
    def moved(self, a, b, c, d, e, f):
        self.out.append(f"q {a:.6f} {b:.6f} {c:.6f} {d:.6f} {e:.4f} {f:.4f} cm")
        p, q, r, s = self.along[-1]
        self.along.append((p * a + r * b, q * a + s * b, p * c + r * d, q * c + s * d))
        yield self
        self.along.pop()
        self.out.append("Q")

    @contextlib.contextmanager
    def inside(self, path):
        self.out.append("q")
        self._path(path)
        self.out.append("W n")
        yield self
        self.out.append("Q")

    @contextlib.contextmanager
    def faded(self, alpha):
        """What is drawn in here fades as one thing, so what is under its top shows nowhere."""
        if alpha >= 1:
            yield self
            return
        before, self.out = self.out, []
        yield self
        self.forms.append("\n".join(self.out))
        self.out = before
        self._alpha(alpha)
        self.out.append(f"/F{len(self.forms) - 1} Do")

    def pdf(self):
        w, h = self.size
        states = " ".join(f"/A{n} << /ca {a} /CA {a} >>" for a, n in self.alphas.items())
        forms = " ".join(f"/F{n} {5 + n} 0 R" for n in range(len(self.forms)))
        res = f"/Resources << /ExtGState << {states} >> /XObject << {forms} >> >>"
        body = f"1 0 0 -1 0 {h} cm\n" + "\n".join(self.out)
        objects = [
            "<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {w} {h}] {res} /Contents 4 0 R >>",
            f"<< /Length {len(body)} >>\nstream\n{body}\nendstream",
            *(f"<< /Type /XObject /Subtype /Form /BBox [-9999 -9999 9999 9999] /Group << /S /Transparency >> {res} /Length {len(form)} >>\nstream\n{form}\nendstream" for form in self.forms),
        ]
        out, at = io.BytesIO(b""), []
        out.write(b"%PDF-1.6\n")
        for n, text in enumerate(objects, 1):
            at.append(out.tell())
            out.write(f"{n} 0 obj\n{text}\nendobj\n".encode())
        start = out.tell()
        out.write((f"xref\n0 {len(at) + 1}\n0000000000 65535 f \n" + "".join(f"{one:010d} 00000 n \n" for one in at) + f"trailer << /Size {len(at) + 1} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF").encode())
        return out.getvalue()

    def pixels(self, scale=2.0):
        """RGBA, `scale` pixels to a point, clear where nothing is drawn."""
        import pypdfium2

        _one_at_a_time()
        with pypdfium2.PdfDocument(self.pdf()) as doc:
            return np.array(doc[0].render(scale=scale, fill_color=(255, 255, 255, 0), maybe_alpha=True, rev_byteorder=True).to_pil().convert("RGBA"))


def spin(degrees):
    """The four numbers that turn something, clockwise on the screen."""
    a = math.radians(degrees)
    return math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
