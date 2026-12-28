"""The tower a slicer purges the last color into: how big it gets, so its place is taken off the
bed before anything is laid out.

A slicer's window lets somebody drag it. From the command line Bambu Studio packs the plate as if
there were none, and then stands it at 15, 220 whatever is there. So nurb says where it goes
(`nest.bed_of`), and `slicing.write_project` keeps every part off that place.

The size is the slicers' own estimate (`estimate_wipe_tower_size` in Bambu Studio,
`WipeTowerEstimate.cpp` in OrcaSlicer) off the presets the file is written with, held against
towers both of them sliced. All sizes in mm.
"""

import math

# How far a printed tower came out past the estimate: up to half a line at its front left corner, 2.8 at the others.
NEAR = 1.0
FAR = 3.0
RAMMED = 4.0  # and this much more where OrcaSlicer's own kind of tower also takes what each tool head pushes out
CLEAR = 6.0  # between the tower's brim and the next part, which may have a 5 mm brim of its own

# The settings the size depends on, and what a slicer takes when a preset doesn't say.
READS = {
    "layer_height": 0.2, "initial_layer_print_height": 0.2, "prime_tower_width": 60.0, "prime_tower_brim_width": 3.0,
    "prime_tower_infill_gap": 150.0, "wipe_tower_extra_spacing": 100.0, "filament_change_length": 10.0,
}
FLUSH = 190.0  # in mm3, for one change of filament where a slicer purges all of it into the tower: 125 to 185 were printed


def _numbers(value):
    out = []
    for one in value if isinstance(value, (list, tuple)) else [value]:
        try:
            out.append(float(str(one).rstrip("%")))
        except ValueError:
            pass  # "nil", which leaves it to another preset
    return out


def facts(machine, process, filaments):
    """What `size` needs of flattened presets, as plain numbers, or None where nothing makes a tower."""
    said = {**machine, **process}
    if str(said.get("enable_prime_tower", "0")) != "1" or str(said.get("spiral_mode", "0")) == "1":
        return None
    out = {name: max(_numbers(said.get(name)), default=usual) for name, usual in READS.items()}
    out["filament_change_length"] = max((n for f in filaments for n in _numbers(f.get("filament_change_length"))), default=READS["filament_change_length"])
    bambu = str(machine.get("printer_model", "")).startswith("Bambu Lab")
    prime = [n for f in filaments for n in _numbers(f.get("filament_prime_volume"))] if bambu else []
    out["volume"] = max(prime or _numbers(said.get("prime_volume")), default=45.0)
    out["bambu"] = bambu
    out["nozzles"] = len(machine.get("nozzle_diameter") or [0])
    out["flushes"] = not bambu and all(str(said.get(k, "1" if k == "purge_in_prime_tower" else "0")) == "1" for k in ("purge_in_prime_tower", "single_extruder_multi_material"))
    # Ribs make it square. A preset that doesn't say leaves it to the slicer, and they differ.
    wall = said.get("wipe_tower_wall_type")
    out["square"] = str(said.get("prime_tower_rib_wall", "1")) == "1" if bambu else None if wall is None else wall == "rib"
    return out


def _least(height):
    """How deep a slicer makes a tower at least, for it to stand."""
    steps = ((5, 5), (100, 20), (250, 40), (350, 60))
    if height <= steps[0][0]:
        return steps[0][1]
    for (low, a), (high, b) in zip(steps, steps[1:]):
        if height <= high:
            return a + (height - low) / (high - low) * (b - a)
    return steps[-1][1]


def size(facts, filaments, height):
    """(wide, deep, x, y) of the place to keep free at the back left of a plate of this many filaments
    and this height, or None when no tower comes. The tower's own corner is x, y in from the place's."""
    if not facts or filaments < 2:
        return None
    layer = min(facts["layer_height"], facts["initial_layer_print_height"] or facts["layer_height"])
    two = facts["nozzles"] == 2
    volume = facts["volume"] * (filaments if two else filaments - 1)
    if two:
        volume += facts["filament_change_length"] * math.pi * 1.75**2 / 4 * (filaments // 2)
    spread = facts["prime_tower_infill_gap" if facts["bambu"] else "wipe_tower_extra_spacing"] / 100
    if facts["flushes"]:
        volume, spread = FLUSH * (filaments - 1), 1.0
    area, least = volume / layer * spread, _least(height)
    ribs = max(math.sqrt(area), least) + 8 / math.sqrt(2)
    wide, deep = facts["prime_tower_width"], max(area / facts["prime_tower_width"], least)
    if facts["square"] is None:
        wide, deep = max(wide, ribs), max(deep, ribs)
    elif facts["square"]:
        wide = deep = ribs
    brim = facts["prime_tower_brim_width"]
    if brim < 0:
        brim = min(height / 100, 1) * 8
    foot, far = brim + NEAR, brim + FAR + (0 if facts["bambu"] else RAMMED)
    # Nothing stands behind it or to its left, so the parts are kept off on the other two sides.
    return foot + wide + far + CLEAR, CLEAR + foot + deep + far, foot, CLEAR + foot


def stands(corner, size):
    """(x0, y0, x1, y1): what the tower itself covers of the place it was given, to draw it."""
    (x, y), (wide, deep, *_) = corner, size
    return x + NEAR, y + CLEAR + NEAR, x + wide - CLEAR - NEAR, y + deep - NEAR
