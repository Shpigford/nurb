"""What the 1.26 video shows that the engine builds."""

TAG = "engine/examples/tags/parts/name_tag.py"

MODELS = [
    ("shelf-3", "engine/examples/notch/parts/shelf_basic.py", {"bracket_count": 3, "shelf_depth": 80.0}),
    ("tag", TAG, {"text": "nurb", "font": "Heavy", "length": 70.0, "width": 26.0, "style": "flush"}),
]
