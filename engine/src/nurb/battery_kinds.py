"""What a battery is, whatever it sits in, and what may be joined to it.

A component says with `battery=` what gives its power: which kind, how many cells in a row, how much is in it, and how fast it may be
charged. KINDS has what is the same for all of one kind, and board_data/battery_pins.json what a board does with the pin that
a battery goes on: whether USB charges it there, with how much, and which drawing says so. `check` holds the two against
each other, by the wires alone. Nothing here trusts what somebody does first, or that they read a warning.

What a design says of a board's pin counts for nothing: a board is known by its id, and a stranger wrote the design.

OPEN is the one switch. While it is closed nurb has no lithium battery and no such word, as before.
"""

import functools
import json
import math
import pathlib

OPEN = True
PARTS = frozenset({"lithium"})

# Of one cell, in volts: just charged or new, in the middle of its use, and empty. Where each is from stands in docs/electronics/BATTERIES.md. `charges` is at which voltage a charger for it stops, and None for what no gadget ever charges.
KINDS = {
    "lithium": {"full": 4.2, "middle": 3.7, "empty": 3.0, "charges": 4.2, "says": "lithium battery"},
    "alkaline": {"full": 1.6, "middle": 1.25, "empty": 0.8, "charges": None, "says": "ordinary batteries"},
    "nimh": {"full": 1.4, "middle": 1.2, "empty": 1.0, "charges": None, "says": "rechargeable AA or AAA batteries"},
    "coin": {"full": 3.3, "middle": 2.9, "empty": 2.0, "charges": None, "says": "coin cell"},
}
MOST_MAH = 20000
FAIL = "fail"
UNPROTECTED = "has to have its protection built in, which switches it off before it is too empty and in a short circuit. Take one whose maker says so"


def clean(given):
    """`battery=` with nothing in it but what it holds. Raises ValueError that says what to write."""
    if not isinstance(given, dict) or given.get("kind") not in KINDS or not set(given) <= {"kind", "cells", "mah", "charge", "protected", "plug"}:
        raise ValueError(f'battery says what gives the power, like {{"kind": "lithium", "mah": 500, "charge": 500, "protected": True}}. kind is one of {", ".join(KINDS)}')
    kind, cells = given["kind"], given.get("cells", 1)
    if type(cells) is not int or not 1 <= cells <= 10:
        raise ValueError("battery: cells is how many sit in a row, from 1 to 10")
    for k in ("mah", "charge"):
        if k in given and (type(given[k]) not in (int, float) or not math.isfinite(given[k]) or not 0 < given[k] <= MOST_MAH):
            raise ValueError(f"battery: {k} is {'how much is in it, in mAh' if k == 'mah' else 'the most mA its maker lets it be charged with'}")
    if "plug" in given and not (isinstance(given["plug"], str) and 0 < len(given["plug"].strip()) <= 40):
        raise ValueError('battery: plug is the maker whose boards it plugs into the right way round, like "Adafruit"')
    if kind == "lithium":
        if given.get("protected") is not True:
            raise ValueError(f"battery: a lithium battery {UNPROTECTED}")
        if cells > 1:
            raise ValueError("battery: nurb doesn't join lithium cells in a row, because each has to be charged and watched by itself. Take one cell, and a step-up converter when something needs more volts")
        if "charge" not in given:
            raise ValueError("battery: say with charge= how many mA its maker lets it be charged with at most. Without that number nobody can tell which charger is safe, so take another battery")
    elif "charge" in given:
        raise ValueError(f"battery: nothing in a gadget charges {KINDS[kind]['says']}, so leave charge out")
    return {"kind": kind, "cells": cells, **{k: given[k] for k in ("mah", "charge", "plug") if k in given}, **({"protected": True} if given.get("protected") is True else {})}


@functools.lru_cache(maxsize=1)
def _pins():
    return json.loads((pathlib.Path(__file__).with_name("board_data") / "battery_pins.json").read_text(encoding="utf-8"))


def at(board, pin):
    """What nurb has read of a battery on this pin of a board: {"charges": mA, "low", "high", "end", "plug", "sources"}, or None for a pin
    nobody has looked up. `charges` is 0 only where the maker says or draws that USB pushes nothing into it. Without that number nobody
    knows, and no battery goes there. So left out on purpose, because USB does get there and is no charger:
    - Pico, VSYS: over the diode from VBUS. Its data sheet asks for a second one there: https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf
    - Uno and Nano, VIN: the regulator has a diode from its output back to its input, so USB feeds empty batteries there.
      https://content.arduino.cc/assets/UNO-TH_Rev3e_sch.pdf, https://content.arduino.cc/assets/NanoV3.3_sch.pdf, and "Protection Diodes" in
      https://www.onsemi.com/pdf/datasheet/ncp1117-d.pdf and https://www.ti.com/lit/ds/symlink/lm1117.pdf"""
    return _pins().get(board, {}).get(pin)


def pins_of(board):
    """{pin: what `at` says} of a board."""
    return _pins().get(board, {})


def of(kind):
    """The battery of a device's record, or None."""
    return kind.get("battery")


def packs(w):
    return [d for d, kind in w.devices.items() if of(kind)]


def plugs_in(devices, join):
    """Whether this join brings a battery's power: that one is made last of all, with every wire in its place and no cable in the board."""
    return any("battery" in devices[d] and devices[d]["pins"][p]["does"] in ("supply", "ground") for pair in join["pairs"] for d, p in pair)


def _charges(w, x):
    """(mA that come out of this pin into a battery on it, does nurb know), by the board's drawing or the charger's own words."""
    device = w.devices[x[0]]
    if "runs" in device:
        mA = (at(device["runs"], x[1]) or {}).get("charges")
        return (mA, True) if type(mA) in (int, float) else (0, False)
    return w.pins[x].get("charges", 0), True


def takes(w, cell, x):
    """Whether this battery may hang on that pin of a board as far as charging goes. `batteries.charged` asks for every pin it doesn't know."""
    battery = of(w.devices[cell])
    mA, known = _charges(w, x)
    return known and (not mA or bool(battery) and KINDS[battery["kind"]]["charges"] is not None)


def check(w, say):
    """What is wrong with the batteries of a design, by its wires."""
    drawn = any("piece" in device for device in w.devices.values())
    for d in packs(w):
        battery, pluses = of(w.devices[d]), w.of_device(d, "supply")
        kind, name = KINDS[battery["kind"]], w.name(d)
        if drawn and "piece" not in w.devices[d]:
            say(FAIL, "battery_unseen", f"{name} isn't in the picture, so nobody can tell whether it has room or how it comes out again. Put it in its place in the case.", *pluses)
        full, empty = (round(kind[k] * battery["cells"], 2) for k in ("full", "empty"))
        for x in pluses:
            it = w.pins[x]
            if it["volts"] < full - 0.01 or it.get("empty", math.inf) > empty + 0.01:
                say(FAIL, "battery_volts", f"{name} gives {full:g} V when it is full and {empty:g} V when it is empty, and the design counts with less than that range. Write supply({full:g}, empty={empty:g}).", x)
            on = [y for y in w.net_of.get(x, ()) if y[0] != d]
            chargers = [(y, mA) for y in on if (mA := _charges(w, y)[0])]
            if kind["charges"] is None:
                for y, mA in chargers:
                    if "runs" not in w.devices[y[0]]:  # a board's is said by `batteries.charged`
                        say(FAIL, "battery_charged", f"{w.pin(y)} is a charger for lithium batteries, and {name} may never be charged: it can leak, burst or burn. Take a lithium battery that is made for it.", x, y)
            else:
                _charged(w, say, battery, name, x, on, chargers)
            _empty(w, say, battery, kind, name, x, on)
        _in_a_row(w, say, d, name)


def _charged(w, say, battery, name, x, on, chargers):
    if on and not chargers:
        say(FAIL, "never_charged", f"Nothing charges {name}. Take a board that has a charger for it, or put a charger board between the two.", x)
    if len(chargers) > 1:
        say(FAIL, "two_chargers", f"{' and '.join(w.pin(y) for y, _ in chargers)} both charge {name}. Only one of them may.", x, *(y for y, _ in chargers))
    for y, mA in chargers:
        if mA > battery["charge"]:
            say(FAIL, "charged_too_fast", f"{w.pin(y)} charges with {mA:g} mA, and {name} takes {battery['charge']:g} mA at most. Take a larger battery, or a charger that gives less.", x, y)
    for join in w.joins:
        for one, other in ((a, b) for pair in join["pairs"] for a, b in (map(tuple, pair), map(tuple, pair[::-1]))):
            if one != x:
                continue
            if join["kind"] == "wire":
                say(FAIL, "battery_soldered", f"{name} is joined with single wires, and its two ends could touch while somebody holds them. Take one with a plug, and plug it in last.", x)
            elif (battery.get("plug") or "?").lower() != ((at(w.devices[other[0]].get("runs"), other[1]) or w.pins[other]).get("plug") or "").lower():
                say(FAIL, "plug_turned", f"Nobody says that the plug of {name} is wired the same way round as {w.name(other[0])}. The same plug can have red and black swapped, and that breaks the board. Take a battery of the board's own maker.", x, other)


def _empty(w, say, battery, kind, name, x, on):
    """Does what hangs on it still run when half of it is used up? What runs on until it is nearly empty is fine."""
    middle = kind["middle"] * battery["cells"]
    for y in on:
        low = (at(w.devices[y[0]].get("runs"), y[1]) or {}).get("low", w.pins[y].get("low", 0)) if w.pins[y]["does"] == "need" else 0
        if low > middle:
            say(FAIL, "stops_early", f"{w.pin(y)} needs {low:g} V, and {name} gives less than that when half of it is still in. Take one with more volts, or a converter that makes more of it.", x, y)


def _in_a_row(w, say, d, name):
    """Plus of one on minus of the other. Two with their plus joined are two supplies, which `circuit` says."""
    for x in w.of_device(d, "ground"):
        for y in w.on(x, "supply"):
            if y[0] != d and (of(w.devices[y[0]]) or "cells" in w.devices[y[0]]):
                say(FAIL, "in_a_row", f"{name} and {w.name(y[0])} are joined in a row, and then one of them can run backward when it is empty first. Take one holder for all of them, or a converter.", x, y)
