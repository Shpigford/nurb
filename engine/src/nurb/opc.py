"""OrcaSlicer 2.5's packed vendor profiles, read back into the JSON tree they replaced.

From 2.5 OrcaSlicer ships each vendor as one `<vendor>.opc` instead of a folder of
preset JSONs, and caches only those in its own data folder too. Everything else in
`slicing` reads presets as files, and the CLI still loads JSON, so the packs are
unpacked once into nurb's scratch folder and the rest goes on as before.

The layout is OrcaSlicer's own (src/libslic3r/PresetCacheFormat.cpp, CACHE_VERSION 2):
a 20-byte header, then one cereal binary stream of the stamps, a dictionary of the
option keys and enum names the file uses, the vendor profiles, then the process,
filament and machine presets, each as its own settings plus what it inherits.
"""

import hashlib
import json
import math
import os
import pathlib
import re
import shutil
import stat
import struct
import tempfile
import time
import zlib

from .platform_support import patiently, take_lock

MAGIC = b"ZCRO"
VERSION = 2
KINDS = ("process", "filament", "machine")

VECTOR = 0x4000
FLOAT, INT, STRING, PERCENT, FLOAT_OR_PERCENT, POINT, POINT3, BOOL, ENUM = 1, 2, 3, 4, 5, 6, 7, 8, 9
POINTS_GROUPS, INTS_GROUPS = 10 + VECTOR, 11 + VECTOR
INT_NIL, BOOL_NIL = 2**31 - 1, 255


class Unreadable(Exception):
    """A pack this reader does not understand: another format version, or damage."""


class _Reader:
    def __init__(self, data):
        self.data, self.at = data, 0

    def take(self, fmt):
        values = struct.unpack_from("<" + fmt, self.data, self.at)
        self.at += struct.calcsize("<" + fmt)
        return values if len(values) > 1 else values[0]

    def size(self):
        n = self.take("Q")
        if n > len(self.data) - self.at:
            raise Unreadable("a length runs past the end of the file")
        return n

    def string(self):
        n = self.size()
        self.at += n
        return self.data[self.at - n : self.at].decode("utf-8", "replace")

    def strings(self):
        return [self.string() for _ in range(self.size())]

    def array(self, fmt):
        n = self.size()
        return list(struct.unpack_from(f"<{n}{fmt}", self.data, self.take_bytes(n * struct.calcsize(fmt))))

    def take_bytes(self, n):
        self.at += n
        return self.at - n


def _number(value):
    if math.isnan(value):
        return "nil"
    text = repr(value)
    return text[:-2] if text.endswith(".0") else text


def _point(x, y):
    return f"{_number(x)}x{_number(y)}"


def _value(r, kind, enums):
    """One option's value as the text a JSON profile would carry for it."""
    base = kind & ~VECTOR
    if kind == POINTS_GROUPS:
        return [",".join(_point(*r.take("dd")) for _ in range(r.size())) for _ in range(r.size())]
    if kind == INTS_GROUPS:
        return [",".join(str(v) for v in r.array("i")) for _ in range(r.size())]
    if base == ENUM:
        names = []
        for _ in range(r.take("I")):
            index = r.take("H")
            raw = r.take("i") if index == 0 else None
            names.append(enums[index] if index else ("nil" if raw == INT_NIL else str(raw)))
        return names if kind & VECTOR else names[0]
    if kind & VECTOR:
        if base in (FLOAT, PERCENT):
            suffix = "%" if base == PERCENT else ""
            return [_number(v) + (suffix if not math.isnan(v) else "") for v in r.array("d")]
        if base == INT:
            return ["nil" if v == INT_NIL else str(v) for v in r.array("i")]
        if base == STRING:
            return r.strings()
        if base == BOOL:
            return ["nil" if v == BOOL_NIL else str(int(bool(v))) for v in r.array("B")]
        if base == POINT:
            return [_point(*r.take("dd")) for _ in range(r.size())]
        if base == FLOAT_OR_PERCENT:
            pairs = [r.take("d?") for _ in range(r.size())]
            return [_number(v) + ("%" if pct and not math.isnan(v) else "") for v, pct in pairs]
    else:
        if base == FLOAT:
            return _number(r.take("d"))
        if base == PERCENT:
            return _number(r.take("d")) + "%"
        if base == FLOAT_OR_PERCENT:
            value, pct = r.take("d?")
            return _number(value) + ("%" if pct else "")
        if base == INT:
            return str(r.take("i"))
        if base == STRING:
            return r.string()
        if base == BOOL:
            return str(int(r.take("?")))
        if base == POINT:
            return _point(*r.take("dd"))
        if base == POINT3:
            return "x".join(_number(v) for v in r.take("ddd"))
    raise Unreadable(f"an option of a type this reader does not know ({kind})")


def _skip_vendors(r):
    for _ in range(r.size()):
        r.string()  # the map's key
        for _ in range(5):  # name, id, version, update and changelog urls
            r.string()
        for _ in range(r.size()):
            r.string(), r.string(), r.string(), r.take("B"), r.string()  # id, name, model_id, technology, family
            r.strings()  # variants, each one name
            r.strings(), r.strings()  # default materials, unsupported beds
            for _ in range(9):  # bed model and texture names
                r.string()
        r.strings(), r.strings()  # default filaments and SLA materials


def read(path):
    """A pack's presets as {kind: [preset dict, ...]}, each in the shape its JSON had."""
    data = pathlib.Path(path).read_bytes()
    if len(data) < 20 or data[:4] != MAGIC:
        raise Unreadable(f"{pathlib.Path(path).name} is not an OrcaSlicer profile pack")
    version, size, crc = struct.unpack_from("<IQI", data, 4)
    body = data[20:]
    if version != VERSION or size != len(body) or zlib.crc32(body) != crc:
        raise Unreadable(f"{pathlib.Path(path).name} is a pack format this nurb does not read ({version})")
    r = _Reader(body)
    try:
        r.take("I")
        r.string(), r.string()  # vendor name and version
        keys, kinds, enums = r.strings(), r.array("H"), r.strings()
        _skip_vendors(r)
        out = {}
        for kind in KINDS:
            presets = out[kind] = []
            for _ in range(r.take("I")):
                name, _sub_path = r.string(), r.string()
                settings = {}
                for _ in range(r.take("I")):
                    index = r.take("H")
                    settings[keys[index]] = _value(r, kinds[index], enums)
                inherits, includes, _description = r.string(), r.strings(), r.string()
                instantiation, setting_id, filament_id = r.string(), r.string(), r.string()
                r.strings()  # renamed_from
                preset = {"type": kind, "name": name, "from": "system", "instantiation": instantiation}
                if inherits:
                    preset["inherits"] = inherits
                if includes:
                    preset["include"] = includes
                if setting_id:
                    preset["setting_id"] = setting_id
                if filament_id:
                    preset["filament_id"] = filament_id
                presets.append({**preset, **settings})
        r.take("Q")  # the parse error count, the last thing in the stream
        if r.at != len(body):
            raise Unreadable(f"{pathlib.Path(path).name} carries more than this reader understood")
    except (struct.error, IndexError) as exc:
        raise Unreadable(f"{pathlib.Path(path).name} ends early or is damaged") from exc
    return out


def packs(root):
    """The vendors in a profile folder that are packed, with no JSON folder of their own."""
    root = pathlib.Path(root)
    return [p for p in sorted(root.glob("*.opc")) if not any((root / p.stem).glob("machine/**/*.json"))]


# Readers keep paths after lookup, through preset selection and flattening. Renew
# halfway through the grace period so even the last warm hit has 12 hours left.
_GRACE = 24 * 60 * 60


def _prune(tree, now):
    """Retire only completed generations of this installation. Never touch a builder."""
    if tree.parent.is_symlink() or tree.parent.is_junction():
        return
    for old in tree.parent.glob("*"):
        if old == tree or not re.fullmatch(r"[0-9a-f]{16}(?:\.retired)?", old.name):
            continue
        try:
            info = old.stat(follow_symlinks=False)
            if not stat.S_ISDIR(info.st_mode) or old.is_junction():
                continue
            if old.suffix:  # Retry an interrupted deletion.
                yield old
            elif info.st_mtime < now - _GRACE:
                yield old.rename(old.with_suffix(".retired"))
        except OSError:
            continue


def _activate(tree, building=None):
    """Publish or renew a tree. Return False if a lookup needs to unpack it."""
    if building is None:
        try:
            info = tree.stat(follow_symlinks=False)
        except FileNotFoundError:
            return False
        if not stat.S_ISDIR(info.st_mode):
            raise FileExistsError(tree)
        if info.st_mtime > time.time() - _GRACE / 2:
            return True

    # Serialize renewal with retirement across threads and processes. A rollback
    # can ask for an old stamp just as another request is about to remove it.
    while (fd := take_lock(tree.parent / ".lock")) is None:
        time.sleep(0.01)
    try:
        if not tree.is_dir(follow_symlinks=False):
            if building is None:
                return False
            patiently(lambda: building.rename(tree))  # a virus scanner looks at so many new files for a moment
        now = time.time()
        os.utime(tree, (now, now))
        retired = list(_prune(tree, now))
    finally:
        os.close(fd)
    for path in retired:
        shutil.rmtree(path, ignore_errors=True)
    return True


def unpacked(root, into):
    """`root` as the `<vendor>/<kind>/<name>.json` tree, written under `into` once per
    state of its packs, or `root` itself when nothing in it is packed. A vendor still in
    JSON beside the packs is copied into the tree, so one folder answers for all of
    them. A pack that will not read is left out, as OrcaSlicer leaves out a vendor it
    cannot load."""
    root = pathlib.Path(root)
    found = packs(root)
    if not found:
        return root
    loose = [v for v in sorted(root.glob("*.json")) if (root / v.stem).is_dir()]
    stamp = hashlib.sha256(
        "\n".join(f"{p.resolve()}|{p.stat().st_size}|{p.stat().st_mtime_ns}" for p in found + loose).encode()
    ).hexdigest()[:16]
    source = hashlib.sha256(os.fsencode(root.resolve())).hexdigest()[:16]
    tree = pathlib.Path(into) / f"opc-{source}" / stamp
    if _activate(tree):
        return tree
    # A folder of its own per call: the serve unpacks on several threads of one process,
    # so a name built from the pid alone was shared and torn down mid-write.
    tree.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=tree.parent, prefix=f"{stamp}.", suffix=".tmp", ignore_cleanup_errors=True) as tmp:
        building = pathlib.Path(tmp)
        _write_tree(building, root, loose, found)
        _activate(tree, building)
    return tree


def _write_tree(building, root, loose, found):
    for vendor in loose:
        for kind in KINDS:
            if (root / vendor.stem / kind).is_dir():
                shutil.copytree(root / vendor.stem / kind, building / vendor.stem / kind)
    for pack in found:
        try:
            presets = read(pack)
        except (OSError, Unreadable):
            continue
        for kind, items in presets.items():
            folder = building / pack.stem / kind
            folder.mkdir(parents=True, exist_ok=True)
            for preset in items:
                if "/" not in preset["name"] and "\\" not in preset["name"]:
                    (folder / f"{preset['name']}.json").write_text(json.dumps(preset), encoding="utf-8")
