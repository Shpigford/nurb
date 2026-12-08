"""The printers standing in the workshop.

A printer is a fact about the workshop, not about one project, so the list lives in
`~/.config/nurb/config.toml` beside the `profile` line that names the default. A
project with no printer.toml of its own already falls back to that line, so adding a
machine here is the only step most people ever take.
"""

import pathlib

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
    return _write(keys, default)


def set_default_printer(key):
    """Name the machine every project uses unless it says otherwise."""
    keys = workshop_printers()
    if key not in keys:
        raise ValueError(
            f"{key!r} is not in the workshop. Add it first, then make it the default."
        )
    return _write(keys, key)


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
