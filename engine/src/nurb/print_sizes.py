"""The saved sizes of a part of a system as print files of their own, so that somebody without nurb gets the one their printer can print.

Each size is built and judged like the part itself before it goes along: one that doesn't build, doesn't go on or doesn't fit on a bed
stays here with its reason. All of it as it was designed, without anybody's own fit."""

import re
from dataclasses import dataclass, field, replace

from . import engine_run, failures, part_names, project_files, variants

MOST = 10  # of one part. Each takes a second or two to make and some hundred KB


@dataclass(frozen=True)
class Sizes:
    names: dict = field(default_factory=dict)  # {path: the size's name}, in order. Empty for a part with one size
    usual: str | None = None  # the path of the one the part has now
    missing: list = field(default_factory=list)  # [(a size, why it stays here)]
    fits: dict = field(default_factory=dict)  # {path: where a size goes on}, for those that aren't the usual one


def called(text):
    """A size in the name of a file, which people see in their ZIP: "4-x-4-for-a-180-mm-bed"."""
    return re.sub(r"[^a-z0-9]+", "-", text.lower().replace("×", "x")).strip("-")[:40].strip("-") or "size"


def saved(card_md, params, values):
    """[(name, its values, or None for the ones the part has now)] in the order of the card, or [] without any other size. The part's own
    is among them, and without a name when nobody gave it one."""
    own = {one["name"]: values.get(one["name"], one.get("default")) for one in params}
    out, seen = [], []
    for one in variants.of(card_md, params):
        full = own | one["values"]
        if full not in seen:
            seen.append(full)
            out.append((one["name"], None if full == own else full))
    if out and own not in seen:
        out.insert(0, (None, None))
    return out if len(out) > 1 else []


def _hardware(stats):
    return {one["name"]: one["count"] for one in stats.get("hardware") or ()}


def _why(result):
    """What keeps a size from being printed by somebody else, or None."""
    if result["glb_bytes"] is None:
        return failures.said(result["error"])
    # What is drawn in it is drawn for the usual size, and says nothing about the others.
    broken = next((one for one in result["findings"] if one["severity"] == "fail" and one["rule"] != "object"), None)
    return broken and (broken.get("plain") or broken["message"])


def added(design, files, sizes, wide):
    """(the files with one for each size in place of the one print file, their Sizes). `sizes` is from `saved`, and `wide` is the part as it
    is now in mm, which names it when nobody did."""
    plates = [one for one in files if one.kind == "3mf"]
    if not sizes or len(plates) != 1 or any(one.kind not in ("3mf", "stl", "steps", "shopping") for one in files):
        return files, Sizes()  # several plates, or pieces somebody cuts: then a print file alone is no size of it
    (now,), out, names, usual, missing, goes = plates, [], {}, None, [], {}
    if len(sizes) > MOST:
        keep = [one for one in sizes if one[1] is not None][: MOST - 1]
        missing.append((f"{len(sizes) - MOST} more sizes", f"nurb.app gets {MOST} sizes of a part."))
        sizes = [one for one in sizes if one[1] is None or one in keep]
    for name, values in sizes:
        name, file, fits = name or f"{' × '.join(f'{round(n):g}' for n in wide)} mm", now, None
        name = part_names.spoken(name) if "_" in name else name  # an agent saves one as "thin_hook"
        if values is not None:
            file, why, fits = _made(design, now, values)
            if why:
                missing.append((name, why))
                continue
        path, n = f"files/{called(name)}.3mf", 2
        while path in names:
            path, n = f"files/{called(name)}-{n}.3mf", n + 1
        names[path] = name
        usual = path if values is None else usual
        goes |= {} if values is None else {path: fits}
        out.append(replace(file, path=path, label=f"{design.title}, {name}"[:100]))
    if len(out) < 2:
        return files, Sizes(missing=missing)
    at = files.index(now)
    return [*files[:at], *out, *files[at + 1 :]], Sizes(names, usual, missing, goes)


def _made(design, now, values):
    """(the print file at these values, None, where it goes on), or (None, why there is none, None). `now` is the one of the part as it is."""
    result = engine_run._build_project(*design.identity, values, None, engine_run.BUILD_TIMEOUT_SECONDS, design.part["current_revision_id"])
    if why := _why(result):
        return None, why, None
    plates = engine_run.print_geometry(design.identity, overrides=values, want="files")["plates"]
    if len(plates) != 1 or plates[0]["3mf"] is None:
        return None, "It doesn’t fit on one bed of 256 × 256 mm.", None
    takes, note = _hardware(result["stats"]), now.note
    if takes != _hardware(design.stats):
        note = f"{note} This size takes {project_files._and([f'{what}, {many} of them' for what, many in takes.items()]) or 'nothing else'}."
    return replace(now, data=plates[0]["3mf"], note=project_files._short(note)), None, result["stats"].get("fits") or []
