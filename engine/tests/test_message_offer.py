"""nurb says by itself that a thing can message a phone, once people may have that."""

import pytest
from test_needed import basil, call, conn, thing  # noqa: F401

from nurb import db, going_online, guide, mcp_server, message_offer, project_files, project_pages, serve

LIST = [thing("Pico W, without pins", known="pico_w_bare"), thing("Temperature sensor", known="air"), thing("Buzzer", known="beeper")]


def steps(conn, project):  # noqa: F811
    part = next(row for row in db.parts_of(conn, project) if row["id"] == db.draft_of(conn, project)["id"])
    return serve._part_entry(conn, project, part)["next_steps"]


def test_closed_nobody_hears_of_it(conn, basil, monkeypatch):  # noqa: F811
    monkeypatch.setattr(going_online, "OPEN", False)
    assert mcp_server.offered()[: len(mcp_server.TOOLS)] == mcp_server.TOOLS and "message your phone" not in guide.topic_text("electronics-start")
    assert "bad arguments" in call(conn, "show_things_needed", project_id=basil, things=[thing("Buzzer")], offers_messages=True)[0]


@pytest.fixture
def opened(monkeypatch):
    monkeypatch.setattr(going_online, "OPEN", True)


def test_the_first_answer_offers_it_with_two_buttons(opened, conn, basil):  # noqa: F811
    assert message_offer.ALSO in guide.topic_text("electronics-start")
    assert "Wi-Fi from the start" in call(conn, "show_things_needed", project_id=basil, things=[thing("Board"), thing("Buzzer")], offers_messages=True)[0]
    assert "offer_messages" not in call(conn, "show_things_needed", project_id=basil, things=LIST)[1] and steps(conn, basil) == []
    assert message_offer.ALSO in call(conn, "show_things_needed", project_id=basil, things=LIST, offers_messages=True)[1]["offer_messages"]
    assert [step["label"] for step in steps(conn, basil)] == ["Yes, message my phone", "The beep is enough"]
    db.add_message(conn, basil, "user", message_offer.BEEP, {})
    assert steps(conn, basil) == []


def test_a_thing_they_have_gets_the_step_only_when_it_notices_something(opened, monkeypatch):
    of = lambda *names, **more: {"devices": [{"name": name} for name in names], "programs": [{"device": "pico", **more}]}  # noqa: E731
    washer = of("Raspberry Pi Pico", "Shake and tilt sensor, Adafruit LIS3DH (2809)", "Buzzer")
    assert message_offer.step(washer, ["A beeper for the washer"])["label"] == "Message my phone"
    assert message_offer.step(washer, [message_offer.BEEP]) is None
    assert message_offer.step(of("Pico", "Door switch", tells={"says": []} | {"called": "the box"}), []) is None
    assert message_offer.step(of("Pico", "Motion sensor, SparkFun Qwiic PIR", "Light sensor", "Stick with ten colored lights"), []) is None
    assert message_offer.step(of("Pico", "Distance sensor", "Wheel for a small gear motor"), []) is None
    monkeypatch.setattr(going_online, "OPEN", False)
    assert message_offer.step(washer, []) is None


def test_the_page_says_what_it_sends_and_that_it_takes_a_phone(opened, monkeypatch):
    class Design:
        plans, boards = dict.fromkeys(("cut", "bit", "beam", "blade"), None) | {"wires": True}, ["pico"]
        stats = {"_circuit": {"devices": {"b": {"name": "Buzzer"}}, "tells": {"pico": {"called": "the freezer alarm", "says": [["warm", "The freezer is getting warm."]]}}}}
        prints = staticmethod(lambda: None)

    phone = ("Phone with the nurb app, and Wi-Fi", "It messages your phone: “The freezer is getting warm.” Without a phone, it only beeps.")
    assert project_pages._tools(Design, [], [])[-1] == phone
    monkeypatch.setattr(going_online, "OPEN", False)
    assert phone not in project_pages._tools(Design, [], []) and message_offer.sentences(Design.stats["_circuit"]) == []


def test_the_step_with_the_code_leads_to_nurb_first_and_says_what_copying_leaves_out():
    board = {"device": "pico", "runs": "raspberry_pi_pico_w", "code": "freezer", "files": {"freezer.py": "import wiring\n", "wiring.py": "# pico\n"}}
    step = {"heading": "3", "text": "Put the code on the board.", "code": True}
    [plain] = project_files.without_nurb([step], [board])
    assert "CIRCUITPY" in plain["on_paper"] and "notes" not in plain
    [sends] = project_files.without_nurb([step], [{**board, "messages": True}])
    [note] = sends["notes"]
    assert sends["on_paper"] == project_files.WITH_NURB and note["title"] == "Or without nurb." and note["text"].startswith("It does its work, only without messages") and "CIRCUITPY" in note["text"]
    said = []
    project_files._code(type("Design", (), {"boards": [{**board, "messages": True}]}), lambda called, end, kind, label, note, data: said.append(note), None)
    assert all(project_files.MESSAGES in note and note.index(project_files.MESSAGES) < note.index("Copy code.py") for note in said)
