"""device(), wire(), plug() and runs() in real designs, and what an agent and the page read of them."""

import json
import pathlib
import time

import pytest

from nurb import circuit, db, engine_run, folder, guide, mcp_server, pages, serve

PLANT = pathlib.Path(__file__).parents[1] / "examples" / "electronics" / "plant"
BASE = "http://127.0.0.1:7373"

BOUGHT = '''from nurb.electronics import *
HERE = [("5 V, 3 to 5.5 V, 3.3 V, 4.8 to 6 V, 10 mA, 250 mA, 900 mA, 4000 mA", "printed on it")]
SERVO = component("Servo", {"V+": need(5.0, low=4.8, high=6.0, takes=250, peak=900), "GND": ground(), "SIG": io(3.3, high=6.0)}, HERE)
DRIVER = component("Servo driver", {"VCC": need(5.0, low=3.0, high=5.5, takes=10), "GND": ground(), "V+": need(5.0, low=4.8, high=6.0),
    **{f"{n}+": pad() for n in range(12)}, **{f"{n}-": ground() for n in range(12)}, **{f"S{n}": out(3.3) for n in range(12)}}, HERE, same=[("V+", *(f"{n}+" for n in range(12)))])
POWER = component("5 V supply, 4 A", {"+": supply(5.0, gives=4000), "-": ground()}, HERE)
'''
LEG = '''from nurb import *
from bought import *

@assembly
def leg():
    return [device(SERVO, Pos(0, 0, 30 * n) * Box(20, 10, 20), called=name) for n, name in enumerate(("hip", "knee", "foot"))]
'''
ROBOT = '''from nurb import *
from bought import *

@assembly
def robot():
    driver = device(DRIVER, Pos(0, 0, 100) * Box(60, 25, 3), called="driver")
    power = device(POWER, called="power")
    legs = [Pos(100 * n, 80, 0) * Rot(0, 0, 90 * n) * use("leg") for n in range(4)]
    for n, (one, joint) in enumerate((one, joint) for one in legs for joint in ("hip", "knee", "foot")):
        plug(one, driver, {f"{joint}.V+": f"{n}+", f"{joint}.GND": f"{n}-", f"{joint}.SIG": f"S{n}"}, how="push the plug on")
    wire((power, "+"), (driver, "V+"), "red")
    wire((power, "+"), (driver, "VCC"), "red")
    wire((power, "-"), (driver, "GND"), "black")
    return [driver, *legs]
'''


def project(tmp_path, **parts):
    (tmp_path / "parts").mkdir(exist_ok=True)
    (tmp_path / "bought.py").write_text(BOUGHT)
    for name, source in parts.items():
        (tmp_path / "parts" / f"{name}.py").write_text(source)
    return tmp_path


def build(root, name):
    return engine_run._build_in_process(root, name, {})


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


def test_a_robot_of_four_legs(tmp_path):
    found = build(project(tmp_path, leg=LEG, robot=ROBOT), "robot")
    assert found["error"] is None, found["traceback"]
    said = circuit.told(circuit.clean(found["stats"]["_circuit"]))
    assert len(said["joins"]) == 15 and sum(len(j["pairs"]) for j in said["joins"]) == 39
    assert [f["rule"] for f in said["findings"]] == ["peak"]
    assert said["budget"]["power.+"] == {"draws": 3010, "peak": 10810, "gives": 4000}
    pieces = {d["called"]: d.get("piece") for d in said["devices"]}
    assert pieces["leg_1_hip"] == "1.0" and pieces["leg_4_foot"] == "4.2" and pieces["power"] is None
    rows = {row["name"]: row["count"] for row in found["stats"]["making"]["rows"]}
    assert rows == {"Servo": 12, "Servo driver": 1, "5 V supply, 4 A": 1}


@pytest.mark.parametrize("was, now, said", [
    ('(driver, "GND"), "black"', '(driver, "GMD"), "black"', "It has VCC, GND"),
    ("return [driver, *legs]", "return legs", "'driver' was not returned"),
    ("return [driver, *legs]", "return [driver, *legs[:3]]", "not returned"),
    ('{f"{joint}.V+"', '{f"{joint}s.V+"', "Name one of hip, knee, foot"),
    ('called="power"', 'called="driver"', "two devices are called"),
    ('(driver, "V+"), "red")', '(legs, "V+"), "red")', "has no pins"),
])
def test_a_slip_says_what_to_write(tmp_path, was, now, said):
    assert was in ROBOT
    assert said in build(project(tmp_path, leg=LEG, robot=ROBOT.replace(was, now)), "robot")["error"]


def test_a_hinged_device_and_the_piece_a_wire_goes_through(tmp_path):
    source = '''from nurb import *
from bought import *

@assembly
def arm():
    servo = device(SERVO, Pos(0, 0, 50) * Box(20, 10, 20), called="servo")
    wall = Pos(0, 0, 5) * Box(80, 40, 10)
    wall.label = "back_wall"
    power = device(POWER, called="power")
    wire((power, "+"), (servo, "V+"), "red", through=wall)
    wire((power, "-"), (servo, "GND"), "black", through=wall)
    servo = hinge(servo, Axis((0, 0, 50), (0, 0, 1)), through=(0, 10), at=5)
    return [wall, servo]
'''
    found = build(project(tmp_path, arm=source), "arm")
    assert found["error"] is None, found["traceback"]
    said = circuit.told(circuit.clean(found["stats"]["_circuit"]))
    assert said["findings"] == [] and next(d for d in said["devices"] if d["called"] == "servo")["piece"] == "0"
    assert said["joins"][0]["through"] == "back wall" and said["joins"][0]["through_piece"] == "1"


def test_the_wires_and_a_name_for_a_whole_plug_come_out_of_a_build(tmp_path):
    source = '''from nurb import *
from nurb.electronics import *
HERE = [("5 V, 3.3 V, 100 mA, 1 mA", "printed on it")]
BOARD = component("Board", {"USB": need(5.0), "GND": ground(end="pin", count=2), "3V": supply(3.3, gives=100, fed=["USB"], converter=True, end="pin"), "D1": io(3.3, code="board.D1", end="pin"), "D2": io(3.3, code="board.D2", end="pin")}, HERE, runs="x")
EYE = component("Eye", {"V": need(3.3, takes=1, end="pin"), "G": ground(end="pin"), "CS": io(3.3, end="pin"), "DC": io(3.3, end="pin")}, HERE)

@assembly
def eyes(two=True):
    board = device(BOARD, Pos(0, 0, 20) * Box(30, 20, 2), called="board")
    eye = device(EYE, Box(20, 20, 3), called="eye")
    wire((board, "3V"), (eye, "V"), "red")
    wire((board, "GND"), (eye, "G"), "black")
    plug(board, eye, {"D1": "CS", "D2": "DC"}, signals={"D1": "eye_cs", "D2": "eye_dc"})
    runs(board, "look")
    return [board, eye]
'''
    found = build(project(tmp_path, eyes=source), "eyes")
    assert found["error"] is None, found["traceback"]
    said = circuit.told(circuit.clean(found["stats"]["_circuit"]))
    assert said["programs"][0]["signals"] == {"eye_cs": "board.D1", "eye_dc": "board.D2"}
    assert [join.get("wire") for join in said["joins"]] == ["Jumper wire, socket to socket"] * 2 + [None]
    assert {"how": "bought", "name": "Jumper wire, socket to socket", "count": 2} in found["stats"]["making"]["rows"]
    record = found["stats"]["_circuit"]
    twice = circuit.told(circuit.clean({**record, "programs": {"board": "look", "eye": "look"}}))
    assert "one_board_each" in [one["rule"] for one in twice["findings"]] and "one_board_each" not in [one["rule"] for one in said["findings"]]


ALARM = '''from nurb import *
from nurb.electronics import *
HERE = [("5 V", "printed on it")]
BOARD = component("Board", {"USB": need(5.0), "GND": ground()}, HERE, runs="raspberry_pi_pico_w")

@assembly
def alarm():
    board = device(BOARD, Box(30, 20, 2), called="board")
    runs(board, "freezer", says={"cold": "It is cold."}, talks_to=("api.open-meteo.com",), called="the freezer alarm", tells={"too_warm": "The freezer is getting warm.", "cold": "The freezer is cold again."}, asks={"PLACE": "Which town is the weather for?"})
    return [board]
'''


def test_what_a_design_says_on_a_phone(tmp_path):
    two = "from nurb import *\n\n@assembly\ndef two():\n    return [Pos(60 * n, 0, 0) * use('alarm') for n in range(2)]\n"
    root = project(tmp_path, alarm=ALARM, two=two)
    found = build(root, "alarm")
    assert found["error"] is None, found["traceback"]
    row, = circuit.told(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"], sort_keys=True))))["programs"]
    assert row["tells"] == {"called": "the freezer alarm", "says": [["too warm", "The freezer is getting warm."], ["cold", "The freezer is cold again."]]}
    assert row["talks_to"] == ["api.open-meteo.com", "relay.nurb.app"] and row["says"] == {"cold": "It is cold."} and row["asks"] == {"PLACE": "Which town is the weather for?"}
    said = circuit.told(circuit.clean(build(root, "two")["stats"]["_circuit"]))
    assert [one["tells"]["called"] for one in said["programs"]] == ["the freezer alarm"] * 2 and all("PLACE" in one["asks"] for one in said["programs"])


@pytest.mark.parametrize("was, now, said", [
    (', tells={"too_warm": "The freezer is getting warm.", "cold": "The freezer is cold again."}', "", "tells is 1 to 20 states"),
    ('called="the freezer alarm", ', "", "called is what somebody calls this thing"),
    ("is getting warm", "is at {temp_c}", "has a number in it"),
    ('talks_to=("api.open-meteo.com",), called="the freezer alarm", tells={"too_warm": "The freezer is getting warm.", "cold": "The freezer is cold again."}', 'talks_to=("relay.nurb.app",)', "is for messages to a phone"),
    ('talks_to=("api.open-meteo.com",), called="the freezer alarm", tells={"too_warm": "The freezer is getting warm.", "cold": "The freezer is cold again."}, ', "", "asks is for a program that goes online"),
    ("Which town is the weather for?", "", "the question for PLACE is up to 60 letters"),
])
def test_a_slip_in_what_it_says_on_a_phone(tmp_path, was, now, said):
    assert was in ALARM
    assert said in build(project(tmp_path, alarm=ALARM.replace(was, now)), "alarm")["error"]


def test_the_plant_builds_prints_and_is_read_by_everybody(conn):
    project_id, _ = folder.import_folder(conn, PLANT)
    row = next(r for r in db.parts_of(conn, project_id) if r["name"] == "thirsty_plant")
    result = mcp_server.dispatch(conn, "run_build", {"project_id": project_id, "part_name": "thirsty_plant"}, BASE)
    built = json.loads(result.content[0].text)
    assert built["passed"], built
    assert built["circuit"]["findings"] == [] and built["findings"] == []
    assert "3 wire soil.VCC > clue.3V red through back" in built["circuit"]["joins"]
    read = json.loads(mcp_server.dispatch(conn, "get_project", {"project_id": project_id}, BASE).content[0].text)
    # As the build answered nurb could still be looking at the screws, and by now it may be done with that.
    told = lambda circuit: {key: value for key, value in circuit.items() if key not in ("not_ready", "before_you_answer")}  # noqa: E731
    assert told(next(p for p in read["parts"] if p["name"] == "thirsty_plant")["last_build"]["circuit"]) == told(built["circuit"])
    [said] = circuit.of_project(conn, project_id)
    assert said.pop("part") == "thirsty_plant" and said.pop("stale") is False
    page = serve._part_build(conn, project_id, row, db.latest_run(conn, row["id"]))
    assert page["stats"]["circuit"] == said and "_circuit" not in page["stats"]
    assert said["programs"][0]["signals"] == {"soil": "board.P1", "pump": "board.P2"}
    assert {"how": "bought", "name": "USB charger", "count": 1} in page["stats"]["making"]["rows"]


def test_a_build_that_fails_keeps_the_wiring_of_the_shape_on_screen(conn, tmp_path):
    (root := tmp_path / "leg").mkdir()  # apart from the database, which Windows lets nobody else read
    project_id, _ = folder.import_folder(conn, project(root, leg=LEG))
    ask = lambda tool, **more: mcp_server.dispatch(conn, tool, {"project_id": project_id, "part_name": "leg", **more}, BASE)  # noqa: E731
    assert not ask("run_build").is_error
    ask("edit_part_source", old_string="Box(20, 10, 20)", new_string="Box(20, 10, 0)")
    row = next(r for r in db.parts_of(conn, project_id) if r["name"] == "leg")
    page = serve._part_build(conn, project_id, row, db.latest_run(conn, row["id"]))
    assert page["status"] == "error" and len(page["stats"]["circuit"]["devices"]) == 3
    assert [one["stale"] for one in circuit.of_project(conn, project_id)] == [True]


def test_links_are_opened_only_when_somebody_here_wrote_or_approved_them(conn, tmp_path, monkeypatch):
    opened, heard = [], []
    monkeypatch.setattr(pages, "read", lambda url: opened.append(url) or {"text": "It needs 3 V and draws 100 mA. " * 9})
    monkeypatch.setattr(db, "listeners", [lambda *event: heard.append(event)])
    design = """from nurb import *
from nurb.electronics import *

@assembly
def lamp():
    LAMP = component("Lamp", {"+": need(3.0, takes=TAKES), "-": back()}, [("3 V", "https://maker.example/lamp", "needs 3 V and draws TAKES mA")])
    CELLS = component("2 x AA holder", {"+": supply(3.0, gives=500), "-": ground()}, [("3 V, 500 mA", "printed on it")])
    lamp, cells = device(LAMP, Box(9, 9, 9), called="lamp"), device(CELLS, called="cells")
    plug(cells, lamp, {"+": "+", "-": "-"})
    return [lamp]
"""
    def rules(project_id):
        for _ in range(200):
            said = [f["rule"] for f in circuit.of_project(conn, project_id)[0]["findings"]]
            if not pages.waiting(project_id):
                return [f["rule"] for f in circuit.of_project(conn, project_id)[0]["findings"]]
            time.sleep(0.01)
        pytest.fail(f"still opening pages: {said}")

    # Somebody else's project: built, and its link is left alone until the person approves it.
    (theirs := tmp_path / "theirs").mkdir()
    (theirs / "parts").mkdir()
    (theirs / "parts" / "lamp.py").write_text(design.replace("TAKES", "200"))
    project_id, _ = folder.import_folder(conn, theirs)
    db.approve_project(conn, project_id)  # as another computer's yes arrives by sync, without the page's own step
    assert not mcp_server.dispatch(conn, "run_build", {"project_id": project_id, "part_name": "lamp"}, BASE).is_error
    assert rules(project_id) == [] and opened == []
    heard.clear()
    pages.allow_project(conn, project_id)
    assert rules(project_id) == ["not_in_source"] and opened == ["https://maker.example/lamp"]
    assert ("project", project_id, project_id) in heard

    # An agent here writes the right number. The page is already known, so nobody opens it again.
    result = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": "lamp", "source": design.replace("TAKES", "100")}, BASE)
    assert not result.is_error, result.content[0].text
    assert rules(project_id) == [] and len(opened) == 1


def test_a_page_that_comes_while_somebody_asks_for_it_is_not_opened_again(tmp_path, monkeypatch):
    """The page was written between the look for it and the wish for it, and a maker's site was asked twice."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    link, opened = "https://maker.example/pump", []
    monkeypatch.setattr(pages, "read", lambda url: opened.append(url) or {"text": "It needs 3 V. " * 20})
    pages.allow(link)
    real = pages._load

    def slow(file, *more):
        if file.name == "allowed.json" and pages._written(link) is None:
            pages._write(pages._file(link), {"url": link, "state": "ok", "text": "It needs 3 V. " * 20})
        return real(file, *more)

    monkeypatch.setattr(pages, "_load", slow)
    record = {"devices": {"pump": {"sources": [("3 V", link, "needs 3 V")]}}}
    assert pages.looked(record, "p") == {(link, "needs 3 V"): "found"} and not pages.waiting("p") and opened == []


def test_a_design_without_electronics_says_nothing(tmp_path):
    source = "from nurb import *\n\n@assembly\ndef pair():\n    return [Box(10, 10, 10), Pos(20, 0, 0) * Box(10, 10, 10)]\n"
    found = build(project(tmp_path, pair=source), "pair")
    assert found["error"] is None and not {"_circuit", "circuit", "making"} & found["stats"].keys()


def test_agents_hear_of_it_and_the_words_for_it_stay_an_import_of_their_own():
    import nurb
    from nurb import electronics

    assert not {"device", "io", "out", "back", "need"} & set(nurb.__all__)
    assert "- electronics:" in guide.index()
    text = guide.topic_text("electronics")
    assert "wire(a, b, color" in text  # its own, and not the wire of build123d
    assert "component(name, pins" in text and "takes=None, peak=None" in text and len(text) < 10300  # with the number of a pin in its maker's drawing in each signature
    assert all(name in electronics.__all__ for name in guide.topics()["electronics"][0])
