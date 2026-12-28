"""A PDF somebody attached: its words page by page, and pictures of the pages that show the most.

Most are datasheets, and some are one dimensioned drawing (`sheet`), whose sizes belong to the drawing reader alone
(callouts.py). Anybody can have made the file, so it is opened in a process of its own, which holds nothing of nurb's.
"""

import base64
import importlib.util
import io
import json
import pathlib
import re
import subprocess
import sys

MOST_PAGES = 400
MOST_LETTERS = 60_000
SHOWN = 4
EDGE = 1600
SECONDS = 60
# What a page with a drawing calls itself.
DRAWN = re.compile(r"\b(dimensions?|mechanical|outline|footprint|(product|board|module|package) size)\b", re.I)
MM = re.compile(r"\d\s*\)?\s*\(?mm\b", re.I)


def read(data):
    """{pages, sheet, text, shown: [{page, drawn, jpeg}]}. Raises ValueError for what can't be opened."""
    if not data[:1024].lstrip().startswith(b"%PDF-"):
        raise ValueError("not a PDF")
    flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    try:
        done = subprocess.run([sys.executable, "-P", __file__], input=data, capture_output=True, timeout=SECONDS, creationflags=flags)
    except (subprocess.TimeoutExpired, OSError):
        raise ValueError("it can't be read") from None
    if done.returncode:
        raise ValueError("it can't be read")
    return json.loads(done.stdout)


def _open(data):
    import pypdfium2
    import pypdfium2.raw as raw

    with pypdfium2.PdfDocument(data) as pdf:
        many = min(len(pdf), MOST_PAGES)
        words, score = [], []
        for n in range(many):
            page = pdf[n]
            text = page.get_textpage().get_text_range().strip()
            w, h = page.get_size()
            big = any((b[2] - b[0]) * (b[3] - b[1]) > 0.08 * w * h for b in (o.get_bounds() for o in page.get_objects(filter=[raw.FPDF_PAGEOBJ_IMAGE], max_depth=2)))
            words.append(text)
            # A heading or a row says it in a few words. In a list of contents such a line ends in a page's number.
            named = any(DRAWN.search(line) and len(line.split()) <= 7 and not re.search(r"\s\d+$|\.{6}", line.strip()) for line in text.splitlines())
            # The numbers along a drawing's arrows stand alone.
            alone = len(re.findall(r"^\s*\d{1,3}\.\d{1,3}\s*(?:[±+-].*)?$", text, re.M)) >= 5
            score.append(3 * named + 2 * alone + 2 * (big or not text) + min(2, len(MM.findall(text))))
            page.close()
        sheet = many <= SHOWN and sum(len(text.split()) for text in words) < 120 * many
        best = sorted(range(many), key=lambda n: (-score[n], n))[:SHOWN]
        shown = range(many) if many <= SHOWN else sorted(n for n in best if score[n] >= 2) or [0]
        pictures = []
        for n in shown:
            page = pdf[n]
            image = page.render(scale=EDGE / max(page.get_size())).to_pil().convert("RGB")
            out = io.BytesIO()
            image.save(out, format="JPEG", quality=85)
            pictures.append({"page": n + 1, "drawn": sheet or score[n] >= 3, "jpeg": base64.b64encode(out.getvalue()).decode("ascii")})
        return {"pages": len(pdf), "sheet": sheet, "text": _said(words, set(shown)), "shown": pictures}


def _said(words, first):
    """The words with their page numbers. When there are too many, the shown pages stay in and the others from the front."""
    left, kept = MOST_LETTERS, set()
    for n in [*sorted(first), *(n for n in range(len(words)) if n not in first)]:
        if len(words[n]) <= left:
            left -= len(words[n])
            kept.add(n)
    said = "\n\n".join(f"Page {n + 1}:\n{words[n]}" for n in sorted(kept) if words[n])
    lost = [str(n + 1) for n in range(len(words)) if n not in kept]
    return said + (f"\n\n(Too long for one message. Left out: page {', '.join(lost[:40])}{' and more' if len(lost) > 40 else ''}.)" if lost else "")


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    import PIL.JpegImagePlugin  # noqa: F401  both before the walls, because they look for their files
    import pypdfium2  # noqa: F401
    import pypdfium2.raw  # noqa: F401

    walls.confine(read=[], write=[])
    json.dump(_open(sys.stdin.buffer.read()), sys.stdout)
