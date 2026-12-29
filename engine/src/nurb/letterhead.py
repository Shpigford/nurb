"""What every page nurb prints or exports has in common: its type, and nurb's mark in the corner with a link to nurb.app.

The type is Instrument Sans in two small files (`scripts/page_fonts.py` makes them). A word with a letter they
lack is set in the first of nurb's other fonts that has all of it, so a name prints in the script it was typed in.
"""

import functools
import io
import re
import unicodedata

from .og import BRAND
from .text import FONTS_DIR, _characters

REGULAR, BOLD = BRAND / "page-Regular.ttf", BRAND / "page-SemiBold.ttf"
# Latin with every accent, Greek, Cyrillic and signs like ±, then Japanese and most Chinese.
SPARE = FONTS_DIR / "LiberationSans-Bold.ttf", FONTS_DIR / "MPLUS1p-Bold.ttf"
FRACTIONS = {"½": "1/2", "¼": "1/4", "¾": "3/4"}

WORDS, SITE = "nurb.app", b"https://nurb.app"
# How tall the mark stands, in points: 6 mm, the least it may be in print. After it a gap, then the words.
MARK, GAP, SIZE = 17.0, 5.0, 9.0
# How far the middle of the mark is above the baseline of the words.
MIDDLE = 3.1
# The mark cut into its four faces, in its own 24 by 24: solid, with the paper showing in the creases.
FACES = [
    [(20.31, 6.54), (20.04, 6.32), (19.91, 6.24), (13.03, 2.27), (12.75, 2.14), (12.46, 2.05), (12.15, 2.0), (11.85, 2.0), (11.54, 2.05), (11.25, 2.14), (10.97, 2.27), (4.09, 6.24), (3.96, 6.32), (3.69, 6.54), (6.79, 8.33), (17.21, 8.33)],
    [(3.12, 7.54), (3.08, 7.72), (3.06, 8.03), (3.06, 15.97), (3.08, 16.27), (3.15, 16.57), (3.27, 16.86), (3.42, 17.13), (3.61, 17.37), (3.84, 17.58), (4.09, 17.75), (11.1, 21.8), (11.43, 21.92), (11.43, 18.34), (6.22, 9.32)],
    [(12.57, 21.92), (12.9, 21.8), (19.91, 17.75), (20.16, 17.58), (20.39, 17.37), (20.58, 17.13), (20.73, 16.86), (20.85, 16.57), (20.92, 16.27), (20.94, 15.97), (20.94, 8.03), (20.92, 7.72), (20.88, 7.54), (17.78, 9.32), (12.57, 18.34)],
    [(7.64, 9.47), (12.0, 17.04), (16.36, 9.47)],
]


def mark(right, base, words, dot=1.0):
    """(where the mark starts, its faces as rings of points) for a mark whose words are `words` wide and end at
    `right` on the baseline `base`. `dot` is how many units of the page a point is."""
    one = MARK * dot / 20
    x, y = right - words - GAP * dot - 18 * one, base - MIDDLE * dot - 12 * one
    return x, [[(x + (u - 3) * one, y + v * one) for u, v in ring] for ring in FACES]


def link(page, right, base):
    """Makes the mark that ends at `right` go to nurb.app, on a page of a PDF, in points from its top left."""
    import pypdfium2.raw as raw

    high = page.get_height()
    note = raw.FPDFPage_CreateAnnot(page, raw.FPDF_ANNOT_LINK)
    made = note and raw.FPDFAnnot_SetRect(note, raw.FS_RECTF(right - 66, high - base + 14, right + 3, high - base - 8)) and raw.FPDFAnnot_SetBorder(note, 0, 0, 0) and raw.FPDFAnnot_SetURI(note, SITE)
    raw.FPDFPage_CloseAnnot(note)
    if not made:
        raise RuntimeError("PDFium did not make the link to nurb.app")


def linked(data, right, base):
    """Finished pages with the mark on each made a link: pages that are pictures, where nothing else can be one."""
    import pypdfium2

    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            link(page, right, base)
        out = io.BytesIO()
        doc.save(out)
        return out.getvalue()


def has(ch):
    """Is there a font here that can draw it?"""
    return any(ord(ch) in _characters(path) for path in (REGULAR, *SPARE))


def written(text):
    """`text` as it stands on a page: "1½" is 1-1/2, the way nurb writes it, and never 11/2."""
    return re.sub(r"(\d?)([½¼¾])", lambda m: m[1] + ("-" if m[1] else "") + FRACTIONS[m[2]], unicodedata.normalize("NFC", text))


@functools.lru_cache(4096)
def runs(text, path):
    """`text` as [(font file, a stretch of it)], in the font at `path` wherever that has the letters. A stretch that no
    font here has comes with None."""
    text = written(text)
    fonts, out = (path, *SPARE), []

    def add(font, stretch):
        if out and (out[-1][0] == font or stretch.isspace()):
            out[-1][1] += stretch
        else:
            out.append([font, stretch])

    for word in re.findall(r" +|[^ ]+", text):
        whole = next((font for font in fonts if all(ord(ch) in _characters(font) for ch in word)), None)
        for stretch in [word] if whole else word:
            add(whole or next((font for font in fonts if ord(stretch) in _characters(font)), None), stretch)
    return [tuple(run) for run in out]
