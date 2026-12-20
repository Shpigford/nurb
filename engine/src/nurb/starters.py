"""Starters: finished parts a person can open from New part and change, instead of starting blank.

Each is an ordinary part file in `starter_parts/`, built by the suite like any example,
with a picture rendered from it beside it. Opening one writes its source into the
person's project the way the agent writes a part, so from then on it is theirs.
"""

import pathlib

FOLDER = pathlib.Path(__file__).parent / "starter_parts"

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


def path(name):
    if name not in STARTERS:
        raise KeyError(name)
    return FOLDER / f"{name}.py"


def source(name):
    return path(name).read_text(encoding="utf-8")


def picture(name, dark=False):
    """The PNG beside the starter, rendered by `render_pictures`."""
    return path(name).with_name(f"{name}.dark.png" if dark else f"{name}.png").read_bytes()


def listed():
    return [{"name": name, "title": title} for name, title in STARTERS.items()]


def render_pictures():
    """Rebuild every starter's light and dark picture. Run after changing a starter:
    `uv run python -c "from nurb import starters; starters.render_pictures()"`."""
    from . import builder, raster

    for name in STARTERS:
        glb = builder.to_glb(builder.build(path(name))[0])
        for dark, shadow in ((False, raster.SHADOW), (True, raster.SHADOW_DARK)):
            png = raster.render(glb, width=480, height=360, view="iso", shadow=shadow)
            path(name).with_name(f"{name}.dark.png" if dark else f"{name}.png").write_bytes(png)
