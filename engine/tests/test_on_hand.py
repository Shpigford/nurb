"""The parts somebody owns, when another app lists them: who is believed, what an agent hears, and that it never leaves here."""

import contextlib
import io
import json
import pathlib
import re
import uuid
import zipfile

import pretend_parts
import pytest
from test_packing import SAID, conn, hook, packed  # noqa: F401

from nurb import db, folder, mcp_server, on_hand, serve, share, workshop

M3 = {"kind": "screw", "size": "M3", "head": "socket"}


@pytest.fixture
def theirs(conn, monkeypatch):  # noqa: F811
    """Their list, connected."""
    pretend = pretend_parts.Pretend()
    monkeypatch.setattr(on_hand, "OPEN", True)
    monkeypatch.setattr(on_hand, "ask", pretend)
    monkeypatch.setattr(on_hand, "share", lambda: 100)
    told(conn, on_hand.ON)
    yield pretend
    on_hand._kept.clear()
    on_hand._asked.clear()
    on_hand._failed.clear()


def told(conn, state):  # noqa: F811
    on_hand.told(state)
    on_hand.forget(conn)


def call(conn, tool, **args):  # noqa: F811
    result = mcp_server.dispatch(conn, tool, args, "http://127.0.0.1:0")
    text = result.content[0].text
    return text if result.is_error else json.loads(text)


def test_nothing_of_it_is_there_while_it_is_closed(conn, monkeypatch):  # noqa: F811
    monkeypatch.setattr(on_hand, "ask", lambda *_: pytest.fail("nurb asked"))
    monkeypatch.setattr(on_hand, "OPEN", False)
    on_hand._write(state="on")
    project = db.create_project(conn, "Box")
    assert not on_hand.connected() and on_hand.summary() is None and on_hand.warm() is None
    assert [tool.name for tool in mcp_server.offered()] == [tool.name for tool in mcp_server.TOOLS] and "unknown tool" in call(conn, "parts_on_hand", project_id=project, look_for=["pump"])
    assert "on_hand" not in serve._project(conn, project) and on_hand.offer(conn, project) is None
    assert sorted([tool.name for tool in mcp_server.TOOLS] + [on_hand.TOOL.name])[-4:] == ["sketch_part", "slice_part", "write_part_source", "write_shared_source"]


def test_there_is_always_one_list(conn, theirs):  # noqa: F811
    told(conn, on_hand.OFF)
    workshop.save_hardware({"kind": "screw", "size": "M5", "length": 20})
    workshop.save_hardware({"kind": "insert", "size": "M3", "length": 5, "od": 4.6, "hole": 4.2})
    project = db.create_project(conn, "Box")
    assert [one["name"] for one in call(conn, "get_project", project_id=project)["hardware"]] == ["M5 × 20 mm socket-head screw", "M3 × 5 mm heat-set insert"]

    told(conn, on_hand.ON)
    said = call(conn, "get_project", project_id=project)
    assert "Socket head screws, lengths in mm" in said["hardware"][0].replace("-", " ") and "M3 × 12 (36)" in said["hardware"][0] and "M5" not in str(said["hardware"])
    assert "A-1-2" not in json.dumps(said), "the agent never hears where a part is"
    assert said["cut_by"][0]["hole"] == 4.2 and workshop.saved_insert("M3")["hole"] == 4.2
    assert serve._project(conn, project)["hardware"] == [] and on_hand.summary()["parts"] == len(theirs.parts)
    # An O-ring's size decides about a groove, so it stays in nurb like an insert's.
    assert "O-ring" in str(call(conn, "save_hardware", project_id=project, kind="oring", size="AS568-030")["hardware"])
    # More than ten things at once go in two questions.
    theirs.asked.clear()
    many = call(conn, "parts_on_hand", project_id=project, look_for=[*(f"thing {n}" for n in range(11)), "soil sensor"])["results"]
    assert len(many) == 12 and many[-1]["parts"][0]["name"] == "Soil sensor, capacitive" and len(theirs.asked) == 2
    # What they say in the chat counts for this project, and nurb's own list stays put away.
    assert "counts_here" in call(conn, "save_hardware", project_id=project, kind="screw", size="M4", length=10)
    assert on_hand.noted(conn, project, "have") == {"M4 × 10 mm socket-head screw": "1"} and len(workshop.saved_hardware()) == 3

    # No answer isn't an empty list, and nurb's own doesn't step in.
    told(conn, on_hand.ON)
    theirs.status = None
    silent = call(conn, "get_project", project_id=project)
    assert silent["hardware"] == [] and "hasn't answered" in silent["hardware_note"]
    told(conn, on_hand.OFF)
    assert len(serve._project(conn, project)["hardware"]) == 3 and not on_hand.noted(conn, project, "have")


def test_the_first_list_takes_what_the_agent_was_shown(conn, theirs):  # noqa: F811
    project = call(conn, "create_project", name="Basil")["id"]
    refs = {one["name"]: one["part"] for found in call(conn, "parts_on_hand", project_id=project, look_for=["microcontroller board", "soil sensor"])["results"] for one in found["parts"]}
    things = [{"name": "Adafruit CLUE", "note": "Runs the waterer", "where": "have", "known_from": "Adafruit CLUE"},
              {"name": "Soil sensor", "note": "Feels when it is dry", "where": "have", "known_from": refs["Soil sensor, capacitive"]}]
    assert call(conn, "show_things_needed", project_id=project, things=things)["shown"][0]["title"] == "You have these"
    assert on_hand.noted(conn, project, "pick") == {"Adafruit CLUE": "clue", "Soil sensor": "soil"}
    assert "nothing says that they have it" in call(conn, "show_things_needed", project_id=project, things=[{**things[0], "name": "Water pump", "known_from": "Water pump"}])
    # It quotes the list it read, amount and all.
    line = next(line for line in call(conn, "get_project", project_id=project)["hardware"] if "screws" in line)
    quoted = f"{line.partition(': ')[0]}: M3 × 12 (36)"
    assert "shown" in call(conn, "show_things_needed", project_id=project, things=[*things, {"name": "M3 × 12 mm screws", "note": "Close the box", "where": "have", "known_from": quoted}])


def test_a_board_with_leds_is_no_computer():
    assert all(on_hand.ANY_BOARD.search(one) for one in ("microcontroller board", "controller board", "board", "dev board"))
    assert not any(on_hand.ANY_BOARD.search(one) for one in ("LED board", "motor driver board", "sensor board"))


def test_the_shopping_list_says_what_to_buy_and_what_to_look_for(conn, theirs, monkeypatch):  # noqa: F811
    rows = [{"name": "M3 × 12 mm socket-head screw", "count": 4, **M3, "length": 12}, {"name": "M3 × 8 mm socket-head screw", "count": 4, **M3, "length": 8},
            {"name": "M3 × 16 mm socket-head screw", "count": 4, **M3, "length": 16}, {"name": "6 × 3 mm round magnet", "count": 8, "kind": "magnet", "size": "6x3"},
            {"name": "Adafruit CLUE (4500)", "count": 1}, {"name": "Submersible pump, 3 V (4546)", "count": 1}, {"name": "2.5 mm hex key", "count": 1}, {"name": "Micro USB cable", "count": 1}]
    said = on_hand.shopping("a", rows, {}, {})["rows"]
    assert [(row["group"], row["count"], row.get("says")) for row in said] == [
        ("have", 4, "In A-1-2"), ("check", 4, "You have a few in A-1-1"), ("have", 4, "Plenty in A-1-3"), ("buy", 5, "You have 3 in B-1-1"),
        ("check", 1, "You have one, but it's for Kitchen timer"), ("buy", 1, None), ("buy", 1, None), ("check", 1, "It doesn't say how long it is")]
    assert "hex key" not in str(theirs.asked), "a tool is no part"
    # The same question twice is asked once, and another one waits its turn.
    assert on_hand.shopping("a", rows, {}, {})["rows"] == said and len(theirs.asked) == 1
    assert on_hand.shopping("a", rows[:2], {}, {})["again"] > 0
    ticked = on_hand.shopping("b", rows, {}, {rows[1]["name"]: "1"})["rows"][1]
    assert (ticked["group"], ticked["ticked"]) == ("have", True)
    # A part that was picked and is gone is looked for by its name, and the row stays to be checked.
    lost = on_hand.shopping("c", rows[:3], {rows[0]["name"]: "was-one", rows[2]["name"]: "s16"}, {})
    assert [row["group"] for row in lost["rows"]] == ["check", "check", "have"] and lost["gone"] == [rows[0]["name"]]
    before = len(theirs.asked)
    assert on_hand.shopping("f", rows[:1], {rows[0]["name"]: on_hand.GONE}, {})["rows"][0]["group"] == "check" and len(theirs.asked) == before + 1

    theirs.status = 429
    silent = on_hand.shopping("d", rows, {}, {})
    assert {row["group"] for row in silent["rows"]} == {"buy"} and "can't reach" in silent["quiet"]
    assert on_hand.shopping("d", rows, {}, {}) == silent, "asked again at once it says the same"
    before, theirs.status = len(theirs.asked), 200
    assert on_hand.shopping("e", rows, {}, {})["quiet"] and len(theirs.asked) == before, "it waits as long as it was told"


def test_a_server_in_trouble_is_left_alone_and_an_answer_is_kept(conn, theirs, monkeypatch):  # noqa: F811
    clock = [1000.0]
    monkeypatch.setattr(on_hand.time, "monotonic", lambda: clock[0])
    told(conn, on_hand.ON)
    rows = [{"name": "Raspberry Pi Pico H", "count": 1}]
    said = on_hand.shopping("a", rows, {}, {})
    clock[0] += on_hand.KEEP - 1
    assert on_hand.shopping("a", rows, {}, {}) == said and len(theirs.asked) == 1, "opened again it asks nobody"
    assert on_hand.shopping("a", rows, {}, {}, back=True) == said and len(theirs.asked) == 2, "back from the other app it does"
    assert on_hand.shopping("a", rows, {}, {}, back=True) == said and len(theirs.asked) == 2, "but not twice in a row"
    clock[0] += 31
    theirs.status = 503
    assert on_hand.shopping("a", rows, {}, {}, back=True) == said and on_hand.shopping("a", rows, {}, {}, back=True) == said and len(theirs.asked) == 3, "in a pause the answer from before stays"
    theirs.status = 200
    clock[0] += on_hand.KEEP
    assert on_hand.shopping("a", rows, {}, {}) == said and len(theirs.asked) == 4
    theirs.asked.clear()
    clock[0] += on_hand.KEEP - 1
    assert on_hand.shopping("a", rows, {}, {}) == said and not theirs.asked
    clock[0] += 2
    assert on_hand.shopping("a", rows, {}, {}) == said and len(theirs.asked) == 1

    for status, wait in ((503, 60), (None, 120), (500, 240), (502, 300), (502, 300)):  # None: nobody answers
        theirs.status, before = status, len(theirs.asked)
        assert on_hand.shopping("b", rows, {}, {})["quiet"] and len(theirs.asked) == before + 1
        with pytest.raises(on_hand.Nobody):
            on_hand.look_for("0" * 32, ["pump"])
        assert "quiet" in on_hand.summary() and len(theirs.asked) == before + 1, "nothing else asks meanwhile"
        clock[0] += wait - 1
        assert on_hand.shopping("c", rows, {}, {})["quiet"] and len(theirs.asked) == before + 1
        clock[0] += 31
    theirs.status = 200
    assert "quiet" not in on_hand.shopping("b", rows, {}, {}) and on_hand._misses == 0


def test_an_answer_that_comes_after_disconnecting_is_thrown_away(conn, theirs, monkeypatch):  # noqa: F811
    monkeypatch.setattr(on_hand, "ask", lambda *asked: (told(conn, on_hand.ON), theirs(*asked))[1])
    assert on_hand.shopping("a", [{"name": "Raspberry Pi Pico H", "count": 1}], {}, {})["quiet"] and not on_hand._kept


@pytest.mark.parametrize("name, wants", [
    ("#8 × 2 in wood screw, Phillips", ("#8", 50.8, "wood")), ("#8 × 1-3/4 in (4 × 45 mm) wall screw, Phillips", ("#8", 44.45, "wood")),
    ("#8 × 2 in exterior flat-head screw", ("#8", 50.8, "wood")), ("M3 × 8 mm Phillips pan-head self-tapping screw", ("M3", 8, "tapping")), ("#6-32 × 12.7 mm pan-head screw, Phillips", ("#6-32", 12.7, "pan")),
])
def test_a_screw_that_is_only_named_is_asked_for_by_its_size(name, wants):
    found = on_hand.fields({"name": name, "count": 1})
    assert (found["size"], found["length"], found["head"]) == wants


@pytest.mark.parametrize("name, number", [("Light sensor, Adafruit VEML7700 (4162)", "4162"), ("Distance sensor, SparkFun Ultrasonic TCT40 Qwiic (SEN-24805)", "SEN-24805"), ("Servo adapter cable, to three single pins, Adafruit 5515", "5515"),
    ("Capacitive soil sensor with its cable, DFRobot SEN0193", "SEN0193"), ("#8 × 1-3/4 in (4 × 45 mm) wall screw, Phillips", None), ("Raspberry Pi Pico H, with its pins already on", None)])
def test_the_number_of_a_shop_goes_along_by_itself(name, number):
    assert on_hand.shop_number(name) == number


def test_nothing_that_leaves_this_computer_says_what_they_own(conn, theirs, tmp_path):  # noqa: F811
    secret, place, other = "Zanzibar sprocket", "Drawer Quillfeather", "Umbrella Wexmoor"
    theirs.parts = [pretend_parts.part("zz-1", secret, count=2, place=place, held=[other])]
    part, run = hook(conn)
    project = part["project_id"]
    assert secret in json.dumps(call(conn, "parts_on_hand", project_id=project, look_for=["a sprocket"]))
    on_hand.pick(conn, project, secret, "p1")
    on_hand.note(conn, project, "have", secret)
    row = on_hand.shopping(project, [{"name": secret, "count": 1}], on_hand.noted(conn, project, "pick"), {})["rows"][0]
    assert place in row["says"] and secret in str([tuple(one) for one in conn.execute("SELECT * FROM on_hand")])

    out, told = packed(conn, part, run, {**SAID, "built": True})
    folder.checkout(conn, project, tmp_path / "out")
    left = [out.raw, json.dumps(told).encode(), json.dumps(share.bundle(conn, db.parts_of(conn, project)[0], run, {}), default=str).encode(), *out.files.values(), *(file.read_bytes() for file in (tmp_path / "out").rglob("*") if file.is_file())]
    for file in out.files.values():
        if file.startswith(b"PK"):
            with zipfile.ZipFile(io.BytesIO(file)) as packed_in:
                left += [packed_in.read(name) for name in packed_in.namelist()]
    for word in (secret, place, other, "zz-1", on_hand.NAME):
        assert not any(word.encode() in data for data in left), word
    assert "on_hand" not in db.SYNCED


def test_a_design_is_held_taken_off_and_open_again(conn, theirs):  # noqa: F811
    project = db.create_project(conn, "Plant sitter", folder=True)
    design = db.create_part(conn, project, "thirsty_plant", "from nurb import *\n")
    rows = [{"name": "M3 × 12 mm socket-head screw", "count": 4, **M3, "length": 12}, {"name": "6 × 3 mm round magnet", "count": 8, "kind": "magnet", "size": "6x3"}, {"name": "M3 × 8 mm socket-head screw", "count": 2, **M3, "length": 8}, {"name": "Submersible pump, 3 V (4546)", "count": 1}]
    app, which = on_hand.answers(lambda: contextlib.nullcontext(conn)), f"{design} make"
    about = {"project": project, "list": which}

    def look(ticks=(), rows=rows):
        on_hand._asked.clear()
        there = on_hand.id_there(on_hand.design_of(conn, project, which))
        on_hand.shopping(project, rows, {}, ticks, which, there)
        assert theirs.asked[-1][2]["project"] == there == str(uuid.UUID(design))
        return on_hand.stands(conn, project, which)

    # What is there of the magnets counts, a few screws only once they looked, and a pump isn't theirs.
    assert look() == {"keep": True}
    takes = app["on_hand_parts"](about)
    assert (takes["name"], takes["parts"]) == ("Thirsty plant", [{"part_id": "s12", "quantity": 4}, {"part_id": "magnet", "quantity": 3}])
    app["on_hand_did"]({**about, "did": "kept", "more": takes["parts"]})
    assert look() == {"keep": True, "kept": "same"} and look(ticks={rows[2]["name"]: "1"})["kept"] == "changed"
    assert app["on_hand_parts"](about)["parts"] == takes["parts"], "what was held is what gets taken off"
    app["on_hand_did"]({**about, "did": "built", "more": "c1"})
    assert look() == {"built": "undo"} and app["on_hand_change"](about) == "c1"
    app["on_hand_did"]({**about, "did": "undone", "more": None})
    assert look() == {"keep": True}, "it holds nothing until they press again"
    app["on_hand_did"]({**about, "did": "built", "more": None})
    assert look() == {"built": "done"}

    here = [str(uuid.UUID(one)) for one in (project, design)]
    assert app["on_hand_here"]({"ids": [*here, str(uuid.uuid4())]}) == here
    workshop.save_hardware({"kind": "insert", "size": "M3", "length": 5, "od": 4.6, "hole": 4.2})
    assert app["on_hand_own"]({}) == [{"name": "M3 × 5 mm heat-set insert", "hardware": {"kind": "insert", "size": "M3", "length": 5.0}, "note": "4.6 mm wide, hole 4.2 mm"}]
    assert on_hand.summary()["bring"] == 1
    app["on_hand_sent"]({"url": "https://partstash.com/from-nurb"})
    assert "bring" not in on_hand.summary() and on_hand.summary()["waits"].endswith("/from-nurb")
    told(conn, on_hand.OFF)
    told(conn, on_hand.ON)
    assert "bring" not in on_hand.summary() and "waits" not in on_hand.summary(), "nothing on it is new"
    workshop.save_hardware({"kind": "screw", "size": "M5", "length": 20})
    assert on_hand.summary()["bring"] == 2


def test_no_agent_and_no_program_on_this_computer_can_change_their_list(conn, theirs):  # noqa: F811
    """The key is in the app. From here only two calls that read are ever asked for, and what the app answers to is no route and no tool."""
    source = "\n".join(file.read_text(encoding="utf-8") for file in pathlib.Path(on_hand.__file__).parent.glob("*.py"))
    assert re.findall(r"_get\(\"(\w+)\", \"(/\w+)\"", source) == [("GET", "/hardware"), ("POST", "/match"), ("POST", "/match")]
    assert re.findall(r"on_hand\.ask\b.*", source) == ["on_hand.ask = app_line.parts"] and len(re.findall(r"(?<!\w)ask\(method, path, body\)", source)) == 1
    app = on_hand.answers(None)
    routes = set(re.findall(r"Route\(\"([^\"]*on_hand[^\"]*)\"", source))
    assert routes == {"/api/on_hand", "/api/on_hand/open", "/api/on_hand/no_thanks", "/api/projects/{project_id}/on_hand"}
    for kind in (*app, "tickets", "undo", "built", "hardware_list"):
        assert not any(kind in tool.name for tool in mcp_server.offered()), kind
        assert not any(route.endswith(f"/{kind}") for route in routes)
    # A tool that ticks what somebody said they have stays on this computer.
    project = db.create_project(conn, "Box")
    theirs.asked.clear()
    call(conn, "parts_on_hand", project_id=project, look_for=["take my screws off the list"])
    call(conn, "save_hardware", project_id=project, kind="screw", size="M3", length=12)
    call(conn, "get_project", project_id=project)
    assert {(method, path) for method, path, _ in theirs.asked} <= {("GET", "/hardware"), ("POST", "/match")}



def test_a_charger_and_its_cable_are_looked_for_as_the_two_things_they_are(conn, theirs):  # noqa: F811
    """One row for both was in nobody's drawer, so somebody with a drawer full of chargers was sent to buy one."""
    from nurb import circuit, known_parts

    rows = [{"name": name, "count": many} for name, many in circuit.sold_as({known_parts.known("charger").name: 1}).items()]
    assert [row["name"] for row in rows] == ["USB charger, 2.4 A or more", "Micro USB cable that also carries data"]
    theirs.parts = [one | {"certainty": "confirmed", "amount": "counted", "count": 2, "free": 2} if one["id"] == "cable" else one for one in theirs.parts]
    said = on_hand.shopping("a", rows, {}, {})["rows"]
    assert [(row["group"], row["says"]) for row in said] == [("have", "In D-1-1"), ("have", "In Cable box")]
    theirs.parts = [one for one in theirs.parts if one["id"] != "charger"]
    assert [row["group"] for row in on_hand.shopping("b", rows, {}, {})["rows"]] == ["buy", "have"]


def test_who_has_a_charger_may_still_need_the_cable():
    from nurb import needed

    first = [{"name": "USB charger", "note": "Any one of 2.4 A or more", "where": "have"}]
    rows = [{"how": "bought", "name": name, "count": 1} for name in ("USB charger, 2.4 A or more", "Micro USB cable that also carries data")]
    assert [bool(row.get("have")) for row in needed.theirs(first, rows)] == [True, False]
