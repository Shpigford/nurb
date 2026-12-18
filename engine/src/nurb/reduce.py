"""A lighter version of one part, kept only when the slicer agrees that it is lighter."""

import math
import subprocess
import tempfile
import time
from collections import Counter
from pathlib import Path

import numpy as np

from . import bending, db, designs, edit, engine_run, materialize, requirements, slicing, spec, trials
from .features import shifted

# A whole search, slicing included. One build still has to leave room for the rest.
SECONDS = 180
# How far toward each limit to try, furthest first. At most four builds for each size.
STEPS = (1, 0.75, 0.5, 0.25)
# Under this a slicer's own estimate is noise, so it is no saving worth a reprint.
WORTH_PERCENT = 1
SAME_MM = 0.01
# Wider than the facets a curve is measured with.
SAME_SURFACE_MM = 0.05


class _OutOfTime(Exception):
    pass


def _spoken(values):
    return ", ".join(f"{name.replace('_', ' ')} {value:g}" for name, value in values.items())


def _sizes(result):
    return np.array([result["values"][axis] for axis in "xyz"])


def _holes(result, can_change):
    """The round holes to keep, placed from the middle of the part. Once the outside may
    change, only the pattern they make is fixed, because the middle can move."""
    rows = np.array(result["holes"]).reshape(-1, 9)
    if "inside" in can_change:
        # A wide opening that ends in the part is its inside, like a cup.
        rows = rows[(rows[:, 7] == 0) | (rows[:, 8] < 0.5)]
    for way in np.unique(np.round(rows[:, :3], 3), axis=0):
        same = np.abs(rows[:, :3] - way).max(1) < 0.01
        origin = np.array(result["values"]["center"])
        origin = rows[same, 4:7].mean(0) if "outside" in can_change else origin - way * origin.dot(way)
        rows[same, 4:7] -= origin
    return rows[:, :8]


def _same_holes(base, result, can_change):
    old, new = _holes(base, can_change), _holes(result, can_change)
    if len(old) != len(new):
        return False
    near = np.abs(old[:, None] - new[None]).max(2) < 0.02
    return bool(near.any(0).all() and near.any(1).all())


def _same_region(old, new, loose):
    """Whether a region with its own walls or infill is the same one in both. One that is
    the whole part changes with it. Any other that grows, shrinks or moves changes the
    weight without changing the part."""
    (_, whole, volume, corners), (_, now_whole, now_volume, now_corners) = old, new
    if whole and now_whole or not volume and not now_volume:
        return True
    if whole or now_whole or not volume or not now_volume or abs(now_volume - volume) > volume * 0.001:
        return False
    # Held to both ends of the part, or to either one or the middle once the outside may change.
    low, high = np.array(corners) - np.array(now_corners)
    held = np.abs([low, high, low + high]) < SAME_SURFACE_MM
    return bool((held.any(0) if loose else held).all())


def _flex(result, printer):
    """The most this build can flex, from a reviewed physical study of this exact setup."""
    report = bending.reviewed(result["stats"]["bending"], printer) if "bending" in result["stats"] else {}
    return report.get("deflection_mm", (None, None))[1]


def _load(result):
    """What hangs where. Shrinking the weight on the part is not a lighter part."""
    setup = result["stats"].get("bending", {}).get("setup") or {}
    return [setup.get(k) for k in ("grams", "support", "load")]


def _moved(name, old, new):
    return f"The {name} would change from {old:g} to {new:g} mm."


def _broken(result):
    if result["glb_bytes"] is None:
        return (result["error"] or "It did not build.").strip().splitlines()[-1][:240]
    return next((f["message"] or f["label"] for f in result["findings"] if f["severity"] == "fail"), None)


def _missed(plan, result):
    if plan:
        for check in requirements.evaluate(plan, result["values"], result["findings"]):
            if "metric" in check and check["status"] != "pass":
                return next(requirements.notices([check]))["message"]


def _problem(base, result, plan, can_change, flex_limit, printer):
    """Why this version is not the same part with less plastic in it, or None."""
    if said := _broken(result) or _missed(plan, result):
        return said
    known = Counter(f["rule"] for f in base["findings"])
    for finding in result["findings"]:
        known[finding["rule"]] -= 1
        if known[finding["rule"]] < 0:
            return finding["message"] or finding["label"]
    pieces, now_pieces = base.get("asked"), result.get("asked")
    if pieces is None or now_pieces is None or len(pieces) != len(now_pieces):
        return "It would print as a different number of pieces."
    if "outside" not in can_change:
        for axis, old, new in zip(("width", "depth", "height"), _sizes(base), _sizes(result)):
            if abs(old - new) > SAME_MM:
                return _moved(f"outside {axis}", old, new)
    if any(value < base["thinnest"].get(rule, math.inf) * 0.99 for rule, value in result["thinnest"].items()):
        return "A wall or detail would be too thin for this printer."
    if base["surfaces"] is None or result["surfaces"] is None:
        return "The surfaces of this part could not be measured."
    (outer, inner), (new_outer, new_inner) = base["surfaces"], result["surfaces"]
    if "outside" not in can_change and shifted(outer, new_outer) > SAME_SURFACE_MM:
        return "The outside would change shape."
    if "inside" not in can_change:
        moved = shifted(inner, new_inner, "outside" in can_change)
        if moved > SAME_SURFACE_MM:
            return "The inside would change shape." if math.isinf(moved) else f"The inside would move by {moved:.2g} mm."
    elif base["holes"] is None:
        return "The holes of this part cannot be measured, so its inside has to stay the same."
    if base["holes"] is not None and not _same_holes(base, result, can_change):
        return "A hole or slot would change size or move."
    if any(base.get(k) != result.get(k) for k in ("settings", "colors", "material")) or (
            base["stats"].get("print_settings") != result["stats"].get("print_settings")):
        return "It would need different print settings, so the two weights cannot be compared."
    for was, now in zip(pieces, now_pieces):
        if [region[0] for region in was] != [region[0] for region in now]:
            return "It would need different print settings, so the two weights cannot be compared."
        if not all(_same_region(*pair, "outside" in can_change) for pair in zip(was, now)):
            return "A region with its own walls or infill would change."
    if flex_limit is not None:
        flex = _flex(result, printer)
        if flex is None:
            return "Nobody has tested how much this version flexes."
        if _load(base) != _load(result):
            return "The weight it has to hold would change."
        if flex > flex_limit:
            return f"It could flex {flex:.2f} mm, over the {flex_limit:.3g} mm limit."
    if math.isclose(base["stats"]["volume"], result["stats"]["volume"], rel_tol=1e-6) and (
            max(shifted(outer, new_outer), shifted(inner, new_inner)) < SAME_MM):
        return "The part itself would stay the same, so only its colors or settings would use less."


def _limits(conn, part, sent):
    """The sizes to search and where each one stops, refusing any that are not free."""
    params = {p["name"]: p for p in db.params_of(conn, part["id"])}
    limits = edit.typed_values(list(params.values()), sent, part["name"])
    if any(params[name]["kind"] not in ("int", "float") for name in limits):
        raise trials.Refused("Only a number can be reduced step by step.")
    fixed = [name for name in spec.locked(spec.current(conn, part["project_id"], part["name"])) if name in limits]
    if fixed:
        raise trials.Refused(f"{fixed[0].replace('_', ' ')} was measured or fixed by the person. Choose another size.")
    source = conn.execute("SELECT source FROM part_revisions WHERE id=?", (part["current_revision_id"],)).fetchone()[0]
    _, written, skipped = edit.apply_to_source(source, limits)
    if skipped:
        raise trials.Refused(f"{skipped[0][0]} {skipped[0][1]}")
    if len(written) != len(limits):
        raise trials.Refused("Every limit has to differ from the size the part has now.")
    return source, {name: params[name]["default"] for name in limits}, limits


def _between(start, limits, fraction):
    out = {}
    for name, limit in limits.items():
        value = start[name] + (limit - start[name]) * fraction
        out[name] = round(value) if type(start[name]) is int else round(value, 2) if fraction < 1 else limit
    return out


class _Search:
    """Builds and slices of one frozen copy of the project."""

    def __init__(self, root, part, deadline, source):
        self.root, self.part, self.deadline = root, part, deadline
        self.holds_weight = "check_bending(" in source
        self.built = {}

    def build(self, values):
        key = tuple(sorted(values.items()))
        if key not in self.built:
            result = engine_run.trial_build(self.root, self.part["name"], values, True, self.deadline,
                                            lambda: False, comparison="fit")
            if result is None or result["timed_out"]:
                raise _OutOfTime
            self.built[key] = result
        return self.built[key]

    def price(self, result):
        """(seconds, grams) for the solid that was checked, never for a second build of it."""
        fmt = next((f for f in ("stl", "3mf") if result.get(f)), None)
        if fmt is None:
            raise slicing.Unavailable("This part could not be prepared for the slicer.")
        if "price" not in result:
            with tempfile.TemporaryDirectory() as folder, engine_run.store_released():
                model = Path(folder) / f"part.{fmt}"
                model.write_bytes(result[fmt])
                remaining = self.deadline - time.monotonic()
                if remaining <= 0:
                    raise _OutOfTime
                try:
                    seconds, grams = self.slicer(model, model.with_suffix(".gcode"), result["settings"],
                                                 result["colors"], remaining)
                except OSError:
                    raise slicing.Unavailable("The slicer did not run.") from None
                except ValueError:
                    raise slicing.Unavailable("The slicer's answer could not be read.") from None
            if grams is None or not math.isfinite(grams) or grams <= 0:
                raise slicing.Unavailable("The slicer gave no weight.")
            result["price"] = seconds, grams
        return result["price"]


def _saved(before, after):
    # Rounded past any real weight, so 30 g to 24 g is 20 and not 19.999999999999996.
    return round((1 - after / before) * 100, 6)


def _search(search, start, limits, plan, can_change, max_flex, printer, target):
    """(outcome, details, chosen values). Values come back only with a saving the slicer confirmed."""
    base = search.build({})
    if said := _broken(base) or _missed(plan, base):
        return "blocked", dict(reason=f"The part has a problem to fix first. {said}"), None
    if any(p["default"] != start[p["name"]] for p in base["params"] if p["name"] in start):
        raise trials.Refused("The part changed since its last build. Build it again first.")
    try:
        # Before the flex is read, because that holds for these presets only.
        search.slicer, sliced_with = slicing.pricer(search.root, base.get("material"))
    except (slicing.Unavailable, ValueError, OSError) as exc:
        return "unverified", dict(reason=f"The weight cannot be compared. {str(exc).splitlines()[0]}"), None
    flex_limit = None
    # An edit after check_bending drops its result from the shape, and the load is still there.
    if max_flex is not None or "bending" in base["stats"] or search.holds_weight:
        now = _flex(base, printer)
        if now is None:
            return "unverified", dict(reason="Nobody has tested how much this part flexes, so a lighter one cannot be checked."), None
        if max_flex is not None and now > max_flex:
            return "blocked", dict(reason=f"The part can already flex {now:.2f} mm, over the {max_flex:g} mm limit."), None
        # With a load and no stated limit, lighter must not mean bendier.
        flex_limit = now if max_flex is None else max_flex
    seconds, grams = search.price(base)
    details = dict(original=dict(grams=round(grams, 2), seconds=seconds, values=start), sliced_with=sliced_with)

    def check(values):
        result = search.build(values)
        with engine_run.store_released():
            return result, _problem(base, result, plan, can_change, flex_limit, printer)

    point, blocked = {}, []
    for name, limit in limits.items():
        said = None
        for step in STEPS:
            value = _between(start, {name: limit}, step)[name]
            if value == start[name]:
                break
            _, reason = check(point | {name: value})
            if reason is None:
                point[name] = value
                break
            said = said or dict(values={name: value}, reason=reason)
        if said:
            blocked.append(said)
    if blocked:
        details["blocked_by"] = blocked
    if not point:
        return "blocked", dict(details, reason=blocked[0]["reason"]), None

    chosen = point
    best = _saved(grams, search.price(search.build(point))[1])
    if target and best >= target:
        # Stop at the first step that gets there. Extra thinning costs strength nobody offered.
        for step in STEPS[:0:-1]:
            values = {name: value for name, value in _between(start, point, step).items() if value != start[name]}
            if check(values)[1] is None and _saved(grams, search.price(search.build(values))[1]) >= target:
                chosen = values
                break
    result = search.build(chosen)
    time_left, weight = search.price(result)
    details["lighter"] = dict(values=chosen, grams=round(weight, 2), seconds=time_left, size_mm=_sizes(result).round(2).tolist())
    # Rounded down, so 19.96 never reads as the 20 somebody asked for.
    details["saved_percent"] = math.floor(_saved(grams, weight) * 10) / 10
    if best < WORTH_PERCENT:
        return "no_saving", dict(details, reason="The slicer does not use less filament for the thinner one."), None
    if target and best < target:
        return "not_reached", details, None
    details["flex_checked"] = flex_limit is not None
    return "reduced", details, (chosen, result["stats"]["glb_hash"])


NEXT = {
    "reduced": "Nothing is saved yet. Give both weights and the sizes that change, then call again with apply true if the person agrees.",
    "applied": "Saved. Give both weights, the sizes that changed and what was not checked. The original is in History.",
    "not_reached": "Nothing changed. Say how much was possible and which limit stopped it. Ask before accepting less or changing a protected size.",
    "no_saving": "Nothing changed. Say that this would not save filament.",
    "blocked": "Nothing changed. Explain the limit in plain words. Ask one question only if the person could allow that change.",
    "unverified": "Nothing changed. Say the saving could not be checked and why. Never estimate a weight from volume.",
}


def reduce(conn, part, args, deadline=None):
    """(answer, source to save or None). The caller saves, so History keeps the original."""
    project = part["project_id"]
    target, can_change = args.get("target_percent"), args.get("can_change", [])
    if any(n is not None and not math.isfinite(n) for n in (target, args.get("max_flex_mm"))):
        raise trials.Refused("The saving and the flex limit have to be ordinary numbers.")
    parent = designs._parent(conn, project, part["name"])
    source, start, limits = _limits(conn, part, {row["name"]: row["to"] for row in args["limits"]})
    printer = db.get_project(conn, project)["printer_toml"]
    until = min(deadline if deadline is not None else math.inf, time.monotonic() + SECONDS)
    if not designs._busy.acquire(blocking=False):
        raise trials.Refused("Another comparison is running. Wait for it to finish.")
    try:
        scratch = db.home() / "scratch"
        scratch.mkdir(parents=True, exist_ok=True, mode=0o700)
        with tempfile.TemporaryDirectory(dir=scratch) as folder:
            search = _Search(materialize.materialize(conn, project, into=folder), part, until, source)
            try:
                outcome, details, chosen = _search(
                    search, start, limits, parent[0], can_change, args.get("max_flex_mm"), printer, target)
            except (_OutOfTime, subprocess.TimeoutExpired):
                raise trials.Refused("This ran out of time, so nothing changed. Try fewer sizes.") from None
            except (slicing.Unavailable, OSError) as exc:
                outcome, details, chosen = "unverified", dict(reason=f"The weight cannot be compared. {str(exc).splitlines()[0]}"), None
    finally:
        designs._busy.release()

    def unchanged():
        if designs._parent(conn, project, part["name"]) != parent:
            raise trials.Refused("The part or its settings changed during the check. Nothing was saved. Try again.")

    unchanged()
    unproven = [a["criterion"] for a in (parent[0] or {}).get("items", []) if not a.get("predicate")]
    if chosen:
        unproven += [] if details.pop("flex_checked") else ["Strength. A lighter part can be weaker."]
        if can_change:
            unproven.append("How well it fits whatever it holds or sits in, because a size it fits by can change.")
    answer = dict(outcome=outcome, **details, not_checked=unproven, next=NEXT[outcome])
    if target:
        answer["target_percent"] = target
    if not chosen or not args["apply"]:
        return answer, None
    values, sliced = chosen
    source, _, _ = edit.apply_to_source(source, values)

    def same(stats):
        if stats["glb_hash"] != sliced:
            raise trials.Refused("The saved part would differ from the one that was weighed. Nothing was saved.")

    started = time.monotonic()
    trials.check(conn, part, values, source=source, deadline=deadline, verify=same, seconds=SECONDS)
    unchanged()
    # The save builds the part once more. Without time for that it would leave one with no shape.
    if deadline is not None and deadline - time.monotonic() < 2.5 * (time.monotonic() - started) + 2:
        raise trials.Refused("This ran out of time, so nothing changed. Try fewer sizes.")
    answer.update(outcome="applied", next=NEXT["applied"])
    return answer, source


def note(answer):
    """What History says about the change."""
    before, after = answer["original"], answer["lighter"]
    return (f"Uses {answer['saved_percent']:g}% less filament, {before['grams']:.1f} g to {after['grams']:.1f} g."
            f" Changed {_spoken(after['values'])}.")
