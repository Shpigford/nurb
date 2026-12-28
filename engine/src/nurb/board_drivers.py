"""CircuitPython's own drivers, for what isn't built into a board: sensors, screens, lights.

Their maker puts all of them into one bundle, about once a day. nurb knows the ones of one day by hash, and board_data/drivers.json
says what each is for, which others it needs and what of the board it uses (scripts/gather_drivers.py). So a program can be
checked without the internet. The bundle itself is fetched once, when the first program that needs one goes on a board.
A driver never comes from anywhere else, and a project can't bring one: what it brings is a program and is looked at as such.
"""

import functools
import io
import json
import pathlib
import re
import zipfile

from . import board_book, board_tools

URL = "https://github.com/adafruit/Adafruit_CircuitPython_Bundle/releases/download/{0}/adafruit-circuitpython-bundle-{1}.x-mpy-{0}.zip"
PLACE = "https://circuitpython.org/libraries"
PART = re.compile(r"[A-Za-z0-9_][A-Za-z0-9_.-]*(?:/[A-Za-z0-9_][A-Za-z0-9_.-]*){0,3}")
SKIPS = (".license", ".typed", ".txt", ".md")


@functools.cache
def _known():
    return json.loads((pathlib.Path(__file__).with_name("board_data") / "drivers.json").read_text(encoding="utf-8"))


def all_of_them():
    """{name: {"about", "needs", "uses", "may"}}. `uses` are the board's own modules it can't start without, `may` those it only uses at times."""
    return _known()["drivers"]


def needed(names, board=None):
    """The drivers among these names and all that those need, in order. What is built into this kind of board is left out."""
    every, built_in = all_of_them(), board_book.BOARDS[board]["modules"] if board in board_book.BOARDS else frozenset()
    found = [name for name in dict.fromkeys(names) if name in every and name not in built_in]
    for name in found:
        found += [one for one in every[name].get("needs", ()) if one not in found and one not in built_in]
    return found


def uses(drivers, at_times=False):
    """The board's own modules that these can't start without, or the ones they use only at times."""
    return {module for name in drivers for module in all_of_them()[name].get("may" if at_times else "uses", ())}


def _bundle(major, folder):
    known = _known()
    major = str(major) if str(major) in known["files"] else max(known["files"], key=int)
    return zipfile.ZipFile(io.BytesIO(board_tools.fetch({"url": URL.format(known["bundle"], major), **known["files"][major]}, folder, "CircuitPython's drivers")))


def files(drivers, major, folder):
    """{path: bytes} of these drivers, as they lie on a board with this CircuitPython, 10 or 11. `folder` keeps the bundle."""
    if not drivers:
        return {}
    out = {}
    with _bundle(major, folder) as bundle:
        for name in bundle.namelist():
            _, _, path = name.partition("/lib/")
            if path.split("/")[0].removesuffix(".mpy").removesuffix(".py") in drivers and PART.fullmatch(path) and not path.endswith(SKIPS):
                out[path] = bundle.read(name)
    return out


def page(words, folder):
    """What an agent reads about drivers: one, with its maker's own example, or the ones these words can mean."""
    every, words = all_of_them(), words.strip().lower()
    if words not in every:
        asked = set(re.findall(r"[a-z0-9]+", words)) - {"adafruit", "driver", "sensor", "library", "the", "for", "a"}
        rank = sorted((-sum(one in f"{name} {it['about']}".lower() for one in asked), len(name), name) for name, it in every.items())
        found = [name for hits, _, name in rank if hits][:12]
        if not found:
            raise LookupError(f"CircuitPython has no driver for {words}. Try the name of the chip, like bme280.")
        return "## Drivers\n\n" + "\n".join(f"- `{name}`: {every[name]['about']}" for name in found) + '\n\nread_guide(topic="electronics-drivers/<name>") has one with an example.'
    it, others = every[words], needed([words])[1:]
    said = [f"## {words}", it["about"], f"`import {words}`, or from it. nurb puts it on the board with the program{f', and {', '.join(others)} with it' if others else ''}."]
    if wants := sorted(uses([words, *others]) - {"time", "os", "math", "struct", "__future__", "random"}):
        said.append(f"The board has to have {', '.join(wants)}. nurb says so when it hasn't.")
    with _bundle("11", folder) as bundle:
        short = words.removeprefix("adafruit_")
        names = sorted((n for n in bundle.namelist() if "/examples/" in n and n.endswith(".py") and re.match(rf"{re.escape(short)}[_.]", n.rpartition("/")[2])), key=lambda n: ("simpletest" not in n, len(n), n))
        if names:
            text = bundle.read(names[0]).decode("utf-8", "replace")
            said.append(f"Its maker's example, {names[0].rpartition('/')[2]}. Take the pins from `wiring`, and print nurb's line:\n\n```python\n{text[:4000]}\n```")
    return "\n\n".join(said)
