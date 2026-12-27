"""Small letters on a plate of their own, for a finer nozzle."""

import json

import pytest
from build123d import Box

from nurb import db, fine, mcp_server, plate, slicing, text
from test_plate import BASE, call, client, conn, write  # noqa: F401
from test_slicing import vendor

TAG = """from nurb import *


@part
def tag(words="BASIL", length=36.0):
    body = Box(length, 12, 2)
    return add_text(body, words, body.faces().sort_by(Axis.Z)[-1], style="flush", size=5, depth=0.4)
"""
BODY = """from nurb import *


@part
def body(size=60.0):
    return Box(size, size, 20)
"""


@pytest.fixture
def sizes(monkeypatch):
    have = {"sizes": ["0.2", "0.4", "0.6", "0.8"]}
    monkeypatch.setattr(slicing, "nozzle_sizes", lambda *_: have["sizes"])
    return have


@pytest.fixture
def garden(conn, sizes):  # noqa: F811
    project_id = db.create_project(conn, "Seeds", 'profile = "bambu_p1s"\n', folder=True)
    write(conn, project_id, "tag", TAG)
    write(conn, project_id, "body", BODY)
    return project_id


def tag(size, length=36, thick=2):
    body = Box(length, 12, thick)
    return text.add_text(body, "BASIL", body.faces().sort_by()[-1], style="flush", size=size, depth=0.4)


def test_only_small_pieces_a_finer_nozzle_really_helps():
    assert fine.sharper(tag(5), "pla", "0.4", "0.2")
    assert not fine.sharper(tag(8), "pla", "0.4", "0.2")  # the 0.4 draws these
    assert not fine.sharper(tag(3), "pla", "0.4", "0.2")  # and nothing draws these
    assert not fine.sharper(tag(5), "tpu", "0.4", "0.2")
    assert not fine.sharper(tag(5, length=250, thick=8), "pla", "0.4", "0.2")
    assert not fine.sharper(Box(10, 10, 1), "pla", "0.4", "0.2")


@pytest.mark.parametrize("now, have, picked", [
    ("0.4", ["0.2", "0.4", "0.6"], "0.2"), ("0.4", ["0.25", "0.3", "0.4"], "0.25"), ("0.6", ["0.2", "0.4", "0.6"], "0.4"),
    ("0.4", ["0.4", "0.6"], None), ("0.2", ["0.2", "0.4"], None), ("0.4", None, None),
])
def test_the_finer_nozzle_is_one_the_slicer_has(sizes, now, have, picked):
    sizes["sizes"] = have
    assert plate.finer_nozzle({"profile": "bambu_p1s", "nozzle": now}) == picked


def test_it_is_named_first_and_split_only_after_a_yes(conn, client, garden):  # noqa: F811
    _, before = call(conn, "read_plate", {"project_id": garden})
    assert before["small_letters"] == [{"pieces": {"tag": 1}, "sharper_with_nozzle_mm": "0.2", "own_plate": False}]
    assert [p["pieces"] for p in before["plates"]] == [{"body": 1, "tag": 1}]

    failed, after = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert not failed, after
    assert [(p["nozzle_mm"], p["pieces"]) for p in after["plates"]] == [("0.4", {"body": 1}), ("0.2", {"tag": 1})]
    laid = client.get(f"/api/projects/{garden}/plate").json()
    assert {i["name"]: i["finer"] for i in laid["items"]} == {"body": False, "tag": True}
    names = [client.post(f"/api/projects/{garden}/plate/export", json={"plate": i}).headers for i in (0, 1)]
    assert ["seeds_0.4mm_nozzle.3mf" in names[0]["content-disposition"], "seeds_0.2mm_nozzle.3mf" in names[1]["content-disposition"]] == [True, True]
    assert "for the 0.2 mm nozzle" in names[1]["x-nurb-print-settings"]
    refused = client.post(f"/api/projects/{garden}/plate/export", json={"plate": "all"})
    assert refused.status_code == 409 and "two nozzle sizes" in refused.json()["error"]

    _, back = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": False})
    assert [p["pieces"] for p in back["plates"]] == [{"body": 1, "tag": 1}]


def test_a_printer_without_one_is_told_so(conn, garden, sizes):  # noqa: F811
    sizes["sizes"] = ["0.4", "0.6"]
    failed, said = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert failed and "finer than 0.4 mm" in str(said)
    _, laid = call(conn, "read_plate", {"project_id": garden})
    assert "small_letters" not in laid


def test_another_printer_or_nozzle_lets_the_choice_go(conn, garden):  # noqa: F811
    call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    mcp_server.choose_printer(conn, garden, {"material": "petg"})
    assert db.plate_of(conn, garden)["finer"]
    mcp_server.choose_printer(conn, garden, {"nozzle": "0.6"})
    assert not db.plate_of(conn, garden)["finer"]


@pytest.mark.parametrize("together", [False, True])
def test_an_assembly_says_which_letters_are_too_small_whatever_the_plate_does(conn, garden, together):  # noqa: F811
    """Its own Print makes one file, for the nozzle that is on."""
    pieces = "body, *tags"
    write(conn, garden, "bed", f"""from nurb import *


@assembly
def bed():
    body = use("body")
    tags = [Pos(0, y, 11) * use("tag", words=w, length=n) for y, w, n in ((-15, "BASIL", 36.0), (15, "DILL", 30.0))]
    return {f"print_in_place({pieces}, tabs=True)" if together else f"[{pieces}]"}
""")
    for finer in (False, True):
        call(conn, "set_plate", {"project_id": garden, "finer_nozzle": finer})
        _, built = call(conn, "run_build", {"project_id": garden, "part_name": "bed"})
        said = [f["message"] for f in built["findings"] if f["rule"] == "text"]
        assert len(said) == 1 and said[0].startswith("tag: ") and "too small" in said[0], built["findings"]


def test_a_fine_nozzle_slices_with_what_its_maker_opens_it_with(tmp_path):
    """By name alone the first "Standard" is 0.06 mm layers, and five times as long."""
    name = "Bambu Lab P1S 0.2 nozzle"
    profiles = vendor(tmp_path, machines=(name,), processes=[(f"{h}mm Standard", [name]) for h in ("0.06", "0.10", "0.14")], filaments=[("Bambu PLA Basic", [name])])
    machine = profiles / "BBL" / "machine" / f"{name}.json"
    machine.write_text(json.dumps({**json.loads(machine.read_text()), "default_print_profile": "0.10mm Standard"}))
    assert slicing.profiles_for(machine)[0].stem == "0.10mm Standard"


def test_a_spool_its_maker_keeps_out_of_a_fine_nozzle_is_refused(tmp_path, monkeypatch):
    fine_one, usual = "Bambu Lab P1S 0.2 nozzle", "Bambu Lab P1S 0.4 nozzle"
    profiles = vendor(tmp_path, machines=(fine_one, usual), filaments=[
        ("Bambu PLA Matte @P1S", [usual]), ("Bambu PLA Matte @P1S 0.2 nozzle", [fine_one]), ("Bambu PLA Wood @P1S", [usual]),
    ])
    saved = {}
    for spool in ("Matte", "Wood"):
        saved[f"My {spool}"] = tmp_path / f"{spool}.json"
        saved[f"My {spool}"].write_text(json.dumps({"inherits": f"Bambu PLA {spool} @P1S"}))
    monkeypatch.setattr(slicing, "user_presets", lambda exe, kind, machine_path=None: {} if machine_path else saved)
    machine = profiles / "BBL" / "machine" / f"{fine_one}.json"
    assert slicing.finer_filament("x/BambuStudio", "My Matte", machine).stem == "Bambu PLA Matte @P1S 0.2 nozzle"
    with pytest.raises(slicing.Unavailable, match="no preset for Bambu PLA Wood"):
        slicing.finer_filament("x/BambuStudio", "My Wood", machine)


BED = """from nurb import *


@assembly
def bed():
    tags = [Pos(0, y, 11) * use("tag", words=w) for y, w in ((-15, "BASIL"), (15, "DILL"))]
    return [use("body"), *tags]
"""


def test_an_assembly_s_print_gives_small_letters_their_own_plate_and_file(conn, client, garden):  # noqa: F811
    write(conn, garden, "bed", BED)
    part = next(p["id"] for p in db.parts_of(conn, garden) if p["name"] == "bed")
    look = lambda: client.post(f"/api/parts/{part}/print", json={"values": None}).json()  # noqa: E731
    before = look()
    assert before["finer"] == {"nozzle": "0.2", "now": "0.4", "on": False, "pieces": [1, 2], "offered": True}
    assert [p["pieces"] for p in before["plates"]] == [[0, 1, 2]]

    choose = f"/api/projects/{garden}/plate/finer/choice"
    assert client.post(choose, json={"choice": "yes", "count": 2, "part": "bed"}).status_code == 200
    after = look()
    assert [(p["nozzle"], p["pieces"]) for p in after["plates"]] == [("0.4", [0]), ("0.2", [1, 2])] and after["files"] == 2
    names = []
    for i in range(2):
        sent = client.post(f"/api/parts/{part}/print/export", json={"plate": i, "by_color": False})
        assert sent.status_code == 200, sent.text
        names.append(sent.headers["content-disposition"].split('"')[1])
    assert names == ["bed_0.4mm_nozzle.3mf", "bed_0.2mm_nozzle.3mf"]
    said = [m["content"] for m in client.get(f"/api/projects/{garden}").json()["messages"] if m["role"] == "event"]
    assert said[-1] == "You put 2 small parts on a plate for the 0.2 nozzle."
    client.post(choose, json={"choice": "back"})
    assert len(look()["plates"]) == 1


def test_one_no_is_for_that_printer_in_every_project(conn, client, garden):  # noqa: F811
    from nurb import workshop

    workshop.add_workshop_printer("bambu_p1s")
    tag = next(p["id"] for p in db.parts_of(conn, garden) if p["name"] == "tag")
    steps = lambda pid, name: [s["id"] for p in client.get(f"/api/projects/{pid}").json()["parts"] if p["name"] == name for s in p["next_steps"]]  # noqa: E731
    assert plate.offers_finer(conn, garden) and "bolder" not in steps(garden, "tag")
    client.post(f"/api/projects/{garden}/plate/finer/choice", json={"choice": "no", "count": 1})
    assert client.post(f"/api/parts/{tag}/print", json={"values": None}).json()["finer"]["offered"] is False
    assert "bolder" in steps(garden, "tag")
    other = db.create_project(conn, "Pots", 'profile = "bambu_p1s"\n', folder=True)
    assert not plate.offers_finer(conn, other)
    # The chat can still do it, for somebody who asks.
    failed, _ = call(conn, "set_plate", {"project_id": garden, "finer_nozzle": True})
    assert not failed and db.plate_of(conn, garden)["finer"]


def test_the_offer_says_how_much_longer_and_shows_both(conn, client, garden, monkeypatch):  # noqa: F811
    """Every slice is a stand-in here. What matters is which nozzle gets which file, and what is said of it."""
    import base64

    from nurb import serve

    ran = []

    def slicing_job(profile, wanted, preferred, material, nozzle, *own, finer=False):
        def job(model, gcode, colors, tuned, arrange):
            ran.append((nozzle, arrange))
            # One line across the middle of a P1S's bed, where the close-up looks.
            gcode.write_text(f"M83\n; Z_HEIGHT: 1\n; LINE_WIDTH: {nozzle}\nT1\nG1 X120 Y128\nG1 X136 Y128 E1\n")
            # Beside the rest the tag takes 16 minutes, and by itself through the 0.2 it takes 127.
            return ({"file0": 35400, "file1": 34440, "file2": 7620}.get(model.stem, 60), 11.0), None

        return {"job": job, "multicolor": True, "layer": 0.2, "slicer": "BambuStudio", "settings": nozzle}

    monkeypatch.setattr(serve, "_slicing_job", slicing_job)
    tag = next(p["id"] for p in db.parts_of(conn, garden) if p["name"] == "tag")
    # The tag alone has nothing left for the 0.4 to print.
    for path, whole, longer in ((f"/api/projects/{garden}/plate/finer", 2, "about 2 hours"), (f"/api/parts/{tag}/print/finer", 1, "a few minutes")):
        ran.clear()
        said = client.post(path, json={"values": None}).json()["offer"]
        assert said["longer"] == longer
        assert all(base64.b64decode(p.split(",")[1]).startswith(b"\x89PNG") for p in said["pictures"]) and len(set(said["pictures"])) == 2
        slices = [*[("0.4", True)] * whole, ("0.2", True), ("0.4", False), ("0.2", False)]
        assert ran == slices
        client.post(path, json={"values": None})
        assert ran == slices  # asked again, nothing is sliced again


def test_nothing_is_offered_when_no_slicer_can_say_how_long(conn, client, garden, monkeypatch):  # noqa: F811
    from nurb import serve

    def broken(*a, **k):
        raise slicing.Unavailable("no")

    monkeypatch.setattr(serve, "_slicing_job", broken)
    tag = next(p["id"] for p in db.parts_of(conn, garden) if p["name"] == "tag")
    assert client.post(f"/api/parts/{tag}/print/finer", json={"values": None}).json() == {"offer": None}


@pytest.mark.parametrize("minutes, said", [(4, "a few minutes"), (38, "about 40 minutes"), (52, "about 50 minutes"), (56, "about 1 hour"), (91, "about 1½ hours"), (151, "about 2½ hours")])
def test_longer_is_never_closer_than_anybody_can_promise(minutes, said):
    assert slicing.longer(minutes * 60) == said


def test_the_close_up_is_of_the_smallest_letters():
    wide = tag(5, length=60)
    which, (x0, y0, x1, y1) = fine.closest([wide, Box(10, 10, 1), tag(4, length=30)])
    assert which == 2 and x0 < 0 < x1 and y0 < 0 < y1 and round(x1 - x0) == 24
    assert fine.closest([Box(10, 10, 1)]) is None


def test_a_picture_has_each_line_in_its_filament_s_color():
    import io

    from PIL import Image

    from nurb import toolpaths

    # The second filament first, as a slicer may: what is higher still ends up on top. The third line only crosses.
    gcode = "M83\n;Z:0.4\n;WIDTH:4\nT1\nG1 X0 Y5\nG1 X20 Y5 E1\nT0\n;Z:0.2\nG1 X0 Y5\nG1 X20 Y5 E1\n;Z:0.4\nG1 X-90 Y9\nG1 X90 Y9 E3\nG1 X10 Y0\n"
    drawn = Image.open(io.BytesIO(toolpaths.picture(gcode, (0, 0, 20, 11.38), ["#ff0000", "#00ff00"]))).convert("RGB")
    assert drawn.size == toolpaths.SIZE
    at = lambda x, y: drawn.getpixel((round(x / 20 * 492), round((11.38 - y) / 20 * 492)))  # noqa: E731
    assert at(10, 5) == (0, 255, 0) and at(10, 9) == (255, 0, 0) and at(10, 1) == (0xD9, 0xDC, 0xE1)
    assert toolpaths.picture(gcode, (500, 500, 520, 511), None) is None


def test_the_close_up_finds_a_piece_the_slicer_draws_two_millimeters_lower():
    from nurb import toolpaths

    square = "M83\n;Z:0.2\n;WIDTH:0.4\nG1 X10 Y{0}\nG1 X40 Y{0} E1\nG1 X40 Y{1} E1\nG1 X10 Y{1} E1\nG1 X10 Y{0} E1\n"
    piece, window = (10, 10, 40, 20), (13, 8, 37, 21.66)
    assert toolpaths.picture(square.format(8, 18), window, None, piece) == toolpaths.picture(square.format(10, 20), window, None, piece)
