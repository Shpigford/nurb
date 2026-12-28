"""Things that drive: a motor between the two ends of a bridge, what may not be joined to it, and batteries that hold out when it is stuck."""

import hashlib
import pathlib

import pytest

from nurb import Box, assembly, circuit, consent, db, going_online, guide, known_parts, mcp_server, moving, needed, programs
from nurb.electronics import back, bridge, chain, component, device, ground, io, known, need, out, plug, runs, supply, switch, wire
from test_circuit import HERE, table


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(moving, "OPEN", True)


def robot(*more, cells="batteries_4", leave=(), motors=("left", "right"), program="drive", turns="head", **others):
    """Two wheels, a head and batteries on a table, without the wires in `leave` and with `more`."""
    joins = [
        "left.red > robot.M1A", "left.white > robot.M1B", "right.red > robot.M2A", "right.white > robot.M2B",
        "cells.red > robot.VIN", "cells.black > robot.VIN GND", ("head.orange > robot.GP0, head.red > robot.5V, head.brown > robot.SERVO GND", turns),
    ]
    things = {"robot": known("robot_board"), "cells": known(cells) if isinstance(cells, str) else cells, "head": known("servo"), "left": known("gear_motor"), "right": known("gear_motor"), **others}
    return table(things, [*(one for one in joins if one not in leave), *more], {"robot": program})


def found(record):
    return {f["rule"]: f["plain"] for f in circuit.check(record)["findings"]}


def fails(record):
    return sorted({f["rule"] for f in circuit.check(record)["findings"] if f["severity"] == "fail"})


def test_a_small_robot_is_right_and_its_motors_have_two_names_each():
    said = circuit.told(robot())
    assert [f for f in said["findings"] if f["severity"] == "fail"] == []
    assert {k: v for k, v in said["programs"][0]["signals"].items()} == {"left_a": "board.GP8", "left_b": "board.GP9", "right_a": "board.GP10", "right_b": "board.GP11", "head": "board.GP0"}
    # Two motors stuck or the servo as it starts, never both, and 250 kept free for the board.
    assert said["budget"]["cells.red"] == {"draws": 770, "peak": 950, "gives": 1000}
    assert said["budget"]["robot.M1A"] == said["budget"]["robot.M1B"] == {"draws": 150, "peak": 350, "gives": 3000}


def test_a_motor_may_be_plugged_in_the_other_way_round():
    record = robot("left.red > robot.M1B", "left.white > robot.M1A", leave=("left.red > robot.M1A", "left.white > robot.M1B"))
    assert fails(record) == []
    assert circuit.check(record)["signals"]["robot"]["left_a"] == "board.GP8"


@pytest.mark.parametrize("more, rule", [
    ("robot.M1A > robot.M1B", "short"), ("robot.M1A > robot.M2A", "short"), ("robot.M1A > cells.red", "short"), ("robot.M1B > cells.black", "short"), ("robot.M1A > robot.GP18", "signal_short"),
])
def test_an_end_of_a_bridge_meets_nothing_but_its_motor(more, rule):
    assert rule in fails(robot(more))


@pytest.mark.parametrize("to", ["robot.M2B", "cells.black", "cells.red"])
def test_a_motor_with_one_wire_somewhere_else_is_said(to):
    said = found(robot(f"left.white > {to}", leave=("left.white > robot.M1B",)))
    assert "half_bridge" in said and "always_on" not in said
    assert "doesn't go to M1B beside it" in said["half_bridge"] or "doesn't go to M2A beside it" in said["half_bridge"]


def test_a_motor_with_one_wire_in_the_air_has_no_way_back():
    assert fails(robot(leave=("left.white > robot.M1B",))) == ["no_ground"]


def test_what_is_only_a_warning_for_a_pump_is_a_fail_for_what_drives():
    # The holder for three gives 1000 mA.
    said = [f for f in circuit.check(robot(cells="batteries_with_wires"))["findings"] if f["rule"] in ("peak", "too_weak_to_drive")]
    assert [(f["rule"], f["severity"], f["where"]) for f in said] == [("too_weak_to_drive", "fail", ["cells.red"])]
    brief = circuit.brief(circuit.told(robot(cells="batteries_with_wires")))
    assert any("With every motor stuck at once" in line for line in brief["not_ready"]) and "too_weak_to_drive" in brief["ways_out"]


def test_two_of_the_strong_yellow_motors_ask_too_much_of_a_holder():
    yellow = component("Yellow gear motor", pins={"red": need(low=3, high=6, takes=160, peak=1500), "white": back()}, motor=True, sources=HERE)
    record = robot(left=yellow, right=yellow)
    assert circuit.check(record)["budget"]["cells.red"]["peak"] == 3250 and fails(record) == ["too_weak_to_drive"]


def test_the_holder_that_nobody_gives_a_number_for_is_never_trusted_with_what_its_cells_can():
    record = known("batteries_4").record
    assert record["pins"]["red"]["gives"] <= 1000 and any("contacts and its switch" in one for one in record["unsure"])


def test_batteries_nobody_says_the_current_of_are_a_fail_too():
    cells = component("Holder for 4 AA batteries", pins={"red": supply(5.2), "black": ground()}, sources=HERE)
    assert "current_unknown" in fails(robot(cells=cells))


def test_eight_servos_are_too_much_for_this_board():
    """The same leg four times, two servos each: all of them can be stuck at once."""
    legs = {f"leg_{n}": known("servo") for n in range(8)}
    record = table({"robot": known("robot_board"), "cells": known("batteries_4"), **legs}, [
        "cells.red > robot.VIN", "cells.black > robot.VIN GND", *(f"leg_{n}.orange > robot.GP{n}, leg_{n}.red > robot.5V, leg_{n}.brown > robot.SERVO GND" for n in range(8))], {"robot": "walk"})
    said = {(f["rule"], *f["where"][:1]) for f in circuit.check(record)["findings"] if f["severity"] == "fail"}
    # The holder doesn't even give what they draw while they only move.
    assert said == {("too_weak_to_drive", "robot.5V"), ("too_much_current", "cells.red")}
    assert circuit.check(record)["budget"]["robot.5V"]["peak"] == 5600


def test_a_strong_motor_is_too_much_for_the_bridge():
    big = component("Big motor", pins={"red": need(low=3, high=6, takes=2000, peak=9000), "white": back()}, motor=True, sources=HERE)
    assert "robot.M1A" in next(f for f in circuit.check(robot(left=big))["findings"] if f["rule"] == "too_much_current")["where"]
    unknown = component("Motor from a toy", pins={"red": need(low=3, high=6), "white": back()}, motor=True, sources=HERE)
    assert "current_unknown" in fails(robot(left=unknown))
    small = component("Motor for 3 V", pins={"red": need(3.0, high=3.3, takes=100, peak=300), "white": back()}, motor=True, sources=HERE)
    assert "gets 5.2 V from pin M1A" in found(robot(left=small))["too_many_volts"]


def test_two_motors_on_one_bridge_count_together_and_need_a_name():
    both = ("left_back.red > robot.M1A", "left_back.white > robot.M1B")
    record = robot(*both, left_back=known("gear_motor"))
    assert circuit.check(record)["budget"]["robot.M1A"]["peak"] == 700
    assert "name_it" in fails(record)
    named = robot(("left.red > robot.M1A", "left_a"), ("left.white > robot.M1B", "left_b"), *both, leave=("left.red > robot.M1A", "left.white > robot.M1B"), left_back=known("gear_motor"))
    assert "name_it" not in fails(named) and circuit.check(named)["signals"]["robot"]["left_b"] == "board.GP9"


PUSH = component("Push button", pins={"1": out(0), "2": ground()}, sources=HERE)


def driver(**more):
    return component(
        "Motor driver, both ways", diode=True, sources=HERE,
        pins={"VM": need(low=2.7, high=10), "GND": ground(), "IN1": io(3.3), "IN2": io(3.3), "OUT1": bridge(1200, by="IN1", other="OUT2", fed="VM", peak=2000, **more), "OUT2": bridge(1200, by="IN2", other="OUT1", fed="VM", peak=2000, **more)},
    )


def on_a_pico(pins, kind="pico", button=True, **more):
    return table({"pico": known(kind), "driver": driver(**more), "left": known("gear_motor"), "cells": known("batteries_4"), "charger": known("charger"), "go": PUSH}, [
        "charger.USB > pico.USB, charger.GND > pico.USB GND", "cells.red > driver.VM", "cells.black > driver.GND", "driver.GND > pico.GND",
        *([("go.1 > pico.GP16", "button"), "go.2 > pico.GND"] if button else []), f"driver.IN1 > pico.{pins[0]}", f"driver.IN2 > pico.{pins[1]}", "left.red > driver.OUT1", "left.white > driver.OUT2"], {"pico": "drive"})


def test_a_driver_with_wires_to_a_pico_works_the_same():
    record = on_a_pico(("GP14", "GP15"))
    assert fails(record) == ["two_wheels"]  # and nothing else: one wheel alone goes round in circles
    assert circuit.check(record)["signals"]["pico"] == {"left_a": "board.GP14", "left_b": "board.GP15", "button": "board.GP16"}
    assert fails(on_a_pico(("GP14", "GP15"), button=False)) == ["no_button", "two_wheels"]


def test_the_board_with_its_own_driver_needs_no_resistor_and_another_one_does():
    # Nothing holds an outside driver still on a board that nurb hasn't tried.
    assert "not_held_off" not in fails(robot())
    joins = ["cells.red > robot.VIN", "cells.black > robot.VIN GND", "driver.VM > robot.VIN", "driver.GND > robot.VIN GND", "driver.IN1 > robot.GP18", "driver.IN2 > robot.GP19", "left.red > driver.OUT1", "left.white > driver.OUT2"]
    things = {"robot": known("robot_board"), "cells": known("batteries_4"), "left": known("gear_motor")}
    assert "not_held_off" in fails(table({**things, "driver": driver()}, joins, {"robot": "drive"}))
    assert fails(table({**things, "driver": driver(rests_off=True)}, joins, {"robot": "drive"})) == ["two_wheels"]


def test_the_two_ends_of_a_bridge_name_each_other():
    with pytest.raises(ValueError, match="two ends of one bridge"):
        component("Driver", pins={"VM": need(5.0), "A": io(3.3), "O1": bridge(1000, by="A", other="O2", fed="VM"), "O2": switch(1000, by="A")}, sources=HERE)
    record = robot()
    record["devices"]["robot"]["pins"]["M1A"]["other"] = "M2A"
    with pytest.raises(ValueError, match="can't read"):
        circuit.clean(record)


def test_a_robot_that_drives_never_listens_to_the_internet():
    assert circuit.net(robot(), "robot")["moves"] is True
    assert going_online.OPEN is False


def test_a_whole_robot_is_an_assembly_with_steps():
    from nurb import wiring_words
    from nurb.wiring_map import Map

    @assembly
    def little_robot():
        board, cells, left, right, head, eyes, wheel = (device(known(kind), Box(20, 5, 20), called=called) for called, kind in (
            ("robot", "robot_board"), ("cells", "batteries_4"), ("left", "gear_motor"), ("right", "gear_motor"), ("head", "servo"), ("eyes", "distance"), ("left_wheel", "wheel")))
        for motor, n in ((left, 1), (right, 2)):
            wire((motor, "red"), (board, f"M{n}A"), "red")
            wire((motor, "white"), (board, f"M{n}B"), "white")
        wire((cells, "red"), (board, "VIN"), "red")
        wire((cells, "black"), (board, "VIN GND"), "black")
        plug(head, board, {"orange": "GP0", "red": "5V", "brown": "SERVO GND"}, signals={"orange": "head"})
        chain(board, eyes)
        runs(board, "drive")
        return [board, cells, left, right, head, eyes, wheel]

    record = circuit.clean(little_robot()._nurb_scene.circuit)
    assert fails(record) == ["no_stand"]  # all of it lies in one heap here: test_robot_stand.py has one that stands
    map_ = Map(record)
    said = [wiring_words.title(map_, n) for n in range(1, len(record["joins"]) + 1)]
    assert said == ["Red left motor wire: into M1A.", "White left motor wire: into M1B.", "Red right motor wire: into M2A.", "White right motor wire: into M2B.", "Red batteries wire: into the lower hole, marked +.",
                    "Black batteries wire: into the upper hole, marked −.", "Push the servo’s plug onto the pins marked GP0.", said[-1]] and said[-1].startswith("Connect the robot board and the distance sensor")
    # All eight places have the same GND, so a servo's goes by the name that code moves it with.
    assert wiring_words.sentence(map_, 7) == "Orange at the edge of the board, beside that name, and brown on the inside."


def test_the_head_counts_apart_only_while_nurbs_own_piece_turns_it():
    neck = robot(turns="neck")
    assert circuit.check(neck)["budget"]["cells.red"]["peak"] == 1650 and fails(neck) == ["too_weak_to_drive"]
    signals = {"left_a": "board.GP8", "left_b": "board.GP9", "right_a": "board.GP10", "right_b": "board.GP11", "head": "board.GP0"}
    look, wheels = (pathlib.Path(programs.__file__).parent / "ready" / name / f"{name}.py" for name in ("look", "wheels"))
    code = {"look": look.read_text(encoding="utf-8"), "wheels": wheels.read_text(encoding="utf-8"), "drive": "import wheels, look\nlook.to(90)\nwheels.go(1, 1)\n"}
    wrong = lambda **more: [row["plain"] for row in programs.check("drive", {**code, **more}, signals, "cytron_motion_2350_pro") if row["rule"].startswith("not_through")]  # noqa: E731
    assert wrong() == [] and hashlib.sha256(code["look"].encode()).hexdigest() in moving.LOOKS, "it changed: add its new hash to LOOKS"
    assert "HEAD itself" in wrong(drive=code["drive"] + "import wiring, pwmio\npwmio.PWMOut(wiring.HEAD)\n")[0]
    assert "look.py isn't the one" in wrong(look=code["look"].replace("    rest()\n    return True", "    return True"))[0]


def test_it_is_closed_for_everybody_else(monkeypatch):
    monkeypatch.setattr(moving, "OPEN", False)
    for name in moving.PARTS:
        with pytest.raises(ValueError, match="doesn't know a part called") as said:
            known(name)
        assert "gear_motor" not in str(said.value).partition("It knows")[2]
        assert name not in guide.parts()
    with pytest.raises(ValueError, match="something that drives yet"):
        bridge(1000, by="A", other="B", fed="VM")
    assert "4639" not in known_parts.by_number() and "robot_board" not in guide.topic_text("electronics-parts")
    [thing], _ = needed.checked([{"name": "Small motor (4639)", "note": "For a wheel", "where": "get"}], [], False, [])
    assert "known" not in thing
    assert "bridge" not in __import__("nurb.electronics").electronics.__all__


READY = pathlib.Path(moving.__file__).parent / "ready"
WHEELS = (READY / "wheels" / "wheels.py").read_text(encoding="utf-8")
SIGNALS = {"left_a": "board.GP8", "left_b": "board.GP9", "right_a": "board.GP10", "right_b": "board.GP11"}
DRIVES = "import wheels\n\nwhile True:\n    wheels.go(1, 1)\n"


def said_of(code, signals=SIGNALS):
    return [(f["severity"], f["rule"]) for f in programs.check("drive", code, signals, "cytron_motion_2350_pro")]


def test_the_shipped_wheels_are_the_ones_nurb_knows():
    assert moving.is_piece("wheels", WHEELS)


def test_only_nurbs_own_piece_turns_wheels():
    assert said_of({"drive": DRIVES, "wheels": WHEELS}) == []
    # A button that is wired is the one it takes.
    assert said_of({"drive": DRIVES, "wheels": WHEELS}, {**SIGNALS, "button": "board.GP18"}) == []
    refused = ("fail", "not_through_wheels")
    assert refused in said_of({"drive": "print(1)\n"})
    assert refused in said_of({"drive": DRIVES, "wheels": WHEELS.replace("LONGEST, REST = 1.9, 1.1", "LONGEST, REST = 60, 0")})
    for line in ("import wiring\nx = wiring.LEFT_A\n", "import wiring\nx = getattr(wiring, 'LEFT_A')\n", "from wiring import LEFT_A\n", "wheels.LONGEST = 60\n", "wheels._step(1, 1)\n", "import microcontroller\nmicrocontroller.watchdog.feed()\n", "import watchdog\n"):
        assert refused in said_of({"drive": DRIVES.replace("\n\n", "\n" + line, 1), "wheels": WHEELS}), line


def test_a_motor_says_its_side():
    record = robot("spin.red > robot.M3A", "spin.white > robot.M3B", spin=known("gear_motor"))
    assert fails(record) == ["third_motor", "too_weak_to_drive"] and "Spin is one motor more" in found(record)["third_motor"]
    record = robot("spin.red > robot.M2A", "spin.white > robot.M2B", leave=("right.red > robot.M2A", "right.white > robot.M2B"), spin=known("gear_motor"))
    assert "Spin turns both ways" in found(record)["no_side"]


def test_its_code_isnt_among_the_files_to_save(monkeypatch):
    """Whoever copies it by hand has never seen which way the wheels turn."""
    from nurb import project_files

    record, lost = robot(), []
    monkeypatch.setattr(circuit, "code_of", lambda *_: {"drive": DRIVES, "wheels": WHEELS})
    assert project_files._boards(None, {"project_id": "p"}, {"_circuit": record}, None, lost) == []
    assert [what for what, _ in lost] == ["Code"] and "Assemble" in lost[0][1]


def test_two_signals_called_a_and_b_are_no_motor():
    pair = {"sensor_a": "board.GP1", "sensor_b": "board.GP2"}
    assert not moving.drives(pair) and moving.drives({**SIGNALS, **pair}) and set(moving.pairs({**SIGNALS, **pair})) == {"left", "right"}
    record = robot(("eyes.A > robot.GP1", "left_eye_a"), ("eyes.B > robot.GP2", "left_eye_b"), eyes=component("Two light sensors", pins={"A": out(3.3), "B": out(3.3)}, sources=HERE))
    assert "wheels_name" in fails(record)


def test_new_code_is_new_to_the_wheels_and_the_same_code_isnt(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn = db.connect()
    project = db.create_project(conn, "Robot", folder=True)
    save = lambda name, source: mcp_server.dispatch(conn, "save_code", {"project_id": project, "name": name, "source": source}, "http://x")  # noqa: E731
    save("wheels", "ready"), save("look", "ready"), save("drive", DRIVES)
    assert {row["name"] for row in db.programs_of(conn, project)} == {"wheels", "look", "drive"}
    line = lambda signals=SIGNALS: moving.new(consent.bundle(conn, project, "drive", signals)["files"]).strip()  # noqa: E731
    first = line()
    assert first.startswith("NEW = b") and len(eval(first.removeprefix("NEW = "))) == 4 and line() == first
    assert line({**SIGNALS, "left_a": "board.GP9", "left_b": "board.GP8"}) != first
    assert moving.drives(SIGNALS) and not moving.drives({"pump": "board.GP15"})
    save("drive", DRIVES.replace("1, 1", "1, 0.5"))
    assert line() != first
    # Another text under its name is replaced, and stays in its history.
    save("wheels", "x = 1\n"), save("wheels", "ready")
    assert next(row["source"] for row in db.programs_of(conn, project) if row["name"] == "wheels") == WHEELS
    monkeypatch.setattr(moving, "OPEN", False)
    assert not moving.drives(SIGNALS)
    with pytest.raises(mcp_server.Refused, match="no ready program wheels") as wrong:
        mcp_server._ready(conn, None, "wheels")
    assert "look" not in str(wrong.value).partition("It has")[2]
    conn.close()
