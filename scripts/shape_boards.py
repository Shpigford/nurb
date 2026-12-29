"""Writes engine/src/nurb/board_data/shapes.json: the size, holes, pins and larger parts of a board, read from its maker's own board file.

    python scripts/shape_boards.py <folder for the files>

Only measured facts come out of a file: where something is and how big. What is printed at each pin is a drawing in there, so
somebody reads that and writes it in BOARDS, in the order of the row. The files are proposals: look at each new board as nurb
draws it, beside its maker's photo, before it goes in.
"""

import json
import math
import pathlib
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

OUT = pathlib.Path(__file__).parents[1] / "engine/src/nurb/board_data/shapes.json"
FEATHER_TOP = "BAT EN USB 13 12 11 10 9 6 5 SCL SDA"
HUZZAH_TOP = "BAT EN USB 13 12 27 33 15 32 14 SCL SDA"
QT_PY = {"JP1": "A0 A1 A2 A3 SDA SCL TX", "JP3": "5V GND 3V MO MI SCK RX"}
# {id in the board book: (repository, commit, file, color, {row of pins: what is printed there, from the left or from the top})}
BOARDS = {
    "adafruit_feather_rp2040": ("adafruit/Adafruit-Feather-RP2040-PCB", "Adafruit Feather RP2040.brd", "black", {"JP1": "RST 3.3V 3.3V GND A0 A1 A2 A3 24 25 SCK MO MI RX TX D4", "JP3": FEATHER_TOP}),
    "feather_m4_express": ("adafruit/Adafruit-Feather-M4-Express-PCB", "Adafruit Feather M4 Express.brd", "black", {"JP1": "RST 3V AREF GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX D4", "JP3": FEATHER_TOP}),
    "adafruit_feather_esp32s3_nopsram": ("adafruit/Adafruit-Feather-ESP32-S3-PCB", "Adafruit ESP32-S3 8MB No PSRAM.brd", "black", {"JP1": "RST 3V 3V GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX DB", "JP3": FEATHER_TOP}),
    "adafruit_feather_esp32s2": ("adafruit/Adafruit-ESP32-S2-Feather-PCB", "Adafruit Feather ESP32-S2 Rev C.brd", "black", {"JP1": "RST 3V 3V GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX DB", "JP3": FEATHER_TOP}),
    "adafruit_feather_esp32_v2": ("adafruit/Adafruit-ESP32-Feather-V2-PCB", "Adafruit ESP32 Feather V2.brd", "black", {"JP1": "RST 3V NC GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX 37", "JP3": HUZZAH_TOP}),
    "adafruit_feather_huzzah32": ("adafruit/Adafruit-HUZZAH32-ESP32-Feather-PCB", "Adafruit HUZZAH32 ESP32 Feather.brd", "black", {"JP1": "RST 3V NC GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX 21", "JP3": HUZZAH_TOP}),
    "feather_nrf52840_express": ("adafruit/Adafruit-nRF52-Bluefruit-Feather-PCB", "Adafruit nRF52840 Bluefruit Feather Express Rev E.brd", "black", {"MS1 low": "RST 3V AREF GND A0 A1 A2 A3 A4 A5 SCK MO MI RX TX D2", "MS1 high": FEATHER_TOP}),
    "adafruit_qtpy_rp2040": ("adafruit/Adafruit-QT-Py-RP2040-PCB", "Adafruit QT Py RP2040.brd", "black", QT_PY),
    "adafruit_qtpy_esp32c3": ("adafruit/Adafruit-QT-Py-ESP32-C3-PCB", "Adafruit QT Py ESP32-C3.brd", "black", QT_PY),
    "adafruit_qtpy_esp32s2": ("adafruit/Adafruit-QT-Py-ESP32-S2-PCB", "Adafruit QT Py ESP32-S2 Rev C.brd", "black", QT_PY),
    "adafruit_qtpy_esp32s3_nopsram": ("adafruit/Adafruit-QT-Py-ESP32-S3-PCB", "Adafruit QT Py ESP32-S3.brd", "black", QT_PY),
    "qtpy_m0": ("adafruit/Adafruit-QT-Py-PCB", "Adafruit QT Py.brd", "black", QT_PY),
    "adafruit_itsybitsy_rp2040": ("adafruit/Adafruit-ItsyBitsy-RP2040-PCB", "Adafruit ItsyBitsy RP2040.brd", "black", {"JP2": "BAT G USB 13 12 11 10 9 7 5 SCL SDA TX RX", "JP4": "RST 3V 3V VHI A0 A1 A2 A3 24 25 SCK MO MI 2"}),
    "adafruit_kb2040": ("adafruit/Adafruit-KB2040-PCB", "Adafruit KB2040.brd", "black", {"JP1": "D- RAW G RST 3V A3 A2 A1 A0 CLK MI MO 10", "JP2": "D+ TX RX G G 2 3 4 5 6 7 8 9"}),
    "sparkfun_pro_micro_rp2040": ("sparkfun/SparkFun_Pro_Micro-RP2040", "Hardware/SparkFun_ProMicro-RP2040.brd", "red", {"J3": "TX RX GND GND 2 3 4 5 6 7 8 9", "J4": "+ GND RST 3V3 A3 A2 A1 A0 SCK CI CO 21"}),
}
ESPRESSIF = "https://dl.espressif.com/dl/schematics/"
SEEED = "https://github.com/Seeed-Studio/OPL_Kicad_Library/blob/master/Seeed%20Studio%20XIAO%20Series%20Library/"


def tab(w, h, over, x, across):
    """A board whose radio reaches `over` mm out of its upper edge."""
    return {"size": [w, h + over], "outline": [[x, 0], [x + across, 0], [x + across, over], [w, over], [w, h + over], [0, h + over], [0, over], [x, over]]}


def row(names, start, end, **more):
    return {"piece": "pins", **more, "names": names.split(), "from": start, "to": end}


def xiao(name):
    """All of them have one outline. 1.27 and 2.92 mm from the corner to the first hole, then one every 2.54 mm."""
    beside = {"printed": False}
    return {"from": f"{SEEED}{name}.kicad_mod", "size": [17.78, 20.96], "color": "black", "corner": 1.9, "pieces": [
        {"piece": "usb", "at": [4.39, -1.5], "size": [9, 7.35], "side": "top"},
        row("D0 D1 D2 D3 D4 D5 D6", [1.27, 2.92], [1.27, 18.16], **beside), row("5V GND 3V3 D10 D9 D8 D7", [16.51, 2.92], [16.51, 18.16], **beside),
    ]}


# Boards whose makers publish a drawing with its sizes and no board file. The numbers are the drawing's, or measured in it.
DRAWN = {
    "espressif_esp32_devkitc_v4_wroom_32e": {"from": ESPRESSIF + "esp32_devkitc_v4_dimensions.pdf", **tab(27.94, 48.26, 6.04, 4.97, 18), "color": "black", "pieces": [
        {"piece": "shield", "at": [4.97, 0], "size": [18, 25.5]}, {"piece": "usb", "at": [10.4, 48.7], "size": [7.2, 6.6], "side": "bottom"},
        {"piece": "button", "at": [6.05, 50.5], "size": 2.8}, {"piece": "button", "at": [22, 50.5], "size": 2.8},
        row("3V3 EN VP VN 34 35 32 33 25 26 27 14 12 GND 13 D2 D3 CMD 5V", [1.27, 7.29], [1.27, 53.01], high=1.0), row("GND 23 22 TX RX 21 GND 19 18 5 17 16 4 0 2 15 D1 D0 CLK", [26.67, 7.29], [26.67, 53.01], high=1.0),
    ]},
    "espressif_esp32s3_devkitc_1_n8": {"from": ESPRESSIF + "PCB_ESP32-S3-DevKitC-1_V1.1_20220429.pdf", **tab(25.4, 62.74, 6.23, 3.7, 18), "color": "black", "pieces": [
        {"piece": "shield", "at": [3.7, 0], "size": [18, 25.5]}, {"piece": "usb", "at": [1.93, 62.66], "size": [8.18, 7.2], "side": "bottom"}, {"piece": "usb", "at": [15.29, 62.66], "size": [8.18, 7.2], "side": "bottom"},
        {"piece": "button", "at": [7.5, 55.3], "size": 2.8}, {"piece": "button", "at": [17.9, 55.3], "size": 2.8},
        row("3V3 3V3 RST 4 5 6 7 15 16 17 18 8 3 46 9 10 11 12 13 14 5V G", [1.27, 7.63], [1.27, 60.97], printed=False), row("G TX RX 1 2 42 41 40 39 38 37 36 35 0 45 48 47 21 20 19 G G", [24.13, 7.63], [24.13, 60.97], printed=False),
    ]},
    "espressif_esp32c3_devkitm_1_n4": {"from": ESPRESSIF + "PCB_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf", **tab(25.4, 38.91, 5.6, 6.05, 13.2), "color": "black", "guessed": ["how far its radio reaches over the edge"], "pieces": [
        {"piece": "shield", "at": [6.05, 0], "size": [13.2, 16.6]}, {"piece": "usb", "at": [8.39, 37.7], "size": [8.62, 6.8], "side": "bottom"},
        row("GND 3V3 3V3 IO2 IO3 GND RST GND IO0 IO1 IO10 GND 5V 5V GND", [1.27, 7.65], [1.27, 43.21], high=0.8), row("GND TX RX GND IO9 IO8 GND IO7 IO6 IO5 IO4 GND IO18 IO19 GND", [24.13, 7.65], [24.13, 43.21], high=0.8),
    ]},
    "waveshare_rp2040_zero": {"from": "https://www.waveshare.com/wiki/RP2040-Zero", "size": [18, 23.5], "color": "blue", "corner": 1, "pieces": [
        {"piece": "usb", "at": [4.4, -1.4], "size": [8.93, 7.6], "side": "top"}, {"piece": "button", "at": [4.4, 16.2], "size": 2.8}, {"piece": "button", "at": [13.5, 16.2], "size": 2.8},
        row("5V GND 3V3 29 28 27 26 15 14", [1.38, 1.59], [1.38, 21.91], printed=False), row("0 1 2 3 4 5 6 7 8", [16.62, 1.59], [16.62, 21.91], printed=False), row("13 12 11 10 9", [3.92, 22.12], [14.08, 22.12], printed=False),
    ]},
    # Sold by many, all after this one
    "makergo_esp32c3_supermini": {"from": "https://www.nologo.tech/product/esp32/esp32c3/esp32c3supermini/esp32C3SuperMini.html", "size": [18, 22.52], "color": "black", "corner": 0.3, "pieces": [
        {"piece": "usb", "at": [4.15, -1.95], "size": [9.3, 7.8], "side": "top"}, {"piece": "button", "at": [6.1, 8.7], "size": 2.8}, {"piece": "button", "at": [11.6, 8.7], "size": 2.8},
        row("5 6 7 8 9 10 20 21", [1.38, 1.5], [1.38, 19.28], printed=False), row("5V G 3.3 4 3 2 1 0", [16.62, 1.5], [16.62, 19.28], printed=False),
    ]},
    # Seen from its screen. It has no rows of pins, only sockets on its back.
    "sunton_esp32_2432S028": {"from": "https://github.com/witnessmenow/ESP32-Cheap-Yellow-Display/blob/main/OriginalDocumentation/2-Specification/ESP32-2432S028%20Specifications-EN.pdf", "size": [86, 50], "color": "yellow", "corner": 4, "guessed": ["how thick its screen is"], "pieces": [
        {"piece": "hole", "at": [[4, 4], [82, 4], [4, 46], [82, 46]], "across": 3.2}, {"piece": "screen", "at": [8.3, 0], "size": [69.2, 50]},
    ], "open": [
        "How thick it is: its maker gives no height for the screen, nor for the sockets and the radio on its back",
        "nurb plans with 5 mm in front of it and 10 mm behind it. Your last message has to say that these two are assumed, and that they can measure",
        "Its USB port is on the back, in the short edge left of the screen, its middle 15.6 mm from the upper edge",
        "Some have a second USB port in that same edge. So make the opening there as wide as the board allows, and ask nothing",
    ]},
    "seeeduino_xiao": xiao("XIAO-SAMD21-DIP"), "seeeduino_xiao_rp2040": xiao("XIAO-RP2040-DIP"), "seeed_xiao_esp32c3": xiao("XIAO-ESP32-C3-DIP"),
}
# Boards that differ in nothing one can see
SAME = {
    "adafruit_feather_esp32s3_4mbflash_2mbpsram": "adafruit_feather_esp32s3_nopsram", "adafruit_qtpy_esp32s3_4mbflash_2mbpsram": "adafruit_qtpy_esp32s3_nopsram",
    **{f"espressif_esp32s3_devkitc_1_{memory}": "espressif_esp32s3_devkitc_1_n8" for memory in ("n8r2", "n8r8", "n16", "n32r8", "n32r8_v1_1", "n32r16")},
}
# {what a part in the file is called: (the piece it is, its left, right, low and high side in the file, how far it stands out)}. The sizes are the drawing's in the same file, the heights the data sheets'.
PARTS = {
    "USB_C_CUSB31": ("usb", None, 3.3), "USB-C-16P": ("usb", None, 3.3), "4UCONN_20329": ("usb", None, 2.7), "JSTPH2": ("box", "cream", 5.5), "JST_SH4": ("box", "black", 3.0), "JST04_1MM_RA": ("box", "black", 3.0),
    "BTN_KMR2": ("button", "white", 2), "BTN_RKB2": ("button", "white", 2), "SPST_TACTILE_RA_2*4": ("box", "black", 3.5), "TACTILE_SWITCH_SMD_4.6X2.8MM": ("button", "white", 2),
    "ESP32-PICO-MINI": ("shield", None, 2.5), "QFN60_ESP32-S2-MINI": ("shield", None, 2.5), "WROOM32": ("shield", None, 3.3), "MDBT50": ("shield", None, 2.2),
    "QFN56": ("chip", None, 0.9), "QFN-56": ("chip", None, 0.9), "PQFN64": ("chip", None, 0.9), "QFN32": ("chip", None, 0.9),
}
# {id: how far the middle of its USB opening is over the board}, measured on the front face of the port in its maker's own 3D
# model, December 28, 2026. Adafruit's are in github.com/adafruit/Adafruit_CAD_Parts at commit 0be074c1, by the number behind each.
# The others keep nurb's 1.3 mm: their makers publish no model and no view from the side.
PORTS = {
    "adafruit_feather_rp2040": 1.69, "feather_m4_express": 1.27, "adafruit_feather_esp32s3_nopsram": 1.61, "adafruit_feather_esp32s2": 1.59,  # 4884, 3857, 5323, 5303
    "adafruit_feather_esp32_v2": 1.62, "adafruit_feather_huzzah32": 1.27, "feather_nrf52840_express": 1.27, "adafruit_itsybitsy_rp2040": 1.27,  # 5400, 3405, 4062, 4888
    "adafruit_qtpy_rp2040": 1.59, "adafruit_qtpy_esp32c3": 1.62, "adafruit_qtpy_esp32s2": 1.59, "adafruit_qtpy_esp32s3_nopsram": 1.59, "qtpy_m0": 1.6, "adafruit_kb2040": 1.59,  # 4900, 5405, 5325, 5426, 4600, 5302
    "seeeduino_xiao": 1.3, "seeeduino_xiao_rp2040": 1.6,  # files.seeedstudio.com/wiki: seeeduino-xiao-samd21-3d-model.zip, seeed-studio-xiao-rp2040-3d-model.zip
    "waveshare_rp2040_zero": 1.67,  # files.waveshare.com/upload/f/f7/RP2040_Zero_stp.zip
}
num = lambda e, k: float(e.get(k) or 0)  # noqa: E731
near = lambda v: round(v, 2) + 0.0  # noqa: E731


def arc(w):
    """The points along a line of the file, which may be bent."""
    x1, y1, x2, y2, bend = (num(w, k) for k in ("x1", "y1", "x2", "y2", "curve"))
    if not bend:
        return [(x1, y1), (x2, y2)]
    turn, long = math.radians(bend), math.hypot(x2 - x1, y2 - y1)
    r, h = long / 2 / math.sin(turn / 2), long / 2 / math.tan(turn / 2)
    cx, cy = (x1 + x2) / 2 - h * (y2 - y1) / long, (y1 + y2) / 2 + h * (x2 - x1) / long
    first = math.atan2(y1 - cy, x1 - cx)
    return [(cx + abs(r) * math.cos(first + turn * i / 8), cy + abs(r) * math.sin(first + turn * i / 8)) for i in range(9)]


def read(text, printed, color):
    board = ET.fromstring(text).find(".//board")
    kinds = {(lib.get("name"), lib.get("urn"), p.get("name")): p for lib in board.iter("library") for p in lib.iter("package")}
    nets = {(c.get("element"), c.get("pad")): s.get("name") for s in board.iter("signal") for c in s.iter("contactref")}
    edge = [w for w in board.find("plain").iter("wire") if w.get("layer") == "20"]
    parts = []
    for e in board.find("elements"):
        kind = kinds[e.get("library"), e.get("library_urn"), e.get("package")]
        turn, flip = math.radians(float(re.sub("[^0-9.]", "", e.get("rot") or "0"))), "M" in (e.get("rot") or "")

        def to(x, y, e=e, c=math.cos(turn), s=math.sin(turn), flip=flip):
            across = c * x - s * y
            return num(e, "x") + (-across if flip else across), num(e, "y") + s * x + c * y

        parts.append((e, kind, to, flip))
    line = [q for w in edge for q in arc(w)]
    if not line:
        raise ValueError("it has no edge")
    x0, y1 = min(q[0] for q in line), max(q[1] for q in line)
    w, h = max(q[0] for q in line) - x0, y1 - min(q[1] for q in line)
    face = lambda x, y: (near(x - x0), near(y1 - y))  # noqa: E731
    bent = [abs(num(k, "x2") - num(k, "x1")) for k in edge if abs(num(k, "curve")) == 90]
    out = {"size": [near(w), near(h)], "color": color, "corner": near(max(bent, default=0.3)), "pieces": []}
    holes = [(*face(num(k, "x"), num(k, "y")), near(num(k, "drill"))) for k in board.find("plain").iter("hole")]
    rows, behind = {}, False
    for e, kind, to, flip in parts:
        name, called = e.get("package").upper(), e.get("name")
        if "MOUNTINGHOLE" in name or kind.find("hole") is not None and len(kind.findall("hole")) == 1 and "HOLE" in name:
            holes += [(*face(*to(num(k, "x"), num(k, "y"))), near(num(k, "drill"))) for k in kind if k.tag in ("pad", "hole")]
        if flip and len(kind.findall("smd")) >= 2 and not name.startswith(("SOLDERJUMPER", "SJ", "FIDUCIAL", "TESTPOINT", "JSTPH", "USB-SOLDER")):
            behind = True
        if called.split()[0] in {row.split()[0] for row in printed}:
            for k in kind.iter("pad"):
                x, y = face(*to(num(k, "x"), num(k, "y")))
                if num(k, "drill") > 2:
                    holes.append((x, y, near(num(k, "drill"))))
                else:
                    high = " high" if y < h / 2 else " low"
                    rows.setdefault(called + high if called + high in printed else called, {})[x, y] = nets.get((called, k.get("name")))
        for start, (piece, look, tall) in PARTS.items():
            if name.startswith(start) and not flip:
                drawn = [k for k in kind if k.get("layer") in ("21", "51")]
                corners = [to(x, y) for x in _ends(drawn, "x") for y in _ends(drawn, "y")]
                (left, top), (right, low) = face(min(q[0] for q in corners), max(q[1] for q in corners)), face(max(q[0] for q in corners), min(q[1] for q in corners))
                it = {"piece": piece, "at": [left, top], "size": [near(right - left), near(low - top)]}
                if piece == "usb":
                    it["side"] = min({"left": left, "right": w - right, "top": top, "bottom": h - low}.items(), key=lambda side: side[1])[0]
                if piece == "box":
                    it |= {"color": look, "high": tall}
                if piece == "button":
                    it = {"piece": "button", "at": [near((left + right) / 2), near((top + low) / 2)], "size": 2.8}
                out["pieces"].append(it)
                break
    for across in sorted({hole[2] for hole in holes}):
        out["pieces"].insert(0, {"piece": "hole", "at": sorted([x, y] for x, y, a in holes if a == across), "across": across})
    for row, names in printed.items():
        lies = max(p[0] for p in rows[row]) - min(p[0] for p in rows[row]) > max(p[1] for p in rows[row]) - min(p[1] for p in rows[row])
        # Along the edge: a half hole and a whole one for the same pin. The whole one is further in.
        spots = {}
        for x, y in rows[row]:
            along, deep = (x, min(y, h - y)) if lies else (y, min(x, w - x))
            if along not in spots or deep > spots[along][0]:
                spots[along] = deep, (x, y)
        spots = [spots[k][1] for k in sorted(spots)]
        names = names.split()
        if len(names) != len(spots):
            raise ValueError(f"{row} has {len(spots)} pins and {len(names)} names")
        # On a small board, or one that is all radio, a plug or a button would cover the names, so they stand beside it.
        looks = {"printed": False} if min(w, h) < 20 or any(it["piece"] == "shield" and it["size"][1] > h - 6 for it in out["pieces"]) else {"high": 1.0}
        out["pieces"].append({"piece": "pins", **looks, "names": names, "nets": [rows[row][spot] or "" for spot in spots], "from": list(spots[0]), "to": list(spots[-1])})
    if behind:
        out["behind"] = True
    return out


def _ends(drawn, k):
    at = [num(w, name) for w in drawn for name in (f"{k}1", f"{k}2") if w.get(name)]
    return min(at), max(at)


PLACE = {"3V": "3V", "3.3": "3V", "3.3V": "3V", "3V3": "3V", "GND": "GND", "G": "GND"}
OTHER = {"MO": ("MOSI",), "CO": ("MOSI",), "MI": ("MISO",), "CI": ("MISO",), "CLK": ("SCK", "CLK")}
NO_CODE = {"BAT", "EN", "USB", "RST", "AREF", "NC", "RAW", "D-", "D+", "5V", "VHI", "+", "DB"}


def pins(kind, piece, book):
    """For each printed name the pin's name in the board book. A name that leads nowhere stops the script."""
    names = {name: pin for pin, (_, *more) in book[kind]["pins"].items() for name in (pin, *more)}
    out = []
    for name, net in zip(piece["names"], piece.pop("nets", [None] * len(piece["names"])), strict=True):
        said = [name, *OTHER.get(name, ()), *(f"{front}{name}" for front in ("D", "IO", "I", "GP") if name.isdigit())]
        pin = PLACE.get(name) or next((names[one] for one in said if one in names), None)
        if pin is None and name not in NO_CODE:
            raise ValueError(f"{kind}: nurb has no pin for {name} ({net})")
        if net is not None and name in PLACE and not re.search("3.?3V|3V3|GND", net):
            raise ValueError(f"{kind}: {name} hangs on {net}")
        out.append(pin or "")
    return out


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    book = json.loads((OUT.parent / "boards.json").read_text())
    book, done = book.get("boards", book), {}
    for kind, (repository, name, color, printed) in BOARDS.items():
        kept = folder / f"{kind}.json"
        if not kept.exists():
            commit = json.load(urllib.request.urlopen(f"https://api.github.com/repos/{repository}/commits/HEAD"))["sha"]
            link = f"{repository}/raw/{commit}/{urllib.parse.quote(name)}"
            kept.write_text(json.dumps({"link": f"https://github.com/{link}", "text": urllib.request.urlopen(f"https://github.com/{link}").read().decode()}))
        kept = json.loads(kept.read_text())
        try:
            shape = read(kept["text"], printed, color)
            for piece in shape["pieces"]:
                if piece["piece"] == "pins":
                    piece["pins"] = pins(kind, piece, book)
        except ValueError as exc:
            sys.exit(f"{kind}: {exc}")
        done[kind] = {"from": kept["link"], **shape}
    for kind, shape in DRAWN.items():
        done[kind] = {**shape, "pieces": [{**piece, "pins": pins(kind, piece, book)} if piece["piece"] == "pins" else piece for piece in shape["pieces"]]}
    for kind, middle in PORTS.items():
        done[kind]["pieces"] = [{**piece, "middle": middle} if piece["piece"] == "usb" else piece for piece in done[kind]["pieces"]]
    done |= {kind: done[like] for kind, like in SAME.items()}
    OUT.write_text("{\n" + ",\n".join(f"{json.dumps(kind)}: {json.dumps(done[kind])}" for kind in sorted(done)) + "\n}\n")
    print(len(done), "boards")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
