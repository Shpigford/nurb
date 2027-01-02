"""What an electronics project takes, on the stage before any part of it exists."""

import json
import time

import pytest
from PIL import Image

from nurb import db, electronics, footprints, known_parts, mcp_server, needed, part_face, part_pictures, products, sketch

BASE = "http://127.0.0.1:0"
SCREEN = {"name": "Screen", "size": [27, 27], "color": "blue", "pieces": [{"piece": "pins", "names": ["GND", "VCC"], "from": [10, 2], "to": [17, 2]}]}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


def call(conn, tool, **args):
    result = mcp_server.dispatch(conn, tool, args, BASE)
    text = result.content[0].text
    return (text, None) if result.is_error else (None, json.loads(text))


def thing(name, where="get", **more):
    return {"name": name, "note": "What it does", "where": where, **more}


@pytest.fixture
def basil(conn):
    _, made = call(conn, "create_project", name="Basil")
    db.add_message(conn, made["id"], "user", "I want my basil to water itself. I've got a small pump.", {})
    return made["id"]


def shown(conn, project):
    part = db.draft_of(conn, project)
    return needed.of(conn, part) if part else None


def test_without_a_word_about_what_they_have_it_is_simply_what_it_takes(conn, basil):
    _, said = call(conn, "show_things_needed", project_id=basil, things=[thing("Board"), thing("Soft tube, 30 cm", drawing="tube"), thing("A glass", "house", drawing="glass")])
    assert [row["title"] for row in said["shown"]] == ["What it takes", "From around the house"]
    assert [row["title"] for row in shown(conn, basil)["groups"]] == ["What it takes", "From around the house"]


@pytest.mark.parametrize("source", ["", "a big pump", "photo", "pu"])
def test_nobody_is_said_to_own_what_nothing_says_they_own(conn, basil, source):
    wrong, _ = call(conn, "show_things_needed", project_id=basil, things=[thing("3 V pump", "have", known_from=source)])
    assert "nothing says that they have it" in wrong
    assert shown(conn, basil) is None


def test_their_words_a_photo_and_settings_say_what_they_have(conn, basil):
    call(conn, "save_hardware", project_id=basil, kind="servo", size="SG90")
    db.add_message(conn, basil, "user", "", {"files": ["drawer.HEIC"]})
    rows = [thing("3 V pump", "have", known_from="a small pump"), thing("Servo", "have", known_from="SG90"), thing("Relay", "have", known_from="photo"), thing("USB cable")]
    _, said = call(conn, "show_things_needed", project_id=basil, things=rows)
    assert [row["title"] for row in said["shown"]] == ["You have these", "One thing to get"]


@pytest.mark.parametrize("name", ["18650 cells", "Mains relay, 230 V", "120 V lamp cord"])
def test_what_nurb_does_not_help_with_never_reaches_the_stage(conn, basil, name):
    wrong, _ = call(conn, "show_things_needed", project_id=basil, things=[thing(name)])
    assert "doesn't help" in wrong and shown(conn, basil) is None


def test_a_finished_charger_is_fine(conn, basil):
    assert call(conn, "show_things_needed", project_id=basil, things=[thing("USB charger, 120 V to 5 V")])[1]


def test_it_stays_until_the_first_shape_and_takes_a_sketch_away(conn, basil):
    shapes = [{"kind": "box", "label": "Case", "size": [40, 30, 20], "at": [0, 0, 10]}]
    call(conn, "sketch_part", project_id=basil, shapes=shapes)
    call(conn, "show_things_needed", project_id=basil, things=[thing("Board", face=SCREEN)])
    part = db.draft_of(conn, basil)
    assert sketch.of(part["id"]) is None
    assert needed.of(conn, part)["groups"][0]["things"][0]["name"] == "Board"
    call(conn, "write_part_source", project_id=basil, part_name="case", source="from nurb import *\n\n\n@part\ndef case(width=20.0):\n    return Box(width, width, width)\n")
    wrong, _ = call(conn, "show_things_needed", project_id=basil, part_name="case", things=[thing("Board")])
    assert "has a design already" in wrong


def test_a_face_that_covers_its_own_pins_is_said(conn, basil):
    face = {**SCREEN, "pieces": [*SCREEN["pieces"], {"piece": "screen", "at": [1, 1], "size": [25, 16]}]}
    _, said = call(conn, "show_things_needed", project_id=basil, things=[thing("Board", face=face)])
    assert any("in the same place" in one for one in said["faces_to_fix"])


def test_a_resistor_has_the_stripes_of_its_ohms():
    """It was drawn as loose wires, and nobody found theirs in the drawer by that."""
    black, brown, red, orange, yellow, _, _, violet, *_ = part_pictures.STRIPES
    assert part_pictures.stripes("330 ohm resistor") == (orange, orange, brown) and part_pictures.stripes("Resistor, 4.7 kΩ") == (yellow, violet, red)
    assert part_pictures.stripes("Resistor 10k ohm") == (brown, black, orange) and part_pictures.stripes("Kit resistors") == ()
    for name in ("330 ohm resistor", "Kit resistors"):
        assert needed.picture({"name": name, "note": "", "where": "get", "drawing": "wires"}).startswith(b"\x89PNG")


def test_every_drawing_an_agent_can_name_is_drawn_whole_in_light_and_dark():
    tool = next(t for t in mcp_server.TOOLS if t.name == needed.TOOL)
    assert tool.input_schema["properties"]["things"]["items"]["properties"]["drawing"]["enum"] == list(part_pictures.DRAWN)
    boards = [part_pictures.board(part_face.clean(SCREEN)), *(part_pictures.board(electronics.known(one).record["face"]) for one in known_parts.names() if "face" in electronics.known(one).record)]
    several = [part_pictures.named(name) for name in ("3 AA batteries", "Battery holder for 4 AA", "Holder for 2 AAA batteries", "Screw terminal, 3 pins", "JST connector, 4 pins", "White LED", "USB-C to USB-C cable", "Micro USB cable", "Small flat screwdriver")] + [part_pictures.named("Small screws", n) for n in (1, 2, 3, 4)] + [part_pictures.named("Jumper wires", n) for n in (1, 3)]
    for one in [*(part_pictures.drawn(kind, "Resistor, 330 ohm") for kind in part_pictures.DRAWN), *boards, *several]:
        width, height = one.size
        assert width <= part_pictures.WIDE + 4 and height <= part_pictures.HIGH + 4
        for dark in (False, True):
            left, top, right, bottom = Image.fromarray(one.pixels(width, height, dark)).getchannel("A").getbbox()
            assert left > 0 and top > 0 and right < 2 * width and bottom < 2 * height, one.kind  # cut off at no side


def test_what_is_longer_is_never_drawn_smaller():
    """At one scale a nut is a dot beside a soldering iron, and at no scale they would be the same. So the order stays, and the steps are gentle."""
    sizes = [max(part_pictures.Picture((0, 0, long, long / 4), None).size) for long in (5, 10, 20, 50, 100, 200)]
    assert sizes == sorted(sizes) and sizes[-1] < 2.3 * sizes[0]


def test_a_thing_nobody_has_a_picture_of_has_only_its_name(conn, basil):
    """Never a box with its name on it: that sends nobody to the right drawer."""
    loader = {"size": [40, 23], "color": "plain", "thick": 8, "pieces": [{"piece": "word", "at": [20, 11.5], "says": "Loader", "high": 3.4, "turned": True}]}
    half = {"size": [20, 12], "color": "green", "pieces": [{"piece": "shield", "at": [7, 1], "size": [12, 10]}]}
    call(conn, "show_things_needed", project_id=basil, things=[thing("Program loader", face=loader), thing("Radio module", face=half), thing("Vibration motor"), thing("Screen", face=SCREEN | {"pieces": [*SCREEN["pieces"], {"piece": "screen", "at": [1, 8], "size": [25, 16]}]})])
    [group] = shown(conn, basil)["groups"]
    assert ["url" in one for one in group["things"]] == [False, False, False, True]


def test_the_parts_nurb_knows_are_never_a_body_with_a_word():
    for part in known_parts.names():
        one = {"name": "x", "note": "", "known": part, **({"face": face} if (face := electronics.known(part).record.get("face")) else {})}
        wires = any(piece["piece"] == "lead" for piece in (face or {}).get("pieces", ()))
        assert part in part_pictures.KNOWN or not face or part_pictures.tells(face) or wires, part
        assert needed.shown(one), part


def test_a_page_that_asks_for_all_the_pictures_at_once_gets_them():
    from concurrent.futures import ThreadPoolExecutor

    rows = [thing(name, drawing=name) for name in part_pictures.DRAWN] * 2
    with ThreadPoolExecutor(8) as pool:
        assert all(png.startswith(b"\x89PNG") for png in pool.map(needed.picture, rows))


def test_a_board_sold_by_a_name_alone_can_be_kept(conn, basil):
    _, kept = call(conn, "save_hardware", project_id=basil, kind="electronics", size="Bonsai Buckaroo")
    _, kept = call(conn, "save_hardware", project_id=basil, kind="pump", size="3 V pump")
    assert [row["name"] for row in kept["hardware"]] == ["Bonsai Buckaroo", "3 V pump"]
    assert "short size or model" in call(conn, "save_hardware", project_id=basil, kind="sensor", size="moisture")[0]


def test_what_they_have_is_said_of_the_thing_itself(conn, basil):
    db.add_message(conn, basil, "user", "I have a glass", {})
    assert "has to name this thing" in call(conn, "show_things_needed", project_id=basil, things=[thing("3 V pump", "have", known_from="glass")])[0]


@pytest.mark.parametrize("name, ok", [("(USB) cable", True), ("...", False)])
def test_a_name_can_never_break_the_page(conn, basil, name, ok):
    wrong, _ = call(conn, "show_things_needed", project_id=basil, things=[thing(name)])
    assert (wrong is None) == ok
    assert bool(shown(conn, basil)) == ok


def test_the_agent_that_designs_reads_the_list_that_was_shown(conn, basil):
    """It is often another conversation than the one that chose the parts, and once it took another sensor."""
    assert "things_shown" not in call(conn, "get_project", project_id=basil)[1]
    assert call(conn, "show_things_needed", project_id=basil, things=[thing("Raspberry Pi Pico H"), thing("Drinking glass", "house")])[0] is None
    _, seen = call(conn, "get_project", project_id=basil)
    assert seen["things_shown"] == ["Raspberry Pi Pico H (What it does), to get", "Drinking glass (What it does), in every house"] and "exactly these" in seen["things_note"]


def test_a_cable_is_never_drawn_as_loose_wires(conn, basil):
    for name, drawing in (("Adafruit 3894 cable", "plug_to_sockets"), ("3 jumper wires", "jumper_wires"), ("Hook-up wire, red", "wires")):
        assert needed.checked([thing(name, drawing="wires")], [], False, [])[0][0]["drawing"] == drawing


def test_the_first_list_is_held_against_the_design():
    first = [{"name": name, "note": note, "where": "get"} for name, note in (
        ("SparkFun Qwiic Buzzer BOB-24474", "Sounds the reminder"), ("Raspberry Pi Pico H", "Pins attached"), ("STEMMA QT cable, 100 mm", "For the buzzer"), ("Soft tube, 6 mm inside", "From the pump"),
        ("12 screws, M2.5 × 10 mm", "Close the case"), ("Double-sided mounting tape", "Holds the case"), ("USB-A to Micro USB data cable", "Power"), ("USB phone charger", "2.4 A or more"), ("Drinking glass", "For the water"))]
    rows = [("Buzzer, SparkFun Qwiic Buzzer (BOB-24474)", 1), ("Raspberry Pi Pico H, with its pins already on", 1), ("Small 4-pin cable, Qwiic or STEMMA QT, 300 mm (Adafruit 5384)", 1), ("Soft tube, 6 mm inside, 50 cm", 1),
            ("M2.5 × 10 mm socket-head screw", 6), ("USB charger, 2.4 A or more, and a micro USB data cable", 1), ("Magnetic door switch, SparkFun (COM-13247)", 1)]
    stats = {"making": {"rows": [{"how": "bought", "name": name, "count": count} for name, count in rows]}, "_circuit": {"looks": {"shown": ["A drinking glass"]}}}
    found = needed.changes(first, stats)
    assert found["only_on_the_first_list"] == ["Double-sided mounting tape"] and found["only_in_the_design"] == ["Magnetic door switch, SparkFun (COM-13247)"]
    cable, screws = found["different"]  # and not the tube, whose length the first list left open
    assert "100 mm" in cable and "300 mm" in cable and "takes 6, not 12" in screws


def test_one_thing_under_two_names_is_still_one():
    """The agent said "Beeper" for the part whose design says "Buzzer", and drew eight batteries as one pack."""
    first = [{"name": "Beeper", "note": "The alarm", "where": "get", "known": "beeper"}, {"name": "8 AA batteries, alkaline", "note": "All new", "where": "get"}]
    rows = lambda many: {"making": {"rows": [{"how": "bought", "name": electronics.known("beeper").record["name"], "count": 1}, {"how": "bought", "name": many, "count": 1}]}}  # noqa: E731
    assert needed.changes(first, rows("8 AA batteries, alkaline")) is None
    assert needed.changes(first, rows("6 AA batteries, alkaline"))["different"] == ["8 AA batteries, alkaline: the design takes 6, not 8"]


def test_what_they_said_they_have_is_not_on_the_list_to_buy():
    """Somebody who started from their own Uno was told to buy one, under the name the design has for it."""
    first = [{"name": "Arduino Uno", "note": "Yours", "where": "have", "known": "uno"}, {"name": "Soil moisture sensor", "note": "", "where": "get", "known": "soil"}]
    rows = [{"how": "bought", "name": electronics.known(one).record["name"], "count": 1} for one in ("uno", "soil")] + [{"how": "bought", "name": "Double-sided tape", "count": 2}]
    assert [row.get("have") for row in needed.theirs(first, rows)] == [True, None, None]


def test_the_agent_hears_of_it_with_the_build(conn, basil, monkeypatch):
    call(conn, "show_things_needed", project_id=basil, things=[thing("Double-sided tape")])
    monkeypatch.setattr(mcp_server.circuit, "of_part", lambda *_: {"findings": []})
    monkeypatch.setattr(mcp_server.circuit, "brief", lambda *_: {"findings": []})
    said = mcp_server._wiring(conn, db.draft_of(conn, basil), {"making": {"rows": [{"how": "bought", "name": "Buzzer", "count": 1}]}})
    assert said["list_changed"]["only_on_the_first_list"] == ["Double-sided tape"] and "plainly" in said["list_changed"]["note"]


def test_the_rows_of_sockets_a_board_needs_are_never_not_needed():
    """"10 rows of 20 sockets" of the first list are the "Female header, 1 × 20" of the design. nurb said that they had no
    place in it, the agent declared them not needed any more, and the page repeated it beside the list that has them."""
    names = [footprints.SOCKETS, "Pin header, 1 × 40, 2.54 mm", "Circuit board, 60 × 47 mm"]
    for one in ("10 rows of 20 sockets", "2 rows of 20 sockets", "1 strip of 40 pins"):
        assert any(needed._alike({"name": one, "note": ""}, name) for name in names)
    left = [{"name": "10 rows of 20 sockets", "why": "In the board."}, {"name": "Kit buzzer, 12 mm", "why": "The light is enough."}]
    assert needed.not_needed({"left_out": left}, names) == left[1:]


def test_nothing_is_said_when_the_design_keeps_to_the_list_or_has_none():
    first = [{"name": "Small screws", "note": "The design says which ones", "where": "get"}, {"name": "Double-sided tape", "note": "Holds it", "where": "get"}]
    rows = [{"how": "bought", "name": "M3 × 8 mm screw", "count": 4}, {"how": "bought", "name": "M2.3 × 8 mm self-tapping screw, pan head", "count": 2}, {"how": "bought", "name": "Double-sided tape", "count": 2}]
    assert needed.changes(first, {"making": {"rows": rows}}) is None and needed.changes(first, {}) is None


def test_a_small_cable_is_one_that_nurb_knows_or_has_no_length():
    show = lambda name, **more: needed.checked([{"name": name, "note": "To the sensor", "where": "get", **more}], [], False, [])  # noqa: E731
    for wrong in ("2 Qwiic to Qwiic cables, 100 mm each", "STEMMA QT cable, 100 mm"):
        with pytest.raises(needed.Refused, match="300 mm .Adafruit 5384. or .*500 mm"):
            show(wrong)
    for right in ("STEMMA QT cable", "Small cable, 300 mm", "Flexible Qwiic cable, 500 mm", "Qwiic to female sockets cable, 150 mm", "Outdoor two-wire cable, 30 m"):
        show(right)


def test_both_lists_draw_a_thing_the_same_way():
    """What has no face has nurb's own drawing by its name, and never a gray box with words where Assemble has a picture."""
    from nurb.electronics import known

    for name in ("driver_cable", "charger", "cable", "cable_to_sockets", "servo_cable"):
        [thing], _ = needed.checked([{"name": known(name).record["name"][:40], "note": "x", "where": "get", "known": name}], [], False, [])
        assert needed.shown(thing).kind == needed.Named(known(name).record["name"]).what.kind, name


def test_what_the_design_lost_is_open_until_it_is_there_or_the_design_says_why(conn, basil):
    from nurb import next_steps

    call(conn, "show_things_needed", project_id=basil, things=[thing("Round magnets, 10 x 3 mm"), thing("Buzzer")])
    part, record = db.draft_of(conn, basil), {"looks": {"shown": [], "plain": False}}
    stats = {"making": {"rows": [{"how": "bought", "name": "Buzzer", "count": 1}]}, "_circuit": record}
    [lost] = needed.lost(conn, part, stats, record)
    assert lost["rule"] == "list_lost" and "Round magnets" in lost["plain"]
    [fix] = next_steps._on_the_way({"name": "bell", "title": "Bell"}, next_steps.journey({"programs": [], "findings": [lost]}, False), False)
    assert fix["id"] == "fix"
    assert needed.lost(conn, part, stats, {**record, "left_out": [{"name": "Round magnets", "why": "It stands by itself."}]}) == []
    stats["making"]["rows"].append({"how": "bought", "name": "Round magnet, 10 x 3 mm", "count": 4})
    assert needed.lost(conn, part, stats, record) == []


def test_a_list_for_a_later_wish_says_nothing_of_an_older_design(conn, basil):
    call(conn, "show_things_needed", project_id=basil, things=[thing("Tape")])
    old = db.draft_of(conn, basil)
    assert [one["name"] for one in needed.list_of(conn, old)] == ["Tape"]
    assert needed.list_of(conn, {**old, "id": "another", "created_at": "2020-01-01"}) is None
    assert [one["name"] for one in needed.list_of(conn, {**old, "id": "another", "created_at": "2099-01-01"})] == ["Tape"]


def reads(**prices):
    """What the pages of these parts say today."""
    for name, amount in prices.items():
        page = known_parts.PAGES.get(name) or f"https://www.adafruit.com/product/{name.removeprefix('n')}"
        products.change(page, name=name, price={"amount": amount, "currency": "USD", "for": 1, "stock": "in"}, read=time.time())


def test_the_total_is_under_the_list_with_what_it_leaves_out_and_the_computer():
    reads(pico=5, co2=49.95, cable=1.25, n592=2.95, n3284=1.5)
    things = [thing("Raspberry Pi Pico H", known="pico"), thing("CO2 sensor, Adafruit SCD-41", known="co2"), {**thing("2 small cables"), "known": "cable"}, thing("USB-A to Micro USB data cable, 1 m"), thing("Small screws"), thing("Double-sided tape"), thing("USB charger", "house")]
    rows, _ = needed.checked(things, [], False, [])
    wait, computer, cost = needed.words(rows)  # the sum is last, because it comes later than the others and nothing may move then
    assert cost == "About $62 to buy, without shipping and the screws. Prices from today. Not counted: Double-sided tape."  # 5.00 + 49.95 + 2 x 1.25 + 2.95 + 1.50 for the screwdriver
    assert "computer with a USB port, once" in computer and "carry data" in computer
    assert wait.startswith("Wait with the screws") and rows[4]["note"] == "Wait: the design says which ones"
    assert needed.words([{**thing("Hook"), "note": "x"}]) == [], "what nobody has a price for needs no line"


def test_only_a_board_with_a_micro_usb_plug_asks_for_that_cable():
    assert "micro USB cable" in needed.words([thing("Raspberry Pi Pico H", known="pico")])[0]
    said = needed.words([{**thing("Feather RP2040", "have"), "known": "adafruit_feather_rp2040"}])[-1]
    assert "computer with a USB port" in said and "micro" not in said

@pytest.mark.parametrize("name, waits", [("Small outdoor screws", True), ("M4 and M5 screws", True), ("Magnetic door switch, 3 screws", False), ("Round socket with 2 screws", False), ("Screw board for a Pico", False), ("Small Phillips screwdriver", False)])
def test_only_screws_themselves_wait_for_the_design(name, waits):
    assert any("Wait with the screws" in line for line in needed.words([thing(name)])) == waits


def test_the_parts_of_the_plant_all_have_a_price():
    """The chat said $24 and the list $22, because only the guide knew what jumper wires cost. They come 20 in a pack."""
    names = {"pico": "Raspberry Pi Pico H", "soil": "Soil sensor", "pump": "Submersible pump with tube", "driver": "Motor driver", "driver_cable": "Cable for the motor driver", None: "3 jumper wires, pin to socket"}
    rows, _ = needed.checked([*({**thing(name), **({"known": part} if part else {})} for part, name in names.items()), thing("Micro USB data cable")], [], False, [])
    reads(pico=5, soil=5.9, pump=2.9, driver=3.95, driver_cable=1.25, n1954=1.95, n592=2.95)
    assert needed.words(rows)[-1] == "About $24 to buy, without shipping. Prices from today."


def test_a_counted_thing_is_drawn_as_often_as_the_list_says():
    wide = lambda name, many: needed.Named(name, many).what.w  # noqa: E731
    assert wide("Small screws that came with the servo", 1) < wide("Small screws", 3) < wide("Small screws", 4) == wide("Small screws", None) and wide("Small screws", 14) == wide("Small screws", 1)
    assert needed.Named("Servo arms that came with the servo", 3).pixels(200, 150)[..., 3].any()


def test_a_part_is_recognized_by_the_number_a_shop_has_it_under():
    rows, _ = needed.checked([{**thing("Qwiic to female sockets CAB-17261")}, {**thing("Pico terminal board, Adafruit 5907")}, thing("USB-A phone charger", "house")], [], False, [])
    assert [row.get("known") for row in rows] == ["cable_to_sockets", "screws", None, None], "and the screwdriver for it"
    names = ("Raspberry Pi Pico H", "Raspberry Pi Pico WH", "2 STEMMA QT cables", "Small 4-pin cable", "Screw board for the Pico", "Qwiic cable to sockets", "Adafruit SCD-41 CO₂ sensor", "Shoelaces")
    assert [needed.checked([thing(name)], [], False, [])[0][0].get("known") for name in names] == ["pico", "pico_w", "cable", "cable", None, None, "co2", None]
    assert needed.shown(rows[0]).kind == "plug_to_sockets_4" and rows[1]["face"]["name"] == "Screw board" and needed.shown(rows[2]).kind == "charger"


@pytest.mark.parametrize("name, like", [
    ("Cable, small plug to sockets", "Cable with four sockets"), ("Qwiic to female jumper cable", "Cable with four sockets"), ("Qwiic cable to sockets", "Cable with four sockets"),
    ("STEMMA QT cable to male pins", "Cable with four pins"), ("Second small cable, 300 mm", "Small 4-pin cable"), ("Small plug cable", "Small 4-pin cable"), ("2 small cables, 300 mm", "Small 4-pin cable"),
])
def test_a_cable_with_the_small_plug_has_four_wires_whatever_it_is_called(name, like):
    seen = part_pictures.named(name).kind
    assert seen == part_pictures.named(like).kind != "plug_to_sockets"
    assert part_pictures.named("Cable, three sockets to a small plug").kind == "plug_to_sockets"


def test_an_animals_food_takes_the_clock():
    board, said = thing("Raspberry Pi Pico H", known="pico"), ["I want something that feeds my cat at noon"]
    with pytest.raises(needed.Refused, match="forgets the time"):
        needed.checked([board], said, False, [])
    needed.checked([board, thing("Clock", known="clock"), thing("Coin battery CR1220")], said, False, [])
    needed.checked([board], ["A light that comes on at night"], False, [])


def test_a_piece_of_the_design_is_not_asked_for_the_whole_list_nor_for_power(conn, basil, monkeypatch):
    from nurb import circuit, reach, serve

    call(conn, "show_things_needed", project_id=basil, things=[thing("Tape"), thing("Buzzer"), thing("Motion sensor")])
    whole = db.draft_of(conn, basil)
    wrong = {"rule": "no_power", "severity": "fail", "plain": "The lights get no power.", "where": []}
    monkeypatch.setattr(circuit, "told", lambda *_: {"findings": [wrong], "programs": []})
    monkeypatch.setattr(circuit, "problems", lambda _: [wrong])
    monkeypatch.setattr(reach, "looked", lambda *_: [])
    stats = {"making": {"rows": [{"how": "bought", "name": name, "count": 1} for name in ("Buzzer", "Motion sensor")]}, "_circuit": {"looks": {"shown": [], "plain": False}, "devices": {}, "joins": [], "programs": {}}}
    assert [f["rule"] for f in circuit.of_part(conn, whole, stats)["findings"]] == ["no_power", "list_lost"] and serve._wrong_wires(conn, whole, {}) == [wrong]
    monkeypatch.setattr(circuit, "is_piece", lambda *_: True)
    assert circuit.of_part(conn, whole, stats)["findings"] == [] and serve._wrong_wires(conn, whole, {}) == []
    monkeypatch.setattr(circuit, "is_piece", lambda *_: False)
    stats["making"]["rows"].pop()
    assert [f["rule"] for f in circuit.of_part(conn, whole, stats)["findings"]] == ["no_power"], "it is only begun"


def test_the_line_below_a_name_and_the_agents_pick_never_change_what_it_is():
    """A resistor that "limits what the LED draws" was a gray box, and solder was four colored wires, because the agent has no word for solder."""
    draws = lambda one: (found := needed.shown(needed.checked([one], [], False, [])[0][0])) and found.kind  # noqa: E731
    assert draws({**thing("Resistor, 220 ohm"), "note": "Limits what the LED draws"}) == "resistor"
    for more in ({}, {"drawing": "hookup_wire"}, {"face": SCREEN}):
        assert draws(thing("Solder, 0.8 mm, with a rosin core", **more)) == "solder"
    assert draws(thing("Litze, rot", drawing="hookup_wire")) == "hookup_wire", "nurb reads English names, and the agent others"
    assert draws(thing("Zip ties", drawing="hookup_wire")) == "zip_ties"


@pytest.mark.parametrize("name, note", [
    ("Ceramic capacitor, 100 nF", ""), ("Resistor, 100 ohm", ""), ("100Ω resistor", ""), ("Resistor, 130 ohm", "For the LED"), ("Resistor, 711 ohm", ""), ("Warm white LED strip, 4500 K", ""), ("Gear, 1:100", ""), ("Perfboard, 400 holes", ""), ("Zip ties, 100 pieces", ""), ("Power supply", "326 mA"),
    ("Coin battery", "For the clock, Adafruit 5189"), ("Cable for the sensor SEN-17374", ""), ("Board with an RP2350", ""), ("Resistor, 4566", ""),
])
def test_a_value_is_never_read_as_the_number_of_a_part(name, note):
    """"100 nF" was taken for the 100 of "Small metal gear motor, 1:100", and the capacitor was kept as that motor, with its price."""
    from nurb import on_hand

    assert needed._numbered({"name": name, "note": note, "where": "get"}) is None and on_hand.known_as(name) is None


@pytest.mark.parametrize("name, note, part", [
    ("Motion sensor", "SparkFun SEN-17374", "motion"), ("Adafruit 4566", "", "air"), ("Gear motor, 1:100 (4639)", "", "gear_motor"), ("DC motor, 130 size", "", "motor"), ("Breadboard, 400 points", "", "breadboard_alone"), ("Soil sensor, SEN0193", "", "soil"), ("Shake sensor", "Adafruit 2809", "shaking"),
])
def test_a_number_that_is_a_shops_still_says_which_part_it_is(name, note, part):
    assert needed._numbered({"name": name, "note": note, "where": "get"}) == part


def test_a_list_that_was_kept_wrongly_is_right_the_next_time_it_is_shown(conn, basil):
    """Nothing is written again: every picture, sum and comparison reads the list through the same door."""
    call(conn, "show_things_needed", project_id=basil, things=[thing("Ceramic capacitor, 100 nF"), thing("Gear motor, 1:100", drawing="gear_motor"), thing("PIR eye")])
    part = db.draft_of(conn, basil)
    before = needed.of(conn, part)["groups"][0]["things"]
    motor = electronics.known("gear_motor").record["face"]
    message, things = needed.latest(conn, part)
    kept = [{**things[0], "known": "gear_motor", "face": motor}, {**things[1], "known": "gear_motor", "face": motor}, {**things[2], "known": "motion", "note": "SparkFun SEN-17374"}]
    conn.execute("UPDATE messages SET payload = json_set(payload, '$.things', json(?)) WHERE id = ?", (json.dumps(kept), message))
    for read in (needed.latest(conn, part)[1], needed.last_shown(conn, basil), needed.list_of(conn, part)):
        assert [one.get("known") for one in read] == [None, "gear_motor", "motion"] and "face" not in read[0]
    after = needed.of(conn, part)["groups"][0]["things"]
    assert after[0]["url"] == before[0]["url"] and after[1]["url"] != before[1]["url"], "the app keeps a picture for a year under its address"


def test_two_parts_of_the_same_value_are_not_the_same_part():
    first = [thing("Ceramic capacitor, 100 nF"), thing("Resistor, 100 ohm"), thing("Resistor, 220 ohm")]
    assert needed._alike(first[0], "Small metal gear motor for a wheel, 6 V, 1:100 (4639)") == 0 and needed._alike(first[0], "100 ohm resistor") == 0
    assert needed._alike(first[1], "100 ohm resistor") > needed._alike(first[2], "100 ohm resistor") > 0


def test_assemble_shows_the_same_drawing_and_no_screw_as_big_as_a_charger():
    for name in ("Submersible pump, 3 V (4546)", "Soft tube, 6 mm inside, 30 cm", "Small 5 V fan, 30 mm (3368)", "Holder for 4 AA batteries with a lid and a switch, Pololu 1159"):
        assert needed.Named(name).rather, name
    assert not needed.Named("M3 × 8 mm screw").rather, "a design has the very screw"
    high = lambda name: (rows := needed.Named(name).pixels(150, 84)[..., 3].any(axis=1).nonzero()[0])[-1] - rows[0]  # noqa: E731
    assert high("M3 × 8 mm screw") < 0.9 * high("USB charger")


@pytest.mark.parametrize("name, there", [("Seeed XIAO ESP32C3", True), ("XIAO ESP32C3", True), ("Seeed XIAO", False), ("Case for Seeed XIAO ESP32C3", False), ("Bluetooth module MS50SFB1", False)])
def test_a_board_nurb_knows_is_drawn_by_its_name_alone(name, there):
    """The agent wrote only the name, and the board stood there with an empty place until a shop's photo came, which never did."""
    assert (needed.shown(thing(name)) is not None) == there


@pytest.mark.parametrize("name, note, ends", [("Jumper wires", "Socket to socket", ("socket", "socket")), ("Female-female jumper wires", "", ("socket", "socket")), ("Jumper wires", "Pin to socket", ("pin", "socket")), ("Jumper wires", "For the sensor", ("pin", "pin"))])
def test_the_line_below_says_what_is_at_the_ends_of_a_wire(name, note, ends):
    assert part_pictures._ends(f"{name}, {note}") == ends
    assert part_pictures.named(name, below=note).kind == "jumper_wires" and part_pictures.named("Resistor", below="Socket to socket").kind == "resistor"
