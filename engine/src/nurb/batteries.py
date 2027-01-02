"""A gadget on batteries: the cells its holder takes, their step and their picture, how they are changed, and the holder's wire.

A holder that nurb knows says in its record's `cells` what goes in, how many, and how it opens. The cells and the cable that the
code goes through are on the list by themselves, so no design draws them. That cable is a tool: with batteries it never lies in
the picture of the finished thing.
"""

import io
import math
import re

import numpy as np

from . import battery_kinds
from .canvas import Canvas, box

CABLE = re.compile(r"\busb\b.*\bcable\b|\b(data|charging) cable\b", re.I)
# What somebody hears who wants a bare holder for an 18650, or a pack of their own.
NO_HOLDER = "nurb doesn't help with bare lithium cells, because nothing protects the joints you would solder between the cell and its fuse. Take a finished box, a USB power bank with a slot for the cell, a round battery that is sold with its protection, wires and plug, or known(\"lithium\")"
WIRE = 0.75  # half a wire, in mm
# What gives power out of cells, by its name, where its record doesn't say so. A power bank has a charger and a plug of its own.
CELLS = re.compile(r"\b(batter(y|ies)|coin cells?|button cells?|AAA?|[CL]I?R ?\d{4}|li-?(ion|po(ly)?)|18650)\b", re.I)
# The one pin of a board on which nurb has read up what its USB plug does to batteries. Elsewhere a charger may hang on it, or the plug's 5 V.
TAKES = {"clue_nrf52840_express": "BAT", "cytron_motion_2350_pro": "VIN", "arduino_uno": "VIN", "arduino_nano": "VIN", **dict.fromkeys(("raspberry_pi_pico", "raspberry_pi_pico_w", "raspberry_pi_pico2", "raspberry_pi_pico2_w"), "VSYS")}


def charged(w):
    """[(the battery's pin, the board's pin)] where plugging in USB may push current into batteries that nobody may charge."""
    packs = [d for d, kind in w.devices.items() if "runs" not in kind and ("cells" in kind or "battery" in kind or CELLS.search(kind["name"]) and not re.search(r"power bank|charger|clock", kind["name"], re.I))]
    return [
        (x, y) for d in packs for x in w.of_device(d, "supply") for y in w.on(x, "supply", "need", "io")
        if y[0] != d and (board := w.devices[y[0]].get("runs")) and TAKES.get(board) != y[1] and not battery_kinds.takes(w, d, y)
    ]


def holders(record):
    """{called: (the cell, how many, how it opens)}"""
    return {called: tuple(kind["cells"]) for called, kind in record["devices"].items() if "cells" in kind}


def goes_in_a_box(name, things):
    """Whether a list may have this lithium cell: it is a finished box for one, a battery with its plug on, or a protected cell beside such a box."""
    box = lambda one: "power bank" in one.lower()  # noqa: E731
    return box(name) or bool(re.search(r"\bwith\b.*\bplug\b", name, re.I)) or bool(re.search(r"(?<!un)protected", name, re.I)) and any(box(one) and "slot" in one.lower() for one in things)


def charges(record):
    """{called: (its mAh, the board or charger whose cable charges it, with how many mA)} of the lithium batteries in it."""
    out = {}
    for join in record["joins"]:
        for a, b in join["pairs"]:
            for (one, _), (other, pin) in ((a, b), (b, a)):
                battery, board = battery_kinds.of(record["devices"][one]), record["devices"][other]
                mA = (battery_kinds.at(board.get("runs"), pin) or board["pins"][pin]).get("charges")
                if battery and battery["kind"] == "lithium" and mA:
                    out[one] = battery.get("mah"), other, mA
    return out


def alone(record):
    """Whether batteries are all that feeds it: then nothing else brings a USB cable along."""
    return bool(holders(record) or charges(record)) and not any("usb" in kind["name"].lower() and any(pin["does"] == "supply" for pin in kind["pins"].values()) for kind in record["devices"].values() if "runs" not in kind)


def bought(record):
    """{name: count} of what a design on batteries takes and doesn't draw."""
    out = {}
    for name, many, _ in holders(record).values():
        out[name] = out.get(name, 0) + many
    if alone(record):
        for board in record["programs"]:
            ends = {pin.get("end", "") for name, pin in record["devices"][board]["pins"].items() if name.startswith("USB")}
            ends |= {it["usb"] for it in battery_kinds.pins_of(record["devices"][board].get("runs")).values() if "usb" in it}
            plug = "USB-C" if "usb-c" in ends else "Micro USB" if "usb-micro" in ends or not any(ends) and record["devices"][board].get("runs", "").startswith("raspberry_pi_pico") else "USB"
            out[f"{plug} cable that also carries data, {'for the code and to charge it' if charges(record) else 'only for the code'}"] = 1
    return out


def fill(record, spoken):
    """The step that puts the cells in, while the holder is still in somebody's hand."""
    return [
        {"text": f"Put {many} {_many(name)} into {spoken(called)}.", "more": f"{opens} Turn each one as the drawing inside shows. Leave the switch off for now.",
         "pictures": [(Cells(many), None, "")], "uses": []}
        for called, (name, many, opens) in holders(record).items()
    ]


def change(record, spoken, lid=None):
    """What to do when they are empty, as the last thing to know."""
    out = []
    for called, (_, many, opens) in holders(record).items():
        off = f"Take off {lid} the way you put it on. " if lid else ""
        out.append({"text": "When they are empty: change the batteries.", "more": f"Switch it off first. {off}{opens} Change all {many} at once, and turn each one as the drawing inside shows.", "pictures": [(Cells(many), None, "")], "uses": []})
    return out[:1]


def charge(record, spoken):
    """How a lithium battery is charged, and where it goes at the end, as the last thing to know."""
    out = []
    for called, (mah, board, mA) in charges(record).items():
        long = f" From empty to full takes about {math.ceil(mah / mA * 1.25)} hours." if mah else ""  # the last part goes slower
        out.append({"text": "When it is empty: charge it.", "more": f"Plug a USB cable into {spoken(board)}, and the other end into any phone charger. Charge it while you’re at home.{long} When it has grown thick or is soon empty again, unplug it and take it to a place that collects old batteries.", "pictures": None, "uses": []})
    return out[:1]


def _many(name):
    return re.sub(r"\bbattery\b", "batteries", name)


class Cells:
    """The open holder from above with its cells beside each other. In the holders for three their maker's photos show the springs, where the
    flat end goes: outside at the side the wire leaves by, and in the middle at the other. Of any other holder no end is marked."""

    def __init__(self, many):
        self.many = many

    def pixels(self, width, height, dark=False, scale=2.0):
        w, h = 15.6 * self.many + 6, 78.0  # an AA cell is 14.5 x 50.5 mm
        c, k = Canvas(width, height), min(width * 0.86 / (w + 22), height * 0.9 / (h + 12))
        with c.moved(k, 0, 0, k, (width - (w + 22) * k) / 2, (height - (h + 12) * k) / 2 + 12 * k):
            for x, color in ((w - 10, "#e0382b"), (w - 7, "#59626d" if dark else "#23282f")):
                c.line([("m", (x, 2)), ("c", (x, -14, w + 18, -12, x + 26, 26))], color, 1.7)
            c.fill(box(0, 0, w, h, 3), "#2b3036")
            c.line(box(0, 0, w, h, 3), "#6b7582", 0.6)
            c.fill(box(3, 17, w - 6, 57, 1.5), "#15181c")
            for n in range(self.many):
                x = 3.4 + 15.6 * n
                c.fill(box(x, 20.2, 14.6, 50.5, 1.6), "#3a9a4a")
                if self.many == 3:
                    up = n == 1
                    c.fill(box(x + 4.8, 18.4 if up else 70.6, 5, 2, 0.5), "#cfd5da")
                    c.fill(box(x, 20.2 if up else 61.7, 14.6, 9, 1.6), "#c9a45c")
                    c.text(x + 7.3, 38 if up else 58, "+", 9, "#ffffff")
                c.fill(box(x + 2, 20.6, 2.4, 49.6, 1), "#ffffff", 0.2)
        return c.pixels(scale)


def wired(record, glb):
    """The GLB with the wires of its holders in it as they lie, from `inside`: only shown, and nothing measures them."""
    import trimesh

    from . import inside
    from .wiring_steps import _tube

    mine = {**holders(record), **charges(record)}
    rows = [row for row in (inside.kept(record, glb) or {}).get("cables", ()) if mine.keys() & set(row["ends"])] if mine else []
    if not rows:
        return glb
    scene = trimesh.load(io.BytesIO(glb), file_type="glb", process=False)
    after = 1 + max((int(name.rsplit("@", 1)[1]) for name in scene.graph.nodes_geometry if name.count("@") >= 2), default=0)
    for n, row in enumerate(rows):
        _, mesh = _tube(np.array(row["points"]), WIRE, row["color"])
        name = f"context@{n}@{after}"
        mesh.metadata.update(look={"color": row["color"]}, sculpted=True, placed=[{"kind": "obstacle", "name": "The batteries' wire", "painted": "face", "faces": len(mesh.faces)}])
        scene.add_geometry(mesh, node_name=name, geom_name=name)
    return scene.export(file_type="glb")


def drawn_cable(record):
    """What an agent hears when it drew the cable for the code into a gadget on batteries."""
    name = (record.get("looks") or {}).get("cable")
    if not name or not alone(record):
        return []
    return [f"{name!r} is drawn in the design, and it runs on batteries: that cable is only for the code, and nobody wants it in the picture. Take it out. nurb has it on the list by itself, and the batteries too."]
