"""A PDF somebody attached, for an agent that has no way to open a file: its words, and a picture of a short one's pages.

Both are read in processes of their own, which hold nothing of nurb's, because anybody can have made the file.
"""

import base64
import io
import subprocess

from . import callouts, pages

MOST = 100_000  # letters, as with a text file


def describe(path):
    data = path.read_bytes()
    if not data[:1024].lstrip().startswith(b"%PDF-"):
        raise ValueError(f"{path.name} isn't a PDF")
    words = pages.text_of(data)
    try:
        drawn = _under_each_other(callouts.render([base64.b64encode(data).decode()]))
    except (ValueError, OSError, subprocess.TimeoutExpired):
        drawn = b""  # more than four pages, or too much for one picture
    if words is None and not drawn:
        raise ValueError(f"{path.name} can't be read")
    said = (words or "").strip()
    cut = f"\n\n(Only the first {MOST:,} letters.)" if len(said) > MOST else ""
    head = f'Attached PDF "{path.name}"' + (", its pages in the picture above" if drawn else "")
    return (f"{head}. Its text:\n\n{said[:MOST]}{cut}" if said else f"{head}. It has no text of its own."), drawn


def _under_each_other(encoded):
    from PIL import Image

    sheets = [Image.open(io.BytesIO(base64.b64decode(page))) for page in encoded]
    whole = Image.new("RGB", (max(s.width for s in sheets), sum(s.height for s in sheets)), "white")
    top = 0
    for sheet in sheets:
        whole.paste(sheet, (0, top))
        top += sheet.height
    out = io.BytesIO()
    whole.save(out, format="PNG")
    return out.getvalue()
