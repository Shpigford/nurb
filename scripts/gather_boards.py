"""Writes engine/src/nurb/board_data/boards.json: what nurb takes from the makers' own files about each board that runs CircuitPython.

    python3 scripts/gather_boards.py <circuitpython> [board ids]

The first is a checkout at the version nurb installs. Without ids it does the boards that are in the file already. A new board
is its id here, and no code. Each board's CircuitPython is
fetched once for each version, to know its size and its hash.
"""

import concurrent.futures
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import urllib.request

OUT = pathlib.Path(__file__).parents[1] / "engine/src/nurb/board_data/boards.json"
# What people call a board, where its files say it longer.
CALLED = {
    "clue_nrf52840_express": "CLUE", "raspberry_pi_pico": "Pico", "raspberry_pi_pico_w": "Pico W", "raspberry_pi_pico2": "Pico 2", "raspberry_pi_pico2_w": "Pico 2 W",
}
FILE = "https://downloads.circuitpython.org/bin/{0}/en_US/adafruit-circuitpython-{0}-en_US-{1}.uf2"


def said(text, name):
    """What a makefile or a header gives this name."""
    found = re.search(rf"^\s*(?:#\s*define\s+)?{name}\b\s*[?:]?=?\s*(.+?)\s*(?://.*)?$", text, re.M)
    return found[1].strip().strip('"') if found else None


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "nurb"}), timeout=120) as answer:
        return answer.read()


def pins(text):
    """{what the board calls a pin: [the chip's own pin, its other names in `board`...]}"""
    names = {}
    for name, pin in re.findall(r"MP_QSTR_(\w+)\)\s*,\s*MP_ROM_PTR\(&pin_(\w+)\)", text):
        names.setdefault(pin, []).append(name)
    first = {pin: min(every, key=lambda n: (not re.fullmatch(r"(GP|IO|P|D|GPIO)\d+", n), every.index(n))) for pin, every in names.items()}
    return {first[pin]: [pin, *(n for n in every if n != first[pin])] for pin, every in names.items()}


def board(kind, cp, version, had):
    folder = next(f for f in cp.glob("ports/*/boards/*") if f.name == kind)
    make, head = (folder / "mpconfigboard.mk").read_text(), (folder / "mpconfigboard.h").read_text()
    if not had:
        data = get(FILE.format(kind, version))
        had = {"size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    return {
        "name": CALLED.get(kind) or said(head, "MICROPY_HW_BOARD_NAME"), "maker": said(make, "USB_MANUFACTURER"), "chip": (said(make, "CHIP_VARIANT") or said(make, "MCU_CHIP")).lower(),
        "usb": [[int(said(make, "USB_VID"), 16), int(said(make, "USB_PID"), 16)]], "size": had["size"], "sha256": had["sha256"], "pins": pins((folder / "pins.c").read_text()),
    }


def main(cp, *kinds):
    cp = pathlib.Path(cp)
    version = subprocess.run(["git", "-C", cp, "describe", "--tags", "--exact-match"], capture_output=True, text=True, check=True).stdout.strip()
    was = json.loads(OUT.read_text())
    kinds, had = kinds or list(was["boards"]), was["boards"] if was["circuitpython"] == version else {}
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        boards = dict(zip(kinds, pool.map(lambda kind: board(kind, cp, version, had.get(kind)), kinds)))
    lines = ",\n".join(f"  {json.dumps(kind)}: {json.dumps(it)}" for kind, it in sorted(boards.items()))
    OUT.write_text(f'{{"circuitpython": "{version}", "boards": {{\n{lines}\n}}}}\n')
    print(len(boards), "boards", OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main(*sys.argv[1:])
