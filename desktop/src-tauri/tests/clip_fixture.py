"""Deterministic stand-ins for vision and modeling, with real first-build solids."""

import json
import pathlib
import sys
import tempfile
import uuid

from PIL import Image, ImageDraw, ImageOps


def pair():
    image = Image.new("L", (100, 100), "white")
    draw = ImageDraw.Draw(image)
    draw.rectangle((10, 10, 90, 90), fill="black")
    draw.rectangle((30, 30, 99, 70), fill="white")
    for photo in image, ImageOps.mirror(image):
        path = pathlib.Path(tempfile.gettempdir()) / f"{uuid.uuid4().hex}.png"
        photo.save(path)
        print(path)


def read(path):
    with Image.open(path) as photo:
        print("left" if photo.getpixel((15, 50)) else "right")


def first_builds(prompts):
    from nurb import builder

    with tempfile.TemporaryDirectory() as root:
        for prompt in json.loads(prompts):
            # This builder defaults to a right-facing clip when no evidence arrives.
            offset = -3 if "opening left" in prompt else 3
            path = pathlib.Path(root) / "clip.py"
            path.write_text(f"""from nurb import *

@part
def clip():
    return Box(20, 20, 4) - Pos({offset}, 0, 0) * Box(16, 10, 6)
""", encoding="utf-8")
            shape, *_ = builder.build(path)
            assert shape.is_valid and len(shape.solids()) == 1
            left, right = [shape.is_inside((x, 0, 0)) for x in (-9, 9)]
            assert left != right
            print("left" if right else "right")


if __name__ == "__main__":
    {"pair": pair, "read": read, "build": first_builds}[sys.argv[1]](*sys.argv[2:])
