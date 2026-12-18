"""A plate of one part's copies: the outline, the layout, the search, and the files it prints from."""

import io
import json
import re
import struct
import subprocess
import threading
import time
import zipfile

import numpy as np
import pytest
import trimesh

from nurb import checks, db, engine_run, nest, slicing
from test_plate import client, conn, write  # noqa: F401  (fixtures)

P1S = {
    "printable_area": ["0x0", "256x0", "256x256", "0x256"],
    "bed_exclude_area": ["0x0", "18x0", "18x28", "0x28"],
    "printer_model": "Bambu Lab P1S",
    "machine_start_gcode": "G0 X18 Y1\nG1 X240 Y4",
}

# A channel lying open: rows leave its mouth empty, nesting puts another copy's leg in it.
CHANNEL = [[-20, -20], [20, -20], [20, -14], [-14, -14], [-14, 14], [20, 14], [20, 20], [-20, 20]]

CLIP = """from nurb import *


@part
def clip(size=40.0, thickness=3.0):
    return Box(size, size, thickness) - Pos(6, 0, 0) * Box(size, size - 12, thickness)
"""


def block(width, depth):
    return [[-width / 2, -depth / 2], [width / 2, -depth / 2], [width / 2, depth / 2], [-width / 2, depth / 2]]


def bed(width=100, depth=100):
    return nest.bed_of((width, depth))


def finish(fill, seconds=60):
    end = time.monotonic() + seconds
    while fill.status == "searching" and time.monotonic() < end:
        time.sleep(0.05)
    assert fill.status == "done"
    assert fill.error is None
    return fill


def corners(fill, copies=None):
    return [
        nest._turned(fill.outlines[piece], degrees) + (x, y)
        for copy in (fill.best if copies is None else copies) for piece, degrees, x, y in copy
    ]


def test_the_outline_covers_every_height_and_never_cuts_into_the_part():
    foot = trimesh.creation.box((10, 10, 2))
    shelf = trimesh.creation.box((30, 4, 2))
    shelf.apply_translation((0, 0, 20))
    outline = np.array(nest.shadow(trimesh.util.concatenate([foot, shelf])))
    assert np.ptp(outline[:, 0]) == pytest.approx(30, abs=0.25) and np.ptp(outline[:, 0]) >= 30
    assert np.ptp(outline[:, 1]) == pytest.approx(10, abs=0.25) and np.ptp(outline[:, 1]) >= 10
    assert nest._area(outline) > 0


def test_a_mesh_turned_inside_out_still_has_its_outline():
    solid = trimesh.creation.box((10, 10, 2))
    solid.invert()
    assert nest._area(nest.shadow(solid)) == pytest.approx(100, abs=4)


def test_bodies_that_do_not_touch_are_laid_out_as_one_copy():
    left, right = trimesh.creation.box((4, 4, 2)), trimesh.creation.box((4, 4, 2))
    right.apply_translation((20, 0, 0))
    assert np.ptp(np.array(nest.shadow(trimesh.util.concatenate([left, right])))[:, 0]) >= 24


def test_the_bed_leaves_out_the_strip_and_the_corner_a_bambu_uses():
    p1s = nest.bed_of((256, 256), P1S)
    assert p1s.origin == (128, 128)
    x0, y0, x1, y1 = p1s.room
    assert (x0, x1, y1) == (-127, 127, 127)
    assert -128 < y0 < -100  # the strip along the front, not the corner's whole depth
    assert p1s.corners == ((-128, -128, -110, -100),)


def test_a_multi_color_plate_keeps_a_corner_for_the_prime_tower():
    for colors, side in ((2, 44), (4, 56)):
        p1s = nest.bed_of((256, 256), P1S, colors)
        assert p1s.corners[-1] == p1s.kept[-1] == (-127, 127 - side, -127 + side, 127)
        assert p1s.tower == (11, 255 - side + 10)
    assert nest.bed_of((256, 256), P1S).tower == ()


def test_a_copy_does_not_curl_around_what_the_printer_keeps_clear():
    """Bambu Studio judges its corner by a part's hull, and refuses the whole plate."""
    p1s = nest.bed_of((256, 256), P1S)
    # A hook over the corner, one leg above it and the other beside it, touching nothing.
    hook = np.array([[-126, -98], [-120, -98], [-120, -70], [-106, -70], [-106, -120], [-100, -120], [-100, -64], [-126, -64]], dtype=float)
    x0, y0, x1, _ = p1s.room
    laid = nest.settle({"width": x1 - x0, "placed": [[0, 0, -x0, -y0]]}, [hook], p1s, True)
    assert [copy[0][1] for copy in laid] == [180]  # only turned to the far corner


def test_slots_narrower_than_the_gap_do_not_end_the_search_early():
    comb = [[0, 0], [40, 0], [40, 30]]
    for x in range(36, 2, -4):
        comb += [[x, 30], [x, 2], [x - 2, 2], [x - 2, 30]]
    comb.append([0, 30])
    fill = nest.Fill(None, [comb], bed(256, 256), 5.0)
    straight = len(nest.rows(comb, fill.bed, fill.gap))
    asked = []
    fill._round = lambda halt, ask, *_: asked.append(ask) or 0
    assert fill._look(threading.Event(), nest.MOST)
    assert asked and min(asked) > straight


def test_a_two_nozzle_bed_keeps_to_what_both_nozzles_reach():
    h2d = nest.bed_of((350, 320), {
        "printable_area": ["0x0", "350x0", "350x320", "0x320"],
        "extruder_printable_area": ["0x0,325x0,325x320,0x320", "25x0,350x0,350x320,25x320"],
    })
    assert h2d.room == (-150, -159, 150, 159)
    assert len(h2d.kept) == 2


def test_a_round_bed_keeps_every_copy_inside_the_circle():
    ring = [(100 * np.cos(a), 100 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 73)[:-1]]
    plate = nest.bed_of((200, 200), {"printable_area": [f"{x:.3f}x{y:.3f}" for x, y in ring]})
    laid = nest.rows(np.array(block(30, 30), dtype=float), plate, 1.0)
    assert laid
    for copy in laid:
        for piece, degrees, x, y in copy:
            assert np.all(np.hypot(*(nest._turned(np.array(block(30, 30)), degrees) + (x, y)).T) <= 100.1)


def test_blocks_fill_in_rows_without_a_search(monkeypatch):
    monkeypatch.setattr(nest, "_Run", None)  # the area says no fifth can go on
    fill = nest.Fill("k", [block(45, 45)], bed(), 1.0)
    fill.ask(None)
    finish(fill)
    assert len(fill.best) == 4 and fill.full


def test_nesting_beats_rows_and_every_copy_is_clear_of_the_next():
    plate = nest.bed_of((160, 160))
    straight = len(nest.rows(np.array(CHANNEL, dtype=float), plate, 1.0))
    fill = nest.Fill("k", [CHANNEL], plate, 1.0)
    fill.ask(straight + 2)
    finish(fill)
    assert len(fill.best) >= straight + 2
    assert nest.apart(fill.best, fill.outlines, 1.0)
    assert all(np.abs(points).max() <= 79.1 for points in corners(fill))


def test_copies_that_touch_are_caught():
    outlines = [np.array(block(10, 10), dtype=float)]
    assert nest.apart([[[0, 0, 0, 0]], [[0, 0, 11, 0]]], outlines, 1.0)
    assert not nest.apart([[[0, 0, 0, 0]], [[0, 0, 10.5, 0]]], outlines, 1.0)


def test_a_part_wider_than_the_bed_does_not_fit_and_does_not_fail():
    fill = nest.Fill("k", [block(150, 150)], bed(), 1.0)
    fill.ask(None)
    finish(fill)
    assert fill.best == [] and fill.full and fill.plates() == []


def test_a_search_that_breaks_says_so(monkeypatch, tmp_path):
    (tmp_path / "nest_search.py").write_text("raise SystemExit('no solver here')\n")
    monkeypatch.setattr(nest, "__file__", str(tmp_path / "nest.py"))
    monkeypatch.setattr(nest, "rows", lambda *_: [])
    fill = nest.Fill("k", [CHANNEL], bed(), 1.0)
    fill.ask(None)
    while fill.status == "searching":
        time.sleep(0.05)
    assert "no solver here" in fill.error


def test_a_set_goes_on_whole():
    """An assembly's copy is all of its pieces, so a plate never holds half of one."""
    fill = nest.Fill("k", [block(40, 20), block(15, 15)], bed(120, 120), 1.0)
    fill.ask(3)
    finish(fill)
    assert len(fill.best) >= 3
    assert all([piece[0] for piece in copy] == [0, 1] for copy in fill.best)


def test_stopping_keeps_what_was_found_and_ends_the_search():
    fill = nest.Fill("k", [CHANNEL], bed(160, 160), 1.0)
    fill.ask(None)
    while not fill.best:
        time.sleep(0.05)
    fill.stop()
    assert fill.status == "done" and fill.stopped and not fill.full
    assert fill.asked == len(fill.best)
    assert sum(len(copies) * times for copies, times in fill.plates()) == fill.asked


def test_looking_again_starts_somewhere_new_and_keeps_the_better_plate(monkeypatch):
    fill = nest.Fill("k", [CHANNEL], bed(160, 160), 1.0)
    fill.best, fill.full, fill.rounds = nest.rows(CHANNEL, fill.bed, 1.0), True, 4
    had, seeds = len(fill.best), []
    run = nest._Run
    monkeypatch.setattr(nest, "ROUND", 4)
    monkeypatch.setattr(nest, "_Run", lambda request, *a: seeds.append((request["seed"], request["copies"])) or run(request, *a))
    fill.ask(None)
    fill.price = {"seconds": 1}
    assert fill.status == "done" and not seeds  # a plain ask takes the plate as it is
    fill.ask(None, again=True)
    finish(fill, 100)
    assert seeds[0] == (5 * nest.SEARCHES, had + 1) and len(set(seeds)) == len(seeds)
    assert len(fill.best) > had and fill.full and fill.price is None
    fill.price = {"seconds": 2}
    monkeypatch.setattr(nest.Fill, "_round", lambda *_: 0)
    fill.ask(None, again=True)
    assert finish(fill).price == {"seconds": 2}  # nothing moved, so it costs the same
    assert nest.apart(fill.best, fill.outlines, fill.gap)


def test_a_plate_no_search_can_better_says_so():
    fill = nest.Fill("k", [block(45, 45)], bed(), 1.0)
    fill.ask(None)
    assert finish(fill).most
    fill.ask(None, again=True)
    assert fill.status == "done" and fill.full


def test_more_than_fit_go_on_another_plate_and_fewer_need_no_search(monkeypatch):
    fill = nest.Fill("k", [block(45, 45)], bed(), 1.0)
    fill.ask(None)
    finish(fill)
    monkeypatch.setattr(nest, "_Run", None)
    fill.ask(10)
    assert [(len(copies), times) for copies, times in fill.plates()] == [(4, 2), (2, 1)]
    fill.ask(3)
    assert [(len(copies), times) for copies, times in fill.plates()] == [(3, 1)]
    assert fill.status == "done"


def test_the_plate_picture_draws_one_mesh_at_every_position():
    scene = trimesh.Scene()
    scene.add_geometry(trimesh.creation.box((4, 2, 1)), node_name="0:part", geom_name="0:part")
    scene.add_geometry(trimesh.creation.box((1, 1, 1)), node_name="1:color-ff0000-0", geom_name="1:color-ff0000-0")
    copies = [[[0, 0, 0, 0], [1, 0, 5, 5]], [[0, 90, 20, 0], [1, 0, 25, 5]]]
    glb = nest.plate_glb(scene.export(file_type="glb"), copies)
    length = struct.unpack_from("<I", glb, 12)[0]
    said = json.loads(glb[20 : 20 + length])
    assert len(said["meshes"]) == 2
    assert [node["name"] for node in said["nodes"]] == ["part", "color-ff0000-0"] * 2
    low, high = trimesh.load(io.BytesIO(glb), file_type="glb").bounds
    assert low.tolist() == pytest.approx([-2, -2, -0.5]) and high.tolist() == pytest.approx([25.5, 5.5, 0.5])


# The routes, the way the page asks.


def a_clip(conn, printer="bed = [100, 100, 100]\n"):  # noqa: F811
    project_id = db.create_project(conn, "Clip")
    db.set_printer(conn, project_id, printer)
    write(conn, project_id, "clip", CLIP)
    return project_id, f"/api/parts/{conn.execute('SELECT id FROM parts').fetchone()['id']}"


def laid_out(client, at, **ask):  # noqa: F811
    laid = client.post(f"{at}/copies", json=ask).json()
    while laid["status"] == "searching":
        laid = client.get(f"{at}/copies", params={"after": laid["version"]}).json()
    return laid


def test_the_page_lays_out_reads_draws_and_downloads_a_plate(conn, client):  # noqa: F811
    _, at = a_clip(conn)
    assert client.get(f"{at}/copies").json() is None
    laid = laid_out(client, at, copies=3)
    assert laid["plates"] == [{"count": 3, "times": 1}]
    assert laid["bed"] == [100, 100] and laid["gap"] == nest.GAP
    drawn = trimesh.load(io.BytesIO(client.get(f"{at}/copies/0.glb").content), file_type="glb")
    assert len(drawn.graph.nodes_geometry) == 3
    assert client.get(f"{at}/copies/1.glb").status_code == 404

    sent = client.post(f"{at}/copies/export", json={"format": "3mf", "plate": 0})
    assert 'filename="clip_x3.3mf"' in sent.headers["content-disposition"]
    assert sent.headers["x-nurb-print-settings"].startswith("3 copies")
    model = zipfile.ZipFile(io.BytesIO(sent.content)).read("3D/3dmodel.model").decode()
    assert len(re.findall(r"<item ", model)) == 3
    flat = trimesh.load(io.BytesIO(client.post(f"{at}/copies/export", json={"format": "stl"}).content), file_type="stl")
    assert flat.bounds[0].min() >= -0.01 and flat.bounds[1][:2].max() <= 100.01  # the slicer's own coordinates
    assert flat.bounds[0][2] == pytest.approx(0, abs=1e-4)


def test_a_page_waiting_on_a_search_does_not_hold_up_quitting(conn, client):  # noqa: F811
    _, at = a_clip(conn)
    version = laid_out(client, at, copies=2)["version"]
    client.app.state.quitting = lambda: True
    started = time.monotonic()
    assert client.get(f"{at}/copies?after={version}").json()["version"] == version
    assert time.monotonic() - started < 5


def test_a_changed_part_or_printer_retires_the_plate(conn, client):  # noqa: F811
    project_id, at = a_clip(conn)
    laid_out(client, at, copies=2)
    db.set_printer(conn, project_id, "bed = [120, 120, 100]\n")
    assert client.get(f"{at}/copies").json() is None
    assert client.post(f"{at}/copies/export", json={"format": "3mf"}).status_code == 409
    assert laid_out(client, at, copies=2)["bed"] == [120, 120]
    write(conn, project_id, "clip", CLIP.replace("40.0", "30.0"))
    assert client.get(f"{at}/copies").json() is None


def test_a_part_changed_but_not_built_yet_does_not_download_at_the_old_spots(conn, client):  # noqa: F811
    _, at = a_clip(conn)
    laid_out(client, at, copies=2)
    part = conn.execute("SELECT * FROM parts").fetchone()
    row = dict(conn.execute("SELECT * FROM part_revisions WHERE id = ?", (part["current_revision_id"],)).fetchone())
    row.update(id=db.new_id(), source=CLIP.replace("40.0", "60.0"))
    conn.execute(f"INSERT INTO part_revisions ({','.join(row)}) VALUES ({','.join('?' * len(row))})", list(row.values()))
    conn.execute("UPDATE parts SET current_revision_id = ? WHERE id = ?", (row["id"], part["id"]))
    conn.commit()
    assert client.post(f"{at}/copies/export", json={"format": "stl"}).status_code == 409


def test_a_bed_changed_in_settings_is_the_bed_laid_out_on(conn):  # noqa: F811
    project_id, _ = a_clip(conn, 'profile = "bambu_p1s"\n')
    database = conn.execute("PRAGMA database_list").fetchone()["file"]

    def size():  # in this process, because the worker keeps the settings folder it started with
        return engine_run._copies_in_process(None, "clip", database_path=database, project_id=project_id)["bed"].size

    assert size() == (256, 256)
    own = checks.user_printers_file()
    own.parent.mkdir(parents=True, exist_ok=True)
    own.write_text("[bambu_p1s]\nbed = [120, 120, 120]\n")
    assert size() == (120, 120)


BADGE = """from nurb import *


@part
def badge():
    body = add_color(Box(40, 40, 4), "#ff0000")
    body = add_color(body, "#0000ff", Pos(-10, 0, 0) * Box(8, 8, 10))
    return add_color(body, "#ff0000", Pos(10, 0, 0) * Box(8, 8, 10))
"""


def made(conn, project_id, name, want, plate=()):  # noqa: F811
    part_id = conn.execute("SELECT id FROM parts WHERE name = ?", (name,)).fetchone()["id"]
    return engine_run.copies_geometry(engine_run.part_identity(conn, part_id), want, plate=plate)


def test_two_regions_of_one_color_are_both_drawn(conn):  # noqa: F811
    project_id, _ = a_clip(conn)
    write(conn, project_id, "badge", BADGE)
    drawn = trimesh.load(io.BytesIO(nest.plate_glb(made(conn, project_id, "badge", "outline")["template"], [[[0, 0, 0, 0]]])), file_type="glb")
    file = trimesh.load(io.BytesIO(made(conn, project_id, "badge", "stl", [[[0, 0, 0, 0]]])["bytes"]), file_type="stl")
    assert sum(body.volume for body in drawn.dump()) == pytest.approx(file.volume, rel=0.01)


def test_a_mesh_part_downloads_its_plate_as_stl(conn):  # noqa: F811
    project_id, _ = a_clip(conn)
    write(conn, project_id, "ball", "from nurb import *\nimport trimesh\n\n\n@part\ndef ball():\n    return Mesh(trimesh.creation.icosphere(radius=10))\n")
    file = trimesh.load(io.BytesIO(made(conn, project_id, "ball", "stl", [[[0, 0, 0, 0]], [[0, 30, 30, 0]]])["bytes"]), file_type="stl")
    assert file.bounds[1][0] - file.bounds[0][0] == pytest.approx(50, abs=0.5)


def test_slider_values_shape_the_copies(conn, client):  # noqa: F811
    _, at = a_clip(conn)
    laid_out(client, at, copies=2, values={"size": 20.0})
    flat = trimesh.load(io.BytesIO(client.post(f"{at}/copies/export", json={"format": "stl"}).content), file_type="stl")
    assert flat.volume == pytest.approx(2 * (20 * 20 - 14 * 8) * 3, rel=0.01)


@pytest.mark.parametrize("ask", [{"copies": 0}, {"copies": True}, {"copies": "9"}, {"copies": 2, "gap": -1}, {"copies": 2, "gap": 99}])
def test_a_senseless_ask_is_refused(conn, client, ask):  # noqa: F811
    _, at = a_clip(conn)
    assert client.post(f"{at}/copies", json=ask).status_code == 400


def test_a_nested_plate_reaches_the_slicer_with_arranging_off(tmp_path, monkeypatch):
    """Arranged, the slicer pulls the copies apart again and needs a second plate."""
    commands = []

    def ran(args, **_):
        commands.append([str(a) for a in args])
        return subprocess.CompletedProcess(args, 1, "", "no")

    machine = tmp_path / "machine.json"
    machine.write_text("{}")
    monkeypatch.setattr(slicing.subprocess, "run", ran)
    monkeypatch.setattr(slicing, "_cli_command", lambda *a, **k: ["slicer"])
    monkeypatch.setattr(slicing, "_preset_args", lambda *a, **k: [])
    monkeypatch.setattr(slicing, "_flatten", lambda *_: {})
    model = tmp_path / "x.3mf"
    model.write_bytes(b"")
    for arrange in (True, False):
        for job in (slicing.write_project, slicing.run):
            with pytest.raises(slicing.Unavailable):
                job(model, tmp_path / "out.3mf", machine, machine, machine, "slicer", arrange=arrange)
    said = [command[command.index("--arrange") + 1] for command in commands]
    assert said == ["1", "1", "0", "0"]


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab P1S"}], indirect=True)
def test_bambu_keeps_every_copy_where_it_was_laid(installed_slicer, conn, client):  # noqa: F811
    _, at = a_clip(conn, 'profile = "bambu_p1s"\n')
    laid_out(client, at, copies=6)
    sent = client.post(f"{at}/copies/export", json={"format": "3mf"})
    model = zipfile.ZipFile(io.BytesIO(sent.content)).read("3D/3dmodel.model").decode()
    assert len(re.findall(r"<item ", model)) == 6
    price = client.post(f"{at}/copies/slice", json={}).json()
    assert price["kind"] == "slice" and price["seconds"] > 0


@pytest.mark.parametrize("installed_slicer", [{"printer": "Bambu Lab P1S"}, {"printer": "Bambu Lab A1 mini"}, {"printer": "Bambu Lab H2D"}], indirect=True)
def test_bambu_slices_a_full_multi_color_plate_with_its_tower(installed_slicer, request, conn, tmp_path):  # noqa: F811
    """Straight to the slicer, because the estimate falls back to one filament when this fails."""
    printer = request.node.callspec.params["installed_slicer"]["printer"]
    project_id, _ = a_clip(conn, f'profile = "{printer.lower().replace(" lab", "").replace("a1 mini", "a1_mini").replace(" ", "_")}"\n')
    write(conn, project_id, "badge", BADGE)
    outline = made(conn, project_id, "badge", "outline")
    plate = nest.rows(outline["outlines"][0], outline["bed"], outline["gap"])
    sliced = made(conn, project_id, "badge", "slice", plate)
    assert sliced["colors"] and sliced["tuned"]["settings"]["wipe_tower_x"]
    model = tmp_path / "badge.3mf"
    model.write_bytes(sliced["bytes"])
    exe = slicing.app(printer=printer, nozzle="0.4")
    machine = slicing.machine(slicing.vendors(exe), printer, "0.4")
    process, filament = slicing.profiles_for(machine, filament="PLA")
    (seconds, _), _ = slicing.run(
        model, tmp_path / "badge.gcode", machine, process, filament, exe,
        settings=sliced["tuned"]["settings"], colors=sliced["colors"], arrange=False,
    )
    assert seconds > 0
