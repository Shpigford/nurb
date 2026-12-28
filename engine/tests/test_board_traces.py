"""The traces of a board of the person's own, measured with shapes of their own and not with the grid that found them."""

import itertools
import random

import pytest
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union

from nurb import board_traces as traces, footprints, own_board

PINS = {"GND", "3V3", "VSYS", "GP28", *(p for p in footprints.PICO if p.startswith("GP"))}


def row(called, *to):
    return {"called": called, "title": called.capitalize(), "pins": [[f"p{n}", {"VSYS": "5V"}.get(pin, "SIG" if pin.startswith("GP") else pin), pin] for n, pin in enumerate(to)]}


PLANT = [row("soil", "GND", "3V3", "GP26"), row("pump", "GND", "VSYS", "GP15")]
MANY = [row("soil", "GND", "3V3", "GP26"), row("herb", "GND", "3V3", "GP27"), row("pump", "GND", "VSYS", "GP15"), row("air", "GND", "3V3", "GP4", "GP5"), row("lid", "GND", "VSYS", "GP16"), row("arm", "GND", "VSYS", "GP2")]


def made(size, rows, loud, kind="raspberry_pi_pico"):
    laid = own_board.lay(size, ("pico", kind), rows)
    wanted = traces.links(laid, rows, loud, "pico")
    return laid, wanted, *traces.route(laid, wanted)


def right(laid, wanted, lines, vias):
    """Everything a board has to be, from its copper alone."""
    nets = {hole: link.net for link in wanted for hole in (link.start, link.end)}
    sides = []
    for side in (0, 1):
        copper = [(nets.get(hole, hole), Point(hole.at).buffer(footprints.RING / 2)) for hole in laid.holes]
        copper += [(via.net, Point(via.at).buffer(traces.VIA / 2)) for via in vias]
        copper += [(line.net, LineString(line.points).buffer(line.width / 2)) for line in lines if line.side == side]
        sides.append({net: unary_union([shape for of, shape in copper if of == net]) for net, _ in copper})
        for (a, one), (b, other) in itertools.combinations(sides[-1].items(), 2):
            if a.__class__ is str or b.__class__ is str:
                assert one.distance(other) >= 0.3 - 0.006, (a, b, one.distance(other))
        board = box(0, 0, *laid.size)
        for net, shape in sides[-1].items():
            assert board.contains(shape) and shape.distance(board.exterior) >= 0.45, net
            if isinstance(net, str):
                assert all(shape.distance(Point(at)) >= 3.15 for at in laid.screws)
                assert not any(shape.intersects(box(x, y, x + a, y + b)) for x, y, a, b in laid.no_copper)
    # Joined: the islands of both sides, with each hole as the way between them.
    for net in {link.net for link in wanted}:
        islands = [part for side in sides for part in getattr(side[net], "geoms", [side[net]])]
        ways = [Point(at) for at in [via.at for via in vias if via.net == net] + [hole.at for hole in laid.holes if nets.get(hole) == net]]
        groups = [{0}]
        reached = {0}
        while groups:
            here = groups.pop()
            more = {n for n, part in enumerate(islands) for way in ways if part.contains(way) and any(islands[k].contains(way) for k in here)} - reached
            if more:
                reached |= more
                groups.append(more)
        assert len(reached) == len(islands), net
        assert all(any(part.contains(Point(link.start.at)) for part in islands) for link in wanted if link.net == net)


def test_the_plant():
    laid, wanted, lines, vias = made((60, 46), PLANT, {"pump"})
    right(laid, wanted, lines, vias)
    assert {line.width for line in lines if line.net == "VSYS"} == {1.0}
    assert {line.width for line in lines if line.net in ("GP26", "GP15")} == {0.3}


def test_six_things_on_one_board():
    right(*made((95, 48), MANY, {"pump", "lid", "arm"}))


def test_a_pumps_current_never_runs_over_a_sensors_ground():
    laid, wanted, *_ = made((95, 48), MANY, {"pump", "lid", "arm"})
    ground = {link.start.part: link.end for link in wanted if link.end.pin == "GND"}
    assert ground["soil"].quiet and ground["herb"].quiet and ground["soil"].name == "AGND"
    loud = [ground[part] for part in ("pump", "lid", "arm")]
    assert len(set(loud)) == 3 and not any(hole.quiet for hole in loud)
    assert ground["air"] not in loud


def test_nothing_lies_under_the_antenna():
    right(*made((95, 48), MANY, {"pump", "lid", "arm"}, "raspberry_pi_pico_w"))


def test_the_same_design_gives_the_same_board():
    assert made((95, 48), MANY, {"pump"})[2:] == made((95, 48), MANY, {"pump"})[2:]


def test_a_loud_trace_never_changes_sides():
    _, _, _, vias = made((95, 48), MANY, {"pump", "lid", "arm"})
    assert not {via.net for via in vias} & {"VSYS"}


def test_no_way_to_the_other_side_goes_through_a_word():
    laid, _, _, vias = made((95, 48), MANY, {"pump", "lid", "arm"})
    assert vias
    for word in laid.words:
        long, high = own_board.canvas.wide(word.says, word.size) / 2, word.size * own_board.CAPITAL / 2
        a, b = (high, long) if word.turned else (long, high)
        assert not any(box(word.at[0] - a, word.at[1] - b, word.at[0] + a, word.at[1] + b).intersects(Point(via.at).buffer(0.2)) for via in vias), word


def test_more_motors_than_ground_pins_is_said():
    rows = [row(f"m{n}", "GND", "VSYS", f"GP{n}") for n in range(8)]
    with pytest.raises(traces.NoWay):
        made((140, 60), rows, {one["called"] for one in rows})


@pytest.mark.parametrize("seed", range(12))
def test_any_design_is_right_or_refused(seed):
    pick = random.Random(seed)
    free = [p for p in footprints.PICO if p.startswith("GP")]
    pick.shuffle(free)
    rows, loud = [], set()
    for n in range(pick.randint(2, 7)):
        supply = pick.choice(["3V3", "VSYS"])
        rows.append(row(f"t{n}", "GND", supply, *(free.pop() for _ in range(pick.randint(1, 2)))))
        if supply == "VSYS":
            loud.add(f"t{n}")
    try:
        found = made((110, 48), rows, loud)
    except traces.NoWay:
        return
    right(*found)


def design(*rows, size=(60, 46), module="pico"):
    """The record of a design whose own board has these rows: {what plugs in: {its pin: the Pico's}}."""
    from nurb import Box, Pos, assembly, circuit
    from nurb.electronics import component, device, ground, io, known, need, own_board as board, wire

    @assembly
    def thing():
        pico = device(known(module), Pos(0, 0, 20) * Box(21, 51, 1), called="pico", front="+Z", top="+Y")
        parts = []
        for called, takes, signals in rows:
            kind = component(called.capitalize(), {"+": need(5.0, takes=takes, end="socket"), "-": ground(end="socket"), **{f"S{n}": io(3.3, high=5, end="socket") for n in range(len(signals))}}, [("made up", "from the test")])
            parts.append(device(kind, called=called))
            wire((parts[-1], "+"), (pico, "VSYS" if takes > 60 else "3V3"), "red")
            wire((parts[-1], "-"), (pico, "GND"), "black")
            for n, pin in enumerate(signals):
                wire((parts[-1], f"S{n}"), (pico, pin), "blue", signal=f"{called}_{n}")
        return [pico, board(pico, *parts, size=size)]

    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(footprints, "CABLES", [called.capitalize() for called, *_ in rows])
        return circuit.clean(thing()._nurb_scene.circuit)


@pytest.fixture
def opened(monkeypatch):
    monkeypatch.setattr(own_board, "OPEN", True)


def test_a_design_gets_its_board_and_the_checks_say_nothing(opened):
    from nurb import circuit

    record = design(("air", 5, ["GP4", "GP5"]), ("fan", 200, ["GP15"]))
    found = own_board.made(record)
    assert own_board.loud(record) == {"fan": 200}
    assert found is own_board.made(record), "worked out once"
    assert not [f for f in circuit.check(record)["findings"] if f["rule"] == "no_board"]


def test_too_much_current_keeps_its_wires(opened):
    from nurb import circuit

    record = design(("one", 1200, ["GP2"]), ("two", 1200, ["GP3"]))
    with pytest.raises(own_board.Refused, match="2400 mA.*traces carry 2000.*keeps its wires") as no:
        own_board.made(record)
    assert no.value.size is None
    [said] = [f for f in circuit.check(record)["findings"] if f["rule"] == "no_board"]
    assert said["severity"] == "fail" and "no_board" in circuit.WAYS_OUT
    [plain] = [f["plain"] for f in circuit.check(record, circuit._Said)["findings"] if f["rule"] == "no_board"]
    assert plain == "This keeps its wires, because a board can't carry them all."


def test_one_that_does_not_fit_says_which_size_would(opened, monkeypatch):
    from nurb import circuit

    record = design(("air", 5, ["GP4", "GP5"]), ("lamp", 20, ["GP15"]))
    real = traces.route

    def narrow(laid, wanted):  # as if there were no way before the board is 15 mm longer
        if laid.size[0] < 75:
            raise traces.NoWay("lamp", "S0")
        return real(laid, wanted)

    monkeypatch.setattr(traces, "route", narrow)
    own_board._tried.cache_clear(), own_board._why_not.cache_clear()
    try:
        with pytest.raises(own_board.Refused, match=r"doesn't fit on two layers: there is no way left for Lamp. It does with size=\(75, 46\)"):
            own_board.made(record)
        [plain] = [f["plain"] for f in circuit.check(record, circuit._Said)["findings"] if f["rule"] == "no_board"]
        assert plain == "This needs a larger board, 75 × 46 mm."
    finally:
        own_board._tried.cache_clear(), own_board._why_not.cache_clear()
