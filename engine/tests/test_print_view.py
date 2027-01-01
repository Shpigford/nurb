"""One part's Print view: what goes on the bed, the side it lies on, and the steps."""

import io
import json
import math
import pathlib
import tempfile
import threading
import time
import zipfile

import pytest
import trimesh
from PIL import Image

from nurb import card, checks, db, document, engine_run, instructions, mcp_server, sides, threemf

BASE = "http://127.0.0.1:7373"

# A post on a plate: clean the way it is designed, over nothing on its side.
TEE = """from nurb import *


@part
def tee(height=40.0):
    return Pos(0, 0, 2) * Box(40, 30, 4) + Pos(0, 0, height / 2) * Box(10, 10, height)
"""

LID = """from nurb import *


@part
def lid():
    return add_color(Box(40, 30, 3), "#1a1a1a")
"""

BODY = """from nurb import *


@part
def body():
    return add_color(Pos(0, 0, 10) * Box(40, 30, 20), "#e8704a")
"""

BOX = """from nurb import *


@assembly
def box():
    desk = obstacle(Pos(0, 0, -5) * Box(200, 200, 4), "desk")
    cube = obstacle(Pos(0, 0, 40) * Box(5, 5, 5), "sugar cube")
    return use("body"), Pos(0, 0, 21.5) * use("lid"), desk, cube
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    monkeypatch.setattr("nurb.slicing.kit", lambda *a: (None, "no slicer found that can write these print settings"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def client(conn):
    return started(conn)


def started(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def make(conn, **sources):
    project_id = db.create_project(conn, "Tests", folder=len(sources) > 1)
    db.set_printer(conn, project_id, "bed = [120, 120, 120]\n")
    for name, source in sources.items():
        result = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": name, "source": source}, BASE)
        assert result.is_error is False, result.content[0].text
    return {row["name"]: row["id"] for row in db.parts_of(conn, project_id)}


def view(client, part, **asked):
    answer = client.post(f"/api/parts/{part}/print", json=asked)
    assert answer.status_code == 200, answer.text
    return answer.json()


def model(data, fmt="3mf"):
    if fmt == "3mf":
        with tempfile.TemporaryDirectory() as folder:
            file = pathlib.Path(folder) / "part.3mf"
            file.write_bytes(data)
            return trimesh.util.concatenate([mesh for _, mesh in threemf.items(file)])
    return trimesh.load(io.BytesIO(data), file_type=fmt)


def printed(client, part, fmt="3mf"):
    answer = client.post(f"/api/parts/{part}/export", json={"format": fmt})
    assert answer.status_code == 200, answer.text
    return model(answer.content, fmt), answer.headers.get("X-Nurb-Print-Settings", "")


@pytest.mark.parametrize("up", [(0, 0, 1), (0, 0, -1), (1, 0, 0), (0, -1, 0), (0.6, 0, 0.8), (0.48, 0.6, -0.64)])
@pytest.mark.parametrize("normal", [(0, 0, 1), (0, 0, -1), (0, 1, 0), (0.6, 0.8, 0)])
def test_the_clicked_face_ends_up_facing_the_bed(up, normal):
    from build123d import Location

    def turned(v, up):
        return tuple((Location((0, 0, 0), *sides.turn(up)) * Location(tuple(v))).position)

    now = sides.side_down(up, normal)
    assert math.isclose(math.hypot(*now), 1, abs_tol=1e-5)
    # Its normal in the part's axes is the opposite of the new build direction, so in the
    # part as it stood before it was `normal`, and as it stands now it points straight down.
    down = tuple(-c for c in now)
    assert turned(down, up) == pytest.approx(normal, abs=1e-5)
    assert turned(down, now) == pytest.approx((0, 0, -1), abs=1e-5)


def test_a_card_keeps_its_side_and_loses_it_again():
    text = card.with_side("# Tee\n\n```toml\n[printer]\nmaterial = \"petg\"\n```\n", (0.0, -1.0, 0.0))
    assert checks.settings_of(text) == {"printer": {"material": "petg"}, "part": {"up": [0, -1, 0]}}
    assert mcp_server.card_side(text) == (0, -1, 0)
    assert mcp_server.card_side(card.with_side(text, None)) is None
    assert checks.settings_of(card.with_side(text, None))["printer"] == {"material": "petg"}


def test_laying_a_part_on_its_side_turns_the_file_and_asks_for_supports(conn, client):
    tee = make(conn, tee=TEE)["tee"]
    before = view(client, tee)
    assert before["pieces"][0]["supports"] is None and before["pieces"][0]["up"] == [0, 0, 1]
    was, note = printed(client, tee)
    assert was.extents == pytest.approx((40, 30, 40), abs=0.01) and "support" not in note

    answer = client.post(f"/api/parts/{tee}/side", json={"normal": [0, 1, 0], "up": before["pieces"][0]["up"]})
    assert answer.json() == {"side": [0, -1, 0]}

    after = view(client, tee)
    assert after["pieces"][0]["supports"] == "on" and after["pieces"][0]["size"] == [40, 40, 30]
    assert after["plates"][0]["glb_url"] != before["plates"][0]["glb_url"]
    now, note = printed(client, tee)
    assert now.extents == pytest.approx((40, 40, 30), abs=0.01)
    assert now.bounds[0][2] == pytest.approx(0, abs=0.01), "it stands on the bed"
    assert now.volume == pytest.approx(was.volume, rel=1e-3)
    assert "turn on tree supports" in note
    assert printed(client, tee, "stl")[0].extents == pytest.approx((40, 40, 30), abs=0.01)
    # The checks judge the side it prints on, and the design itself did not move.
    run = db.latest_run(conn, tee)
    found = {f["rule"]: f["severity"] for f in json.loads(run["findings"])}
    # The file turns supports on, so the design has nothing to fix.
    assert "warn" in (found.get("overhang"), found.get("floating")) and "fail" not in found.values()
    assert json.loads(run["stats"])["bbox"] == [40, 30, 40]

    client.post(f"/api/parts/{tee}/side", json={"normal": None})
    assert view(client, tee)["pieces"][0]["supports"] is None
    assert printed(client, tee)[0].extents == pytest.approx((40, 30, 40), abs=0.01)


def test_copies_and_the_step_file_know_the_side(conn, client):
    tee = make(conn, tee=TEE)["tee"]
    client.post(f"/api/parts/{tee}/side", json={"normal": [0, 0, 1], "up": [0, 0, 1]})
    made = engine_run.copies_geometry(engine_run.part_identity(conn, tee), "stl", plate=[[(0, 0, 0, 0)]])
    copy = trimesh.load(io.BytesIO(made["bytes"]), file_type="stl")
    # Upside down it stands on the post, so the plate is on top.
    top = copy.vertices[copy.vertices[:, 2] > copy.bounds[1][2] - 0.01]
    assert max(top[:, 0]) - min(top[:, 0]) == pytest.approx(40, abs=0.01)
    # STEP is the design, for CAD, and stays as it was drawn.
    step = client.post(f"/api/parts/{tee}/export", json={"format": "step"})
    assert step.status_code == 200


@pytest.mark.parametrize("line, why", [
    ("print_settings(vase=True)", "spiral"),
    ("pause_at(7.45)", "pauses"),
])
def test_a_part_that_only_prints_one_way_says_why(conn, client, line, why):
    part = make(conn, tee=TEE.replace("    return", f"    {line}\n    return"))["tee"]
    client.post(f"/api/parts/{part}/side", json={"normal": [0, 1, 0], "up": [0, 0, 1]})
    piece = view(client, part)["pieces"][0]
    assert why in piece["fixed"] and piece["size"] == [40, 30, 40] and piece["up"] == [0, 0, 1]
    assert printed(client, part)[0].extents == pytest.approx((40, 30, 40), abs=0.01)


def test_what_a_part_is_shown_with_is_listed_and_left_off_the_bed(conn, client):
    held = TEE.replace("    return ", "    cells = [Pos(60, y, 25) * Cylinder(7, 50) for y in (0, 20)]\n    for cell in cells:\n        cell.label = 'AA_battery'\n    return show_with(").rstrip() + ", *cells, Pos(0, 60, 0) * Box(9, 8, 7))\n"
    part = make(conn, tee=held)["tee"]
    seen = view(client, part)
    assert seen["beside"] == [{"name": "AA battery", "count": 2}, {"name": "Object 9 × 8 × 7 mm", "count": 1}]
    glb = client.get(seen["plates"][0]["glb_url"])
    scene = trimesh.load(io.BytesIO(glb.content), file_type="glb")
    assert scene.extents == pytest.approx((40, 30, 40), abs=0.01)
    assert list(scene.graph.nodes_geometry) == ["part"]


PLATE = """from nurb import *


@part
def plate():
    holes = [Pos(x, 0, 0) * Box(14, 14, 10) for x in (-20, 0, 20)]
    return Box(80, 40, 4) - holes
"""
KEYS = """from nurb import *


@assembly
def keys():
    switches = [obstacle(Pos(x, 0, 1.5) * (Box(13.8, 13.8, 7) + Pos(0, 0, 3) * Box(16, 16, 1)), "Key switch") for x in (-20, 0, 20)]
    return [use("plate"), *switches, use("cover"), obstacle(Pos(0, 0, 41) * Box(60, 20, 50), "Hammer")]
"""
COVER = """from nurb import *


@part
def cover():
    return Pos(0, 0, 10) * Box(80, 40, 10) - Pos(0, 0, 8) * Box(70, 30, 8)
"""


def test_what_an_earlier_step_puts_in_is_listed_and_what_the_last_one_puts_on_is_not(conn, client):
    """Somebody has to have the switches before the cover goes on. The hammer is what the thing is for."""
    part = make(conn, plate=PLATE, cover=COVER, keys=KEYS)["keys"]
    said = client.post(f"/api/parts/{part}/steps", json={}).json()
    steps = [step for step in said["steps"] if step["heading"].isdigit()]
    assert steps[-1]["text"] == "Put the Hammer in its place." and not steps[-1]["uses"]
    assert "Key switch" in [name for step in steps[:-1] for name in step["uses"]]
    assert said["needs"]["things"] == [{"name": "Key switch", "count": 3}] == view(client, part)["beside"]
    assert any("Get these before you start." in step["text"] for step in said["steps"])


def test_the_plates_never_wait_for_the_order_of_assembly(tmp_path, monkeypatch):
    """That and a second picture of the whole design doubled the first Print of a rack of 54 pieces. The serve works it out from the build it has."""
    from nurb import builder, instructions

    (tmp_path / "parts").mkdir()
    for name, source in {"plate": PLATE, "cover": COVER, "keys": KEYS}.items():
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    for module, name in ((instructions, "assembly_plan"), (builder, "to_glb")):
        monkeypatch.setattr(module, name, lambda *_, **__: pytest.fail("worked out in the worker"))
    made = engine_run._print_in_process(tmp_path, "keys")
    assert made["beside"] == [{"name": "Key switch", "count": 3}, {"name": "Hammer", "count": 1}]
    assert engine_run.without_last(made["beside"], made["shown"], ["Hammer"]) == [{"name": "Key switch", "count": 3}]


def test_the_hammer_on_a_hook_is_on_no_list(conn, client):
    part = make(conn, hook="""from nurb import *


@part
def hook():
    body = Box(60, 6, 60) + Pos(0, -20, 0) * Box(20, 40, 8)
    body = body - magnet(Pos(0, 3, 20) * Rot(-90, 0, 0), "6x2")
    hammer = Pos(0, -30, 10) * Box(100, 20, 12)
    hammer.label = "Hammer"
    return show_with(body, hammer)
""")["hook"]
    said = client.post(f"/api/parts/{part}/steps", json={}).json()
    assert [step["text"] for step in said["steps"] if step["heading"].isdigit()][-1] == "Put the Hammer in its place."
    assert said["needs"]["things"] == [] == view(client, part)["beside"]


@pytest.mark.parametrize("label, listed", [("", []), ("Battery", [{"name": "Battery", "count": 1}])])
def test_what_an_assembly_shows_without_a_name_is_nothing_to_get(tmp_path, label, listed):
    """A stand showed the phone it's for, and the list said "Object 144 × 72 × 60 mm"."""
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts/plate.py").write_text(PLATE)
    (tmp_path / "parts/cover.py").write_text(COVER)
    (tmp_path / "parts/stand.py").write_text(f"""from nurb import *


@assembly
def stand():
    thing = Pos(0, 0, 40) * Box(60, 20, 50)
    thing.label = "{label}"
    return [use("plate"), show_with(use("cover"), thing)]
""")
    assert engine_run._print_in_process(tmp_path, "stand")["beside"] == listed


def test_an_assembly_splits_into_a_plate_for_each_color(conn, client):
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    whole = view(client, parts["box"])
    assert [p["name"] for p in whole["pieces"]] == ["body", "lid"]
    assert whole["colors"] == 2 and len(whole["plates"]) == 1
    # The desk is where it stands, and the sugar cube is somebody's own.
    assert whole["beside"] == []
    split = view(client, parts["box"], by_color=True)
    assert [(p["pieces"], p["colors"]) for p in split["plates"]] == [([0], ["#e8704a"]), ([1], ["#1a1a1a"])]
    sizes = []
    for i in range(2):
        answer = client.post(f"/api/parts/{parts['box']}/print/export", json={"plate": i})
        assert answer.status_code == 200, answer.text
        sizes.append(tuple(round(float(v)) for v in model(answer.content).extents))
        said = zipfile.ZipFile(io.BytesIO(answer.content)).read("3D/3dmodel.model").decode().lower()
        assert ("#e8704a" in said) == (i == 0) and ("#1a1a1a" in said) == (i == 1)
    assert sizes == [(40, 30, 20), (40, 30, 3)]
    assert client.post(f"/api/parts/{parts['box']}/print/export", json={"plate": 2}).status_code == 400
    # One part in one color has nothing to split.
    assert view(client, parts["lid"])["colors"] == 1


def test_a_piece_laid_on_its_side_lies_that_way_in_its_assembly(conn, client):
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    view(client, parts["box"])
    client.post(f"/api/parts/{parts['body']}/side", json={"normal": [1, 0, 0], "up": [0, 0, 1]})
    sizes = {p["name"]: p["size"] for p in view(client, parts["box"])["pieces"]}
    assert sizes == {"body": [20, 30, 40], "lid": [40, 30, 3]}


def test_the_page_gets_how_the_pieces_move_once_nurb_knows(conn, client, monkeypatch):
    from nurb import step_moves

    started, real = [], step_moves.beside
    monkeypatch.setattr(step_moves, "beside", lambda *args: started.append(1) or real(*args))
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    shown = client.post(f"/api/parts/{parts['box']}/steps", json={}).json()
    time.sleep(0.3)
    assert not started  # nobody's computer works for a page that shows only pictures
    until = time.monotonic() + 30
    while ((said := client.get(shown["moves"]).json())["state"] == "working" or said.get("more")) and time.monotonic() < until:
        time.sleep(0.02)
    assert said["state"] == "ready" and [s["id"] for s in shown["steps"] if s["id"] in said["steps"]] == list(said["steps"])
    [lid], [cube] = (step["parts"] for step in list(said["steps"].values())[-2:])
    assert said["objects"][cube["objects"][0]]["beside"] == "thing"
    assert lid["way"][0]["off"][2] > 0 and said["objects"][lid["objects"][0]]["color"] == "#1a1a1a"
    numbers = client.get(f"{shown['shapes']}?n={said['n']}").content
    assert len(numbers) >= max(at + many * 6 for shape in said["shapes"] for at, many in (shape["corners"], shape["triangles"]))
    assert client.get(shown["moves"].replace("/steps/", "/steps/another")).status_code == 404


def test_the_film_is_there_even_when_nurb_fails_to_look_for_ways(conn, client, monkeypatch):
    from nurb import step_moves

    monkeypatch.setattr(step_moves, "_process", lambda *args, **more: 1 / 0)
    shown = client.post(f"/api/parts/{make(conn, lid=LID, body=BODY, box=BOX)['box']}/steps", json={}).json()
    until = time.monotonic() + 30
    while (said := client.get(shown["moves"]).json())["state"] == "working" and time.monotonic() < until:
        time.sleep(0.02)
    assert said["state"] == "ready" and "more" not in said and all(part["kind"] in ("there", "set") for step in said["steps"].values() for part in step["parts"])
    assert client.get(f"{shown['shapes']}?n={said['n']}").content


def test_the_steps_of_a_large_design_are_measured_in_a_process_of_their_own(conn, client, monkeypatch):
    """The engine answers the chat and every page, and stood still meanwhile."""
    from nurb import between, serve, step_moves

    box = make(conn, lid=LID, body=BODY, box=BOX)["box"]
    steps = lambda **more: [step["text"] for step in client.post(f"/api/parts/{box}/steps", json=more).json()["steps"]]  # noqa: E731
    monkeypatch.setattr(serve, "LARGE_DESIGN", 0)
    real, heard = step_moves.measured, []
    monkeypatch.setattr(step_moves, "measured", lambda its, tell, quietly: real(its, lambda what: heard.append(what), quietly))
    for name in ("_gap", "_met"):
        monkeypatch.setattr(between, name, lambda *_: pytest.fail("measured in the engine"))
    instructions._measured.clear()
    aside = steps(ahead=True)
    assert len(aside) > 2 and any(what and what["doing"] == "ordering" for what in heard)


def test_a_film_waits_for_no_other_design_and_the_open_one_goes_first(conn, client, monkeypatch):
    import threading

    from nurb import step_moves

    parts = make(conn, lid=LID, body=BODY, box=BOX, other=BOX.replace("def box", "def other"))
    left, order, real = threading.Event(), [], step_moves.beside

    def slow(steps, ids, say, *more):
        order.append(len(order))
        while len(order) == 1:  # the first design takes for ever, until it is told to make room
            say(0, 1)
            time.sleep(0.01)
        left.set()
        return real(steps, ids, say, *more)

    monkeypatch.setattr(step_moves, "beside", slow)
    one, two = (client.post(f"/api/parts/{parts[name]}/steps", json={}).json() for name in ("box", "other"))

    def ready(shown, more):
        until = time.monotonic() + 40
        while (said := client.get(shown["moves"]).json())["state"] == "working" or (not more and said.get("more")):
            assert time.monotonic() < until
            time.sleep(0.02)
        return said

    assert ready(one, more=True)["more"]
    clock = time.monotonic
    assert ready(two, more=True)["more"]  # its film is there while nurb still looks for the first one's ways
    monkeypatch.setattr(time, "monotonic", lambda: clock() + (20 if threading.current_thread().name == "moves" and not left.is_set() else 0))
    assert "more" not in ready(two, more=False) and "more" not in ready(one, more=False)


def test_eight_designs_opened_elsewhere_leave_the_steps_that_somebody_is_in(conn, client):
    """The next picture was gone, the page got its steps anew, and the button for the film went off meanwhile."""
    parts = make(conn, lid=LID, body=BODY, **{f"box{n}": BOX.replace("def box", f"def box{n}") for n in range(11)})
    mine, *others = (parts[f"box{n}"] for n in range(11))
    picture = client.post(f"/api/parts/{mine}/steps", json={}).json()["steps"][0]["pictures"][0]["url"]
    for other in others:
        assert client.post(f"/api/parts/{other}/steps", json={}).status_code == 200
        assert client.get(picture).status_code == 200


def test_steps_are_there_at_once_after_a_restart(conn, client, monkeypatch):
    """A design of forty pieces took half a minute each time nurb was opened."""
    box = make(conn, lid=LID, body=BODY, box=BOX)["box"]
    from nurb import between, step_moves

    def all_moves(client, shown):
        until = time.monotonic() + 40
        while (said := client.get(shown["moves"]).json())["state"] == "working" or said.get("more"):
            assert time.monotonic() < until
            time.sleep(0.02)
        return said

    shown = client.post(f"/api/parts/{box}/steps", json={}).json()
    before, moves = [step["text"] for step in shown["steps"]], all_moves(client, shown)
    time.sleep(0.2)  # it is kept right after it is told
    for kept in (instructions._measured, between._closed):  # a restart
        kept.clear()
    monkeypatch.setattr(between, "_gap", lambda *_: pytest.fail("measured again"))
    monkeypatch.setattr(between, "_met", lambda *_: pytest.fail("measured again"))
    monkeypatch.setattr(step_moves, "beside", lambda *_: pytest.fail("looked for again"))
    monkeypatch.setattr(step_moves, "eyes", lambda *_: pytest.fail("worked out again"))
    again = started(conn)
    shown = again.post(f"/api/parts/{box}/steps", json={}).json()
    assert [step["text"] for step in shown["steps"]] == before and all_moves(again, shown)["eyes"] == moves["eyes"]


def test_the_steps_on_the_page_are_the_steps_in_the_pdf(conn, client, monkeypatch):
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    shown = client.post(f"/api/parts/{parts['box']}/steps", json={}).json()["steps"]
    pages = []
    real = document.page
    monkeypatch.setattr(instructions, "page", lambda heading, text, pictures, *rest, **more: pages.append((heading, text, [label for *_, label in pictures])) or real(heading, text, pictures, *rest, **more))
    pdf = client.post(f"/api/parts/{parts['box']}/instructions", json={})
    assert pdf.content.startswith(b"%PDF")
    assert sorted(pages) == sorted((s["heading"], s["text"], [p["label"] for p in s["pictures"]]) for s in shown)
    for theme in ("light", "dark"):
        picture = client.get(shown[-1]["pictures"][0]["url"], params={"theme": theme})
        assert picture.content.startswith(b"\x89PNG")
    # One plain part has nothing to put together, and the page asks before it offers.
    assert client.post(f"/api/parts/{parts['lid']}/steps", json={}).status_code == 409


def test_a_phone_keeps_the_steps_of_the_shape_it_shows(conn, client):
    """A check that fails and a change that doesn't build are no reason to take the steps from somebody at the bench."""
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    url = f"/api/parts/{parts['box']}/steps/phone"
    before = client.post(url, json={"values": {}}).json()
    assert before["steps"]
    run = db.latest_run(conn, parts["box"])
    conn.execute("UPDATE build_runs SET findings = ? WHERE id = ?", (json.dumps([{"rule": "held", "severity": "fail", "message": "The lid could fall off."}]), run["id"]))
    assert client.post(url, json={"values": {}}).json()["steps"] == before["steps"]
    db.add_revision(conn, parts["box"], BOX.replace('use("body")', 'use("nothing")'))
    assert client.post(url, json={"values": {}}).json()["steps"] == before["steps"]  # not built yet
    engine_run.run_build(conn, parts["box"])
    assert db.latest_run(conn, parts["box"])["status"] != "ok"
    assert client.post(url, json={"values": {}}).json()["steps"] == before["steps"]


def test_steps_asked_for_many_times_are_worked_out_once(conn, client, monkeypatch):
    """A page asks again on every change it hears of, and what it asked before goes on."""
    import concurrent.futures
    import time

    parts = make(conn, lid=LID, body=BODY, box=BOX)
    plan, drawn = instructions.assembly_plan, instructions.picture
    made, pictures = [], []

    def slow(*args, **more):
        made.append(1)
        time.sleep(0.3)
        return plan(*args, **more)

    monkeypatch.setattr(instructions, "assembly_plan", slow)
    monkeypatch.setattr(instructions, "picture", lambda step, *more: pictures.append(1) or drawn(step, *more))
    with client, concurrent.futures.ThreadPoolExecutor(6) as pool:
        said = [f.result().json() for f in [pool.submit(client.post, f"/api/parts/{parts['box']}/steps", json={}) for _ in range(6)]]
        assert len(made) == 1 and all(s == said[0] and s["steps"] for s in said)
        url = said[0]["steps"][0]["pictures"][0]["url"]
        shown = [f.result() for f in [pool.submit(client.get, url) for _ in range(4)]]
        assert len(pictures) == 1 and len({s.content for s in shown}) == 1 and shown[0].status_code == 200
        assert client.get(url + "?theme=dark").content != shown[0].content


def test_a_step_is_drawn_for_the_room_and_the_screen_it_is_shown_on(conn, client):
    """A large window on a sharp screen showed it at twice its pixels, and it was blurry."""
    url = client.post(f"/api/parts/{make(conn, lid=LID, body=BODY, box=BOX)['box']}/steps", json={}).json()["steps"][-1]["pictures"][0]["url"]
    size = lambda room: Image.open(io.BytesIO(client.get(url + room).content)).size  # noqa: E731
    assert size("") == size("?room=640x512") == size("?room=nonsense") == instructions.STEP_PICTURE
    assert size("?room=2560x1792") == (2400, 1800), "what fits in there, and no more"
    assert size("?room=99999x99999") == (3600, 2700)


def test_a_price_or_another_page_never_takes_the_plates_away(conn, client):
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    split = view(client, parts["box"], by_color=True)
    client.post(f"/api/parts/{parts['box']}/print/slice", json={})
    whole = view(client, parts["box"])
    for plate in split["plates"] + whole["plates"]:
        assert client.get(plate["glb_url"]).status_code == 200


def test_a_side_that_is_not_one_is_refused(conn, client):
    tee = make(conn, tee=TEE)["tee"]
    for bad in ({"normal": [0, 0]}, {"normal": [0, 0, 0]}, {"normal": "up"}, {"normal": [0, 0, 1], "up": [0, 0, 0]}, {"normal": [0, None, 1]}):
        assert client.post(f"/api/parts/{tee}/side", json=bad).status_code == 400, bad


def turn(client, part, *normal):
    answer = client.post(f"/api/parts/{part}/side", json={"normal": normal, "up": [0, 0, 1]})
    assert answer.status_code == 200, answer.text


def test_a_mesh_part_has_a_bed_and_gets_its_supports(conn, client):
    mesh = TEE.replace("return ", "return Mesh(").rstrip() + ")\n"
    part = make(conn, tee=mesh)["tee"]
    piece = view(client, part)["pieces"][0]
    assert piece["supports"] is None and piece["grams"] > 0
    turn(client, part, 0, 1, 0)
    assert view(client, part)["pieces"][0]["supports"] == "on"
    assert "tree supports" in printed(client, part)[1]


def test_a_plate_lying_on_its_letters_needs_supports_and_no_swap(conn, client):
    text = "from nurb import *\n\n\n@part\ndef sign():\n    return add_text(Box(100, 60, 4), 'HI', size=12, depth=3, style='raised')\n"
    part = make(conn, sign=text)["sign"]
    assert "swap" in printed(client, part)[1]
    turn(client, part, 0, 0, 1)
    assert view(client, part)["pieces"][0]["supports"] == "on"
    assert "swap" not in printed(client, part)[1]


def test_turning_a_part_keeps_the_sizes_on_the_page(conn, client):
    part = make(conn, tee=TEE)["tee"]
    client.post(f"/api/parts/{part}/params", json={"values": {"height": 60.0}})
    turn(client, part, 0, 1, 0)
    assert json.loads(db.latest_run(conn, part)["overrides"]) == {"height": 60.0}
    assert view(client, part, values={"height": 60.0})["pieces"][0]["size"] == [40, 60, 30]


def test_every_assembly_a_piece_is_in_builds_again(conn, client):
    parts = make(conn, lid=LID, body=BODY, box=BOX, pair="from nurb import *\n\n\n@assembly\ndef pair():\n    return use(\"box\"), Pos(80, 0, 0) * use(\"box\")\n")
    while engine_run.take_rebuild():
        pass
    turn(client, parts["lid"], 1, 0, 0)
    queued = set()
    while (part := engine_run.take_rebuild()):
        queued.add(part)
    assert queued == {parts["box"], parts["pair"]}


def test_a_piece_in_two_colors_cannot_have_a_plate_for_each(conn, client):
    lid = LID.replace('"#1a1a1a")', '"#1a1a1a", None)').replace("return add_color(Box(40, 30, 3), \"#1a1a1a\", None)", "return add_color(add_color(Box(40, 30, 3), \"#1a1a1a\"), \"#ffffff\", Pos(0, 0, 1) * Box(10, 10, 1))")
    parts = make(conn, lid=lid, body=BODY, box=BOX)
    assert view(client, parts["box"])["colors"] == 1


def test_a_bad_side_in_a_card_is_said_in_words(conn, client):
    part = make(conn, tee=TEE)["tee"]
    for bad in ("5", "[0, 0, 0]"):
        db.edit_card(conn, part, lambda _: f"```toml\n[part]\nup = {bad}\n```\n")
        assert mcp_server.card_side(db.parts_of(conn, db.get_project(conn, conn.execute("SELECT project_id FROM parts").fetchone()[0])["id"])[0]["card_md"]) is None
        with pytest.raises(ValueError, match="up must be three numbers"):
            checks._apply(checks.Context(), checks.settings_of(f"```toml\n[part]\nup = {bad}\n```"), "tee.md")


def test_another_nozzle_on_the_same_printer_lays_it_out_again(conn, client, tmp_path):
    """The project names the machine and not its nozzle, so nothing in it changes."""
    # A worker an earlier test started still reads that test's settings.
    engine_run._stop_all()
    part = make(conn, tee=TEE)["tee"]
    db.set_printer(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0], 'profile = "bambu_p1s"\n')
    folder = tmp_path / "config" / "nurb"
    folder.mkdir(parents=True, exist_ok=True)
    grams = []
    for nozzle in ("0.4", "0.8"):
        (folder / "machines.toml").write_text(f'[mine]\nprofile = "bambu_p1s"\nname = "Mine"\nnozzle = "{nozzle}"\n')
        grams.append(view(client, part)["pieces"][0]["grams"])
    engine_run._stop_all()  # and this one's would be read by the next
    assert grams[0] != grams[1]


CUT = """from nurb import *


@part
def cut(under=False):
    # A post with a shelf at its foot, or the same shelf at its top, over nothing.
    return Box(10, 40, 40) + Pos(15, 0, 18 if under else -18) * Box(20, 40, 4)
"""

PAIR = """from nurb import *


@assembly
def pair():
    return use("cut"), Pos(60, 0, 0) * use("cut", under=True)
"""


def test_two_pieces_that_only_measure_the_same_get_their_own_answer(conn, client):
    part = make(conn, cut=CUT, pair=PAIR)["pair"]
    above, below = view(client, part)["pieces"]
    assert above["size"] == below["size"] and above["grams"] == below["grams"]
    assert above["supports"] is None and below["supports"] == "off"


SHELF = """from nurb import *


@part
def shelf(deep=30.0):
    return Box(40, deep, 3)
"""

RACK = """from nurb import *


@assembly
def rack():
    at = [use("shelf"), Pos(0, 0, 20) * use("shelf", deep=20.0), Pos(0, 0, 40) * use("shelf", deep=20.0)]
    return *at, Pos(0, 0, 60) * use("lid"), obstacle(Pos(0, 0, 10) * Box(5, 5, 5), "sugar_cube")
"""


def test_print_and_the_steps_call_each_piece_the_same(conn, client):
    parts = make(conn, shelf=SHELF, lid=LID, rack=RACK)
    said = client.post(f"/api/parts/{parts['rack']}/steps", json={}).json()
    assert said["needs"]["pieces"] == [{"name": "Shelf A", "count": 1}, {"name": "Shelf B", "count": 2}, {"name": "Lid", "count": 1}]
    # The sugar cube goes in when the rack is finished, and is nothing to get.
    assert said["needs"]["things"] == []
    assert sorted(p["label"] for p in view(client, parts["rack"])["pieces"]) == ["Lid", "Shelf A", "Shelf B", "Shelf B"]
    # Every step says what goes on in it, in the names the list has.
    listed = {row["name"] for rows in said["needs"].values() for row in rows}
    steps = [s for s in said["steps"] if s["heading"].isdigit()]
    assert steps.pop()["text"] == "Put the Sugar cube in its place."
    assert all(s["uses"] and set(s["uses"]) <= listed for s in steps) and {n for s in steps for n in s["uses"]} == listed


@pytest.mark.parametrize("source, together", [
    (LID, False),
    (LID.replace("Box(40, 30, 3)", "Box(40, 30, 13) - fasten(Pos(0, 0, 6.5), 'M3', 'insert')"), True),
    (LID.replace('add_color(Box(40, 30, 3), "#1a1a1a")', "Mesh(Box(40, 30, 3))"), False),
])
def test_one_part_says_with_its_shape_whether_there_is_anything_to_put_together(conn, client, source, together):
    part = make(conn, lid=source)["lid"]
    assert json.loads(db.latest_run(conn, part)["stats"])["assembles"] is together
    assert (client.post(f"/api/parts/{part}/steps", json={}).status_code == 200) is together


def test_one_piece_on_a_desk_is_nothing_to_put_together(conn, client):
    parts = make(conn, lid=LID, alone="from nurb import *\n\n\n@assembly\ndef alone():\n    return use('lid'), obstacle(Pos(0, 0, -5) * Box(200, 200, 4), 'desk')\n", body=BODY, box=BOX)
    says = {name: json.loads(db.latest_run(conn, part)["stats"])["assembles"] for name, part in parts.items()}
    assert says == {"lid": False, "alone": False, "body": False, "box": True}


def test_a_page_that_waits_for_the_steps_hears_how_far_they_are(conn, client, monkeypatch):
    instructions._measured.clear()  # another test may have made the same box
    parts = make(conn, lid=LID, body=BODY, box=BOX)
    heard = []
    monkeypatch.setattr(engine_run, "_telling", lambda request: lambda what: heard.append((request["part_name"], what)))
    client.post(f"/api/parts/{parts['box']}/steps", json={})
    counts = [(what["done"], what["total"]) for _, what in heard[:-1]]
    assert {name for name, _ in heard} == {"box"} and heard[-1][1] is None
    assert counts == [(n, len(counts)) for n in range(1, len(counts) + 1)] and counts


@pytest.mark.parametrize("placed", [
    # A color the assembly adds, on the first and on the second of two.
    'add_color(use("shelf"), "#ff0000"), Pos(0, 0, 20) * use("shelf", deep=20.0)',
    'use("shelf"), Pos(0, 0, 20) * add_color(use("shelf"), "#ff0000")',
    # What turns is counted first, whatever is returned first.
    'use("shelf"), hinge(Pos(0, 0, 40) * use("shelf", deep=20.0), Axis((0, 0, 40), (1, 0, 0)), through=(0, 10), name="lid")',
    # Pieces of a smaller assembly count in its own order.
    'use("rack"), Pos(0, 0, 90) * use("shelf", deep=20.0)',
])
def test_each_piece_has_one_letter_in_both_views(conn, client, placed):
    parts = make(conn, shelf=SHELF, lid=LID, rack=RACK, both=f"from nurb import *\n\n\n@assembly\ndef both():\n    return {placed}\n")
    said = client.post(f"/api/parts/{parts['both']}/steps", json={})
    assert said.status_code == 200, said.text
    listed = {row["name"]: row["count"] for row in said.json()["needs"]["pieces"]}
    pieces = view(client, parts["both"])["pieces"]
    assert {name: sum(p["label"] == name for p in pieces) for name in listed} == listed and len(pieces) == sum(listed.values())
    # And the one letter is the one shape: the sizes come from Print, the outlines from the steps' own build.
    leaves, _ = instructions._leaves(conn.execute("SELECT glb FROM build_runs WHERE id = ?", (db.latest_run(conn, parts["both"])["id"],)).fetchone()[0])
    instructions._called(leaves.values(), lambda n: n.capitalize(), "Both")
    deep = {leaf["label"]: round(float(max(m.bounds[1][1] for _, m in leaf["meshes"]) - min(m.bounds[0][1] for _, m in leaf["meshes"]))) for leaf in leaves.values()}
    assert {p["label"]: round(p["size"][1]) for p in pieces} == deep


def test_a_chain_that_prints_joined_is_nothing_to_put_together(conn, client):
    chain = "from nurb import *\n\n\n@part\ndef chain():\n    return drag_chain()\n"
    parts = make(conn, chain=chain, run="from nurb import *\n\n\n@assembly\ndef run(travel=0.0):\n    return bend_chain(use('chain'), travel)\n")
    run = db.latest_run(conn, parts["run"])
    assert run["status"] == "ok", run["error"]
    assert json.loads(run["stats"])["assembles"] is False


def test_a_color_on_bodies_that_print_in_place_reaches_the_files_for_any_printer(conn):
    parts = make(conn, box='from nurb import *\n\n\n@part\ndef box():\n    return add_color(print_in_place(Box(20, 20, 10), Pos(30, 0, 0) * Box(20, 20, 3)), "#2f6b4f")\n')
    row = conn.execute("SELECT * FROM parts WHERE id = ?", (parts["box"],)).fetchone()
    made = engine_run.print_geometry(engine_run.part_identity(conn, row["id"]), want="files")
    assert [plate["colors"] for plate in made["plates"]] == [["#2f6b4f"]]
    (solid,) = made["solids"]
    assert [node.split("-")[1] for node in trimesh.load(io.BytesIO(solid["glb"]), file_type="glb").geometry] == ["2f6b4f"]


TURNED = 'Rot(90, 0, 0) * add_color(add_color(Box(20, 20, 10), "#10396b"), "#fff0ce", Box(6, 6, 10))'


@pytest.mark.parametrize(("piece", "whole"), [
    (TURNED, None),
    (TURNED, 'use("half"), Pos(40, 0, 0) * Rot(0, 0, 180) * use("half")'),
    (TURNED.replace("Box(20, 20, 10)", "Mesh(Box(20, 20, 10))"), None),
    ('add_color(Rot(90, 0, 0) * add_color(Box(20, 20, 10), "#10396b"), "#fff0ce", Box(6, 10, 6))', None),
])
def test_a_part_that_turns_itself_last_prints_in_its_colors(conn, piece, whole):
    sources = {"half": f"from nurb import *\n\n\n@part\ndef half():\n    return {piece}\n"}
    if whole:
        sources["both"] = f"from nurb import *\n\n\n@assembly\ndef both():\n    return {whole}\n"
    parts = make(conn, **sources)
    made = engine_run.print_geometry(engine_run.part_identity(conn, parts["both" if whole else "half"]), want="files")
    # The file for the printer, and the picture beside it.
    assert {color for plate in made["plates"] for color in plate["colors"]} == {"#10396b", "#fff0ce"}
    (solid,) = made["solids"]
    assert {node.split("-")[1] for node in trimesh.load(io.BytesIO(solid["glb"]), file_type="glb").geometry} == {"10396b", "fff0ce"}
