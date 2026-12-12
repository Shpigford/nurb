"""The printers standing in the workshop.

A printer is a fact about the workshop, not about one project, so the list lives in
`~/.config/nurb/config.toml` beside the `profile` line that names the default. A
project with no printer.toml of its own already falls back to that line, so adding a
machine here is the only step most people ever take.
"""

import json
import os
import pathlib
import re
import tempfile

from . import checks


def _config():
    return checks.global_file()


def _block():
    file = _config()
    return checks._read_toml(file, str(file))


def _known(key):
    have = checks.profiles()
    if key not in have:
        raise ValueError(
            f"no printer profile called {key!r}. Pick one of: {', '.join(have)}"
        )
    return have


def default_printer():
    """The key the workshop prints on when a project does not say, or None."""
    return _block().get("profile") or None


def workshop_printers():
    """The machines in the workshop, the default first.

    The `profile` line is the default and counts as a member even when an older
    config never listed it, so upgrading does not lose the one printer a person has.
    """
    block = _block()
    listed = [str(k) for k in block.get("printers") or [] if isinstance(k, str)]
    default = block.get("profile")
    if default and default not in listed:
        listed.insert(0, default)
    seen, out = set(), []
    for key in listed:
        if key not in seen:
            seen.add(key)
            out.append(key)
    if default in out:
        out.remove(default)
        out.insert(0, default)
    return out


def _write(keys, default):
    file = _config()
    line = "printers = [" + ", ".join(f'"{k}"' for k in keys) + "]" if keys else None
    checks.write_top_line(file, "printers", line)
    checks.write_top_line(file, "profile", f'profile = "{default}"' if default else None)
    return workshop_printers()


def add_workshop_printer(key):
    """Put a machine in the workshop. The first one added becomes the default."""
    _known(key)
    keys = workshop_printers()
    if key not in keys:
        keys.append(key)
    return _write(keys, default_printer() or key)


def remove_workshop_printer(key):
    """Take a machine out. The next one standing inherits the default."""
    keys = workshop_printers()
    if key not in keys:
        raise ValueError(f"{key!r} is not in the workshop. Add it before removing it.")
    keys.remove(key)
    default = default_printer()
    if default == key or default not in keys:
        default = keys[0] if keys else None
    result = _write(keys, default)
    # Remove any custom printer definition or per-printer override so deleting a
    # custom printer leaves no orphan behind and re-adding a built-in starts fresh.
    saved = _read_tables(custom_printers_file())
    if key in saved:
        saved.pop(key, None)
        _write_toml_tables(custom_printers_file(), saved)
    return result


def set_default_printer(key):
    """Name the machine every project uses unless it says otherwise."""
    keys = workshop_printers()
    if key not in keys:
        raise ValueError(
            f"{key!r} is not in the workshop. Add it first, then make it the default."
        )
    return _write(keys, key)


# --- custom printers, build plate overrides and custom slicers ----------------


def _read_tables(file):
    if not file.is_file():
        return {}
    raw = checks._read_toml(file, str(file))
    return {k: dict(v) for k, v in raw.items() if isinstance(v, dict)}


def _toml_value(value):
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return f"{float(value):g}"
    if isinstance(value, (list, tuple)):
        return "[" + ", ".join(_toml_value(v) for v in value) + "]"
    return json.dumps(str(value), ensure_ascii=False)


def _write_toml_tables(target, tables):
    """Atomically write `{table_key: {field: value}}` as TOML tables, or remove if empty."""
    if not tables:
        target.unlink(missing_ok=True)
        return target
    target.parent.mkdir(parents=True, exist_ok=True)
    chunks = []
    for key, block in tables.items():
        if not block:
            continue
        lines = [f"[{key}]"]
        for field, value in block.items():
            if value is None:
                continue
            lines.append(f"{field} = {_toml_value(value)}")
        chunks.append("\n".join(lines))
    text = "\n\n".join(chunks) + ("\n" if chunks else "")
    handle, scratch = tempfile.mkstemp(dir=target.parent, prefix=target.name, suffix=".tmp")
    try:
        with os.fdopen(handle, "w", encoding="utf-8", newline="\n") as sink:
            sink.write(text)
        os.replace(scratch, target)
    except BaseException:
        pathlib.Path(scratch).unlink(missing_ok=True)
        raise
    return target


def _slug(label, taken, prefix="custom_"):
    base = re.sub(r"[^a-z0-9]+", "_", label.lower()).strip("_") or "item"
    base = base[:40].rstrip("_") or "item"
    key = f"{prefix}{base}"
    if key not in taken:
        return key
    n = 2
    while f"{key}_{n}" in taken:
        n += 1
    return f"{key}_{n}"


def _clean_bed(raw):
    if not isinstance(raw, (list, tuple)) or len(raw) != 3:
        raise ValueError("build volume must be three numbers in mm: width, depth and height")
    out = []
    for axis, value in zip(("width", "depth", "height"), raw):
        try:
            num = float(value)
        except (TypeError, ValueError):
            raise ValueError(f"build volume {axis} must be a number in mm") from None
        if not 10 <= num <= 2000:
            raise ValueError(f"build volume {axis} must be between 10 and 2000 mm, got {num:g}")
        out.append(round(num, 1))
    return out


def _clean_label(raw, what="name"):
    if not isinstance(raw, str) or not raw.strip():
        raise ValueError(f"{what} cannot be empty")
    text = raw.strip()
    if len(text) > 80:
        raise ValueError(f"{what} must be 80 characters or fewer")
    return text


def custom_printers_file():
    """~/.config/nurb/printers.toml, user-defined printers and build-plate overrides."""
    return checks.user_printers_file()


def save_custom_printer(raw, key=None):
    """Create a custom printer, or edit a custom or shipped printer's settings.

    Creating (`key=None`) adds the printer to the workshop immediately and returns its key.
    Editing a shipped printer stores only the fields that differ from the shipped profile
    so resetting returns cleanly to the defaults.
    """
    if not isinstance(raw, dict):
        raise ValueError("printer details must be an object")
    shipped = checks.shipped_profiles()
    tables = _read_tables(custom_printers_file())

    if key is None:
        label = _clean_label(raw.get("label"), "printer name")
        bed = _clean_bed(raw.get("bed"))
        brand = str(raw.get("brand") or "Custom").strip()[:40] or "Custom"
        entry = {"label": label, "brand": brand, "bed": bed}
        slicer = str(raw.get("slicer") or "").strip()
        if slicer:
            entry["slicer"] = slicer
        slicer_app = str(raw.get("slicer_app") or "").strip()
        if slicer_app:
            entry["slicer_app"] = slicer_app
        taken = set(shipped) | set(tables)
        key = _slug(label, taken)
        tables[key] = entry
        _write_toml_tables(custom_printers_file(), tables)
        add_workshop_printer(key)
        return key

    if key in shipped:
        base = shipped[key]
        current = dict(tables.get(key, {}))
        if "bed" in raw and raw["bed"] is not None:
            bed = _clean_bed(raw["bed"])
            if bed == [round(float(v), 1) for v in base["bed"]]:
                current.pop("bed", None)
            else:
                current["bed"] = bed
        if "label" in raw and raw["label"] is not None:
            label = _clean_label(raw["label"], "printer name")
            if label == base.get("label"):
                current.pop("label", None)
            else:
                current["label"] = label
        if "slicer" in raw:
            slicer = str(raw["slicer"] or "").strip()
            if slicer == (base.get("slicer") or ""):
                current.pop("slicer", None)
            else:
                current["slicer"] = slicer
        if "slicer_app" in raw:
            slicer_app = str(raw["slicer_app"] or "").strip()
            if not slicer_app:
                current.pop("slicer_app", None)
            else:
                current["slicer_app"] = slicer_app
        if current:
            tables[key] = current
        else:
            tables.pop(key, None)
        _write_toml_tables(custom_printers_file(), tables)
        return key

    if key not in tables:
        raise ValueError(f"no custom printer called {key!r}")
    entry = dict(tables[key])
    if "label" in raw and raw["label"] is not None:
        entry["label"] = _clean_label(raw["label"], "printer name")
    if "bed" in raw and raw["bed"] is not None:
        entry["bed"] = _clean_bed(raw["bed"])
    if "brand" in raw and raw["brand"] is not None:
        entry["brand"] = str(raw["brand"]).strip()[:40] or "Custom"
    if "slicer" in raw:
        slicer = str(raw["slicer"] or "").strip()
        if slicer:
            entry["slicer"] = slicer
        else:
            entry.pop("slicer", None)
    if "slicer_app" in raw:
        slicer_app = str(raw["slicer_app"] or "").strip()
        if slicer_app:
            entry["slicer_app"] = slicer_app
        else:
            entry.pop("slicer_app", None)
    tables[key] = entry
    _write_toml_tables(custom_printers_file(), tables)
    return key


def reset_printer(key):
    """Clear any bed, label or slicer overrides on a shipped printer."""
    if key not in checks.shipped_profiles():
        raise ValueError(f"{key!r} is not a built-in printer")
    tables = _read_tables(custom_printers_file())
    if key in tables:
        tables.pop(key, None)
        _write_toml_tables(custom_printers_file(), tables)
    return key


SLICER_KINDS = ("auto", "orca", "prusa", "open_only")


def custom_slicers_file():
    """~/.config/nurb/slicers.toml, user-configured slicer applications."""
    return _config().parent / "slicers.toml"


def custom_slicers():
    """User-added slicers, keyed by id."""
    out = {}
    for key, raw in _read_tables(custom_slicers_file()).items():
        path = raw.get("path")
        label = raw.get("label")
        if not isinstance(path, str) or not path.strip():
            continue
        kind = str(raw.get("kind") or "auto").strip().lower()
        if kind not in SLICER_KINDS:
            kind = "auto"
        out[key] = {
            "label": str(label).strip() if isinstance(label, str) and label.strip() else key,
            "path": path.strip(),
            "kind": kind,
        }
    return out


def _clean_slicer_path(raw):
    if not isinstance(raw, str) or not raw.strip():
        raise ValueError("slicer path cannot be empty")
    text = raw.strip()
    if "\0" in text:
        raise ValueError("slicer path is not valid")
    path = pathlib.Path(text).expanduser()
    if not path.is_absolute():
        raise ValueError("slicer path must be a full path to the application or executable")
    if ".." in path.parts:
        raise ValueError("slicer path cannot contain '..'")
    if not path.exists():
        raise ValueError(f"no application or executable found at {path}")
    if path.is_dir() and path.suffix.lower() != ".app":
        raise ValueError(f"{path} is a folder; choose the slicer app or executable")
    return str(path)


def save_custom_slicer(raw, key=None):
    """Add or update a custom slicer application."""
    from . import slicing

    if not isinstance(raw, dict):
        raise ValueError("slicer details must be an object")
    tables = _read_tables(custom_slicers_file())
    if key is None:
        label = _clean_label(raw.get("label"), "slicer name")
        path = _clean_slicer_path(raw.get("path"))
        kind = str(raw.get("kind") or "auto").strip().lower()
        if kind not in SLICER_KINDS:
            raise ValueError(f"slicer kind must be one of {', '.join(SLICER_KINDS)}")
        reserved = set(slicing.SLICERS) | {"PrusaSlicer"} | set(tables)
        key = _slug(label, reserved)
        tables[key] = {"label": label, "path": path, "kind": kind}
    else:
        if key not in tables:
            raise ValueError(f"no custom slicer called {key!r}")
        entry = dict(tables[key])
        if "label" in raw and raw["label"] is not None:
            entry["label"] = _clean_label(raw["label"], "slicer name")
        if "path" in raw and raw["path"] is not None:
            entry["path"] = _clean_slicer_path(raw["path"])
        if "kind" in raw and raw["kind"] is not None:
            kind = str(raw["kind"]).strip().lower()
            if kind not in SLICER_KINDS:
                raise ValueError(f"slicer kind must be one of {', '.join(SLICER_KINDS)}")
            entry["kind"] = kind
        tables[key] = entry
    _write_toml_tables(custom_slicers_file(), tables)
    slicing.nozzle_sizes.cache_clear()
    return key


def remove_custom_slicer(key):
    """Remove a custom slicer and clear any printer pointing at it."""
    from . import slicing

    tables = _read_tables(custom_slicers_file())
    if key not in tables:
        raise ValueError(f"no custom slicer called {key!r}")
    tables.pop(key, None)
    _write_toml_tables(custom_slicers_file(), tables)
    # Clear references from any printer overrides or custom printers.
    printers = _read_tables(custom_printers_file())
    changed = False
    for pkey in list(printers):
        if printers[pkey].get("slicer_app") == key:
            printers[pkey].pop("slicer_app", None)
            if not printers[pkey] and pkey in checks.shipped_profiles():
                printers.pop(pkey, None)
            changed = True
    if changed:
        _write_toml_tables(custom_printers_file(), printers)
    slicing.nozzle_sizes.cache_clear()
    return key


# The hardware in the person's drawer, kept in hardware.toml beside config.toml as one
# line of inline tables, `hardware = [{kind = "insert", size = "M4", length = 6, od = 6, hole = 5.6}]`.
# Its own file because an older engine reads every top-level key of config.toml as a
# check setting and would refuse to build. Each entry is numbers only; its name is
# built from them, so the list stays tidy however it was typed in.
HARDWARE_KINDS = ("screw", "insert", "nut", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin")


def _hardware_file():
    return _config().parent / "hardware.toml"


def saved_hardware():
    """The saved hardware, each with its generated name, as Settings and the agent see it."""
    from .holes import hardware_name

    out = []
    file = _hardware_file()
    for raw in checks._read_toml(file, str(file)).get("hardware") or []:
        try:
            item = _clean(raw)
        except (ValueError, TypeError, AttributeError):
            continue  # a hand-edited line that no longer reads is skipped, not fatal
        out.append({**item, "name": hardware_name(item), "count": 0})
    return out


def _clean(raw):
    """One entry checked and reduced to the numbers that matter for its kind."""
    from .holes import FASTENERS

    kind = str(raw.get("kind", "")).strip().lower()
    if kind not in HARDWARE_KINDS:
        raise ValueError(f"kind must be one of {', '.join(HARDWARE_KINDS)}, not {raw.get('kind')!r}")
    if kind == "magnet":
        from .magnets import normal

        # A magnet is its size alone, "6x3" or "10x5x2"; the shape follows from the count.
        return {"kind": kind, "size": normal(raw.get("size", ""))}
    if kind == "bumper":
        from .feet import normal as bumper_size

        # A bumper is its size alone, diameter by height: "12.7x3.6".
        return {"kind": kind, "size": bumper_size(raw.get("size", ""))}
    if kind == "zip_tie":
        from .ties import tie_width

        # A zip tie is its width as sold, "3.6"; the bag's length does not change the part.
        return {"kind": kind, "size": f"{tie_width(raw.get('size', '')):g}"}
    if kind == "oring":
        from .orings import normal as ring

        # An O-ring is its size alone, an AS568 dash number or "20x2" inside by cord.
        return {"kind": kind, "size": ring(raw.get("size", ""))}
    if kind == "bearing":
        from .bearings import bearing_size

        return {"kind": kind, "size": bearing_size(raw.get("size", ""))}
    if kind == "pin":
        # A steel pin or rod is its diameter and length; the name says dowel pin or rod.
        try:
            dia, length = float(str(raw.get("size", "")).lower().replace("mm", "")), float(raw.get("length"))
        except (TypeError, ValueError):
            raise ValueError("a pin needs its diameter and length in mm, like 3 and 20") from None
        if not 1 <= dia <= 30 or not 0 < length < 2000:
            raise ValueError(f"no steel pin {dia:g} across and {length:g} long. Give its diameter and length in mm")
        return {"kind": kind, "size": f"{dia:g}", "length": round(length, 2)}
    size = str(raw.get("size", "")).strip().upper()
    if size not in FASTENERS:
        raise ValueError(f"no thread {raw.get('size')!r}. Use one of {', '.join(FASTENERS)}, written like \"M3\"")
    item = {"kind": kind, "size": size}
    if kind == "nut":
        return item

    def mm(key, label):
        value = raw.get(key)
        if value is None or value == "":
            raise ValueError(f"{'an' if kind == 'insert' else 'a'} {kind} needs its {label} in mm")
        value = float(value)
        if not 0 < value < 500:
            raise ValueError(f"{label} must be a length in mm, got {value:g}")
        return round(value, 2)

    item["length"] = mm("length", "length")
    if kind == "screw":
        head = str(raw.get("head") or "socket").strip().lower()
        if head not in ("socket", "flat", "tapping"):
            raise ValueError(f'head must be "socket", "flat" or "tapping", not {head!r}')
        item["head"] = head
        return item
    item["od"] = mm("od", "width")
    hole = raw.get("hole")
    # The bag gives the outside diameter; the hole is a common 0.4 under it unless it says.
    item["hole"] = round(float(hole), 2) if hole not in (None, "") else round(item["od"] - 0.4, 2)
    if not 0 < item["hole"] < item["od"]:
        raise ValueError("an insert's hole must be smaller than its width")
    return item


def _write_hardware(items):
    def toml(item):
        fields = ", ".join(f'{k} = "{v}"' if isinstance(v, str) else f"{k} = {v:g}" for k, v in item.items())
        return "{" + fields + "}"

    line = "hardware = [" + ", ".join(toml(i) for i in items) + "]" if items else None
    checks.write_top_line(_hardware_file(), "hardware", line)
    return saved_hardware()


def save_hardware(raw):
    """Add one piece of hardware, or replace the saved one with the same name."""
    from .holes import hardware_name

    item = _clean(raw)
    name = hardware_name(item)
    kept = [{k: v for k, v in h.items() if k not in ("name", "count")} for h in saved_hardware() if h["name"] != name]
    return _write_hardware([*kept, item])


def remove_hardware(name):
    """Take one piece out of the drawer by its name."""
    have = saved_hardware()
    if not any(h["name"] == name for h in have):
        raise ValueError(f"{name!r} is not in your saved hardware")
    return _write_hardware([{k: v for k, v in h.items() if k not in ("name", "count")} for h in have if h["name"] != name])


def saved_insert(size):
    """The first saved insert for a thread, or None: fasten() sizes its pocket by it."""
    try:
        return next((h for h in saved_hardware() if h["kind"] == "insert" and h["size"] == size), None)
    except Exception:  # an unreadable config, or one a sandbox keeps out of reach
        return None
