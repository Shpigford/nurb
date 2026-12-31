"""What leatherworkers, tanneries and makers of hardware publish, as numbers. Each one, where it comes from, and where
they disagree, is in docs/makers/LEATHER.md. Plain Python, for the serve too."""

import re

# What a finding starts at. `edge` is the leather left beside a stitch hole in thicknesses, never under `least` mm, `punch`
# the same beside a rivet's, `between` what is left between two holes, `bend` the inside radius in thicknesses, `pucker` and
# `flange` how much a seam is pushed together or drawn out round a corner. Nobody publishes the last three: they are ours.
CHECKS = {"edge": 0.6, "least": 0.8, "punch": 3.0, "between": 1.0, "bend": 0.5, "thin": 1.2, "pucker": 0.45, "flange": 0.15, "stretch": 0.3}

KEEP = 1.25  # leather to buy for each part of it that is used: a hide has scars, and odd shapes don't lie close

# `takes` is how much leather, in mm. A rivet's post is its leather and 1.5 to 3 mm more, a screw post's 1 to 2 mm less.
HARDWARE = {
    "rivet": {"name": "Double cap rivet", "hole": 3.0, "sizes": [
        {"said": "6 mm post", "takes": [1.5, 3.5], "cap": 7.0}, {"said": "7 mm post", "takes": [3.5, 4.5], "cap": 7.0}, {"said": "9 mm post", "takes": [4.5, 6.5], "cap": 9.0},
        {"said": "10 mm post", "takes": [6.5, 7.5], "cap": 9.0}, {"said": "12 mm post", "takes": [7.5, 9.5], "cap": 9.0},
    ]},
    "screw post": {"name": "Screw post", "hole": 4.8, "sizes": [
        {"said": "1/8 in (3 mm) long", "takes": [3.2, 4.8], "cap": 9.5}, {"said": "3/16 in (5 mm) long", "takes": [4.8, 6.4], "cap": 9.5},
        {"said": "1/4 in (6 mm) long", "takes": [6.4, 9.0], "cap": 9.5}, {"said": "3/8 in (10 mm) long", "takes": [9.0, 11.5], "cap": 9.5},
    ]},
    # Two sources say 2 and 3.5 mm for the hole, and one 4.8 for both, so the steps have them try it on a scrap.
    "line 20": {"name": "Line 20 snap", "cap": 12.5, "hole": 3.0, "stud_hole": 3.0, "takes": [1.6, 3.0]},
    "line 24": {"name": "Line 24 snap", "cap": 15.0, "hole": 4.0, "stud_hole": 4.0, "takes": [2.8, 4.0]},
}

VEG = re.compile(r"\bveg|vegetable|oak[- ]tan|bridle|harness|skirting|saddle leather|tooling", re.I)
CHROME = re.compile(r"chrome|suede|nubuck|nappa|garment|upholstery|patent|\blatigo", re.I)


def tanned(material):
    """"veg", "chrome" or None for a leather by its name."""
    return "chrome" if CHROME.search(material) else "veg" if VEG.search(material) else None


def ounces(mm):
    """What a shop calls leather this thick: "5 to 6 oz"."""
    oz = mm / 0.4
    low = max(1, int(oz + 1e-6))
    return f"{low} to {low + 1} oz" if oz - low > 0.1 else f"{low} oz"


def alike(a, b):
    """Are two flat pieces the same to cut and to punch?"""
    keys = ("size", "thick", "outline", "openings", "rounds", "after", "folds", "skives")
    return all(_close(a.get(k), b.get(k)) for k in keys)


def _close(a, b):
    if isinstance(a, (list, tuple)):
        return isinstance(b, (list, tuple)) and len(a) == len(b) and all(map(_close, a, b))
    if isinstance(a, dict):
        return isinstance(b, dict) and a.keys() == b.keys() and all(_close(a[k], b[k]) for k in a)
    return abs(a - b) < 0.02 if isinstance(a, (int, float)) and isinstance(b, (int, float)) else a == b


def counted(name):
    """{name, count} of a row to buy. Leather and thread say their amount themselves, and only needles are counted."""
    many = re.fullmatch(r"(\d+) (.*needles)", name)
    return {"name": many[2][:1].upper() + many[2][1:], "count": int(many[1])} if many else {"name": name, "count": 0}
