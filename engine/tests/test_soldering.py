"""Soldered joints: in every design, until the person says otherwise, checked as strictly as a plug, with what they use up on the list and what the hands do in the steps."""

import pytest
from test_circuit import HERE, table
from test_electronics import build, project

from nurb import circuit, footprints, inside, known_parts, needed, owned, part_face, phone_steps, wiring_words
from nurb.known_parts import known
from nurb.electronics import back, component, ground, io, need, pad, supply
from nurb.wiring_steps import Table

@pytest.mark.parametrize("said, solders", [
    ([], True), (["I want my basil to water itself"], True), (["I can solder"], True), (["I don't mind soldering"], True), (["why no soldering?"], True), (["Do I have to solder this?"], True), (["What is a breadboard?"], True),
    (["Should I use a breadboard?"], True), (["Not on a breadboard, please"], True), (["Take it off the breadboard and make it nice"], True), (["a box for my breadboards"], True),
    (["no soldering, please"], False), (["Can you make it without soldering?"], False), (["I don’t want to solder"], False), (["I have no soldering iron"], False),
    (["Put it on a breadboard"], False), (["I just want to try it out"], False), (["on a breadboard", "I have a soldering iron too"], False), (["I'm just trying to keep my basil alive"], True), (["I want to try a new color"], True), (["Can you do that with a breadboard first?"], False), (["breadboard please"], False), (["I'd rather use a small breadboard."], False),
    (["on a breadboard", "looks good, make it blue"], False), (["on a breadboard", "It works! Now solder it"], True), (["I can solder", "but this time no soldering"], False),
])
def test_it_is_soldered_until_they_say_otherwise(said, solders):
    assert owned.solders(said) is solders


def test_an_iron_is_no_tool_to_add_and_one_that_is_saved_does_no_harm(tmp_path, monkeypatch):
    """Test builds had it as a tile. It stays there like anything somebody typed, and nothing goes by it."""
    from nurb import mcp_server

    assert not any("solder" in tool["name"].lower() for tool in owned.common())
    monkeypatch.setattr(owned, "_file", lambda: tmp_path / "workshop.json")
    (tmp_path / "workshop.json").write_text('{"tools": [{"name": "Soldering iron"}, {"name": "Drill"}], "materials": [], "asked": true}')
    have = owned.read()
    assert [row["name"] for row in have["tools"]] == ["Soldering iron", "Drill"]
    assert "soldering" not in mcp_server._can_use(have) and "no_solder" in mcp_server._can_use(have, said=["on a breadboard, please"])["soldering"]
    assert [row["name"] for row in owned.add([], [], ["Soldering iron"])["tools"]] == ["Drill"]


def joined(a, b, solder=True):
    one, other = (component("Thing", {"1": pad(end=end)}, HERE) for end in (a, b))
    record = table({"a": one, "b": other}, ["a.1 > b.1"])
    if solder:
        record["joins"][0]["solder"] = True
    return record


def said(record, solders):
    return [f["rule"] for f in circuit.check(record, solders=solders)["findings"]]


@pytest.mark.parametrize("a, b", [("bare", "bare"), ("bare", "pin"), ("hole", "bare"), ("hole", "hole"), ("pin", "pin")])
def test_what_takes_solder(a, b):
    assert said(joined(a, b), True) == [] and said(joined(a, b), False) == ["needs_soldering"]
    assert said(joined(b, a), True) == []


@pytest.mark.parametrize("a, b", [("bare", "clamp"), ("bare", "qt"), ("usb-c", "usb-c"), ("screw", "hole")])
def test_what_would_melt_is_refused_with_an_iron_too(a, b):
    assert "wont_fit" in said(joined(a, b), True)


@pytest.mark.parametrize("solders", [True, False])
def test_ends_that_are_only_twisted_stay_refused(solders):
    assert said(joined("bare", "bare", solder=False), solders) == ["wont_fit"]


def test_nothing_else_is_let_through():
    five = component("Five", {"+": supply(5.0, gives=9000, end="hole"), "-": ground(end="hole")}, HERE)
    record = table({"a": five}, ["a.+ > a.-"])
    assert said(record, True) == ["short"]
    heavy = component("Heavy", {"+": need(5.0, takes=4000, end="hole"), "-": ground(end="hole")}, HERE)
    record = table({"a": five, "b": heavy}, ["a.+ > b.+", "a.- > b.-"])
    assert "thin_wire" in said(record, True) and "thin_wire" in said(record, False)
    assert said(table({"a": five, "b": component("Light", {"+": need(5.0, takes=3000, end="hole"), "-": ground(end="hole")}, HERE)}, ["a.+ > b.+", "a.- > b.-"]), True) == []
    two = component("Two", {"1": pad(end="hole"), "2": pad(end="hole")}, HERE)
    assert "pin_full" not in said(table({"a": two, "b": two}, ["a.1 > b.1", "a.1 > b.2"]), True)


BOARD = component("Small board", {"3V": supply(3.3, gives=300, fed=["USB"], end="hole"), "GND": ground(end="hole"), "D4": io(3.3, code="board.GP4", end="hole"), "USB": need(5.0, end="usb-c")}, HERE)
LAMP = component("Lamp", {"+": need(3.3, takes=20, end="hole"), "-": back(end="hole")}, HERE)
PUMP = component("Pump", {"red": need(3.3, takes=20, end="bare"), "black": back(end="bare")}, HERE, face={"size": [20, 20], "color": "gray", "pieces": [{"piece": "lead", "names": ["red", "black"], "at": [0, 10], "side": "left"}]})


def test_what_it_uses_up_is_on_the_list():
    record = table({"board": BOARD, "lamp": LAMP}, ["board.3V > lamp.+", "board.GND > lamp.-"])
    record["joins"][1]["color"] = "black"
    assert circuit.jumpers(record) == {f"{circuit.HOOKUP}, red": 1, f"{circuit.HOOKUP}, black": 1, circuit.SOLDER: 1}
    record["joins"][0]["long"] = 120
    assert f"{circuit.HOOKUP}, red, 15 cm" in circuit.jumpers(record)
    splice = joined("bare", "bare")
    assert circuit.jumpers(splice) == {circuit.SOLDER: 1, circuit.SHRINK: 1}  # both bring their own wire
    assert circuit.jumpers(table({"board": BOARD, "pump": PUMP}, ["pump.red > board.3V"])) == {circuit.SOLDER: 1}


def test_a_design_without_solder_has_none_of_it():
    for a, b in (("pin", "socket"), ("bare", "clamp"), ("pin", "pin")):
        record = joined(a, b, solder=False)
        assert circuit.supplies(record) == {} and inside.lengths(record, b"") == {}


def pins(names, x, y):
    return {"piece": "pins", "names": names, "from": [x, y], "to": [x, y + 2.54 * (len(names) - 1)]}


def face(name, size, *pieces, color="navy"):
    return {"name": name, "size": size, "color": color, "pieces": list(pieces)}


def hole(does, *said, **more):
    return does(*said, end="hole", **more)


FEATHER = component("Board", {
    "USB C": need(5.0, end="usb-c"), "3.3V": hole(supply, 3.3, gives=500, fed=["USB C"]), "GND": hole(ground, count=3), "SCL": hole(io, 3.3, code="board.SCL"), "SDA": hole(io, 3.3, code="board.SDA"), "D5": hole(io, 3.3, code="board.D5"),
}, HERE, runs="adafruit_feather_rp2040", face=face("board", [23, 51], pins(["RST", "3.3V", "GND", "GND", "A0"], 1.6, 6.2), pins(["GND", "D5", "SCL", "SDA"], 21.4, 30), color="black"))
SCREEN = component("Screen", {"VCC": hole(need, 3.3, takes=30), "GND": hole(ground), "SCL": hole(io, 3.3), "SDA": hole(io, 3.3)}, HERE, face=face("screen", [27, 27], pins(["VCC", "GND", "SCL", "SDA"], 1.7, 9.7)))
BUTTON = component("Button", {"A": hole(pad), "B": hole(ground)}, HERE, face=face("button", [14, 14], pins(["A", "B"], 1.7, 5.7), color="green"))
AMP = component("Amplifier", {"OUT+": pad(end="bare"), "OUT-": pad(end="bare")}, HERE, face=face("amplifier", [20, 18], {"piece": "lead", "names": ["OUT+", "OUT-"], "at": [20, 9], "side": "right", "around": "none"}))
SPEAKER = component("Speaker", {"red": pad(end="bare"), "black": pad(end="bare")}, HERE, face=face("speaker", [30, 30], {"piece": "lead", "names": ["red", "black"], "at": [0, 15], "side": "left", "around": "none"}))


def clock(board=FEATHER):
    joins = ["b.3.3V > s.VCC", "b.GND > s.GND", "b.SCL > s.SCL", "b.SDA > s.SDA", "b.D5 > k.A", "b.GND > k.B", "l.red > a.OUT+", "l.black > a.OUT-"]
    record = table({"b": board, "s": SCREEN, "k": BUTTON, "a": AMP, "l": SPEAKER}, joins)
    for join, color in zip(record["joins"], ("red", "black", "yellow", "blue", "green", "black", "red", "black")):
        join.update(color=color, **({"solder": True} if join["pairs"][0][0][0] == "l" else {"long": 120}))
    return record


def test_wires_go_in_two_at_a_time_and_the_boards_are_turned_once_for_each_part():
    steps = Table(clock()).before({})
    assert [step["text"] for step in steps] == [
        "Cut six wires.", "Red and black wires: board to screen.", "Yellow and blue wires: board to screen.", "How one joint is made.", "Turn both boards over and solder the 4 wires.",
        "Green wire: from D5 on the board into A on the button.", "Black wire: from GND on the board into B on the button.", "Turn both boards over and solder the 2 wires.", "Join the speaker’s two wires to the amplifier’s.",
    ]
    assert [step.get("wires") for step in steps] == [[], [1, 2], [3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [5], [6], [5, 6], [7, 8]]
    assert [step["joints"] for step in steps if "joints" in step] == [8, 4]  # both ends of each wire
    assert "eight times" in steps[3]["more"]
    # Said once for the wires of each part, before the first of them is in somebody's hand.
    assert [step["more"].startswith("Pull the USB cable out first.") for step in steps] == [False, True, False, False, False, True, False, False, True]
    assert steps[0]["tools"] == ["Wire cutter", "Wire stripper"] and steps[3]["use"] == "Soldering iron, solder, wire cutter"
    assert steps[-1]["more"].index("Red to red, black to black") < steps[-1]["more"].index("tubes")


def test_a_wire_keeps_its_hole_on_every_picture():
    """A board has several GND, and the picture of one part once chose another one than the rest."""
    made = Table(clock())
    ends = {n: (wires[0].tail, wires[0].head) for n, wires in made.map.wires.items()}
    every = [end for both in ends.values() for end in both]
    assert len(set(every)) == len(every)  # one hole, one wire
    for steps, holes in made.batches:
        numbers = [n for some in steps for n in some]
        if holes:
            part, here, before, _ = made._part(numbers)
            assert {n: (part.wires[here[n]][0].tail, part.wires[here[n]][0].head) for n in numbers} == {n: ends[n] for n in numbers}
            assert not set(before) & {end for n in numbers for end in ends[n]}


def test_two_of_one_color_never_go_in_together():
    record = clock()
    record["joins"][1]["color"] = "red"
    assert [step["wires"] for step in Table(record).before({}) if "wire" in step][:3] == [[1], [2], [3, 4]]


def test_a_pico_is_read_from_its_back():
    pico = component("Pico", FEATHER.record["pins"] and {"3.3V": hole(supply, 3.3, gives=300), "GND": hole(ground, count=3), "SCL": hole(io, 3.3), "SDA": hole(io, 3.3), "D5": hole(io, 3.3)}, HERE, runs="raspberry_pi_pico", face={**FEATHER.record["face"], "name": "Pico"})
    steps = Table(clock(pico)).before({})
    assert "The Pico’s names are only on its underside, so lay it with its chips down." in steps[1]["more"]
    assert "On the Pico that is the side with the chips." in steps[4]["more"]
    assert not any("chips" in step["more"] for step in Table(clock()).before({}))


def test_every_picture_is_drawn_in_each_size_and_on_paper_the_comparison_is_there_once():
    made = Table(clock())
    steps = made.before({})
    for size in ((716, 560), (470, 400), (360, 470), (600, 330)):
        for dark in (False, True):
            for shot, *_ in (shot for step in steps for shot in step["pictures"]):
                pixels = shot.pixels(*size, dark, 0.5)
                assert pixels.shape[:2] == (size[1] // 2, size[0] // 2) and pixels[..., 3].any()
            assert made.loose_pixels([1], *size, dark, 0.5)[..., 3].any() and made.loose_pixels([7, 8], *size, dark, 0.5)[..., 3].any()
    assert [len(step["printed"]) for step in steps if "printed" in step] == [2, 1]
    first = steps[1]["pictures"][0][0]
    assert len(first.way(716, 560)["lines"]) == 2 and (first.pixels(716, 560, scale=0.5) != first.pixels(716, 560, scale=0.5, bare=True)).any()


def test_a_loose_joint_is_looked_for_on_the_back():
    made = Table(clock())
    said = made.loose([1])
    assert said["title"] == "Tug the red wire." and said["more"] == "Pull the USB cable out first. If an end moves, turn the boards over and look at its joint. Both are marked."
    assert "cut the tube off" in made.loose([7, 8])["more"]


def test_a_bare_wire_goes_into_a_hole_of_one_board():
    record = table({"board": BOARD, "pump": PUMP}, ["pump.red > board.3V", "pump.black > board.GND"])
    record["joins"][1]["color"] = "black"
    steps = Table(record).before({})
    assert [step["text"] for step in steps] == ["Red and black pump wires: into the small board.", "How one joint is made.", "Turn the small board over and solder the 2 wires."]
    assert steps[-1]["joints"] == 2  # nothing is cut from a roll, and the pump has no holes


# ---- the parts nurb knows, for somebody who can


def test_a_pico_without_pins_has_its_holes_where_its_maker_draws_them():
    """The picture is seen from below, where the names are, and the footprint from above: left and right change places."""
    pico = known_parts.known("pico", soldered=True)
    assert "without pins" in pico.name and known_parts.known("pico_bare") is pico
    left, right = (piece for piece in pico.record["face"]["pieces"] if piece["piece"] == "pins")
    assert left["names"][:5] == ["VBUS", "VSYS", "GND", "EN", "3V3"] and right["names"][:3] == ["GP0", "GP1", "GND"]
    places = {(round(21 - pad.at[0], 2), round(51 - pad.at[1], 2)): pad.name for pad in footprints.MODULES["raspberry_pi_pico"].pads}
    drawn = {(row["from"][0], round(row["from"][1] + n * 2.54, 2)): name for row in (left, right) for n, name in enumerate(row["names"])}
    assert drawn == places and len(drawn) == 40
    plain = known_parts.known("pico").record
    assert pico.record["runs"] == plain["runs"] and {p: {k: v for k, v in it.items() if k not in ("end", "count")} for p, it in pico.record["pins"].items()} == {p: {k: v for k, v in it.items() if k not in ("end", "count")} for p, it in plain["pins"].items()}


@pytest.mark.parametrize("name", sorted(known_parts.HOLES))
def test_the_holes_of_a_known_part_are_on_its_board_and_joined_to_its_plug(name):
    kind = known_parts.known(name, soldered=True)
    face = part_face.of(kind.record)
    assert not face.wrong
    start, end, printed = known_parts.HOLES[name]
    assert round(((end[0] - start[0]) ** 2 + (end[1] - start[1]) ** 2) ** 0.5, 2) == round(2.54 * (len(printed.split()) - 1), 2)
    holes = [p for p, it in kind.record["pins"].items() if it.get("end") == "hole"]
    assert len(holes) == 4 and all(0.9 < face.pins[p][0] < face.w - 0.9 and 0.9 < face.pins[p][1] < face.h - 0.9 for p in holes)
    assert {tuple(pair) for pair in kind.record["same"]} >= {(known_parts.ON_LINE[p], p) for p in holes}
    assert name in known_parts.HOLES_FROM and not any(it.get("end") == "hole" for it in known_parts.known(name).record["pins"].values())


def test_what_has_no_holes_is_refused_with_the_ones_that_have():
    with pytest.raises(ValueError, match="nurb knows no holes for solder on 'screen'.*air.*pico"):
        known_parts.known("screen", soldered=True)
    assert known_parts.known("pump", soldered=True) is known_parts.known("pump")
    assert [it["end"] for it in known_parts.known("soil", soldered=True).record["pins"].values()] == ["bare"] * 3


def light(tmp_path, soldered, **more):
    said = f", soldered={soldered}"
    source = f"""from nurb import *
from nurb.electronics import *

PICO, MOTION, LIGHTS = known("pico"{said}), known("motion"{said}), known("lights")

@assembly
def night_light():
    pico = device(PICO, Pos(0, 0, 10) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    motion = device(MOTION, Pos(40, 0, 10) * true_shape(MOTION), called="motion", front="+Z", top="+Y")
    lights = device(LIGHTS, Pos(0, 60, 10) * true_shape(LIGHTS), called="lights", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    chain(pico, motion, lights)
    plug(charger, pico, {{"USB": "USB", "GND": "USB GND"}})
    return [pico, motion, lights]
"""
    return build(project(tmp_path, night_light=source), "night_light")


def test_a_night_light_is_soldered_from_hole_to_hole(tmp_path):
    found = light(tmp_path, True)
    assert found["error"] is None, found["error"]
    record = circuit.clean(found["stats"]["_circuit"])
    wires = [(join["pairs"][0], join["color"]) for join in record["joins"] if join["kind"] == "wire"]
    assert wires == [([["pico", "3V3"], ["motion", "3V3"]], "red"), ([["pico", "GND"], ["motion", "GND"]], "black"), ([["pico", "GP4"], ["motion", "SDA"]], "blue"), ([["pico", "GP5"], ["motion", "SCL"]], "yellow")]
    assert said(record, True) == [] and said(record, False) == ["needs_soldering"]
    assert circuit.told(record, solders=True)["joins"][2]["signal"] == "sda"
    names = [row["name"] for row in found["stats"]["making"]["rows"]]
    assert "Raspberry Pi Pico, without pins (4864)" in names and not any("four sockets" in name for name in names)
    steps = Table(record).before({})
    assert [step["text"] for step in steps][:5] == ["Cut four wires.", "Red and black wires: Pico to motion sensor.", "Blue and yellow wires: Pico to motion sensor.", "How one joint is made.", "Turn both boards over and solder the 4 wires."]
    assert "chips down" in steps[1]["more"]


def test_without_an_iron_the_same_light_is_what_it_was(tmp_path):
    found = light(tmp_path, False)
    assert found["error"] is None, found["error"]
    record = circuit.clean(found["stats"]["_circuit"])
    assert circuit.supplies(record) == {} and any("four sockets" in row["name"] for row in found["stats"]["making"]["rows"])


def test_the_usb_port_of_a_pico_is_on_the_side_of_its_chips():
    """nurb once wanted the opening 4 mm too high, on the side with the names."""
    shape = known_parts.true_shape(known_parts.known("pico", soldered=True)).bounding_box()
    assert round(shape.min.Z, 1) == -2.7 and round(shape.max.Z, 1) == 1.6 and round(shape.max.Y, 1) == 26.8  # it looks over the edge


@pytest.mark.parametrize("low, rule", [(True, []), (False, ["plug_blocked"])])
def test_the_opening_for_its_plug_is_there_too(tmp_path, low, rule):
    source = f"""from nurb import *
from nurb.electronics import *

PICO = known("pico", soldered=True)

@assembly
def holder():
    box = Pos(0, 0, 10) * Box(40, 60, 20) - Pos(0, 0, 11) * Box(36, 56, 20) - Pos(0, 30, {8 - 1.3 if low else 8 + 1.6 + 1.3}) * Box(12, 10, 7)
    pico = device(PICO, Pos(0, 0, 8) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    plug(charger, pico, {{"USB": "USB", "GND": "USB GND"}})
    return [box, pico]
"""
    found = build(project(tmp_path, holder=source), "holder")
    assert found["error"] is None, found["error"]
    record = circuit.clean(found["stats"]["_circuit"])
    record["ports"] = inside.ports(record, found["glb_bytes"])
    assert [row["rule"] for row in inside.blocked(record)] == rule


def test_what_lasts_for_many_projects_is_not_the_price_of_this_one():
    """Six rolls of wire made a soldered night light look 30 dollars more expensive than one with plugs."""
    from nurb import known_parts, needed, products

    for page, amount in ((known_parts.PAGES["pico_bare"], 4), (known_parts.PAGES["pico"], 5), (known_parts.PAGES["lights"], 12.5), *((f"https://www.adafruit.com/product/{number}", amount) for number, amount in ((3111, 19.95), (1886, 9.25), (152, 7.25), (147, 6.95)))):
        products.change(page, name="It", price={"amount": amount, "currency": "USD", "for": 1, "stock": "in"}, read=1.0)
    thing = lambda name, **more: {"name": name, "note": "", "where": "get", **more}  # noqa: E731
    parts = [thing("Pico without headers", known="pico_bare"), thing("LED stick", known="lights")]
    supplies = [thing(name) for name in ("Insulated hook-up wire, 22 AWG", "Solder, 0.8 mm", "Wire cutter", "Wire stripper")]
    alone, whole = needed.words(parts)[-1], needed.words([*parts, *supplies])[-1]
    assert alone.startswith("About $16 to buy, without shipping. ") and whole.startswith("About $16 to buy, without shipping. About $43 more for wire, solder and their tools")
    assert "more for wire" not in needed.words([*parts, thing("Terminal block, no parts to solder")])[-1]


@pytest.mark.parametrize("name", ["pico", "motion", "daylight"])
def test_a_part_to_solder_looks_like_the_same_part_with_plugs(name):
    """Its solder points were put on after its colors, and it stood in the case in the orange of something without any."""
    from nurb.color import coloring

    looks = lambda **how: {color for color, _ in coloring(known_parts.true_shape(known_parts.known(name, **how))).regions}  # noqa: E731
    base = lambda **how: coloring(known_parts.true_shape(known_parts.known(name, **how))).base_color  # noqa: E731
    assert base(soldered=True) == base() and "#c6ced8" in looks(soldered=True)
    assert looks() - {"#15181c"} <= looks(soldered=True), "only the pins of a Pico are gone"


def test_wires_that_share_a_hole_meet_at_a_short_one():
    """A Pico has one hole for 5 V. What hangs on it is joined under a tube, with its wire and its tube on the list, and checked for its current as ever."""
    board = component("Board", {"USB": supply(5.0, gives=500, end="hole"), "G": ground(end="hole", count=1)}, HERE)
    fan = component("Fan", {"red": need(5.0, takes=200, end="bare"), "black": back(end="bare")}, HERE)
    record = table({"board": board, "one": fan, "two": fan}, ["one.red > board.USB", "one.black > board.G", "two.red > board.USB", "two.black > board.G"])
    for join, color in zip(record["joins"], ("red", "black", "red", "black")):
        join["color"] = color
    assert circuit.shared(record) == [(("board", "USB"), [1, 3]), (("board", "G"), [2, 4])] and "pin_full" not in said(record, True)
    assert circuit.supplies(record) == {f"{circuit.HOOKUP}, red, 5 cm": 1, f"{circuit.HOOKUP}, black, 5 cm": 1, circuit.SOLDER: 1, circuit.SHRINK: 1}
    steps = Table(record).before({})
    assert [step["text"].split(" wires of")[0] for step in steps] == ["Cut two wires.", "Join the red", "Join the black", "Short red and black wires: into the board.", "How one joint is made.", "Turn the board over and solder the 2 wires."]
    five = table({"board": board, **{f"fan{n}": fan for n in range(5)}}, [f"fan{n}.red > board.USB" for n in range(5)])
    assert {"pin_full", "too_much_current"} <= set(said(five, True))


LED = component("Red LED with a resistor", {"long": need(5.0, low=4.5, high=5.5, takes=10, end="bare"), "short": back(end="bare")}, HERE, face=face("LED", [8, 8], {"piece": "lead", "names": ["long", "short"], "at": [0, 4], "side": "left", "around": "none"}, color="red"))


def test_an_uno_is_soldered_too_and_only_a_pin_goes_into_its_sockets():
    """It was refused, so every design with an Uno came without solder, and its steps told of pins that an Uno doesn't have."""
    joins = ["s.VCC > u.5V", "s.GND > u.GND", "s.AOUT > u.A0", "l.long > u.5V", "l.short > u.GND"]
    record = table({"u": known("uno"), "s": known("soil", soldered=True), "l": LED}, joins)
    for join, color in zip(record["joins"], ("red", "black", "blue", "red", "black")):
        join["color"] = color
    assert "wont_fit" not in said(record, True) and "pin_full" not in said(record, True) and "needs_soldering" in said(record, False)
    assert circuit.jumpers(record) == {"Jumper wire, pin to pin": 4, circuit.SOLDER: 1, circuit.SHRINK: 1}  # the two red ones share one
    steps = Table(record).before({})
    assert [step["text"] for step in steps] == [
        "Solder a metal pin to the black and blue wires of the soil sensor.", "Look which leg of the red LED is which.", "Join the red wires of the soil sensor and the LED to one jumper wire.", "Get to know the holes: a pin goes in like this.",
        "Red wire of the soil sensor: into the hole marked 5V.", "Black wire of the soil sensor: into the hole marked GND.", "Blue wire of the soil sensor: into the hole marked A0.",
        "Solder a metal pin to the black wire of the LED.", "Black LED wire: into the hole marked GND.",
    ]
    assert not any("socket at the end" in step["more"] or "onto the pin" in step["text"] for step in steps)
    for step in steps:
        for shot, _, _ in step["pictures"]:
            shot.pixels(300, 240)


def test_jumper_wires_on_an_uno_have_the_ends_that_the_list_says():
    record = table({"u": known("uno"), "s": known("soil")}, ["s.VCC > u.5V"])
    assert circuit.jumpers(record) == {"Jumper wire, pin to pin": 1}
    step = Table(record).before({})[-1]
    assert step["text"].endswith("into the hole marked 5V.") and "a pin at both ends" in step["more"] and "socket" not in step["more"].replace("USB socket", "")


def test_an_agent_hears_that_loose_jumper_wires_are_not_what_was_asked_for():
    wires = ["probe.VCC > uno.5V", "probe.GND > uno.GND", "probe.AOUT > uno.A0"]
    loose = table({"uno": known("uno"), "probe": known("soil")}, wires)
    assert circuit.SOLDER_IT in circuit.brief(circuit.told(loose))["not_ready"] and circuit.SOLDER_IT not in circuit.told(loose, solders=False)["to_do"]
    assert circuit.SOLDER_IT not in circuit.told(table({"uno": known("uno"), "probe": known("soil", soldered=True)}, wires))["to_do"]


def test_an_uno_with_a_breadboard_has_holes_at_both_ends():
    """Its steps said "a little black socket, push it onto this metal pin", and called the leg of an LED a wire."""
    lamp = component("Red LED", {"long leg": need(5.0, takes=10, end="pin"), "short leg": back(end="pin")}, [("x", "y")],
                     face={"name": "LED", "size": [6, 6], "color": "red", "pieces": [{"piece": "lead", "names": ["long leg", "short leg"], "at": [0, 3], "side": "left", "around": "none"}]})
    record = table({"uno": known("uno"), "bread": known("breadboard_alone"), "lamp": lamp},
                   ["lamp.long leg > bread.21 left", "lamp.short leg > bread.26 left", "bread.21 left > uno.D7", "bread.26 left > uno.GND"])
    steps = [f"{s['text']} {s.get('more', '')}" for s in Table(record).before({}) if s.get("wire")]
    assert steps[0].startswith("Long leg of the LED: into the hole marked ") and "metal pin, as far" not in " ".join(steps)
    assert sum("a pin at both ends. Push one pin into" in one for one in steps) == 2
    soldered = component("Red LED", {"long leg": need(5.0, takes=10, end="bare"), "short leg": back(end="bare")}, [("x", "y")], face=lamp.record["face"])
    texts = [s["text"] for s in Table(table({"uno": known("uno"), "lamp": soldered}, ["lamp.long leg > uno.D7", "lamp.short leg > uno.GND"])).before({})]
    assert not any("leg of the LED" in text for text in texts), "by then it is the wire that goes in"


def test_a_kit_sensor_with_pins_takes_jumper_wires_and_places_are_counted_across_the_gap():
    sonar = component("HC-SR04", {"Vcc": need(5.0, takes=15, end="pin"), "Gnd": back(end="pin")}, [("x", "y")],
                      face={"name": "HC-SR04", "size": [45, 20], "color": "blue", "pieces": [{"piece": "pins", "names": ["Vcc", "Gnd"], "from": [20, 18], "to": [22.54, 18], "header": True}]})
    record = table({"uno": known("uno"), "sonar": sonar}, ["sonar.Vcc > uno.5V", "sonar.Gnd > uno.GND"])
    assert not circuit.told(record)["to_do"] and "Solder" not in " ".join(step["text"] for step in Table(record).before({}))
    place = Table(record).map
    assert wiring_words._among(place, ("uno", "D6")) == ", between 7 and 5" and wiring_words._among(place, ("uno", "D7")) == ", the first after the gap"


def lamp_of(name="Red LED, 5 mm, with a 330 ohm resistor", end="bare"):
    return component(name, {"long leg": need(5.0, low=3.0, high=5.5, takes=10, end=end), "short leg": back(end=end)}, [("x", "y")],
                     face={"name": "Red LED", "size": [8, 8], "color": "red", "pieces": [{"piece": "lead", "names": ["long leg", "short leg"], "at": [0, 4], "side": "left", "around": "none"}]})


@pytest.mark.parametrize("board, plus, pins", [("uno", "D7", ("7", "GND")), ("pico", "GP15", ("GP15", "GND"))])
def test_an_led_shows_its_legs_and_its_resistor_on_every_board(board, plus, pins):
    """Its step showed two plain wires. The wrong way round is the most common mistake with one, and it only stays dark."""
    kind = known(board) if board == "uno" else known(board, soldered=True)
    record = table({"board": kind, "lamp": lamp_of()}, [f"lamp.long leg > board.{plus}", "lamp.short leg > board.GND"])
    every = Table(record).before({})
    steps = [step for step in every if step["text"] == "Solder the 330 ohm resistor to the long leg of the red LED."]
    assert len(steps) == 1 and steps[0]["more"].startswith("The long leg is plus. The short one sits at the flat side of the rim.") and "red LED" in every[every.index(steps[0]) + 1]["text"]
    steps[0]["pictures"][0][0].pixels(400, 300)
    assert "330 ohm resistor for the red LED, orange, orange, brown and gold" in circuit.supplies(record)
    assert circuit.led({"devices": {"lamp": {**record["devices"]["lamp"], "name": "3 mm red LED with resistor and leads"}}}, "lamp") is None
    assert circuit.led(record, "board") is None and circuit.stripes("4.7k ohm") == (4, 7, 2)


def test_somebody_finds_out_what_dry_is_with_the_board_on_the_computer():
    wires = ["probe.VCC > uno.5V", "probe.GND > uno.GND", "probe.AOUT > uno.A0"]
    record = table({"uno": known("uno"), "probe": known("soil", soldered=True)}, wires)
    record["joins"][2]["signal"] = "soil"
    for program, there in (("basil", True), ("waterer", False), (None, False)):
        record["programs"] = {"uno": program} if program else {}
        steps = Table(record).before({})
        at = [n for n, step in enumerate(steps) if step.get("feels") == "soil"]
        assert bool(at) == there and (not at or steps[at[0] - 1].get("code") and "up to its white line" in steps[at[0]]["more"])
        if at:  # its numbers and its buttons are on the computer's page, so a phone sends them there
            said, draws = phone_steps.told([{"heading": "1", "hardware": [], "uses": [], **steps[at[0]]}], "Basil", b"", ("green", "Basil", 1))
            assert said["steps"][0]["where"] == "computer" and [draw(False) for draw in draws.values()]
