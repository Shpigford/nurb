"""A whole plant on a Pico, written with the words a design uses: a carrier, a screen, two cables, and what goes wrong with them."""

import pytest

from nurb import circuit, electronics
from nurb.assembly import _active, _Recorder

import pico_plant as bought

HANGS = {"VSYS": "VSYS", "GND": "GND", **bought.SCREEN_PINS, **bought.STICK}
WIRES = {
    "soil black": ("soil_cable.black", "carrier.GND b", None), "soil red": ("soil_cable.red", "carrier.3V3 b", None),
    "soil white": ("soil_cable.white", "carrier.GP4 b", "soil_data"), "soil green": ("soil_cable.green", "carrier.GP5 b", "soil_clock"),
    "driver black": ("driver_cable.black", "carrier.GND b", None), "driver red": ("driver_cable.red", "carrier.VBUS b", None),
    "driver white": ("driver_cable.white", "carrier.GP22 b", None),
    "pump red": ("pump.red", "driver.OUT+", None), "pump black": ("pump.black", "driver.OUT-", None),
}


def plant(leave=(), **moved):
    """The plant's record. `moved` puts the far end of a wire somewhere else: soil_red="carrier.VBUS b"."""
    rec = _Recorder()
    _active.append(rec)
    try:
        d = {name: electronics.device(getattr(bought, name.upper()), called=name) for name in ("pico", "carrier", "screen", "soil", "soil_cable", "driver", "driver_cable", "pump", "charger")}
        electronics.plug(d["pico"], d["carrier"], {p: p for p in ("VBUS", "VSYS", "3V3", "GND", *bought.HOLDS)})
        electronics.plug(d["screen"], d["carrier"], {a: f"{b} a" for a, b in HANGS.items()}, signals={p: f"screen_{p.lower()}" for p in bought.SCREEN_PINS})
        electronics.plug(d["soil"], d["soil_cable"], {c: f"{c} plug" for c in ("red", "black", "white", "green")})
        electronics.plug(d["driver"], d["driver_cable"], {"GND": "black plug", "VIN": "red plug", "SIG": "white plug"})
        for name, (a, b, signal) in WIRES.items():
            if name not in leave:
                (one, pin), (other, far) = a.split("."), moved.get(name.replace(" ", "_"), b).split(".")
                electronics.wire((d[one], pin), (d[other], far), "red", signal=signal)
        electronics.plug(d["charger"], d["pico"], {"USB": "USB", "GND": "USB GND"})
        electronics.runs(d["pico"], "thirsty")
    finally:
        _active.pop()
    return circuit.clean(electronics.settled(rec, [], {}))


def test_it_passes_and_needs_no_soldering_and_no_extra_wire():
    record = plant()
    said = circuit.told(record)
    assert circuit.check(record)["findings"] == [] and circuit.jumpers(record) == {}
    signals = said["programs"][0]["signals"]
    assert signals["pump"] == "board.GP22" and signals["soil_data"] == "board.GP4" and signals["screen_clk"] == "board.GP10" and len(signals) == 13
    # 370 mA for the pump, 40 for the screen, 250 kept free for the board, and the sensor through a converter.
    assert said["budget"]["charger.USB"] == {"draws": 676, "peak": 2156, "gives": 2500}


@pytest.mark.parametrize("moved, rule", [
    ({"soil_white": "carrier.GP5 b", "soil_green": "carrier.GP4 b"}, "crossed_bus"),
    ({"soil_red": "carrier.VSYS b"}, "too_many_volts"),
    ({"pump_red": "carrier.GP22 b"}, "motor_on_pin"),
    ({"driver_white": "carrier.GP10 b"}, "pin_twice"),  # the screen's clock
    ({"driver_white": "carrier.GP9 b"}, "pin_twice"),  # another line of the screen
    ({"driver_white": "carrier.GP16 b"}, "pin_twice"),  # the joystick, which no program uses
    ({"driver_red": "carrier.3V3 b"}, "pin_full"),
    ({"leave": ("driver black",)}, "no_ground"),
])
def test_each_wrong_wire_is_found(moved, rule):
    found = circuit.check(plant(**moved))["findings"]
    assert rule in [f["rule"] for f in found if f["severity"] == "fail"], found
