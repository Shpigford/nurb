"""What the serve reads back from the build worker.

The worker runs a part's code, which an AI wrote or a stranger shared, so by the time it
answers it may be saying whatever that code made it say. The serve runs with the person's
own access, outside the worker's isolation, so it reads an answer as plain values only:
strings, numbers, bytes, the usual containers, and the one small record a layout returns.
It also takes no file name, program or slicer setting from the answer that nurb does not
itself send. Anything else is refused, and the build is reported as failed instead.
"""

import io
import json
import pathlib
import pickle
import re
import zipfile

from . import circuit, footprints, reports, slicing
from .nest import Bed
from .printsettings import SUPPORTS, VASE

# Everything `slicing.tuned` and a plate of copies set. A slicer's own settings can name a
# program for it to run, so nothing else goes through.
SETTINGS = {*slicing.TUNED, *VASE, *SUPPORTS, "brim_type", "brim_width", "wipe_tower_x", "wipe_tower_y"}
MATERIAL = re.compile(r"[A-Za-z0-9 +-]{1,24}")


class Garbled(ValueError):
    """The worker sent something the engine never sends. Treated as a failed build."""


def _bed(*fields):
    return Bed(*fields)


class _Writer(pickle.Pickler):
    """In the worker: say the layout record as the plain thing it is."""

    def reducer_override(self, value):
        if isinstance(value, Bed):
            return _bed, tuple(getattr(value, f) for f in Bed.__dataclass_fields__)
        return NotImplemented


def write(value):
    out = io.BytesIO()
    _Writer(out, protocol=5).dump(value)
    return out.getvalue()


# Builtins a plain answer is allowed to name, besides the containers pickle builds itself.
_SAFE = {
    ("builtins", "set"), ("builtins", "frozenset"), ("builtins", "list"), ("builtins", "tuple"),
    ("builtins", "dict"), ("builtins", "str"), ("builtins", "bytes"), ("builtins", "bytearray"),
    ("builtins", "int"), ("builtins", "float"), ("builtins", "bool"), ("builtins", "complex"),
    ("nurb.answers", "_bed"),
    # numpy's own data reconstructors: they build arrays and scalars from a dtype and a
    # buffer, never run code, and any object held inside still comes back through this
    # same reader. Both the numpy 2.x and the older module names, so a lock bump is safe.
    ("numpy", "dtype"), ("numpy", "ndarray"),
    ("numpy._core.multiarray", "scalar"), ("numpy._core.multiarray", "_reconstruct"),
    ("numpy._core.numeric", "_frombuffer"),
    ("numpy.core.multiarray", "scalar"), ("numpy.core.multiarray", "_reconstruct"),
    ("numpy.core.numeric", "_frombuffer"),
}


class _Reader(pickle.Unpickler):
    def find_class(self, module, name):
        if (module, name) in _SAFE:
            return super().find_class(module, name)
        raise Garbled(f"the build worker sent a {module}.{name}, which the engine never sends")


def read(data):
    """A worker answer, as plain values. Raises Garbled for anything that is not."""
    try:
        return _Reader(io.BytesIO(data)).load()
    except Garbled:
        raise
    except Exception as exc:
        raise Garbled(f"the build worker's answer could not be read ({type(exc).__name__})") from None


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


def pieces(missing, root):
    """The parts a worker wants its helpers to make: parts of its own project, at plain values, and nothing else."""
    def plain(value):
        return isinstance(value, (bool, int, float, str, type(None))) or isinstance(value, (tuple, list)) and all(map(plain, value))

    out = []
    for one in missing if isinstance(missing, list) else ():
        if not isinstance(one, dict) or not one.keys() >= {"part_name", "overrides", "file", "draft", "hinged"}:
            raise Garbled("the build worker asked for help in a way nurb does not")
        name, values = one["part_name"], one["overrides"]
        if not (isinstance(name, str) and name.isidentifier() and (root / "parts" / f"{name}.py").is_file() and isinstance(one["file"], str)):
            raise Garbled("the build worker asked for a part that is not in its project")
        if not (isinstance(values, dict) and all(isinstance(k, str) and plain(v) for k, v in values.items())):
            raise Garbled("the build worker asked for a part at values nurb does not send")
        out.append(dict(part_name=name, overrides=values, draft=one["draft"] is True, hinged=one["hinged"] is True, file=one["file"]))
    return out[:500]


def checked(result, kits):
    """`result`, once nothing in it can reach past the walls. `kits` are the slicer
    profiles the serve looked up for this request, which the worker names by number."""
    if not isinstance(result, dict):
        raise Garbled("the build worker's answer was not one nurb gives")
    if "filename" in result:
        name = result["filename"]
        if not isinstance(name, str) or not name or pathlib.PurePath(name).name != name or "\\" in name:
            raise Garbled("the build worker named a file outside its folder")
        if name.endswith(".3mf"):
            _print_file(result["bytes"])
    if result.get("3mf"):
        _print_file(result["3mf"])
    for one in result.get("plates") or ():
        if isinstance(one, dict) and one.get("3mf"):
            _print_file(one["3mf"])
    if result.get("settings"):
        _settings(result["settings"])
    if (stats := result.get("stats")) and "_circuit" in stats:
        try:
            stats["_circuit"] = circuit.clean(stats["_circuit"])
        except (ValueError, TypeError) as exc:
            raise Garbled(str(exc)) from None
        if result.get("glb_bytes"):
            from . import batteries, cords, inside

            if rooms := inside.measured(stats["_circuit"], result["glb_bytes"]):
                stats["_circuit"]["rooms"] = rooms
            if ports := inside.ports(stats["_circuit"], result["glb_bytes"]):
                stats["_circuit"]["ports"] = ports
                if isinstance(result.get("findings"), list):
                    result["findings"] = [f for f in result["findings"] if f.get("rule") != "plug_blocked"] + inside.blocked(stats["_circuit"])
            if stats["_circuit"].get("cords") and isinstance(result.get("findings"), list):
                result["findings"] = [f for f in result["findings"] if f.get("rule") != "cable_blocked"] + cords.blocked(stats["_circuit"], result["glb_bytes"])
            result["glb_bytes"] = batteries.wired(stats["_circuit"], result["glb_bytes"])
            before = circuit.supplies(stats["_circuit"])
            if "own_board" in stats["_circuit"]:
                for row in (stats.get("making") or {}).get("rows", ()):  # nobody finds this one in a shop
                    if row["name"] == stats["_circuit"]["devices"]["board"]["name"]:
                        row["board"] = True
            for n, long in inside.lengths(stats["_circuit"], result["glb_bytes"]).items():
                stats["_circuit"]["joins"][n - 1]["long"] = long
            if before and isinstance(stats.get("making"), dict) and isinstance(rows := stats["making"].get("rows"), list):
                more, own = circuit.rows_to_buy(stats["_circuit"]), (footprints.SOCKETS, footprints.PINS)
                # What is soldered onto a circuit board of their own comes first: nobody expects it, and the company doesn't send it.
                rows[:] = [row for row in more if row["name"] in own] + [row for row in rows if row["name"] not in before] + [row for row in more if row["name"] not in own]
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
