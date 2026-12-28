"""What a program may do on the internet, by its text. The switch is closed for people, and these tests open it."""

import hashlib

import pytest
from test_board_bench import RECORD

from nurb import circuit, going_online, programs
from nurb.electronics import runs  # noqa: F401  the word this is about

PIECE = "import wifi, socketpool, ssl\nimport nurb_private\nX = nurb_private.WIFI_PASSWORD\ndef get(url): pass\n"
BOARD = "raspberry_pi_pico_w"
WEATHER = 'online.get("https://api.open-meteo.com/v1/forecast?latitude=52.5")'


def rules(source, talks_to=("api.open-meteo.com",), moves=False, board=BOARD, **more):
    return [row["rule"] for row in programs.check("one", {"one": source, "online": PIECE, **more}, None, board, talks_to, moves) if row["severity"] == "fail"]


@pytest.fixture
def opened(monkeypatch):
    monkeypatch.setattr(going_online, "OPEN", True)
    monkeypatch.setattr(going_online, "PIECES", {hashlib.sha256(PIECE.encode()).hexdigest()})


def test_it_is_closed_until_the_app_can_ask_for_a_password():
    assert going_online.OPEN is False
    assert set(rules(f"import online\n{WEATHER}\n")) == {"no_wifi"}
    found = programs.check("one", {"one": "import online\n"})
    assert [row["rule"] for row in found] == ["no_wifi"] and "can't do Wi-Fi yet" in found[0]["plain"]
    assert [row["rule"] for row in programs.check("one", {"one": "import nurb_private\n"})] == ["no_wifi"]
    assert "nurb can't do Wi-Fi yet" in programs.no_password()


@pytest.mark.parametrize("line, wrong", [
    (WEATHER, None),
    ('online.get(f"https://api.open-meteo.com/v1/forecast?latitude={PLACE}")', None), ('online.get("https://api.open-meteo.com/v1/%s" % PLACE)', None),
    ('online.get("https://api.open-meteo.com/{}".format(PLACE))', None), ('online.get("https://api.open-meteo.com" + "/v1/" + PLACE)', None), ("online.get(URL)", None), ('online.get(URL + "?x=" + PLACE)', None),
    ('online.get("https://api.open-meteo.com")', None),
    ('online.get("https://evil.example.com/")', "not_named"), ("online.get(PLACE)", "address_unclear"), ('online.get(f"https://{PLACE}/v1")', "address_unclear"),
    ('online.get("https://api.open-meteo.com" + PLACE)', "address_unclear"), ('online.get("https://api.open-meteo.com%s" % PLACE)', "address_unclear"), ('online.get("https://api.open-meteo.com@evil.example.com/")', "address_unclear"),
    ('online.get("https://api.open-meteo.com:81/")', "address_unclear"), ('online.get("http://api.open-meteo.com/")', "address_unclear"), ("online.get()", "address_unclear"), ("online.get(*URL)", "address_unclear"),
    ("online.get(TWICE)", "address_unclear"), ("fetch = online.get", "address_unclear"), ('getattr(online, "get")(PLACE)', "address_unclear"), ("from online import get", "address_unclear"), ("online.get = print", "address_unclear"),
])
def test_every_address_is_written_out_and_named(opened, line, wrong):
    source = f'import online\nPLACE = input()\nURL = "https://api.open-meteo.com/v1/"\nTWICE = "https://api.open-meteo.com/"\nTWICE = PLACE\n{line}\n'
    assert rules(source) == ([wrong] if wrong else [])


def test_an_address_that_a_function_changes_isnt_a_fixed_one(opened):
    assert rules('import online\nURL = "https://api.open-meteo.com/"\ndef set(url):\n    global URL\n    URL = url\nonline.get(URL)\n') == ["address_unclear"]
    assert rules('import online\nURL = "https://api.open-meteo.com/"\ndef go(URL):\n    online.get(URL)\n') == ["address_unclear"]


@pytest.mark.parametrize("source", ["import wifi\n", "import socketpool, ssl\n", "import adafruit_requests\n", "import adafruit_portalbase\n", 'import os\nos.getenv("CIRCUITPY_WIFI_SSID")\n'])
def test_only_nurbs_piece_uses_a_network(opened, source):
    assert rules(source) == ["own_network"]
    changed = programs.check("one", {"one": "import online\n", "online": PIECE + "# faster\n"}, None, BOARD)
    assert "own_network" in [row["rule"] for row in changed], "the piece somebody changed is no longer nurb's"


@pytest.mark.parametrize("line, fine", [
    ("x = nurb_private.PLACE", True), ("x = nurb_private.WIFI_PASSWORD", False), ("x = nurb_private.THING_KEY", False), ("x = nurb_private.place", False), ("print(nurb_private.PLACE)", False),
    ("x = vars(nurb_private)", False), ("from nurb_private import PLACE", False), ('x = getattr(nurb_private, "PLACE")', False), ("nurb_private.PLACE = 1", False),
])
def test_a_private_word_is_taken_by_its_name(opened, line, fine):
    assert rules(f"import nurb_private\n{line}\n") == ([] if fine else ["private_use"])


def test_which_words_a_person_types(opened):
    source = "import online, nurb_private\nx = nurb_private.PLACE\n"
    assert going_online.private([source], ["api.open-meteo.com"]) == ["WIFI_NAME", "WIFI_PASSWORD", "PLACE"]
    assert going_online.private([source], [going_online.RELAY]) == ["WIFI_NAME", "WIFI_PASSWORD", "THING_KEY", "THING_ROOM", "PLACE"]
    assert going_online.private(["import board\n"], []) == []


def test_what_moves_listens_to_nobody(opened):
    assert rules(f"import online\n{WEATHER}\n", moves=True) == ["motor_listens"]
    assert rules("import online\nonline.tell('too warm')\n", talks_to=(going_online.RELAY,), moves=True) == []


def test_a_board_without_a_radio_is_said(opened):
    assert rules(f"import online\n{WEATHER}\n", board="raspberry_pi_pico") == ["no_radio"]


def test_a_password_written_out_is_still_refused(opened):
    found, = [row for row in programs.check("one", {"one": 'PASSWORD = "hunter22"\n'}) if row["severity"] == "fail"]
    assert "hunter" not in found["plain"] and "types it in a window" in found["plain"]


def test_the_question_says_where_it_goes():
    said = programs.can({"one": "import online\n", "online": PIECE}, [], ["relay.nurb.app", "api.open-meteo.com", "example.co.uk"])
    assert said == ["Go online, to nurb.app and open-meteo.com and example.co.uk"]
    assert programs.can({"one": "import wifi\n"}, []) == ["Go online over Wi-Fi"]


@pytest.mark.parametrize("given", ["https://nurb.app", "localhost", "192.168.1.4", "nurb.app/x", "NURB.app", "a..b", 7, ["ok.example.com", None], [f"a{n}.example.com" for n in range(9)], {"a.example.com": 1}])
def test_what_is_no_address(given):
    with pytest.raises(ValueError, match="only the part after https://"):
        going_online.hosts(given)


def test_the_design_keeps_them_and_says_what_moves():
    record = {**RECORD, "devices": {d: {"sources": [["x", "y"]], "unsure": [], **it} for d, it in RECORD["devices"].items()}}
    board = next(iter(record["programs"]))
    clean = circuit.clean({**record, "talks": {board: ["relay.nurb.app", "relay.nurb.app"]}})
    assert clean["talks"] == {board: ["relay.nurb.app"]} and circuit.net(clean, board) == {"talks_to": ["relay.nurb.app"], "moves": True}
    row, = circuit.told(clean)["programs"]
    assert row["talks_to"] == ["relay.nurb.app"] and row["moves"] is True
    for bad in ({board: ["https://x"]}, {"nobody": ["a.example.com"]}, []):
        with pytest.raises(ValueError):
            circuit.clean({**record, "talks": bad})
    light = {"programs": {}, "devices": {"lamp": {"name": "LED strip light", "pins": {"-": {"does": "back"}}}}}
    assert circuit.net(light, "b")["moves"] is False
    assert circuit.net({"devices": {"h": {"name": "Heating pad", "pins": {"-": {"does": "back"}}}}}, "b")["moves"] is True
    assert circuit.net({"devices": {"h": {"name": "Something unknown", "pins": {"-": {"does": "back"}}}}}, "b")["moves"] is True
