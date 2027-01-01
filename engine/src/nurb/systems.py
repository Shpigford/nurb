"""Systems: parts that share one way to fit together, invented by somebody or built around something they own.

A project is a system when one of its shared files has a plain constant `SYSTEM`. It names the fits: which two shapes go
together, in which steps they repeat, how one gets into the other and what keeps it there. A part says with `fit_at` where it
uses one, and `goes_on.py` then checks with every build that it really goes on.

`SYSTEM` is read and never run, so a nurb from before reads past it, and so does everybody while OPEN is closed. The words for a
design are an import of their own, `from nurb.systems import fit_at, room, room_steps`: designs from before use `room` for
other things. They work with the switch closed too, so a design made with them builds in any case.

OPEN is the one switch for all of it, in systems.json. While that is closed, `NURB_SYSTEMS=1` opens it for a try."""

import ast
import contextvars
import functools
import json
import math
import os
import pathlib
import re
import sys

# The shapes among them are in `system_shapes.py`, which the serve never needs and never loads.
SHAPES = ("bow", "click_foot", "click_rim", "disc", "foot", "prong_slot", "prongs", "rail_clip", "rail_head", "slide", "wedge")
__all__ = ["fit_at", "room", "room_steps", *SHAPES]


def __getattr__(name):
    if name not in SHAPES:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    from . import system_shapes

    return getattr(system_shapes, name)


OPEN = json.loads(pathlib.Path(__file__).with_name("systems.json").read_text(encoding="utf-8"))["open"] or "NURB_SYSTEMS" in os.environ

FORMAT = 1
MOST_FITS = 8
WHOLES = ("wall", "drawer", "desk", "stack")
HOWS = ("bought", "printed", "system")
SIDES = ("gives", "takes")
STAYS = ("weight", "friction", "snap", "screw", "magnet")
WAYS = {f"{sign}{axis}": tuple((1.0 if sign == "+" else -1.0) if n == k else 0.0 for k in range(3)) for n, axis in enumerate("xyz") for sign in "+-"}
GOES = ("-z", "-y", "+y", "-x", "+x")
NAME = re.compile(r"[a-z][a-z0-9_]{0,40}")
FIELDS = {"nurb", "whole", "base", "first", "fits", "invented"}
BASE = {"name", "how", "part", "size", "id", "version"}
FIT = {"says", "gives", "takes", "around", "steps", "follows", "everywhere", "turns", "comes", "goes_in", "stays", "bends", "room", "play", "up", "version"}
INVENTED = {"by": 100, "link": 300, "label": 40, "license": 200}  # who had the idea, when it is a known one of somebody else's
# An ordinary address with a name in it, so that people read where it leads: no port, no password.
LINK = re.compile(r"https://(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z][A-Za-z0-9-]*(?:[/?#][^\s\\]*)?")
LEAST_ROOM = 0.05
BOTH_WAYS = "say either where it repeats, like \"steps\": {\"x\": 20, \"y\": 20}, or \"follows\" with the name of another fit"


# What the part that is being built said with `fit_at`, in order.
FITS = contextvars.ContextVar("nurb_fits", default=None)


class Unreadable(ValueError):
    """Why a SYSTEM can't be used, in words for the agent who writes it."""


# ---------------------------------------------------------------- reading


def _line(source):
    """The node of `SYSTEM = {...}` at the top of a file, or None."""
    if "SYSTEM" not in (source or ""):
        return None
    try:
        body = ast.parse(source).body
    except SyntaxError:
        return None
    for node in body:
        targets = node.targets if isinstance(node, ast.Assign) else [node.target] if isinstance(node, ast.AnnAssign) else []
        if any(isinstance(one, ast.Name) and one.id == "SYSTEM" for one in targets) and node.value is not None:
            return node.value
    return None


def files_with(sources):
    """Which shared files have a SYSTEM that is a plain dictionary with nurb's own mark. Any other `SYSTEM` is that file's business."""
    out = []
    for name, source in sources.items():
        node = _line(source)
        if isinstance(node, ast.Dict) and any(isinstance(key, ast.Constant) and key.value in ("nurb", "fits") for key in node.keys):
            out.append(name)
    return sorted(out)


def read(sources, numbers):
    """The system in a project's shared files, or None when there is none. `sources` is {file name: text}, `numbers` the
    project's measurements as {name: value}. Raises Unreadable with what is wrong."""
    return _read(tuple(sorted(sources.items())), tuple(sorted(numbers.items())))


def find(sources, numbers):
    """The same, and None as well for one that can't be read: such a project is a project like any other."""
    try:
        return read(sources, numbers)
    except Unreadable:
        return None


@functools.lru_cache(maxsize=64)
def _read(sources, numbers):
    sources, numbers = dict(sources), dict(numbers)
    held = files_with(sources)
    own = [name for name in held if not name.startswith("base_")]
    if not own:
        # Somebody has just begun one on another system, and nothing of their own is decided yet.
        return _under(_one(held[0], sources[held[0]], numbers)) if len(held) == 1 else None
    if len(own) > 1:
        raise Unreadable(f"{' and '.join(f'{name}.py' for name in own)} each have a SYSTEM. A project is one system, so keep one of them")
    system = _one(own[0], sources[own[0]], numbers)
    if system["base"] and system["base"]["how"] == "system":
        below = [name for name in held if name.startswith("base_")]
        if len(below) != 1:
            raise Unreadable("its base is another system, so its shared file has to be here as one file whose name starts with base_")
        under = _under(_one(below[0], sources[below[0]], numbers))
        system["fits"] |= under["fits"]
        system["measured"] |= under["measured"]
        if under["invented"]:
            system["base"]["invented"] = under["invented"]
    return system


def _under(system):
    """A system that another one stands on: its fits have its short name in front, `cobble.foot`."""
    short = system["file"].removeprefix("base_")
    return {**system, "below": True, "fits": {f"{short}.{name}": {**fit, "name": f"{short}.{name}"} for name, fit in system["fits"].items()}}


def _one(file, source, numbers):
    from . import shared

    used = set()

    try:
        said = ast.literal_eval(_line(source))
    except ValueError:
        raise Unreadable(f"SYSTEM in {file}.py has to be plain text and numbers, with nothing worked out in it. Write a size as the name of a measurement, like \"bracket_pitch\", or of a setting of the same file") from None
    settings = {one["name"]: one["value"] for one in shared.settings(source)}
    tree = ast.parse(source)
    made = {name for node in tree.body for name in shared._makes(node)}
    made |= {(alias.asname or alias.name) for node in tree.body if isinstance(node, (ast.Import, ast.ImportFrom)) for alias in node.names}

    def wrong(what):
        raise Unreadable(f"SYSTEM in {file}.py: {what}")

    if said.get("nurb") != FORMAT:
        wrong(f"\"nurb\" is {FORMAT}, the version of this format" if not isinstance(said.get("nurb"), int) or said["nurb"] < FORMAT else "it was made with a newer nurb. Update nurb first")
    if strange := sorted(map(str, set(said) - FIELDS)):
        wrong(f"it knows no {', '.join(strange)}. It has {', '.join(sorted(FIELDS))}")
    if said.get("whole") not in WHOLES:
        wrong(f"\"whole\" says how all of it is shown: {_or(WHOLES)}")
    first = said.get("first", [])
    if not isinstance(first, (list, tuple)) or not all(isinstance(one, str) and NAME.fullmatch(one) for one in first):
        wrong("\"first\" is a list with the names of the parts somebody needs first")
    fits = said.get("fits")
    if not isinstance(fits, dict) or not 1 <= len(fits) <= MOST_FITS:
        wrong(f"\"fits\" has one to {MOST_FITS} fits by name, like {{\"edge\": {{...}}}}")

    out = {}
    for name, fit in fits.items():
        if not isinstance(name, str) or not NAME.fullmatch(name):
            wrong(f"{name!r} can't be the name of a fit. Write it in small letters, like \"edge\" or \"side_hook\"")
        if not isinstance(fit, dict):
            wrong(f"{name} has to be a dictionary")
        out[name] = _fit(name, fit, file, numbers, settings, made, used, lambda what, name=name: wrong(f"{name}: {what}"))
    for name, fit in out.items():
        seen, at = [name], fit
        while at["follows"]:
            if at["follows"] not in out:
                wrong(f"{seen[-1]}: it follows {at['follows']}, and there is no such fit")
            if at["follows"] in seen:
                wrong(f"{' and '.join(seen)} follow each other in a circle, so nobody knows their steps")
            seen.append(at["follows"])
            at = out[at["follows"]]
        fit["steps"] = at["steps"]
    return {"file": file, "whole": said["whole"], "base": _base(said.get("base"), numbers, settings, wrong, used), "first": list(first), "fits": out, "measured": frozenset(used), "invented": _invented(said.get("invented"), wrong)}


def _invented(said, wrong):
    """{"by", "link", "label", "license"} of whoever had the idea, or None. The page shows each as it stands."""
    if said is None:
        return None
    if not isinstance(said, dict) or not isinstance(said.get("by"), str) or not said["by"].strip():
        wrong("\"invented\" is for an idea somebody else had, and \"by\" is their name, like {\"by\": \"Ada Hoyt\"}")
    if strange := sorted(map(str, set(said) - set(INVENTED))):
        wrong(f"\"invented\" knows no {', '.join(strange)}. It has {', '.join(INVENTED)}")
    for key, most in INVENTED.items():
        if key in said and (not isinstance(said[key], str) or not said[key].strip() or len(said[key]) > most or not said[key].isprintable()):
            wrong(f"\"{key}\" in \"invented\" is one line of up to {most} characters")
    if ("link" in said) != ("label" in said):
        wrong("\"link\" and \"label\" in \"invented\" go together: where it leads, and what the link says, like \"The video\"")
    if "link" in said and not LINK.fullmatch(said["link"]):
        wrong("\"link\" in \"invented\" is an https address")
    return {key: said[key].strip() for key in INVENTED if key in said}


def _or(words):
    words = [f"\"{one}\"" for one in words]
    return f"{', '.join(words[:-1])} or {words[-1]}"


def _number(value, numbers, settings, wrong, field, used=None):
    """A number as it stands there, or by its name."""
    if isinstance(value, str):
        if value in numbers:
            if used is not None:
                used.add(value)
            value = numbers[value]
        elif value in settings:
            value = settings[value]
        else:
            wrong(f"\"{field}\" says {value}, and that is no measurement of this project and no setting at the top of this file")
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        wrong(f"\"{field}\" needs a number, not {value!r}")
    return float(value)


def _base(base, numbers, settings, wrong, used):
    if base is None:
        return None
    if not isinstance(base, dict) or base.get("how") not in HOWS or not isinstance(base.get("name"), str) or not base["name"].strip():
        wrong(f"\"base\" is None, or has a name and \"how\", which is {_or(HOWS)}")
    if strange := sorted(map(str, set(base) - BASE)):
        wrong(f"\"base\" knows no {', '.join(strange)}")
    if base["how"] == "printed" and not (isinstance(base.get("part"), str) and NAME.fullmatch(base["part"])):
        wrong("a base that is printed says which \"part\" it is")
    if base["how"] == "system" and not (isinstance(base.get("id"), str) and type(base.get("version")) is int):
        wrong("a base that is another system says its \"id\" and \"version\"")
    out = {key: base[key] for key in ("name", "how", "part", "id", "version") if key in base}
    if base.get("size") is not None:
        if not isinstance(base["size"], (list, tuple)) or len(base["size"]) != 2:
            wrong("the \"size\" of the base is two numbers, across and up")
        out["size"] = [_number(one, numbers, settings, wrong, "size", used) for one in base["size"]]
    return out


def _fit(name, said, file, numbers, settings, made, used, wrong):
    if strange := sorted(map(str, set(said) - FIT)):
        wrong(f"it knows no {', '.join(strange)}")
    number = functools.partial(_number, numbers=numbers, settings=settings, wrong=wrong, used=used)
    if not isinstance(said.get("says"), str) or not said["says"].strip():
        wrong("\"says\" is one sentence for the person, like \"Drops in from above and can't slide apart.\"")
    for side in (*SIDES, *(["around"] if "around" in said else [])):
        if not isinstance(said.get(side), str) or said[side] not in made:
            wrong(f"\"{side}\" is the name of a function in {file}.py, and {said.get(side)!r} isn't there")
    if ("steps" in said) == ("follows" in said):
        wrong(BOTH_WAYS)
    if "follows" in said and not isinstance(said["follows"], str):
        wrong(BOTH_WAYS)
    if not isinstance(said.get("everywhere", False), bool):
        wrong("\"everywhere\" is True when the base has one at every step, and left out when not")
    if said.get("everywhere") and "follows" in said:
        wrong("\"everywhere\" is for a base that has one at every step of its own, so it follows no other fit")
    if said.get("turns", 1) not in (1, 2, 4, 6) or isinstance(said.get("turns", 1), bool):
        wrong("\"turns\" is how many ways round it goes on: 1, 2, 4 or 6")
    if said.get("comes", "takes") not in SIDES:
        wrong("\"comes\" is the side that is on the thing that is added: \"takes\" or \"gives\"")
    if said.get("stays", "weight") not in STAYS:
        wrong(f"\"stays\" is what keeps it there: {_or(STAYS)}")
    goes = said.get("goes_in", "-z")
    if isinstance(goes, str):
        if goes not in GOES:
            wrong(f"\"goes_in\" is how the thing that is added moves on: {_or(GOES)}, or up to three moves in order with their length, like [[\"-z\", 12], [\"-y\", 9]]")
        moves = [[goes, None]]
    else:
        if not isinstance(goes, (list, tuple)) or not 1 <= len(goes) <= 3 or not all(isinstance(one, (list, tuple)) and len(one) == 2 and isinstance(one[0], str) and one[0] in GOES for one in goes):
            wrong("\"goes_in\" is one direction, or up to three moves in order with their length in mm, like [[\"-z\", 12], [\"-y\", 9]]")
        moves = [[way, number(long, field="goes_in")] for way, long in goes]
        if any(not 0 < long <= 200 for _, long in moves):
            wrong("a move in \"goes_in\" is more than 0 and at most 200 mm long")

    spare = None
    if said.get("room") is not None:
        spare = said["room"]
        if not isinstance(spare, dict) or set(spare) != {"start", "by", "of"} or spare["of"] not in ("gap", "catch"):
            wrong("\"room\" is like {\"start\": 0.25, \"by\": 0.05, \"of\": \"gap\"}. \"of\" is \"gap\" when more is looser and \"catch\" when more holds harder")
        spare = {"start": number(spare["start"], field="room"), "by": number(spare["by"], field="room"), "of": spare["of"]}
        if not LEAST_ROOM <= spare["start"] <= 5 or not 0.01 <= spare["by"] <= 1:
            wrong(f"\"room\" starts between {LEAST_ROOM} and 5 mm, and its steps are between 0.01 and 1 mm")
    snaps = said.get("stays") == "snap"
    if spare and spare["of"] == "catch" and not snaps:
        wrong("a \"room\" of \"catch\" is for a fit that stays with a \"snap\"")
    if snaps != ("bends" in said):
        wrong("\"bends\" is only for a fit that stays with a \"snap\"" if not snaps else "it stays with a \"snap\", so say with \"bends\" how many mm something can give way until it clicks")
    bends = None
    if snaps:
        bends = number(said["bends"], field="bends")
        if not 0 < bends <= 5:
            wrong("\"bends\" is more than 0 and at most 5 mm")
    play = number(said.get("play", 0), field="play")
    if not 0 <= play <= 5:
        wrong("\"play\" is between 0 and 5 mm")
    up = None if said.get("up") is None else number(said["up"], field="up")
    if up is not None and up <= 0:
        wrong("\"up\" is the step in height, more than 0 mm")
    version = said.get("version", 1)
    if type(version) is not int or version < 1:
        wrong("\"version\" is a whole number, and nurb writes it")
    return {
        "name": name, "file": file, "says": said["says"].strip(), "gives": said["gives"], "takes": said["takes"], "around": said.get("around"),
        "steps": _steps(said["steps"], number, wrong) if "steps" in said else None, "follows": said.get("follows"),
        "everywhere": said.get("everywhere", False), "turns": said.get("turns", 1), "comes": said.get("comes", "takes"), "goes_in": moves,
        "stays": said.get("stays", "weight"), "bends": bends, "room": spare, "play": play, "up": up, "version": version,
    }


def _steps(steps, number, wrong):
    """[along x, along y] as vectors in the fit's own plane, None where it doesn't repeat, or the two slanted ones. One of no
    length is "anywhere along it" and says only its direction."""
    if isinstance(steps, dict):
        if set(steps) - {"x", "y"}:
            wrong("\"steps\" has an \"x\", a \"y\" or both")
        out = []
        for axis, way in (("x", (1.0, 0.0)), ("y", (0.0, 1.0))):
            if axis in steps:
                long = number(steps[axis], field="steps")
                if long < 0 or 0 < long < 1:
                    wrong("a step is at least 1 mm, or 0 for anywhere along it")
                out.append({"way": way, "long": long})
            else:
                out.append(None)
        return out
    if not isinstance(steps, (list, tuple)) or len(steps) != 2 or not all(isinstance(one, (list, tuple)) and len(one) == 2 for one in steps):
        wrong("\"steps\" is like {\"x\": 20, \"y\": 20}, or two slanted steps like [[80, 0], [40, 69.282]]")
    out = []
    for one in steps:
        across, along = (number(n, field="steps") for n in one)
        long = math.hypot(across, along)
        if long < 1:
            wrong("a step is at least 1 mm")
        out.append({"way": (across / long, along / long), "long": long})
    (a, b), (c, d) = (one["way"] for one in out)
    if abs(a * d - b * c) < 0.1:
        wrong("the two steps point the same way")
    return out


def asks(source):
    """What a part says in its line `NEEDS = {"shelf_support": 2}`: the parts of its project it can't be used without, and how many. Read and
    never run, and anything else there says nothing."""
    if "NEEDS" not in (source or ""):
        return {}
    try:
        said = next((ast.literal_eval(node.value) for node in ast.parse(source).body if isinstance(node, ast.Assign) and any(isinstance(one, ast.Name) and one.id == "NEEDS" for one in node.targets)), {})
    except (SyntaxError, ValueError):
        return {}
    return {name: many for name, many in said.items() if isinstance(name, str) and type(many) is int and 0 <= many <= 100} if isinstance(said, dict) else {}


def used_in(source):
    """Does this source take the words for a fit, which an older nurb doesn't have? Read and never run."""
    if "systems" not in (source or ""):
        return False
    return any(
        isinstance(node, ast.ImportFrom) and (node.module == "nurb.systems" or node.module == "nurb" and any(one.name == "systems" for one in node.names))
        or isinstance(node, ast.Import) and any(one.name == "nurb.systems" for one in node.names)
        for node in ast.walk(ast.parse(source))
    )


# ---------------------------------------------------------------- the words for a design


def _here(folder):
    """(folder, its shared files as text, its measurements as {name: value}) of the project that is being built, or of the file
    that asks when nothing is."""
    from . import measurements
    from .meshpart import ROOT

    root = pathlib.Path(ROOT.get() or (folder.parent if folder.name == "parts" else folder))
    sources = {path.stem: path.read_text(encoding="utf-8") for path in sorted(root.glob("*.py"))}
    book = measurements._read(root / measurements.FILENAME) if (root / measurements.FILENAME).is_file() else {}
    return root, sources, {name: one["value"] for name, one in book.items() if isinstance(one, dict) and "value" in one}


def _named(system, name, asks):
    """The fit that `name` means in the file `asks`. The files of a system that another one stands on, and the parts that came with it, say
    `foot` for what is `cobble.foot` here."""
    fits = system["fits"]
    below = next((one for one in fits if one.endswith(f".{name}")), None)
    return below if below and (name not in fits or pathlib.Path(asks).stem.startswith("base_") or _came(asks, system)) else name


def _came(asks, system):
    """A part that came with the system underneath: it takes that system's file and not the one of the system here."""
    from .shared import imported

    try:
        uses = imported(pathlib.Path(asks).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    return any(one.startswith("base_") for one in uses) and system.get("file") not in uses


def known(name, folder, asks=""):
    """(the fit by that name in the project that is being built, folder, shared files, measurements). `asks` is the file that asks."""
    from . import measurements

    root, sources, numbers = _here(folder)
    system = read(sources, numbers)
    if system is None:
        raise Unreadable(f"this project has no SYSTEM in a shared file, so it has no fit called {name!r}")
    name = _named(system, name, asks)
    if name not in system["fits"]:
        raise Unreadable(f"there is no fit called {name!r} in SYSTEM. It has {', '.join(system['fits'])}")
    if (used := measurements.READ.get()) is not None:
        used |= system["measured"]  # of every fit, because a copy of this design has to read all of SYSTEM
    return system["fits"][name], root, sources, numbers


def room(fit):
    """How much room this fit has, in mm, for the printer and filament the build is for.

    Use it once, in the function of the side that is printed for this person. Used in both, it counts twice.
    """
    from . import fit_rooms
    from .measurements import _caller_dir

    found, root, *_ = known(fit, _caller_dir(2), _caller_file(2))
    if found["room"] is None:
        raise Unreadable(f"{fit} has no \"room\" in SYSTEM, so there is nothing to ask for")
    return fit_rooms.room(root, found)


def room_steps(fit, count=5):
    """The `count` rooms a test print of this fit tries side by side, smallest first, around where it starts. When all of them were
    wrong, the next ones go on where these end."""
    from . import fit_rooms
    from .measurements import _caller_dir

    found, root, *_ = known(fit, _caller_dir(2), _caller_file(2))
    if found["room"] is None:
        raise Unreadable(f"{fit} has no \"room\" in SYSTEM, so there is nothing to try")
    if type(count) is not int or not 2 <= count <= 9:
        raise ValueError(f"room_steps: count is a whole number from 2 to 9, not {count!r}")
    return fit_rooms.steps(root, found, count)


def _pair(value, name):
    if not isinstance(value, (tuple, list)) or len(value) != 2 or not all(type(n) is int and 1 <= n <= 200 for n in value):
        raise ValueError(f"fit_at: {name} is two whole numbers, along the fit's x and y, like (3, 1), not {value!r}")
    return value


def fit_at(shape, fit, side, at, count=(1, 1), every=(1, 1), overhangs=False):
    """The same shape, with a note that it uses the fit there. It draws and cuts nothing.

    `side` is which side of the fit this part has: "gives" for the tab, "takes" for the hole. `at` is where the first place
    is in the part's own frame, with the fit's axes: a Location, or a point when they are the part's own. `count` places
    follow along the fit's steps, and `every` leaves some out: a rail on every fourth slot is `count=(3, 1), every=(4, 1)`.
    A part with both sides calls it once for each. One foot that goes into two fits, on the plate and on another bin, names both:
    `("grid", "stack")`. `overhangs` is for one that reaches over the edge of its base on purpose, like
    a coaster on the last tile: then only the places named here count, and not every step under the part.
    """
    from build123d import Location, Plane

    from .measurements import _caller_dir

    if side not in SIDES:
        raise ValueError(f"fit_at: side is \"gives\" or \"takes\", not {side!r}")
    if isinstance(at, Plane):
        at = at.location
    elif not isinstance(at, Location):
        try:
            at = Location(tuple(float(n) for n in at))
        except (TypeError, ValueError):
            raise ValueError(f"fit_at: at is a Location or a point like (0, 0, 0), not {at!r}") from None
    if isinstance(fit, (tuple, list)):
        for name in fit:
            shape = _noted(shape, name, side, at, count, every, overhangs, _caller_dir(2), _caller_file(2))
        return shape
    return _noted(shape, fit, side, at, count, every, overhangs, _caller_dir(2), _caller_file(2))


def _caller_file(depth):
    """The file that called us."""
    return sys._getframe(depth).f_globals.get("__file__") or ""


def _noted(shape, fit, side, at, count, every, overhangs, folder, asks):
    from . import fit_rooms
    from .meshpart import Mesh

    found, *project = known(fit, folder, asks)
    found = fit_rooms.bent(project[0], found)
    count, every = _pair(count, "count"), _pair(every, "every")
    steps = found["steps"]
    for n in (0, 1):
        if count[n] > 1 and (steps[n] is None or steps[n]["long"] == 0):
            raise ValueError(f"fit_at: {fit} doesn't repeat that way, so count can't be {count[n]} there. For another place, call fit_at again")
    places = [
        tuple(sum(k * every[n] * steps[n]["long"] * steps[n]["way"][axis] for n, k in enumerate((i, j)) if k) + 0.0 for axis in (0, 1))
        for j in range(count[1]) for i in range(count[0])
    ]
    spec = {"fit": found, "side": side, "places": places, "overhangs": bool(overhangs)}
    if OPEN:
        from . import goes_on

        spec["pair"] = goes_on.pair(found, *project)
    if isinstance(shape, Mesh):
        shape = Mesh(shape)
        shape.fits = (*shape.fits, {**spec, "at": at})
        return shape
    if (held := FITS.get()) is not None:
        # A move the shape already has is only taken along while it stays that shape: a cut or a join makes a new one.
        held.append({**spec, "at": at, "of": getattr(shape, "wrapped", None), "stood": getattr(shape, "location", None)})
    return shape


def settled(shape, held):
    """The records of a finished build, each with its place in that shape's own frame."""
    out = []
    for spec in held:
        spec = dict(spec)
        of, stood = spec.pop("of", None), spec.pop("stood", None)
        same = of is not None and not of.IsNull() and shape.wrapped is not None and shape.wrapped.TShape() == of.TShape()
        out.append({**spec, "at": stood.inverse() * spec["at"]} if same and stood is not None else spec)
    return out


def placed(shape):
    """The records of a part, `at` where the shape is now."""
    held = getattr(shape, "_nurb_fits", None)
    if held:
        where = getattr(shape, "location", None)
        return [{**spec, "at": where * spec["at"]} for spec in held] if where is not None else list(held)
    return list(getattr(shape, "fits", None) or ())
