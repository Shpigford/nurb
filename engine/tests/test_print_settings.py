"""Slicer settings a part carries into its 3MF, and the hardware a print closes over."""

import pathlib
import zipfile

import pytest
from build123d import Align, Box, Cylinder, Pos, Rot

from nurb import builder, checks, fasten, print_settings, slicing, weight
from nurb.holes import HARDWARE, bill
from nurb.magnets import pauses
from nurb.printsettings import PRINT, Print, lines, regions

EXAMPLES = pathlib.Path(__file__).parents[1] / "examples" / "printing" / "parts"
SEATED = (Align.CENTER, Align.CENTER, Align.MIN)


def built(name, **overrides):
    return builder.build(EXAMPLES / f"{name}.py", overrides=overrides or None)[0]


def recorded(make):
    """What a part body records while `make` runs, as (shape, hardware, Print)."""
    hardware, printing = HARDWARE.set([]), PRINT.set(Print())
    try:
        shape = make()
        return shape, HARDWARE.get(), PRINT.get()
    finally:
        HARDWARE.reset(hardware)
        PRINT.reset(printing)


@pytest.mark.parametrize("name", ["weighted_base", "pen_cup"])
def test_the_examples_build_one_solid_and_report_clean(name):
    shape = built(name)
    assert len(shape.solids()) == 1
    assert checks.run(shape, checks.from_card(EXAMPLES / f"{name}.py")) == []


def test_embedded_hardware_lists_where_to_pause():
    shape = built("weighted_base")
    rows = {r["kind"]: r for r in bill(builder.placed_hardware(shape), shape.bounding_box().min.Z)}
    assert rows["weight"]["name"] == "25 × 3 mm round weight" and rows["weight"]["count"] == 3
    assert rows["weight"]["note"] == "Pause the print at 3.8 mm and drop them in"
    assert rows["nut"]["note"] == "Pause the print at 5.5 mm and drop it in"
    assert pauses([shape]) == [3.8, 5.5]


def test_an_embedded_nut_is_closed_in_and_a_plain_one_is_not():
    body = Pos(0, 0, 10) * Box(30, 30, 20)
    closed, held, _ = recorded(lambda: body - fasten(Pos(0, 0, 0), "M5", kind="nut", depth=20, embed=True))
    open_, _, _ = recorded(lambda: body - fasten(Pos(0, 0, 0), "M5", kind="nut", depth=20))
    assert held[0][0]["method"] == "embed"
    # The plain pocket opens on the bed face; the embedded one leaves a 0.6mm floor round the screw hole.
    floor = lambda s: sum(f.area for f in s.faces() if f.bounding_box().max.Z < 1e-6)  # noqa: E731
    assert floor(closed) > floor(open_)


def test_a_thin_cover_over_embedded_hardware_is_not_a_finding():
    body = Pos(0, 0, 10) * Box(40, 40, 20)
    shape, held, _ = recorded(lambda: body - fasten(Pos(0, 0, 20) * Rot(180, 0, 0), "M3", kind="nut", depth=10, embed=True) - weight(Pos(0, 12, 0), "10x3"))
    shape._nurb_hardware = builder.Hardware(held)
    assert {f.rule for f in checks.run(shape)} & {"min_wall", "hole_ceiling"} == set()


@pytest.mark.parametrize(
    "call,said",
    [
        (lambda: weight(Pos(0, 0, 5) * Rot(90, 0, 0), "20x5"), "straight up or down"),
        (lambda: fasten(Pos(0, 0, 0), "M3", kind="insert", embed=True), "closes a nut"),
        (lambda: fasten(Pos(0, 0, 0), "M5", kind="nut", depth=4, embed=True), "cannot hold"),
        (lambda: weight(Pos(0, 0, 0), "big"), "no magnet size"),
    ],
)
def test_hardware_that_cannot_be_closed_in_says_why(call, said):
    with pytest.raises(ValueError, match=said):
        call()


def test_a_region_becomes_a_modifier_part_clipped_to_the_part(tmp_path):
    shape = built("weighted_base")
    (settings, region), = regions(shape)
    assert settings == {"wall_loops": "6", "sparse_infill_density": "50%"}
    assert region.volume < Cylinder(9, 16, align=SEATED).volume  # the nut and the chamfer cut it
    assert lines(shape) == ["6 walls, 50% infill in one region"]
    entries, colors = builder.by_filament([shape])
    builder.write_3mf(entries, tmp_path / "base.3mf", colors, pauses([shape]))
    archive = zipfile.ZipFile(tmp_path / "base.3mf")
    config = archive.read("Metadata/model_settings.config").decode()
    assert 'subtype="modifier_part"' in config and '<metadata key="wall_loops" value="6"/>' in config
    # A modifier naming a filament would recolor what it covers.
    modifier = config.split('subtype="modifier_part"')[1]
    assert "extruder" not in modifier
    assert 'print_z="3.810"' in archive.read(slicing.PRUSA_PAUSES).decode()


def test_prusaslicer_opens_a_pause_as_a_project_without_replacing_presets(tmp_path):
    target = tmp_path / "tag.3mf"
    builder.write_3mf(Box(20, 20, 8.2), target, pauses=[6.93])
    with zipfile.ZipFile(target) as archive:
        assert b'print_z="6.940" type="1"' in archive.read(slicing.PRUSA_PAUSES)
        assert "Metadata/Slic3r_PE.config" in archive.namelist()
        assert not archive.read("Metadata/Slic3r_PE.config").strip()
        # Bambu Studio tries to parse a 3dmodel relationship as another mesh.
        assert b'/3dmodel"' not in archive.read("3D/_rels/3dmodel.model.rels")


def test_a_part_without_settings_writes_a_plain_3mf(tmp_path):
    builder.write_3mf([Box(10, 10, 10)], tmp_path / "plain.3mf")
    names = zipfile.ZipFile(tmp_path / "plain.3mf").namelist()
    assert "Metadata/model_settings.config" not in names and slicing.PRUSA_PAUSES not in names
    assert "Metadata/Slic3r_PE.config" not in names


@pytest.mark.parametrize(
    "kwargs,said",
    [
        ({}, "needs walls"),
        ({"walls": 2.5}, "count"),
        ({"infill": 120}, "percent"),
        ({"vase": True, "walls": 2}, "one wall"),
        ({"region": (0, 0, 0), "walls": 4}, "is a solid"),
    ],
)
def test_print_settings_refuses_what_a_slicer_cannot_do(kwargs, said):
    with pytest.raises(ValueError, match=said):
        print_settings(**kwargs)


def test_vase_mode_rides_the_settings_only_when_every_part_asks():
    cup, box = built("pen_cup"), Box(10, 10, 10)
    settings, notes = slicing.tuned([cup])
    assert settings["spiral_mode"] == "1" and settings["wall_loops"] == "1" and notes == ["vase mode"]
    assert slicing.tuned([cup], own="Mine")[1] == ['print settings "Mine"', "vase mode"]
    assert "spiral_mode" not in slicing.tuned([cup, box])[0]


def test_a_vase_part_with_a_hole_through_it_is_a_finding():
    tube, _, held = recorded(lambda: (print_settings(vase=True), Cylinder(20, 40, align=SEATED) - Cylinder(15, 40, align=SEATED))[1])
    tube._nurb_print = held
    assert [f.rule for f in checks.run(tube)] == ["vase"]


@pytest.mark.parametrize("height,top", [(10.0, 10.2), (10.1, 10.2), (9.9, 10.0), (0.1, 0.2)])
def test_bambu_pauses_before_the_first_layer_over_the_cavity(height, top):
    assert slicing.first_layer_over(height, 0.2, 0.2) == top


def test_bambu_pause_file_names_exact_layers():
    xml = slicing.bambu_pauses([3.8, 5.5], {"layer_height": "0.2", "initial_layer_print_height": "0.2"})
    assert 'top_z="4"' in xml and 'top_z="5.6"' in xml and 'type="1"' in xml


def test_a_split_part_carries_its_settings_and_pauses_onto_the_plate(tmp_path):
    part = tmp_path / "long.py"
    part.write_text(
        "from nurb import *\n\n@part\ndef long():\n"
        "    body = Pos(0, 0, 5) * Box(400, 30, 10)\n"
        "    body -= magnet(Pos(150, 0, 0), \"6x3\", method=\"embed\")\n"
        "    print_settings(Pos(-150, 0, 5) * Box(20, 20, 10), walls=6)\n"
        "    print_settings(walls=4)\n"
        "    return split_for_bed(body, pins=False)\n"
    )
    from nurb import pieces

    shape = pieces.apply(builder.build(part)[0], (256.0, 256.0, 256.0))
    laid = builder.print_set(shape, (256.0, 256.0, 256.0))
    assert len(laid) == 2
    # Each piece gets the whole-part walls, and only the piece the region touches gets it.
    found = sorted(len(regions(p)) for p in laid)
    assert found == [1, 2]
    # Laid out apart, the piece holding the magnet still pauses for it.
    assert pauses(laid) == [3.8]


def test_a_plate_with_one_vase_part_says_vase_mode_is_off():
    settings, notes = slicing.tuned([built("pen_cup"), Box(10, 10, 10)])
    assert "spiral_mode" not in settings
    assert "vase mode off, since not every part on the plate asked for it" in notes


def test_a_region_lands_where_it_was_placed_on_a_body_that_was_moved(tmp_path):
    part = tmp_path / "lifted.py"
    part.write_text(
        "from nurb import *\n\n@part\ndef lifted():\n"
        "    print_settings(Pos(0, 0, 15) * Box(10, 10, 10), walls=5)\n"
        "    return Pos(0, 0, 10) * Box(20, 20, 20)\n"
    )
    shape = builder.build(part)[0]
    (settings, region), = regions(shape)
    assert region.bounding_box().min.Z == pytest.approx(10) and region.bounding_box().max.Z == pytest.approx(20)
    # Laid out on a plate, it follows the part.
    moved = Pos(50, 0, -10) * shape
    (_, region), = regions(moved)
    assert region.bounding_box().min.X == pytest.approx(45) and region.bounding_box().min.Z == pytest.approx(0)


def test_a_share_carries_the_part_s_slicer_settings(tmp_path):
    import json

    from nurb import db, share

    conn = db.connect(tmp_path / "nurb.db")
    project = db.create_project(conn, "cups")
    db.create_part(conn, project, "cup", (EXAMPLES / "pen_cup.py").read_text())
    part = dict(conn.execute("SELECT * FROM parts WHERE name = 'cup'").fetchone())
    part["source"] = (EXAMPLES / "pen_cup.py").read_text()
    part.setdefault("card_md", "")
    run = {"params": "[]", "findings": "[]", "stats": json.dumps({"print_settings": ["Vase mode: one spiraling wall, no top, no infill"]})}
    said = share.bundle(conn, part, run, {})
    assert said["print_settings"] == ["Vase mode: one spiraling wall, no top, no infill"]


def test_supports_are_recorded_said_and_sent_to_the_slicer_from_the_bed_only():
    body = Box(20, 20, 20)
    shape, _, held = recorded(lambda: (print_settings(supports=True), body)[1])
    assert held.supports and not held.regions
    shape._nurb_print = held
    assert lines(shape) == ["Tree supports from the bed, under the overhangs"]
    settings, notes = slicing.tuned(shape)
    assert settings["enable_support"] == "1" and settings["support_type"] == "tree(auto)"
    assert settings["support_on_build_plate_only"] == "1" and "tree supports from the bed" in notes
    with pytest.raises(ValueError, match="no supports"):
        print_settings(vase=True, supports=True)


@pytest.mark.parametrize("first, second", [("supports", "vase"), ("vase", "supports")])
def test_conflicting_print_settings_are_refused_across_calls(first, second):
    def make():
        print_settings(**{first: True})
        with pytest.raises(ValueError, match="no supports"):
            print_settings(**{second: True})

    _, _, held = recorded(make)
    assert getattr(held, first) and not getattr(held, second)


def test_plate_layout_and_failed_project_write_preserve_support_instructions(monkeypatch, tmp_path):
    from nurb import engine_run, sdf

    cap = sdf.sphere(8).mesh()
    cap._nurb_print = Print(supports=True)
    placed = builder.plates([("cap", cap)])[0][0][1]
    assert slicing.tuned([placed])[0]["enable_support"] == "1"
    machine = checks.Context()
    monkeypatch.setattr(slicing, "kit", lambda *a: (None, "no slicer"))
    _, note = engine_run._print_finish(tmp_path, [placed], machine, None)
    assert "turn on tree supports" in note

    def refuse(*args, **kwargs):
        raise slicing.Unavailable("slicer failed")

    monkeypatch.setattr(slicing, "kit", lambda *a: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(slicing, "write_project", refuse)
    finish, _ = engine_run._print_finish(tmp_path, [placed], machine, None)
    data, note = engine_run._with_settings(b"bare", "cap.3mf", finish, 1)
    assert data == b"bare" and "turn on tree supports" in note
