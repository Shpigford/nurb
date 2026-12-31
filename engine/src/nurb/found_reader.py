"""A photo from the internet drawn anew, or the pictures a page names as its own, in a process of its own.

Like page_text.py: anybody can have written what comes in, so this process reads nothing else, reaches no network on a Mac or
on Linux, and is ended when it takes too long. A JPEG goes out, with none of what else was in the file, or one address a line.
"""

import html
import importlib.util
import io
import json
import pathlib
import re
import sys

EDGE = 1000
LEAST = 120  # a logo, a flag or the dot of a counter
MOST_PIXELS = 50_000_000
FORMATS = ("JPEG", "PNG", "WEBP", "GIF", "AVIF")


def drawn(data):
    from PIL import Image, ImageOps

    with Image.open(io.BytesIO(data), formats=FORMATS) as image:
        if min(image.size) < LEAST or image.width * image.height > MOST_PIXELS:
            return b""
        image.draft("RGB", (EDGE * 2, EDGE * 2))
        image = ImageOps.exif_transpose(image).convert("RGBA")
    image.thumbnail((EDGE, EDGE))
    flat = Image.new("RGB", image.size, "white")
    flat.paste(image, mask=image.getchannel("A"))
    out = io.BytesIO()
    flat.save(out, "JPEG", quality=82, optimize=True)
    return out.getvalue()


def named(text):
    """The product's own pictures in what a page writes for search engines, then the one it gives to whoever shows a link to it,
    which on a maker's page is often of all their products."""
    shared, out = [], []
    for tag in re.findall(r"<meta\b[^>]*>", text, re.I):
        said = {key.lower(): value for key, _, value in re.findall(r"""([\w:-]+)\s*=\s*(["'])(.*?)\2""", tag, re.S)}
        if (said.get("property") or said.get("name", "")).lower() in ("og:image", "og:image:url", "og:image:secure_url", "twitter:image", "twitter:image:src"):
            shared.append(html.unescape(said.get("content", "")))
    for block in re.findall(r"""<script\b[^>]*application/ld\+json[^>]*>(.*?)</script""", text, re.I | re.S):
        try:
            todo = [json.loads(block)]
        except (ValueError, RecursionError):
            continue
        while todo:
            one = todo.pop()
            if isinstance(one, list):
                todo += one
            elif isinstance(one, dict):
                if "Product" in str(one.get("@type")):
                    pictures = one.get("image")
                    pictures = pictures if isinstance(pictures, list) else [pictures]
                    out += [each.get("url") if isinstance(each, dict) else each for each in pictures[:2]]
                todo += [value for value in one.values() if isinstance(value, (list, dict))]
    return list(dict.fromkeys(" ".join(one.split()) for one in out + shared if isinstance(one, str) and one.strip()))[:3]


def answer(data):
    if re.search(rb"<(!doctype html|html|head|meta)\b", data[:5000], re.I):
        return "\n".join(named(data.decode("utf-8", "replace"))).encode()
    return drawn(data)


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    from PIL import Image

    Image.init()  # before the walls, because each format is a file of its own
    walls.confine(read=[], write=[])
    sys.stdout.buffer.write(answer(sys.stdin.buffer.read()))
