"""What the serve takes from the build worker.

The worker runs part code, so by the time it answers it may be saying whatever a part made
it say. The serve runs outside the walls, with the person's own access, so it reads an
answer as plain values, never as objects that run code when they are read, and takes no
file name, program or slicer setting from it that nurb does not itself send.
"""

import io
import json
import pathlib
import pickle
import re
import zipfile

import numpy as np

from . import reports, slicing
from .printsettings import SUPPORTS, VASE

# Everything `slicing.tuned` and a plate of copies set. A slicer's own settings can name a
# program for it to run, so nothing else goes through.
SETTINGS = {*slicing.TUNED, *VASE, *SUPPORTS, "brim_type", "brim_width", "wipe_tower_x", "wipe_tower_y"}
MATERIAL = re.compile(r"[A-Za-z0-9 +-]{1,24}")


class Garbled(ValueError):
    """The worker sent something nurb's own code never does."""


class _Plainly(pickle.Pickler):
    """In the worker: what a check measured with numpy or a kind of list of its own, said as
    the plain value it is."""

    def reducer_override(self, value):
        if isinstance(value, np.generic):
            return type(value.item()), (value.item(),)
        if isinstance(value, np.ndarray):
            return list, (value.tolist(),)
        if isinstance(value, pathlib.PurePath):
            return str, (str(value),)
        for plain in (list, tuple, str, float, int):
            if isinstance(value, plain):
                return plain, (plain(value) if plain in (str, float, int) else list(value),)
        return NotImplemented


def write(said):
    out = io.BytesIO()
    _Plainly(out, 5).dump(said)
    return out.getvalue()


class _Plain(pickle.Unpickler):
    """Plain values, and the one record a build hands back."""

    def find_class(self, module, name):
        if (module, name) == ("nurb.nest", "Bed"):
            from .nest import Bed

            return Bed
        if module == "builtins" and name in ("set", "frozenset", "list", "tuple", "str", "float", "int", "bool", "complex"):
            return super().find_class(module, name)
        raise Garbled(f"the build worker sent a {module}.{name}")


def read(data):
    try:
        said = _Plain(io.BytesIO(data)).load()
    except Garbled:
        raise
    except Exception as exc:
        raise Garbled(f"the build worker's answer could not be read ({type(exc).__name__})") from None
    if not isinstance(said, dict):
        raise Garbled("the build worker's answer was not one nurb gives")
    return said


def _settings(said):
    if not isinstance(said, dict) or not said.keys() <= SETTINGS or not all(
        isinstance(v, str) or isinstance(v, list) and all(isinstance(s, str) for s in v) for v in said.values()
    ):
        raise Garbled("the build worker asked for slicer settings nurb does not set")


def _print_file(data):
    """A 3MF can carry a slicer's whole settings, and one of those is a program to run."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as held:
            asks = any(b"post_process" in held.read(entry) for entry in held.infolist() if not entry.filename.endswith(".model"))
    except Exception:
        raise Garbled("the build worker's print file could not be read") from None
    if asks:
        raise Garbled("the build worker's print file asks the slicer to run a program")


def checked(result, kits):
    """`result`, once nothing in it can reach past the walls. `kits` are the slicer
    profiles the serve looked up for this request, which the worker names by number."""
    if "filename" in result:
        name = result["filename"]
        if not isinstance(name, str) or not name or pathlib.PurePath(name).name != name or "\\" in name:
            raise Garbled("the build worker named a file outside its folder")
        if name.endswith(".3mf"):
            _print_file(result["bytes"])
    if result.get("3mf"):
        _print_file(result["3mf"])
    if result.get("settings"):
        _settings(result["settings"])
    if result.get("tuned"):
        _settings(result["tuned"]["settings"])
    if finish := result.get("finish"):
        _settings(finish["settings"])
        kit = finish["kit"]
        if type(kit) is not int or not 0 <= kit < len(kits):
            raise Garbled("the build worker named a slicer nurb did not look up")
        finish["kit"] = kits[kit]
    return result


def say_reports(lines):
    """Pass on the faults the worker found in nurb, when they read like ones."""
    for line in lines if isinstance(lines, list) else ():
        try:
            tags = json.loads(line)["tags"]
            plain = all(re.fullmatch(r"[\w.<>]{1,120}", str(value)) for value in tags.values())
        except (TypeError, ValueError, KeyError, AttributeError):
            continue
        if plain:
            reports.say(line)
