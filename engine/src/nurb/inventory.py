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
    # Many boards are sold by a name alone, like Bonsai Buckaroo.
    if not re.fullmatch(r'[\w .+/#()°"%-]{1,72}', size) or not (any(c.isdigit() for c in size) or kind == "electronics" and re.search(r"[^\W\d_]{3}", size)):
        raise ValueError(f"Use a short size or model like {PARTS[kind][2]}.")
    if kind in ("sensor", "battery", "servo", "camera") and re.fullmatch(r"[A-Za-z]+[ -]?\d+[a-zA-Z0-9]*", size):
        # A sensor prefix and part number often sit on separate lines. Scanners
        # transcribe that break as a space, hyphen or nothing.
        size = size.upper().replace(" ", "")
        if kind == "sensor":
            size = size.replace("-", "")
    return size


def scan_question(kind, row):
    """A scan needs evidence for fields the manual form would fill by default."""
    if row.get("status", "recognized") != "recognized" or row.get("reason") or any(isinstance(v, bool) for v in row.values()):
        return "Check the size or model on the label."
    if kind == "screw" and not str(row.get("head") or "").strip():
        return "What head style does this screw have?"
    if kind == "washer" and not str(row.get("style") or "").strip():
        return "What style of washer is it?"
    if kind in PARTS and re.fullmatch(r"(?:[0-9.]+ *(?:V|mAh|Ah|W|mA|A) *)+", str(row.get("size", "")).strip(), re.I):
        return "What model is printed alongside the electrical rating?"


def issue(row, fallback):
    """Only short display text crosses from an untrusted photo into the review."""
    def text(key):
        value = row.get(key)
        return " ".join(value.split()) if isinstance(value, str) else ""

    kind = text("kind").lower()
    label = text("label") or f"{text('size')} {kind.replace('_', ' ')}".strip()
    return {
        "kind": kind[:32],
        "label": (label or "Unknown item")[:90],
        "reason": (text("reason") or fallback)[:160],
    }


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
        # "3 V pump" already says that it is one.
        return size if size.lower().endswith(f" {PARTS[kind][1].lower()}") else f"{size} {PARTS[kind][1]}".rstrip()
    if kind in ("washer", "nut"):
        style = CATALOG[kind][style_for(kind, spec)]
        return f"{size} {style if style == 'T' else style.lower()} {kind}"
    head = HEADS[spec["head"]].lower().replace(" head", "-head")
    return f"{size} × {spec['length']:g} mm {head} screw"
