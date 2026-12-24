import io
import zipfile
from xml.etree import ElementTree

import pytest
import trimesh
from build123d import Box, Cylinder, Pos

from nurb import add_color, add_text, builder, edit, engine_run, making, raster
from nurb.color import bodies, coloring, moved, slot, slots


def shell():
    return Box(60, 40, 20)


def screen():
    return Pos(0, 0, 9.5) * Box(40, 25, 1)


def knob():
    return Pos(25, 0, 12) * Cylinder(4, 4)


def tv():
    part = add_color(shell(), "#E8704A")
    part = add_color(part, "#1a1a1a", screen())
    return add_color(part, "#f2e8d5", knob())


def test_an_inlay_is_cut_from_the_part_and_a_knob_is_added_to_it():
    part = tv()
    split = bodies(part)
    assert [c for c, _ in split] == ["#e8704a", "#1a1a1a", "#f2e8d5"]
    # The inlay replaces material, the knob adds it, and the bodies are the part.
    assert split[0][1].volume == pytest.approx(60 * 40 * 20 - 40 * 25 * 1, rel=1e-6)
    assert part.volume == pytest.approx(sum(b.volume for _, b in split), rel=1e-6)
    assert len(part.solids()) == 1


def test_a_later_region_wins_where_two_overlap():
    part = add_color(shell(), "#111111", Pos(0, 0, 9) * Box(10, 10, 2))
    part = add_color(part, "#222222", Pos(5, 0, 9) * Box(10, 10, 2))
    (_, base), (_, first), (_, second) = bodies(part)
    assert first.volume == pytest.approx(5 * 10 * 2, rel=1e-6)
    assert second.volume == pytest.approx(10 * 10 * 2, rel=1e-6)


def test_a_bad_color_is_refused_with_the_shape_of_a_good_one():
    with pytest.raises(ValueError, match="#rrggbb"):
        add_color(shell(), "red")


def test_color_goes_on_before_text():
    with pytest.raises(ValueError, match="before add_text"):
        add_color(add_text(shell(), "AB"), "#123456")


def test_text_on_a_colored_part_keeps_the_colors_and_cuts_the_body_it_lands_on():
    part = add_text(tv(), "AB", Pos(0, 0, 10) * Box(30, 15, 0.001).faces().sort_by().last, style="flush", size=8)
    split = bodies(part)
    assert [c for c, _ in split] == ["#e8704a", "#1a1a1a", "#f2e8d5", "text"]
    # The letters landed on the screen, so the screen lost what they filled.
    assert split[1][1].volume < 40 * 25 * 1 - 1
    assert part.volume == pytest.approx(sum(b.volume for _, b in split), rel=1e-6)


def test_text_in_a_color_and_mixed_text_colors_are_refused():
    part = add_text(shell(), "AB", color="#ff0000")
    assert bodies(part)[-1][0] == "#ff0000"
    with pytest.raises(ValueError, match="one color"):
        add_text(part, "C", Pos(0, 0, 10) * Box(10, 10, 0.001).faces().sort_by().last, color="#00ff00")


def test_anything_done_after_add_color_drops_the_colors():
    part = tv()
    assert coloring(part) is not None
    assert coloring(part + Pos(40, 0, 0) * Box(5, 5, 5)) is None


def test_the_viewer_gets_one_node_per_body_named_by_its_color():
    scene = trimesh.load(io.BytesIO(builder.to_glb(tv())), file_type="glb")
    assert sorted(scene.geometry) == ["color-1a1a1a-1", "color-e8704a-0", "color-f2e8d5-2"]


def test_a_color_read_off_a_material_reaches_the_viewer():
    # The viewer knows a color by its small letters, and shows anything else in the part's own orange.
    card = making.made(Box(60, 40, 0.3), "cutter", "Card", material="teal 65 lb cardstock")
    scene = trimesh.load(io.BytesIO(builder.to_glb(card)), file_type="glb")
    assert list(scene.geometry) == ["color-1e8c8c-0"]


def test_the_3mf_puts_each_color_on_its_own_filament_and_shares_a_repeated_one(tmp_path):
    part = add_color(tv(), "#1a1a1a", Pos(-25, 0, 12) * Cylinder(4, 4))
    entries, colors = builder.by_filament([part])
    assert colors == ["#e8704a", "#1a1a1a", "#f2e8d5"]
    assert [slot for slot, _, _ in entries[0]] == [1, 2, 3, 2]
    target = tmp_path / "tv.3mf"
    builder.write_3mf(entries, target)
    config = zipfile.ZipFile(target).read("Metadata/model_settings.config").decode()
    assert config.count("<part ") == 4
    assert '<metadata key="extruder" value="3"/>' in config


def test_slots_put_the_parts_own_filament_first():
    assert slots(["text", None]) == [None, "#ffffff"]
    assert slots(["#aaaaaa", "#555555", "#aaaaaa"]) == ["#aaaaaa", "#555555"]


def test_colors_no_one_owns_separate_spools_of_print_from_one():
    # Three near-blacks, one chained to the first only through the second, are one spool.
    assert slots(["#151619", "#2a2b2e", "#252629", "#e85a1b"]) == ["#151619", "#e85a1b"]
    assert slot(["#151619", "#e85a1b"], "#2a2b2e") == 1
    # Filaments people do own side by side keep a slot each.
    for pair in (["#ffffff", "#d1d3d5"], ["#c12e1f", "#9d2235"], ["#f4ee2a", "#fec600"], ["#000000", "#545454"]):
        assert slots(pair) == pair


def test_a_plate_keeps_each_parts_colors_where_it_was_laid():
    part = tv()
    a = moved(part, Pos(-80, 0, 0))
    split = bodies(a)
    assert split[1][1].bounding_box().center().X == pytest.approx(-80, abs=1e-6)


def test_the_picture_paints_a_region_in_its_color():
    import numpy as np

    from PIL import Image

    png = raster.render(builder.to_glb(tv()))
    pixels = np.asarray(Image.open(io.BytesIO(png)).convert("RGB")).reshape(-1, 3)
    # The screen is near black, which the part's own orange tones never are.
    assert ((pixels < 40).all(axis=1)).sum() > 500


def test_applying_a_hex_label_keeps_the_text_control(tmp_path):
    path = tmp_path / "tag.py"
    source = 'from nurb import *\n@part\ndef tag(text: str = "Hi"):\n    return add_text(Box(50, 20, 4), text, size=5)\n'
    applied, written, _ = edit.apply_to_source(source, {"text": "#123456"})
    path.write_text(applied)
    _, params, _ = builder.build(path)
    assert written == ["text"]
    assert (params[0]["kind"], params[0]["value"]) == ("str", "#123456")


def test_an_annotated_color_stays_adjustable_after_apply(tmp_path):
    path = tmp_path / "tile.py"
    source = (
        'from __future__ import annotations\nfrom nurb import *\n'
        '@part\ndef tile(body_color: FilamentColor = "#e8704a"):\n'
        '    return add_color(Box(20, 10, 4), body_color)\n'
    )
    applied, written, _ = edit.apply_to_source(source, {"body_color": "#123456"})
    path.write_text(applied)
    shape, params, _ = builder.build(path)
    assert written == ["body_color"]
    assert (params[0]["kind"], params[0]["value"]) == ("color", "#123456")
    assert bodies(shape)[0][0] == "#123456"


def test_a_one_color_part_on_a_plate_keeps_the_slicers_first_filament():
    colored = add_color(shell(), "#1a1a1a")
    entries, colors = builder.by_filament([colored, shell()])
    assert colors == [None, "#1a1a1a"]


def test_a_region_covered_whole_by_a_later_one_costs_no_filament():
    part = add_color(shell(), "#ff0000", Pos(0, 0, 9.5) * Box(10, 10, 1))
    part = add_color(part, "#00ff00", Pos(0, 0, 9.5) * Box(20, 20, 1))
    assert [c for c, _ in bodies(part)] == [None, "#00ff00"]


def test_a_region_that_consumes_the_base_only_allocates_real_filaments():
    part = add_color(shell(), "#123456", shell())
    assert builder.by_filament([part])[1] == ["#123456"]
    part = add_color(part, "#fedcba", screen())
    part = add_text(part, "AB", style="engraved", size=8)
    assert builder.by_filament([part])[1] == ["#123456", "#fedcba"]
    assert sum(body.volume for _, body in bodies(part)) == pytest.approx(part.volume)


def test_near_identical_colors_on_two_parts_share_one_filament():
    body = add_color(add_color(shell(), "#252629"), "#e85a1b", screen())
    other = add_color(shell(), "#2a2b2e")
    entries, colors = builder.by_filament([body, other])
    assert colors == ["#252629", "#e85a1b"]
    assert [n for n, _, _ in entries[0]] == [1, 2]
    assert [n for n, _, _ in entries[1]] == [1]


def test_engraving_preserves_the_color_of_existing_letters():
    part = add_text(shell(), "AB", color="#ff0000", size=6)
    face = (Pos(20, 0, 9.9995) * Box(10, 10, 0.001)).faces().sort_by().last
    engraved = add_text(part, "C", face, style="engraved", size=4)
    assert engraved.volume < part.volume
    assert builder.by_filament([engraved])[1] == [None, "#ff0000"]


def test_the_bare_3mf_keeps_the_palette_and_summarizes_the_plate(tmp_path):
    parts = tmp_path / "parts"
    parts.mkdir()
    for name, color in (("blue", "#123456"), ("cream", "#fedcba")):
        (parts / f"{name}.py").write_text(
            f'from nurb import *\n@part\ndef {name}():\n    return add_color(Box(20, 10, 4), "{color}")\n'
        )
    (parts / "both.py").write_text(
        'from nurb import *\n@assembly\ndef both():\n    return use("blue"), Pos(30, 0, 0) * use("cream")\n'
    )
    result = engine_run._export_in_process(tmp_path, "both", "3mf")
    assert "2 colors, one filament each" in result["note"]
    with zipfile.ZipFile(io.BytesIO(result["bytes"])) as bundle:
        model = ElementTree.fromstring(bundle.read("3D/3dmodel.model"))
    palette = model.find(".//{*}basematerials")
    assert palette is not None
    assigned = {
        obj.get("name"): palette[int(obj.attrib["pindex"])].attrib["displaycolor"][:7].lower()
        for obj in model.findall(".//{*}object[@pindex]")
        if obj.get("pid") == palette.get("id")
    }
    assert assigned == {"blue": "#123456", "cream": "#fedcba"}


def knurled_bands():
    from nurb import Align, Mesh, knurl

    def slab(z):
        return Pos(0, 0, z) * Box(60, 60, 8, align=(Align.CENTER, Align.CENTER, Align.MIN))

    part = add_color(Mesh(Cylinder(13.5, 24, align=(Align.CENTER, Align.CENTER, Align.MIN))) + knurl(30, 24), "#1a1a1a")
    part = add_color(part, "#2a6fd6", part & slab(8))
    return add_color(part, "#f2efe6", part & slab(16))


def test_a_knurled_mesh_part_prints_in_bands_of_color(tmp_path):
    from nurb import Mesh, checks

    part = knurled_bands()
    split = bodies(part)
    assert [c for c, _ in split] == ["#1a1a1a", "#2a6fd6", "#f2efe6"]
    assert all(isinstance(body, Mesh) for _, body in split)
    assert part.volume == pytest.approx(sum(b.volume for _, b in split), rel=1e-6)
    # Still one closed piece to the checks, which judge what prints.
    assert checks.run(part) == []
    scene = trimesh.load(io.BytesIO(builder.to_glb(part)), file_type="glb")
    assert sorted(scene.geometry) == ["color-1a1a1a-0", "color-2a6fd6-1", "color-f2efe6-2"]
    entries, colors = builder.by_filament([part])
    assert colors == ["#1a1a1a", "#2a6fd6", "#f2efe6"]
    target = tmp_path / "knob.3mf"
    builder.write_3mf(entries, target, colors)
    config = zipfile.ZipFile(target).read("Metadata/model_settings.config").decode()
    assert config.count("<part ") == 3 and '<metadata key="extruder" value="3"/>' in config


def test_a_mesh_region_on_a_solid_colors_the_knurl_and_makes_a_mesh_part():
    from nurb import Align, Mesh, knurl

    cap = Cylinder(17, 3, align=(Align.CENTER, Align.CENTER, Align.MIN))
    cap += Cylinder(13.5, 20, align=(Align.CENTER, Align.CENTER, Align.MIN))
    part = add_color(add_color(cap, "#1a1a1a"), "#e8704a", Pos(0, 0, 3) * knurl(30, 17))
    assert isinstance(part, Mesh)
    (base_color, base), (grip_color, grip) = bodies(part)
    assert (base_color, grip_color) == ("#1a1a1a", "#e8704a")
    # The knurl claims the core it fused through, so the base keeps only the skirt.
    assert base.trimesh.bounds[1][2] == pytest.approx(3, abs=1e-6)
    assert grip.trimesh.bounds[1][2] == pytest.approx(20, abs=1e-6)


def test_a_colored_mesh_keeps_its_colors_where_the_plate_lays_it_and_drops_them_on_a_boolean():
    part = knurled_bands()
    laid = moved(part, Pos(-80, 0, 0))
    assert bodies(laid)[2][1].center().X == pytest.approx(-80, abs=1e-6)
    assert coloring(part - Cylinder(3, 60)) is None


def test_rubber_feet_cut_their_recesses_through_a_colored_mesh():
    from nurb import Mesh, rubber_feet

    part = add_color(add_color(Mesh(Box(60, 60, 8)), "#1a1a1a"), "#2a6fd6", Pos(0, 0, 4) * Box(20, 20, 1))
    out = rubber_feet(part)
    split = bodies(out)
    # The recesses sit under the corners, in the base, so only the base loses material.
    assert [c for c, _ in split] == ["#1a1a1a", "#2a6fd6"]
    assert split[0][1].volume < bodies(part)[0][1].volume
    assert out.volume == pytest.approx(sum(b.volume for _, b in split), rel=1e-6)


def test_the_picture_paints_a_knurled_band_in_its_color():
    import numpy as np

    from PIL import Image

    png = raster.render(builder.to_glb(knurled_bands()))
    pixels = np.asarray(Image.open(io.BytesIO(png)).convert("RGB")).reshape(-1, 3).astype(int)
    # The blue band: blue well over red, which the black, the cream, the part's own
    # orange and the pale shadow never are.
    assert ((pixels[:, 2] > 150) & (pixels[:, 2] - pixels[:, 0] > 80)).sum() > 500


def test_an_empty_mesh_region_costs_no_filament():
    from nurb import grip_pattern
    from nurb.grip import DRAFT

    token = DRAFT.set(True)
    try:
        # A draft build skips the texture, so the grip region it would color is empty.
        part = add_color(Box(60, 40, 5), "#111111", Pos(0, 0, 2.5) * grip_pattern(40, 20))
    finally:
        DRAFT.reset(token)
    assert [c for c, _ in bodies(part)] == [None]
    assert builder.by_filament([part])[1] is None


def test_a_flat_region_is_refused_in_words_on_a_solid_and_a_mesh_part():
    from build123d import Rectangle

    from nurb import Mesh

    # NURB-DESKTOP-S: a face as the region reached manifold, which refused it as "Not
    # all meshes are volumes!", and OCCT, which said "Null TopoDS_Shape object".
    for part in (Box(20, 20, 5), Mesh(Box(20, 20, 5))):
        with pytest.raises(ValueError, match="this one is flat"):
            add_color(part, "#e8704a", Rectangle(5, 5))


def test_a_color_a_hair_off_the_projects_is_reported_with_the_one_to_use(tmp_path):
    from nurb.color import near_findings

    parts = tmp_path / "parts"
    parts.mkdir()
    (parts / "frame.py").write_text('BODY = "#252629"\nACCENT = "#E85A1B"\n')
    (parts / "lid.py").write_text('add_color(part, "#252629")\n')
    (parts / "base.py").write_text('add_color(part, "#252629")\n')
    # One other part using the stray shade does not make it the project's.
    (parts / "shelf.py").write_text('add_color(part, "#2A2B2E")\n')
    part = add_color(add_color(shell(), "#2a2b2e"), "#e85a1b", screen())
    (found,) = near_findings(part, "tray", tmp_path)
    assert found.rule == "near_color"
    assert '"#252629"' in found.message and "#2a2b2e" in found.message
    # The project's own colors, exactly, are fine, and so is a color nothing is near.
    assert near_findings(add_color(add_color(shell(), "#252629"), "#3366ff", screen()), "tray", tmp_path) == []


def test_two_near_identical_colors_on_one_part_are_reported(tmp_path):
    from nurb.color import near_findings

    (tmp_path / "parts").mkdir()
    part = add_color(add_color(shell(), "#7a3fa0"), "#7f44a5", screen())
    (found,) = near_findings(part, "tray", tmp_path)
    assert "this part" in found.message
    # A project may have any number of colors; only near twins are reported.
    part = add_color(add_color(shell(), "#999da2"), "#c12e1f", screen())
    assert near_findings(part, "tray", tmp_path) == []
