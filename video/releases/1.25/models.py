"""What the 1.25 video shows that the engine builds."""

LID = "engine/examples/vents/parts/vented_lid.py"
TAG = "engine/examples/tags/parts/name_tag.py"
SHELF = "engine/examples/notch/parts/shelf_basic.py"
NAME = {"text": "nurb", "font": "Heavy", "length": 70.0, "width": 26.0}

MODELS = [
    *[(name, f"engine/examples/gearbox/parts/{name}.py", {}) for name in ("sun", "planet", "ring", "carrier")],
    *[(f"lid-{vent}", LID, {"vent": vent}) for vent in ("hex", "round", "slot")],
    ("tag", TAG, {**NAME, "style": "flush"}),
    ("tag-raised", TAG, {**NAME, "style": "raised", "letter_depth": 1.2}),
    ("holes", "video/releases/1.25/parts/plate.py", {}),
    *[(f"shelf-{n}", SHELF, {"bracket_count": n, "shelf_depth": 20.0 + 20 * n}) for n in (2, 3, 4)],
]

PAGES = ("engine/examples/gearbox/parts/gearbox.py", "Gearbox")
