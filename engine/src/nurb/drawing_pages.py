"""Render a small drawing in a disposable process. No document text or active content."""

import base64
import io
import json
import math
import sys

from PIL import Image, ImageOps

EDGE = 1600


def pages(files):
    remaining = 4
    for encoded in files:
        data = base64.b64decode(encoded, validate=True)
        if data.startswith(b"%PDF-"):
            import pypdfium2

            with pypdfium2.PdfDocument(data) as pdf:
                if not 1 <= len(pdf) <= remaining:
                    raise ValueError
                remaining -= len(pdf)
                for page in pdf:
                    size = page.get_size()
                    if not all(math.isfinite(x) and 1 <= x <= 100000 for x in size):
                        raise ValueError
                    bitmap = page.render(scale=EDGE / max(size))
                    yield bitmap.to_pil()
                    bitmap.close()
                    page.close()
        else:
            if not remaining:
                raise ValueError
            remaining -= 1
            with Image.open(io.BytesIO(data), formats=["PNG", "JPEG", "WEBP", "TIFF", "BMP", "GIF", "AVIF"]) as image:
                if image.width * image.height > 32_000_000 or getattr(image, "n_frames", 1) != 1:
                    raise ValueError
                image = ImageOps.exif_transpose(image)
                image.thumbnail((EDGE, EDGE))
                rgba = image.convert("RGBA")
                paper = Image.new("RGB", image.size, "white")
                paper.paste(rgba, mask=rgba.getchannel("A"))
                yield paper


def jpeg(image):
    out = io.BytesIO()
    image.convert("RGB").save(out, format="JPEG", quality=90)
    return base64.b64encode(out.getvalue()).decode("ascii")


if __name__ == "__main__":
    json.dump([jpeg(page) for page in pages(json.load(sys.stdin))], sys.stdout)
