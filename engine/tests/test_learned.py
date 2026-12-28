"""A thing nurb never heard of, looked up by an agent: what is checked before nurb knows it, and that it comes back."""

import json

import pytest

from nurb import circuit, db, electronics, guide, learned, mcp_server, needed, pages, workshop

BASE = "http://127.0.0.1:0"
PAGE = "https://maker.example/fork"
SAYS = f"The black fork. Operating Voltage: 3.3 ~ 5.5 VDC. Operating Current: 5 mA. Output Voltage: 0 ~ 3.0VDC. {'More words here. ' * 20}"
FORK = {
    "name": "Soil sensor, capacitive", "called": ["the black fork"], "kind": "sensor", "theirs": True,
    "pins": {"VCC": {"does": "need", "low": 3.3, "high": 5.5, "takes": 5}, "GND": {"does": "ground"}, "AOUT": {"does": "out", "volts": 3.0, "analog": True}},
    "sources": [
        {"says": "Runs on 3.3 to 5.5 V", "from": "maker", "link": PAGE, "quote": "Operating Voltage: 3.3 ~ 5.5 VDC", "about": ["VCC"]},
        {"says": "Draws 5 mA", "from": "maker", "link": PAGE, "quote": "Operating Current: 5 mA", "about": ["VCC"]},
        {"says": "Its signal is 3 V at most", "from": "maker", "link": PAGE, "quote": "Output Voltage: 0 ~ 3.0VDC", "about": ["AOUT"]},
    ],
    "face": {"size": [23, 98], "color": "black", "pieces": [{"piece": "pins", "names": ["GND", "VCC", "AOUT"], "from": [9, 2], "to": [14, 2]}]},
}
TOLD = {"from": "told", "says": "They read it off the board"}
BOARD = {
    "name": "Purple board with RP2040", "kind": "electronics", "chip": "RP2040", "runs_like": "raspberry_pi_pico",
    "pins": {"5V": {"does": "need", "volts": 5.0}, "GND": {"does": "ground"}, "7": {"does": "io", "volts": 3.3, "code": "board.GP7"}},
    "sources": [{**TOLD, "says": "It runs on 5 V", "about": ["5V"]}],
}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    monkeypatch.setattr(pages, "read", lambda url: SAYS if url == PAGE else (_ for _ in ()).throw(pages.Closed("no")))
    pages._verdicts.clear()
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def home(conn):
    return call(conn, "create_project", name="Drawer")[1]["id"]


def call(conn, tool, **args):
    result = mcp_server.dispatch(conn, tool, args, BASE)
    text = result.content[0].text
    return (text, None) if result.is_error else (None, json.loads(text))


def without(it, *keys, **more):
    return {**{key: value for key, value in it.items() if key not in keys}, **more}


def pins(it, **more):
    return without(it, pins={**it["pins"], **more})


def test_it_is_known_in_the_next_project_by_what_they_call_it(conn, home):
    wrong, said = call(conn, "save_component", project_id=home, **FORK)
    assert wrong is None and said["saved"] == "soil_sensor_capacitive" and "not_opened" not in said
    assert "`soil_sensor_capacitive`: Soil sensor, capacitive, which they call the black fork" in guide.topic_text("electronics-parts")
    page = guide.topic_text("electronics-parts/the black fork")
    assert said["source"] in page and "blackpill" not in page and "not one of nurb's own" in page
    made = {}
    exec("from nurb.electronics import *\n" + said["source"], made)
    kind = made["SOIL_SENSOR"].record
    assert kind["pins"]["VCC"]["high"] == 5.5 and kind["sources"][0][1:] == [PAGE, "Operating Voltage: 3.3 ~ 5.5 VDC"] and kind["face"]["size"] == [23, 98]
    # Its picture is on the first list, without another recipe.
    things, _ = needed.checked([{"name": "Soil sensor", "note": "Feels the soil", "where": "get", "known": "soil_sensor_capacitive"}], [], False, [])
    assert things[0]["face"] == kind["face"] and "known" not in things[0]


def test_what_they_have_is_in_settings_and_goes_with_it(conn, home):
    call(conn, "save_component", project_id=home, **FORK)
    (row,) = workshop.saved_hardware()
    assert row["name"] == learned.read()["soil_sensor_capacitive"]["hardware"]
    learned.forget("something else")
    assert learned.find("black fork")
    learned.forget(row["name"])
    assert not learned.find("black fork")


def test_words_that_are_not_on_the_page_are_not_saved(conn, home):
    sources = [without(FORK["sources"][0], quote="Operating Voltage: 3.3 ~ 12 VDC"), *FORK["sources"][1:]]
    wrong, _ = call(conn, "save_component", project_id=home, **pins(without(FORK, sources=sources), VCC={"does": "need", "low": 3.3, "high": 12, "takes": 5}))
    assert "not on their page" in wrong and "3.3 ~ 12" in wrong and not learned.read()


def test_a_page_that_stays_shut_is_said_and_stops_nobody(conn, home):
    shut = "https://shop.example/fork"
    _, said = call(conn, "save_component", project_id=home, **without(FORK, sources=[{**one, "link": shut} for one in FORK["sources"]]))
    assert said["saved"] and said["not_opened"] == [shut] * 3 and "couldn't open shop.example" in guide.topic_text("electronics-parts/black fork")


def test_a_number_counts_only_for_the_pin_it_is_said_about(conn, home):
    """One "5.5 V" on a page is not enough for every pin that has 5.5 V."""
    wrong, _ = call(conn, "save_component", project_id=home, **pins(FORK, EN={"does": "need", "high": 5.5}))
    assert "EN: nobody quotes 5.5 V for it" in wrong
    _, said = call(conn, "save_component", project_id=home, **pins(FORK, EN={"does": "need", "high": 5.5}), unsure=["What EN survives. nurb plans with 5.5 V"])
    assert said["saved"]


@pytest.mark.parametrize("change, why", [
    (pins(BOARD, **{"8": {"does": "io", "volts": 5.0, "code": "board.GP8"}}), "no pin of the RP2040 takes more than 3.6 V"),
    (pins(BOARD, **{"8": {"does": "io", "volts": 3.3, "high": 5.5, "code": "board.GP8"}}), "no pin of the RP2040 takes more than 3.6 V"),
    (pins(BOARD, **{"8": {"does": "io", "volts": 3.3, "code": "board.D99"}}), "has no pin that its language calls board.D99"),
    (pins(BOARD, **{"29": {"does": "io", "volts": 3.3, "code": "board.GP29"}}), "with that number is board.A3 there"),
    (pins(BOARD, **{"8": {"does": "io", "volts": 3.3, "code": "board.GP8", "analog": True}}), "can't measure a voltage"),
    (without(BOARD, chip="ESP32-S3"), "has another chip"),
    (without(BOARD, runs_like="https://somewhere.example/evil.uf2"), "is none"),
    (pins(BOARD, **{"8": {"does": "true_shape"}}), "say what the pin does"),
    (pins(BOARD, **{"8": "ground"}), "say what the pin does"),
    (without(BOARD, "runs_like"), "Leave `code` out"),
    (without(BOARD, sources=[{"says": "Runs on 5 V", "from": "maker", "about": ["5V"]}]), "needs its link"),
])
def test_what_an_agent_found_never_softens_a_rule(conn, home, change, why):
    wrong, _ = call(conn, "save_component", project_id=home, **change)
    assert why in wrong and not learned.read()


def test_what_only_they_can_see_is_asked_and_then_it_is_known(conn, home):
    asks = [{"what": "One hole at the top left", "why": "Your thumb is on it"}]
    _, said = call(conn, "save_component", project_id=home, **BOARD, open=asks)
    assert said["saved"] is False and said["asks"] == ["One hole at the top left"] and not learned.read()
    more = {**BOARD["pins"], "8": {"does": "io", "volts": 3.3, "code": "board.GP8"}}
    _, said = call(conn, "save_component", project_id=home, name="purple board with RP2040", pins=more)  # the rest is still there
    assert said["saved"] and "runs_like='raspberry_pi_pico'" in said["source"] and "board.GP8" in said["source"]


def test_the_first_time_it_needs_everything(conn, home):
    wrong, _ = call(conn, "save_component", project_id=home, name="Something")
    assert "electronics-new" in wrong


@pytest.mark.parametrize("said, chip", [("ESP32-S3R8", "esp32s3"), ("ESP32-WROOM-32", "esp32"), ("ESP32-P4", None), ("RP2350B", "rp2350b"), ("rp2040", "rp2040"), ("ATmega328P", None), (None, None)])
def test_the_chip_by_what_is_printed_on_it(said, chip):
    assert learned.chip_of(said) == chip


def test_a_board_that_only_runs_like_a_pico_is_no_pico(conn, home):
    """Nobody has tried it, and nobody knows what hangs on its pins: so a motor's driver has to keep itself off."""
    board = electronics.component("Purple board (77)", {"USB": electronics.need(5.0), "GND": electronics.ground(), "7": electronics.io(3.3, code="board.GP7")}, [("It says so", "printed on it")], runs_like="raspberry_pi_pico").record
    driver = electronics.component("Driver", {"IN": electronics.need(5.0), "GND": electronics.ground(), "SIG": electronics.io(3.3), "OUT": electronics.switch(1000, by="SIG")}, [("It says so", "printed on it")]).record
    motor = electronics.component("Fan", {"red": electronics.need(5.0, takes=100), "black": electronics.back()}, [("It says so", "printed on it")], motor=True).record
    pairs = [[["board", "7"], ["driver", "SIG"]], [["board", "GND"], ["driver", "GND"]], [["driver", "OUT"], ["fan", "black"]]]
    record = {"devices": {"board": board, "driver": driver, "fan": motor}, "programs": {"board": "main"}, "joins": [{"kind": "wire", "color": "red", "pairs": [pair], **({"signal": "fan"} if n == 0 else {})} for n, pair in enumerate(pairs)]}
    said = circuit.told(record)
    assert "not_held_off" in {f["rule"] for f in said["findings"]}
    assert "The Purple board should work. nurb hasn't tried this one yet." in circuit.check_first(record, said["findings"])


# ---------------------------------------------------------------- on the stage


def stage(conn, project):
    return learned.of(conn, db.draft_of(conn, project))


FACE = {"size": [26, 62], "color": "black", "pieces": [{"piece": "pins", "names": ["?", "?", "7"], "from": [2, 14], "to": [2, 20]}, {"piece": "pins", "names": ["5V", "GND"], "from": [24, 14], "to": [24, 17]}]}


def test_the_stage_says_what_was_found_and_what_nobody_knows(conn, home):
    asks = [{"what": "Two holes at the top left", "why": "Your thumb is on them"}, {"what": "How long it is", "why": "For the case", "size": "high"}]
    call(conn, "save_component", project_id=home, **{**BOARD, "called": ["the purple one"], "face": FACE}, facts=[{"what": "Its light", "value": "RGB", "from": "photo"}], open=asks)
    seen = stage(conn, home)
    assert seen["title"] == "What I found out" and [row["value"] for row in seen["open"]] == ["?", "?"]
    rows = {row["what"]: row for row in seen["rows"]}
    assert rows["Holes for wires"]["value"] == "3 of 5" and rows["Runs on"] == {"what": "Runs on", "value": "5 volts", "note": "You said so"}
    assert rows["Its light"]["note"] == "Read on your photo" and "Its size" not in rows
    record = learned.last(conn, home, BOARD["name"])
    assert learned.picture(record)[:4] == learned.picture(record, dark=True)[:4] == b"\x89PNG"
    call(conn, "save_component", project_id=home, name=BOARD["name"], face={**FACE, "pieces": FACE["pieces"][1:]})
    seen = stage(conn, home)
    assert seen["title"] == "nurb knows this one now" and "the purple one" in seen["under"] and not seen["open"]
    assert {row["what"]: row for row in seen["rows"]}["Its size"] == {"what": "Its size", "value": "62 × 26 mm"}


def test_a_list_of_what_it_takes_comes_after_it(conn, home):
    call(conn, "save_component", project_id=home, **FORK)
    assert [row["value"] for row in stage(conn, home)["rows"]] == ["3", "3.3 to 5.5 volts", "98 × 23 mm"]
    call(conn, "show_things_needed", project_id=home, things=[{"name": "Soft tube", "note": "6 mm inside", "where": "get"}])
    assert stage(conn, home) is None


def test_a_refusal_keeps_the_rest_so_only_the_fault_is_sent_again(conn, home):
    wrong, _ = call(conn, "save_component", project_id=home, **pins(FORK, EN={"does": "need", "high": 9.0}))
    assert "send only the name and what changes" in wrong
    _, said = call(conn, "save_component", project_id=home, name=FORK["name"], pins={"EN": None})
    assert said["saved"] and "'EN'" not in said["source"] and "'VCC'" in said["source"]


def test_one_nobody_says_anything_about_has_no_pins_and_a_guess_is_called_one(conn, home):
    """An agent made up a ground pin, only to be allowed to save."""
    bare = {"name": "HW-364A", "kind": "electronics", "chip": "ESP8266", "sources": [{"says": "It has a small screen", "from": "photo"}], "face": {"size": [32, 58], "color": "blue", "guessed": ["height"], "pieces": []}}
    _, said = call(conn, "save_component", project_id=home, **bare)
    assert said["saved"] and "source" not in said and "nothing is wired" in said["no_pins"]
    rows = {row["what"]: row for row in stage(conn, home)["rows"]}
    assert rows["Its size"]["value"] == "about 58 × 32 mm" and "guess" in rows["Its size"]["note"] and "Holes for wires" not in rows
    assert "read_guide(topic=\"part-faces\")" in call(conn, "save_component", project_id=home, name="Unknown thing", sources=bare["sources"])[1]["no_face"]
    assert learned.picture(learned.last(conn, home, "Unknown thing"))[:4] == b"\x89PNG"
    assert "is a guess" in guide.topic_text("electronics-parts/hw-364a")


def test_a_question_mark_is_always_asked_about(conn, home):
    wrong, _ = call(conn, "save_component", project_id=home, **BOARD, face=FACE)
    assert 'There is a "?" on the face' in wrong


def test_a_thing_gets_its_real_name_once_somebody_reads_it(conn, home):
    call(conn, "save_component", project_id=home, **{**BOARD, "name": "Purple board from a drawer"})
    _, said = call(conn, "save_component", project_id=home, name="Maker's Board 7", was="Purple board from a drawer")
    assert list(learned.read()) == [said["saved"]] == ["maker_s_board_7"] and "board.GP7" in said["source"]


def test_what_they_showed_is_theirs_on_the_first_list(conn, home):
    call(conn, "save_component", project_id=home, **FORK)
    row = {"name": "The black fork", "note": "Feels the soil", "where": "have", "known": "soil_sensor_capacitive", "known_from": "Found this in a drawer"}
    assert call(conn, "show_things_needed", project_id=home, things=[row])[1]
    assert "nothing says" in call(conn, "show_things_needed", project_id=home, things=[{**row, "known": "motion"}])[0]


def test_a_page_somebody_links_to_is_read_as_words_and_in_pieces(conn, monkeypatch):
    long = "The   bracket is 41.5 mm wide.\n\n" + "word " * 9000
    monkeypatch.setattr(pages, "read", lambda url: long if url == PAGE else (_ for _ in ()).throw(pages.Closed("it isn't public")))
    ask = lambda **args: mcp_server.dispatch(conn, "read_page", args, "http://127.0.0.1:0")  # noqa: E731
    first = json.loads(ask(url=PAGE).content[0].text)
    assert first["text"].startswith("The bracket is 41.5 mm wide.") and len(first["text"]) == first["next_start"] == 40_000
    assert "next_start" not in json.loads(ask(url=PAGE, start=first["next_start"]).content[0].text)
    refused = ask(url="https://localhost/")
    assert refused.is_error and "isn't public" in refused.content[0].text
