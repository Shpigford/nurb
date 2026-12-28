"""Writes engine/src/nurb/board_data/boards.json: what nurb takes from the makers' own files about each board that runs CircuitPython.

    python3 scripts/gather_boards.py <sources> [--fetch]

`sources` holds four checkouts, all MIT: `circuitpython` at the version nurb installs, and the loaders `tinyuf2`,
`nrf52-bootloader` and `uf2-samdx1`. Only facts are taken: names, numbers, which pin is which, and what is built in. Nothing is
compiled. With --fetch each file nurb would put on a board is fetched once for each version, to know its size and hash. That is
over a gigabyte, so .github/workflows/board-book.yml does it. Without --fetch a board whose file isn't known yet has none.
"""

import concurrent.futures
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

OUT = pathlib.Path(__file__).parents[1] / "engine/src/nurb/board_data/boards.json"
# These come first. Boards with one chip look the same in its loader, and nurb then names the first.
CALLED = {
    "clue_nrf52840_express": "CLUE", "raspberry_pi_pico": "Pico", "raspberry_pi_pico2": "Pico 2", "raspberry_pi_pico2_w": "Pico 2 W", "raspberry_pi_pico_w": "Pico W",
}
FILE = "https://downloads.circuitpython.org/bin/{0}/en_US/adafruit-circuitpython-{0}-en_US-{1}.{2}"
# CircuitPython's settings are makefiles, and some depend on others. So make reads them, and says what came out.
SHOW = """TOP = ../..
include boards/$(BOARD)/mpconfigboard.mk
include mpconfigport.mk
include $(TOP)/py/circuitpy_mpconfig.mk
$(foreach v,$(filter CIRCUITPY_% USB_% CHIP_% MCU_% IDF_TARGET,$(.VARIABLES)),$(info $(v)=$(strip $($(v)))))
all: ;
"""
SWITCH = {"adafruit_bus_device": "BUSDEVICE", "adafruit_pixelbuf": "PIXELBUF", "fontio": "DISPLAYIO", "terminalio": "DISPLAYIO", "usb": "PYUSB"}  # where it isn't the module's name
ALWAYS = ("board", "microcontroller", "neopixel_write", "digitalio", "supervisor")
LOADERS = ("tinyuf2/ports/*/boards/*/board.h", "nrf52-bootloader/src/boards/*/board.h", "uf2-samdx1/boards/*/board_config.h")


def read(path):
    return path.read_text(encoding="utf-8", errors="replace") if path.exists() else ""


def bare(text):
    return re.sub(r"/\*.*?\*/|//[^\n]*", "", text, flags=re.S)


def alike(name):
    """A board's folder is spelled a little differently in each project."""
    return re.sub(r"adafruit|unexpectedmaker|express|[_.-]", "", name.lower())


def settings(port, kind):
    with tempfile.NamedTemporaryFile("w", suffix=".mk") as makes:
        makes.write(SHOW)
        makes.flush()
        ran = subprocess.run(["make", "-s", "-C", port, "-f", makes.name, f"BOARD={kind}"], capture_output=True, text=True)
    return dict(line.split("=", 1) for line in ran.stdout.splitlines() if "=" in line)


def chip_of(told):
    """The family, because its members differ in memory and legs: "samd21" for a SAMD21G18A."""
    name = (told.get("IDF_TARGET") or told.get("CHIP_VARIANT") or told.get("MCU_CHIP") or told.get("MCU_VARIANT") or "").lower()
    if found := re.match(r"sam[de]\d\d|stm32[a-z]\d", name):
        return found[0]
    return f"{name}b" if name == "rp2350" and told.get("CHIP_PACKAGE") == "B" else re.sub(r"(mimxrt\d{4}|efr32mg24|mgm240).*", r"\1", name)


def pins(text):
    """{what the board calls a pin: [the chip's own pin, its other names in `board`...]}. What only some builds have is left out."""
    text, names, taken = bare(text), {}, set()
    while (cut := re.sub(r"^\s*#\s*if(?:(?!^\s*#\s*(?:if|endif)).)*^\s*#\s*endif[^\n]*$", "", text, flags=re.S | re.M)) != text:
        text = cut
    for name, pin in re.findall(r"MP_QSTR_(\w+)\)\s*,\s*MP_ROM_PTR\(&pin_(\w+)\)", text):
        if name not in taken and re.fullmatch(r"[A-Za-z_]\w{0,30}", name):  # the first one counts on the board too
            taken.add(name)
            names.setdefault(pin, []).append(name)
    first = {pin: min(every, key=lambda n: (not re.fullmatch(r"(GP|IO|P|D|GPIO)\d+", n), every.index(n))) for pin, every in names.items()}
    return {first[pin]: [pin, *(n for n in every if n != first[pin])] for pin, every in names.items()}


def loaders(sources):
    """[{"dir", "usb", "id", "label"}]"""
    out = []
    for f in (f for g in LOADERS for f in sorted(sources.glob(g))):
        text = bare(read(f))
        said = lambda *names: next((found[1].strip().strip('"') for n in names if (found := re.search(rf"#\s*define\s+{n}\s+(.+)", text))), None)  # noqa: E731, B023
        vendor, product = said("USB_VID", "USB_DESC_VID"), said("USB_PID", "USB_DESC_UF2_PID")
        if all(re.fullmatch(r"0x[0-9A-Fa-f]{1,4}", str(n)) for n in (vendor, product)) and (its := said("UF2_BOARD_ID", "BOARD_ID")):
            out.append({"dir": f.parent.name, "usb": [int(vendor, 16), int(product, 16)], "id": its, "label": said("UF2_VOLUME_LABEL", "VOLUME_LABEL")})
    return out


def board(folder, known, modules):
    port, kind = folder.parents[1], folder.name
    told, head = settings(port, kind), read(folder / "mpconfigboard.h")
    drive = told.get("CIRCUITPY_USB_DEVICE") == "1" and bool(told.get("USB_VID"))
    usb = [int(told["USB_VID"], 16), int(told["USB_PID"], 16)] if drive else None
    chip, name = chip_of(told), re.search(r'MICROPY_HW_BOARD_NAME\s+"([^"]+)"', head)
    flash = int(size[1]) if (size := re.fullmatch(r"(\d+)MB", told.get("CIRCUITPY_ESP_FLASH_SIZE", ""))) else None
    mine = [it for it in known if usb and it["usb"][0] == usb[0] and alike(it["dir"]) == alike(kind)]
    loader = mine[0] if len(mine) == 1 else None
    if port.name == "espressif":
        # On one with 4 MB an older loader leaves no room for today's CircuitPython, and doesn't say so. Only the serial line changes that.
        install = "uf2" if loader and flash and flash >= 8 else "esp"
    else:
        install = "uf2" if port.name == "raspberrypi" or loader and "uf2" in told.get("CIRCUITPY_BUILD_EXTENSIONS", "") else "none"
    has = [m for m in modules if m in ALWAYS or told.get(f"CIRCUITPY_{SWITCH.get(m, m.lstrip('_').upper())}") == "1"]
    maker = told.get("USB_MANUFACTURER", "").strip('"')
    return {
        "name": CALLED.get(kind) or (name[1].strip() if name else kind), **({"maker": maker} if maker else {}), "chip": chip, "install": install, "carry": "drive" if drive else "serial",
        **({"flash": flash} if flash else {}), "usb": [usb] if usb else [], **({"loader": [loader["usb"], loader["id"], loader["label"]]} if loader else {}),
        "has": f"{sum(1 << n for n, m in enumerate(modules) if m in has):x}", "pins": pins(read(folder / "pins.c")),
    }


def fetched(kind, version, install):
    url = FILE.format(kind, version, "uf2" if install == "uf2" else "bin")
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "nurb"}), timeout=120) as answer:
            data = answer.read()
    except urllib.error.HTTPError as no:
        print(kind, no, file=sys.stderr)
        return {}
    return {"size": len(data), "sha256": hashlib.sha256(data).hexdigest()}


def main(sources, fetch=None):
    sources = pathlib.Path(sources).resolve()
    cp = sources / "circuitpython"
    version = subprocess.run(["git", "-C", cp, "describe", "--tags", "--exact-match"], capture_output=True, text=True, check=True).stdout.strip()
    folders = [f.parent for f in cp.glob("ports/*/boards/*/mpconfigboard.mk")]
    folders.sort(key=lambda f: ([*CALLED, f.name].index(f.name), f.name))
    modules = sorted({f.name for g in ("shared-bindings/*", "ports/*/bindings/*") for f in cp.glob(g) if f.is_dir()})
    known, was = loaders(sources), json.loads(OUT.read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        boards = dict(zip((f.name for f in folders), pool.map(lambda f: board(f, known, modules), folders)))
        runs = [it["usb"][0] for it in boards.values() if it["usb"]]
        for kind, it in boards.items():
            if it["install"] == "uf2" and it.get("loader", [None])[0] in runs:
                it["install"] = "none"  # its loader has the number of a board that runs, so nobody can tell which it is
            had = was["boards"].get(kind, {})
            if was["circuitpython"] == version and "sha256" in had and had.get("install", "uf2") == it["install"]:
                it.update(size=had["size"], sha256=had["sha256"])
        if fetch == "--fetch":
            new = [kind for kind, it in boards.items() if it["install"] != "none" and "sha256" not in it]
            for kind, it in zip(new, pool.map(lambda kind: fetched(kind, version, boards[kind]["install"]), new)):
                boards[kind].update(it)
    if gone := set(was["boards"]) - set(boards):
        sys.exit(f"A design can have one of these, so they can't go: {', '.join(sorted(gone))}")
    line = lambda it: json.dumps(it, ensure_ascii=False, separators=(",", ":"))  # noqa: E731
    lines = ",\n".join(f"{line(kind)}:{line(it)}" for kind, it in boards.items())
    OUT.write_text(f'{{"circuitpython":"{version}","modules":{line(modules)},"boards":{{\n{lines}\n}}}}\n', encoding="utf-8")
    print(len(boards), "boards,", sum("sha256" in it for it in boards.values()), "with a file nurb knows,", OUT.stat().st_size // 1000, "KB")


if __name__ == "__main__":
    main(*sys.argv[1:])
