"""The parts somebody owns, when another app lists them: who is believed, what an agent hears, and that it never leaves here."""

import io
import json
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
    on_hand._write(state="on")
    project = db.create_project(conn, "Box")
    assert not on_hand.OPEN and not on_hand.connected() and on_hand.summary() is None and on_hand.warm() is None
    assert mcp_server.offered() is mcp_server.TOOLS and "unknown tool" in call(conn, "parts_on_hand", project_id=project, look_for=["pump"])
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
