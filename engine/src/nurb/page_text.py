"""The words of a page, a PDF or a picture from the internet, and a picture of one of its pages, in a process of its own.

Anybody can have written it, so this process reads nothing else, reaches no network on a Mac or on Linux,
and is ended when it takes too long. It loads nothing of nurb's but the walls, because the kernel takes
seconds. `pages.py` starts it, hands it a line that says what is wanted and then the bytes, and reads JSON back.
"""

import base64
import html
import importlib.util
import io
import json
import math
import pathlib
import re
import sys

MOST_PAGES = 1000
MOST_TEXT = 4_000_000
PORTION = 5000  # letters of a web page in one answer
MOST_LINKS = 15
# What the AIs nurb supports still read letter by letter. Each makes a larger picture smaller before it looks.
EDGE = 1568
LEAST_EDGE = 900
MOST_BYTES = 100_000  # as letters it has to fit into one answer of a tool
MOST_PIXELS = 50_000_000
FORMATS = ("JPEG", "PNG", "WEBP", "GIF")
# A heading says it in a few words. In a list of contents such a line ends in a page's number.
PINS = re.compile(r"\b(pin-?\s?out|(pin|pad|terminal|lead)s?\s+(no|numbers?|names?|definitions?|descriptions?|configurations?|assignments?|functions?|layout|diagram|map|connections?|locations?|list))\b", re.I)
SIZES = re.compile(r"\b(dimensions?|mechanical|outline|footprint|land pattern|(product|board|module|package) size)\b", re.I)
DRAWN = re.compile(r"[^\s\"'<>]*(?:pin-?_?out|pin-?_?map|dimension|drawing|schematic|diagram)[^\s\"'<>]*\.(?:png|jpe?g|webp|gif)[^\s\"'<>]*", re.I)
BLOCK = re.compile(r"(?i)<(?:br|/?(?:p|div|tr|li|h[1-6]|table|ul|ol|dt|dd|section|article|header|footer|pre))\b[^>]*>")


def _heading(line, what):
    return len(line.split()) <= 8 and what.search(line) and not re.search(r"(\s|\|)\d+$|\.{6}|(\. ){4}", line.strip())


def rows(page, left=-math.inf, low=-math.inf, right=math.inf, high=math.inf):
    """The words as they stand beside each other, one line of the page to a line, and " | " where there is a gap. In the
    file the columns of a table and the names round a drawing come in any order."""
    pieces = []
    for n in range(page.count_rects()):
        box = page.get_rect(n)
        if left <= (box[0] + box[2]) / 2 <= right and low <= (box[1] + box[3]) / 2 <= high and (said := " ".join(page.get_text_bounded(*box).split())):
            pieces.append((*box, said))
    lines = []
    for piece in sorted(pieces, key=lambda p: (-(p[1] + p[3]) / 2, p[0])):
        middle, tall = (piece[1] + piece[3]) / 2, piece[3] - piece[1]
        if lines and abs(lines[-1][0] - middle) < 0.5 * min(tall, lines[-1][1]):
            lines[-1][2].append(piece)
        else:
            lines.append((middle, tall, [piece]))
    out = []
    for _, tall, line in lines:
        said, end = "", None
        for begins, _, ends, _, words in sorted(line):
            said += words if end is None else (" " if begins - end < 0.6 * tall else " | ") + words
            end = ends if end is None else max(end, ends)
        out.append(said)
    return "\n".join(out)


def _pdf(data):
    import pypdfium2
    import pypdfium2.raw as raw

    said, lined, pictures, size = [], [], [], 0
    with pypdfium2.PdfDocument(data) as pdf:
        for n in range(min(len(pdf), MOST_PAGES)):
            page = pdf[n]
            words = page.get_textpage()
            said.append(words.get_text_range())
            lined.append(rows(words))
            wide, high = page.get_size()
            boxes = [one.get_bounds() for one in page.get_objects(filter=[raw.FPDF_PAGEOBJ_IMAGE], max_depth=2)]
            areas = [[round(min(1, max(0, v)), 2) for v in (left / wide, 1 - top / high, right / wide, 1 - low / high)] for left, low, right, top in boxes]
            pictures.append([area for area in areas if (area[2] - area[0]) * (area[3] - area[1]) > 0.02][:8])
            page.close()
            if (size := size + len(said[-1])) > MOST_TEXT:
                break
        contents = [[mark.get_title().strip()[:80], dest.get_index() + 1] for mark in pdf.get_toc(max_depth=2) if (dest := mark.get_dest()) and dest.get_index() is not None]
        return {"kind": "pdf", "pages": len(pdf), "text": "\n".join(said), "rows": lined, "pictures": pictures, "contents": contents[:200]}


def _web(said):
    """(its words, the PDFs and drawings it links to)."""
    links = [(html.unescape(link), " ".join(re.sub(r"<[^>]*>", " ", name).split())[:80]) for link, name in re.findall(r"""(?is)<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>(.{0,2000}?)</a\s*>""", said)]
    links = [one for one in links if re.search(r"\.pdf\b|data-?\s?sheet", " ".join(one), re.I)] + [(html.unescape(link), "a picture") for link in DRAWN.findall(said)]
    said = re.sub(r"(?is)<(style|noscript|template)\b.*?</\1\s*>", " ", said)
    # What a shop writes for search engines holds the numbers too. Its programs don't.
    said = re.sub(r"(?is)<script\b(?![^>]*json)[^>]*>.*?</script\s*>", " ", said)
    said = re.sub(r"(?i)</t[dh]\s*>", " | ", BLOCK.sub("\n", said))
    said = html.unescape(html.unescape(re.sub(r"(?s)<[^>]*>", " ", said)))
    return "\n".join(line for one in said.splitlines() if (line := " ".join(one.split()).strip("| "))), [list(one) for one in dict(links[::-1]).items()][::-1][:MOST_LINKS]


def _portions(said):
    out = [""]
    for line in said.splitlines():
        for piece in [line[n:n + PORTION] for n in range(0, len(line), PORTION)]:
            if out[-1] and len(out[-1]) + len(piece) > PORTION:
                out.append("")
            out[-1] += piece + "\n"
    return out


def words(data):
    """{kind, pages, text, rows, pictures, contents, links, pins, sizes}: `rows` are the words of each page."""
    if data[:1024].lstrip().startswith(b"%PDF-"):
        out = _pdf(data)
    elif _pictured(data):
        out = {"kind": "picture", "pages": 1, "text": "", "rows": [""], "pictures": [[[0, 0, 1, 1]]]}
    else:
        said, links = data.decode("utf-8", "replace"), []
        if re.search(r"<(!doctype html|html|body|head)\b", said[:5000], re.I):
            said, links = _web(said)
        portions = _portions(said[:MOST_TEXT])
        return {"kind": "page", "pages": len(portions), "text": said[:MOST_TEXT], "rows": portions, "links": links}
    for name, what in (("pins", PINS), ("sizes", SIZES)):
        out[name] = [n for n, page in enumerate(out["rows"], 1) if any(_heading(line, what) for line in page.splitlines())]
    return out


def _pictured(data):
    from PIL import Image

    try:
        with Image.open(io.BytesIO(data), formats=FORMATS):
            return True
    except Exception:  # whatever a stranger's bytes do to it, it is no picture
        return False


def look(data, page=1, area=None):
    """One page, or this part of it, as a picture that is as sharp as it can be, and the words in it."""
    from PIL import Image, ImageOps

    left, top, right, low = area or (0, 0, 1, 1)
    out = {}
    if data[:1024].lstrip().startswith(b"%PDF-"):
        import pypdfium2

        with pypdfium2.PdfDocument(data) as pdf:
            one = pdf[page - 1]
            wide, high = one.get_size()
            if not all(math.isfinite(v) and 1 <= v <= 100_000 for v in (wide, high)):
                raise ValueError
            scale = EDGE / max((right - left) * wide, (low - top) * high)
            image = one.render(scale=scale, crop=(left * wide, (1 - low) * high, (1 - right) * wide, top * high)).to_pil().convert("RGB")
            if area:
                out["words"] = rows(one.get_textpage(), left * wide, (1 - low) * high, right * wide, (1 - top) * high)
    else:
        with Image.open(io.BytesIO(data), formats=FORMATS) as image:
            if image.width * image.height > MOST_PIXELS:
                raise ValueError
            image = ImageOps.exif_transpose(image).convert("RGBA")
        image = image.crop((int(left * image.width), int(top * image.height), math.ceil(right * image.width), math.ceil(low * image.height)))
        flat = Image.new("RGB", image.size, "white")
        flat.paste(image, mask=image.getchannel("A"))
        image = flat
        larger = min(EDGE / max(image.size), 4)
        image = image.resize((max(1, round(image.width * larger)), max(1, round(image.height * larger))), Image.Resampling.LANCZOS)
    small, kind = _packed(image)
    return {**out, "width": image.width, "height": image.height, "type": kind, "data": base64.b64encode(small).decode("ascii")}


def _packed(image):
    """The picture in few enough bytes: thin lines stay sharp as long as possible, then it loses colors, and then size."""
    from PIL import Image

    edge = max(image.size)
    while True:
        gray = image.convert("L")
        for made, how in (
            # Without dithering, whose dots eat up small print on a colored ground.
            *((lambda many=many: image.quantize(many, dither=Image.Dither.NONE), {"format": "PNG", "optimize": True}) for many in (128, 32)),
            (lambda: gray.point(lambda v: round(v / 85) * 85).quantize(4), {"format": "PNG", "optimize": True}),  # a scan, whose paper is no even white
            (lambda: gray, {"format": "JPEG", "quality": 60, "optimize": True}),
            (lambda: gray, {"format": "JPEG", "quality": 40, "optimize": True}),
        ):
            out = io.BytesIO()
            made().save(out, **how)
            if out.tell() <= MOST_BYTES:
                return out.getvalue(), f"image/{how['format'].lower()}"
        if edge < LEAST_EDGE:
            raise ValueError
        edge *= 0.85
        image = image.copy()
        image.thumbnail((edge, edge))


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    # All of it before the walls, because each looks for its files.
    import pypdfium2  # noqa: F401
    import pypdfium2.raw  # noqa: F401
    from PIL import Image

    Image.init()
    walls.confine(read=[], write=[])
    asked = json.loads(sys.stdin.buffer.readline())
    given = sys.stdin.buffer.read()
    sys.stdout.buffer.write(json.dumps(look(given, **asked["look"]) if "look" in asked else words(given)).encode("utf-8", "replace"))
