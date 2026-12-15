"""Inventory can hold more sizes than the CAD helpers know how to cut."""

import json
import re
from pathlib import Path

CATALOG = json.loads(Path(__file__).with_name("hardware.json").read_text(encoding="utf-8"))
PARTS = CATALOG["parts"]
HEADS = CATALOG["heads"]


def label(kind, value):
    """A printed model or size, never unbounded prose from a photo."""
    if not isinstance(value, str) or not value.isprintable():
        raise ValueError("Give the size or model printed on the label.")
    size = " ".join(value.split()).replace("×", "x")
    if not re.fullmatch(r'[\w .+/#()°"%-]{1,72}', size) or not any(c.isdigit() for c in size):
        raise ValueError(f"Use a short size or model like {PARTS[kind][2]}.")
    return size


def thread_size(value):
    size = str(value).upper().strip().replace(" ", "")
    if not re.fullmatch(r"(?:M|ST|BT)(?:[1-9]\d?(?:\.\d{1,2})?|0\.\d?[1-9])(?:X\d+(?:\.\d+)?)?|#\d{1,2}(?:-\d{1,2})?|\d{1,2}/[1-9]\d?(?:-\d{1,2})?", size):
        raise ValueError('Give a thread like "M3", "#6-32" or "1/4-20".')
    return size


def style_for(kind, raw):
    value = str(raw.get("style", "hex" if kind == "nut" else "flat")).strip().lower()
    if value not in CATALOG[kind]:
        raise ValueError(f"Choose a {kind} style from {', '.join(CATALOG[kind])}.")
    return value


def inventory_name(spec):
    kind, size = spec["kind"], spec["size"]
    if kind in PARTS:
        return f"{size} {PARTS[kind][1]}".rstrip()
    if kind in ("washer", "nut"):
        style = CATALOG[kind][style_for(kind, spec)]
        return f"{size} {style if style == 'T' else style.lower()} {kind}"
    head = HEADS[spec["head"]].lower().replace(" head", "-head")
    return f"{size} × {spec['length']:g} mm {head} screw"
