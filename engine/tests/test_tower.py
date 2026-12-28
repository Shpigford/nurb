"""The tower a slicer purges into: its size, its place off the bed, and the files that say so."""

import json
import zipfile

import pytest
from test_plate import boxes, conn, write  # noqa: F401 - fixtures

from nurb import builder, db, engine_run, nest, slicing, tower

MULTI = """from nurb import *


@part
def {name}(w={w}, d={d}):
    body = add_color(Box(w, d, 4), "#222222")
    for i, ink in enumerate({inks}):
        body = add_color(body, ink, Pos(-w / 2 + 3 + 3 * i, 0, 1.6) * Box(2, 6, 0.8))
    return body
"""
INKS = ["#e8e4d8", "#d8541a", "#2a6fbb", "#8a8a84"]


def bambu(nozzles=1, brim=3, layer=0.2, change=5):
    return tower.facts(
        {"printer_model": "Bambu Lab X", "nozzle_diameter": ["0.4"] * nozzles},
        {"enable_prime_tower": "1", "layer_height": str(layer), "initial_layer_print_height": str(layer), "prime_tower_brim_width": str(brim)},
        [{"filament_prime_volume": ["30"], "filament_change_length": [str(change)]}],
    )


@pytest.mark.parametrize("facts, colors, height, printed", [
    # What Bambu Studio 2.9.2 and OrcaSlicer 2.5.5 laid down, brim and all, for a piece with every color on every layer.
    (bambu(), 2, 8, 27.9), (bambu(), 5, 8, 44.4), (bambu(), 3, 150, 37.8), (bambu(layer=0.1), 5, 8, 55.8),
    (bambu(2, -1, change=4), 2, 8, 25.4), (bambu(2, -1, change=4), 5, 8, 45.5), (bambu(2, -1, change=4), 3, 150, 49.0),
    (bambu(2, -1, 0.1, 4), 5, 8, 58.9),
])
def test_the_place_is_as_big_as_the_tower_a_slicer_prints(facts, colors, height, printed):
    wide, deep, *_ = tower.size(facts, colors, height)
    assert wide == deep and printed + tower.CLEAR <= wide <= printed + tower.CLEAR + 9


@pytest.mark.parametrize("volume, spread, brim, wall, colors, printed", [
    (45, 100, 5, "rib", 2, 36.8), (45, 100, 5, "rib", 4, 49.3),  # Snapmaker U1
    (40, 120, 5, "cone", 4, 42.5), (45, 100, 3, "rib", 4, 38.9),  # Flashforge Creator 5, Elegoo Centauri Carbon 2
])
def test_the_place_holds_the_tower_of_other_makers(volume, spread, brim, wall, colors, printed):
    said = {"enable_prime_tower": "1", "prime_tower_width": "28", "prime_volume": str(volume), "wipe_tower_extra_spacing": f"{spread}%", "prime_tower_brim_width": str(brim), "wipe_tower_wall_type": wall}
    _, deep, *_ = tower.size(tower.facts({"nozzle_diameter": ["0.4"] * 4}, said, []), colors, 8)
    assert deep >= printed + tower.CLEAR


def test_one_color_and_a_printer_without_a_tower_give_nothing_away():
    assert tower.size(bambu(), 1, 50) is None
    for process in ({"enable_prime_tower": "0"}, {}, {"enable_prime_tower": "1", "spiral_mode": "1"}):
        assert tower.size(tower.facts({}, process, []), 4, 50) is None


def test_a_printer_that_flushes_into_the_tower_gets_a_deeper_place():
    said = {"enable_prime_tower": "1", "prime_tower_width": "40", "wipe_tower_wall_type": "rectangle", "single_extruder_multi_material": "1"}
    chute = tower.size(tower.facts({}, {**said, "purge_in_prime_tower": "0"}, []), 3, 20)
    into = tower.size(tower.facts({}, {**said, "purge_in_prime_tower": "1"}, []), 3, 20)
    assert into[0] == chute[0] and into[1] > chute[1] * 2


def around(solids):
    bed = nest.bed_of((100, 100), None, (40, 40, 4, 10))
    return bed, (*bed.corners[-1], 3)


def lies(plate):
    return [(b.min.X, b.min.Y, b.max.X, b.max.Y) for b in (s.bounding_box() for _, s in plate)]


def test_rows_go_around_the_tower_and_what_has_no_room_takes_another_plate():
    plain = builder.plates(boxes(8, 30), (100, 100, 100), split=True)
    laid = builder.plates(boxes(8, 30), (100, 100, 100), split=True, purging=around)
    assert [len(p) for p in plain] == [8] and sum(len(p) for p in laid) == 8 and len(laid) > 1
    x0, y0, x1, y1 = around(None)[0].corners[-1]
    for plate in laid:
        assert plate.tower and not plate.crowded
        assert all(a >= x1 - 1e-6 or d <= y0 + 1e-6 for a, _, _, d in lies(plate))
        assert all(builder.on_plate(s, (100, 100, 100)) for _, s in plate)


def test_a_part_with_no_room_beside_the_tower_says_so_and_stays_whole():
    (plate,) = builder.plates(boxes(1, 90), (100, 100, 100), split=True, purging=around)
    assert plate.tower is None and plate.crowded and lies(plate) == [pytest.approx((-45, -45, 45, 45))]


def test_plates_in_one_color_are_laid_as_they_were():
    for split in (True, False):
        before, after = (builder.plates(boxes(9, 30), (100, 100, 100), split=split, front=10, **ways) for ways in ({}, {"purging": lambda solids: None}))
        assert [lies(p) for p in before] == [lies(p) for p in after]


@pytest.mark.parametrize("said, seen", [
    # Bambu Studio names every part's filament, OrcaSlicer only the object's when they are the same.
    ('<object id="4"><metadata key="extruder" value="1"/><part id="1" subtype="normal_part"><metadata key="source_object_id" value="7"/><metadata key="extruder" value="1"/></part><part id="2" subtype="normal_part"><metadata key="extruder" value="2"/></part></object>', ("7", 2)),
    ('<object id="4" auto_drop="1"><metadata key="extruder" value="1"/><part id="5" subtype="normal_part"><metadata key="source_object_id" value="9"/></part></object>', ("9", 1)),
])
def test_both_slicers_say_which_piece_it_is_and_its_filaments(tmp_path, said, seen):
    with zipfile.ZipFile(tmp_path / "x.3mf", "w") as made:
        made.writestr(slicing.PARTS, f"<config>{said}</config>")
    assert slicing._objects(tmp_path / "x.3mf") == {"4": seen}


def test_a_solid_is_measured_once_however_many_share_its_plates():
    """Measuring a detailed piece takes milliseconds, and laying out asks once more for each piece added."""
    from build123d import Box

    asked = []

    class Slow(Box):
        def bounding_box(self, *a, **k):
            asked.append(id(self))
            return super().bounding_box(*a, **k)

    solids = [Slow(12, 12, 3) for _ in range(40)]
    kit = {"tower": bambu(), "machine": {}, "front": 0.0}
    for together in (False, True):
        asked.clear()
        laid = engine_run._plates(list(enumerate(solids)), (100, 100, 100), True, kit, {id(s): {("pla", 1), ("pla", 2)} for s in solids}, together)
        assert sum(map(len, laid)) == 40 and all(p.tower for p in laid)
        assert max(asked.count(id(s)) for s in solids) <= 4


def a_set(conn, printer, **parts):  # noqa: F811
    project_id = db.create_project(conn, "Set", folder=True)
    db.set_printer(conn, project_id, f'profile = "{printer}"\n')
    for name, (w, d, inks, _) in parts.items():
        write(conn, project_id, name, MULTI.format(name=name, w=float(w), d=float(d), inks=INKS[:inks]))
    path = str(conn.execute("PRAGMA database_list").fetchone()["file"])
    return path, project_id, [(name, count, None, name) for name, (_, _, _, count) in parts.items()], list(parts)


def read(data, path):
    path.write_bytes(data)
    with zipfile.ZipFile(path) as held:
        return json.loads(held.read(slicing.PROJECT)), slicing._on_plates(path), slicing._items(path)


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab H2C"}], indirect=True)
@pytest.mark.parametrize("inks", [2, 4])
def test_a_full_set_is_packed_around_the_tower_on_every_plate(installed_slicer, conn, tmp_path, inks):  # noqa: F811
    asked = a_set(conn, "bambu_h2c", tray=(230, 190, inks, 2), panel=(170, 70, inks, 3), key=(18, 18, inks, 30))
    data, _, _ = engine_run.plate_geometry(*asked, fmt="3mf", plate="all")
    said, plates, items = read(data, tmp_path / "set.3mf")
    assert len(plates) > 1 and sum(map(len, plates)) == len(items) == 35
    assert said["bed_exclude_area"] == []  # the printer as it is
    spots = {(float(x), float(y)) for x, y in zip(said["wipe_tower_x"], said["wipe_tower_y"])}
    # One for each plate, or the second one's tower goes back to 15, 220. And where both nozzles reach.
    assert len(said["wipe_tower_x"]) == len(plates) and len(spots) == 1 and min(spots)[0] >= 25


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab P1S"}, {"printer": "Bambu Lab H2C"}], indirect=True)
@pytest.mark.parametrize("inks", [0, 1])
def test_a_part_with_no_room_beside_the_tower_is_never_left_out(installed_slicer, request, conn, tmp_path, inks):  # noqa: F811
    """The slicer drops it from every plate and calls that a success."""
    p1s = "P1S" in str(request.node.callspec.params["installed_slicer"])
    wide, deep, w, d = (256, 256, 225, 215) if p1s else (330, 320, 280, 290)
    asked = a_set(conn, "bambu_p1s" if p1s else "bambu_h2c", key=(18, 18, 2, 6), strip=(150, 22, 2, 9), slab=(w, d, inks, 1))
    data, _, note = engine_run.plate_geometry(*asked, fmt="3mf", plate="all")
    said, plates, items = read(data, tmp_path / "set.3mf")
    assert sum(map(len, plates)) == len(items) == 16
    assert not said["bed_exclude_area"] or said["bed_exclude_area"][-1] == "0x28"  # the printer as it is
    assert said["enable_prime_tower"] == ("0" if inks else "1") and ("no purge tower" in note) == bool(inks)
    if inks:
        return
    # On a plate of its own, whole.
    at = next(n for n, plate in enumerate(plates) if len(plate) == 1)
    ((slab, _),) = plates[at].items()
    across = 2 if len(plates) > 1 else 1  # two or three plates lie two abreast, 1.2 beds apart
    x, y = items[slab][9] - at % across * wide * 1.2, items[slab][10] + at // across * deep * 1.2
    assert len(plates) in (2, 3, 4) and w / 2 <= x <= wide - w / 2 and d / 2 <= y <= deep - d / 2


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab P1S"}], indirect=True)
def test_a_part_the_bed_has_no_room_for_at_all_is_said(installed_slicer, conn):  # noqa: F811
    asked = a_set(conn, "bambu_p1s", key=(18, 18, 2, 4), slab=(250, 248, 0, 1))
    _, _, note = engine_run.plate_geometry(*asked, fmt="3mf", plate="all")
    assert "1 part does not fit on the bed and is on no plate" in note


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab H2C"}], indirect=True)
def test_a_price_counts_the_purge_on_a_printer_with_a_rack(installed_slicer, conn, tmp_path):  # noqa: F811
    asked = a_set(conn, "bambu_h2c", key=(18, 18, 2, 6))
    made = engine_run._on_worker({"op": "plate", "scratch_root": None, "database_path": asked[0], "project_id": asked[1], "items": asked[2], "part_names": asked[3], "split": False, "fmt": "3mf", "plate": "all"}, 60)
    model = tmp_path / "keys.3mf"
    model.write_bytes(made["bytes"])
    finish = made["finish"]
    (seconds, _), gcode = slicing.run(model, tmp_path / "keys.gcode", *finish["kit"], settings=finish["settings"], colors=finish["colors"])
    assert seconds > 0 and "Prime tower" in gcode.read_text(errors="replace")
