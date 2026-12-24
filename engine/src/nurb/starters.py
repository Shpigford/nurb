"""Starters: finished parts a person can open from New part and change, instead of starting blank.

Each is an ordinary part file in `starter_parts/`, built by the suite like any example,
with a picture rendered from it beside it. Opening one writes its source into the
person's project the way the agent writes a part, so from then on it is theirs.
"""

import pathlib

FOLDER = pathlib.Path(__file__).parent / "starter_parts"

PRINTER = "3D printer"

# In the order New part shows them: the most-customized kinds of part first.
STARTERS = {
    "name_tag": "Name keychain",
    "name_sign": "Name sign",
    "storage_bin": "Gridfinity bin",
    "sorting_tray": "Sorting tray",
    "cable_channel_piece": "Cable channel",
    "slide_lid_box": "Slide-lid box",
    "grip_lid": "Grip lid",
    "bolt_and_nut": "Bolt and nut",
    "phone_stand": "Phone stand",
    "cable_chain": "Cable chain",
}

SAW = ("Table saw", "Circular saw")
ANY_SAW = (*SAW, "Jigsaw", "Hand saw")
# Finished parts for other tools, offered only to a page that asks for all of them. `needs` is
# every tool it takes, each as the ones that do the job, by their names in `owned.COMMON` or
# "3D printer". `nice` makes it better and can be missing: `without` is what the design is then
# opened with. `parts` are the prints it places, in `starter_parts/parts/` where its use() finds
# them, left out along with the printer. `area` is the smallest machine its pieces fit on as it opens, both
# ways in mm, with the rim that machine leaves. `test_starters.py` holds it against every model nurb knows.
MAKERS = {
    "step_stool": {
        "title": "Step stool",
        "needs": (SAW, ("Drill",)),
        "nice": (PRINTER,),
        "without": {PRINTER: {"printed_feet": False}},
        "parts": {"step_stool_foot": "Step stool foot"},
    },
    "bolt_box": {"title": "Bolt box", "needs": (("Laser cutter",),), "area": {"Laser cutter": (159, 108)}},
    "planter": {"title": "Planter", "needs": (SAW, ("Drill",))},
    "catch_all_tray": {"title": "Catch-all tray", "needs": (("CNC machine",),), "area": {"CNC machine": (317, 215)}},
    "gift_box": {"title": "Gift box", "needs": (("Cricut",),), "area": {"Cricut": (281, 185)}},
    "tool_tote": {"title": "Tool tote", "needs": (ANY_SAW, ("Drill",))},
    "birdhouse": {"title": "Birdhouse", "needs": (SAW, ("Drill",))},
    "pencil_cup": {"title": "Pencil cup", "needs": (("Laser cutter",),), "area": {"Laser cutter": (108, 89)}},
    "slatted_crate": {"title": "Slatted crate", "needs": (SAW, ("Drill",))},
    "jar_labels": {"title": "Jar labels", "needs": (("Cricut",),), "area": {"Cricut": (164, 88)}},
    "coasters": {"title": "Coasters", "needs": (("Laser cutter",),), "area": {"Laser cutter": (110, 110)}},
}
# The names are in nurb://starter/<name> links on web pages, so a starter keeps its name.
TITLES = {**STARTERS, **{name: row["title"] for name, row in MAKERS.items()}}


def path(name):
    if name not in TITLES:
        raise KeyError(name)
    return FOLDER / f"{name}.py"


def source(name, without=()):
    """The part's source, set up for somebody who doesn't have the tools in `without`."""
    from . import edit

    text = path(name).read_text(encoding="utf-8")
    for tool, values in MAKERS.get(name, {}).get("without", {}).items():
        if tool in without:
            text = edit.apply_to_source(text, values)[0]
    return text


def placed(name, without=()):
    """(name, title, source) of each printed part this one places, none for somebody without a printer."""
    parts = {} if PRINTER in without else MAKERS.get(name, {}).get("parts", {})
    return [(part, title, (FOLDER / "parts" / f"{part}.py").read_text(encoding="utf-8")) for part, title in parts.items()]


def _picture_path(name, dark, without=()):
    plain = any(tool in without for tool in MAKERS.get(name, {}).get("without", {}))
    return path(name).with_name(name + (".without" if plain else "") + (".dark.png" if dark else ".png"))


def picture(name, dark=False, without=()):
    """The PNG beside the starter, rendered by `render_pictures`: of what somebody without those tools gets."""
    return _picture_path(name, dark, without).read_bytes()


def listed(everything=False):
    """Today's ten, or with `everything` all of them and the tools each one takes."""
    if not everything:
        return [{"name": name, "title": title} for name, title in STARTERS.items()]
    printed = {"needs": ((PRINTER,),)}
    rows = {name: MAKERS.get(name, printed) for name in TITLES}
    return [{"name": name, "title": TITLES[name], "needs": row["needs"], "nice": row.get("nice", ()), "area": row.get("area", {})} for name, row in rows.items()]


def render_pictures(only=()):
    """Rebuild every starter's light and dark picture. Run after changing a starter:
    `uv run python -c "from nurb import starters; starters.render_pictures()"`."""
    from . import builder, raster

    looks = [(name, without) for name in only or TITLES for without in ((), *((tool,) for tool in MAKERS.get(name, {}).get("without", {})))]
    for name, without in looks:
        values = {key: value for tool in without for key, value in MAKERS[name]["without"][tool].items()}
        glb = builder.to_glb(builder.build(path(name), values)[0])
        for dark, shadow, edge in ((False, raster.SHADOW, raster.GHOST_EDGE), (True, raster.SHADOW_DARK, raster.GHOST_EDGE_DARK)):
            # A flat card says what it is only with the folded box beside it.
            png = raster.encode_png(raster.frame(glb, "iso", 480, 360, ghost=name == "gift_box", shadow=shadow, ghost_edge=edge))
            _picture_path(name, dark, without).write_bytes(png)
