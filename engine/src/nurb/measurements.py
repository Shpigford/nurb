"""Named real-world values, with provenance.

The bottleneck on a one-off part is not geometry, it is dimensions. An agent cannot
measure a freezer shelf, and a guessed number produces a perfect model of the wrong
object: it builds, it checks clean, and it prints. Nothing downstream catches it.

So a measurement is a named value on disk with a note saying how it was obtained, and
asking for one that is not on file raises. That failure is the feature. It is the moment
to ask rather than to pick something plausible.
"""

import contextvars
import os
import pathlib
import sys
import tomllib

FILENAME = "measurements.toml"


class MeasurementError(LookupError):
    """A measurement is missing or unusable.

    Not `KeyError`, which reprs its argument: a message with a worked example in it comes
    out as one quoted string full of backslash-n, and the example is the useful part.
    """


def _caller_dir(depth):
    """Where the code that called us lives, so the lookup needs no configuration."""
    frame = sys._getframe(depth)
    here = frame.f_globals.get("__file__")
    return pathlib.Path(here).resolve().parent if here else pathlib.Path.cwd()


def _find(start):
    """The nearest measurements file, without leaving the project.

    The walk stops at the project root, meaning the directory holding `parts/`. Without
    that stop it would keep going to the filesystem root and could silently answer with
    some unrelated file from an ancestor directory, which is the exact failure this whole
    module exists to prevent: a dimension that is wrong and looks fine.
    """
    for d in [start, *start.parents]:
        if (d / FILENAME).is_file():
            return d / FILENAME
        if (d / "parts").is_dir():
            return None
    return None


def _read(path):
    """Parse it, and say which file when it will not parse. The same courtesy cards get."""
    try:
        return tomllib.loads(path.read_text(encoding="utf-8"))
    except tomllib.TOMLDecodeError as exc:
        raise MeasurementError(f"{path.name}: not valid TOML ({exc})") from exc


def load(start=None):
    """Every measurement on file, as name -> record. Empty when there is no file."""
    path = _find(pathlib.Path(start).resolve() if start else _caller_dir(2))
    return _read(path) if path else {}


def provisional(start=None):
    """Every value on file that admits it was not actually measured.

    The doctrine says to ask rather than improvise, and sometimes there is nobody to
    ask: the caliper is in a drawer, the object is at the office, the print has to go
    on tonight. The failure mode is not putting a number in, it is that the number then
    looks exactly like one somebody measured. Six months later nothing distinguishes
    them and the part is wrong for a reason no one can find.

    So a guess is allowed to be written down and required to say so, and the checks
    reports the ones that still are. `how` stays mandatory either way: a provisional
    value still has to say where it came from, because "eyeballed against a broom"
    tells the next person how much to trust it.
    """
    return sorted(
        (name, entry.get("how", ""))
        for name, entry in load(start).items()
        if entry.get("provisional")
    )


def measured(name, start=None):
    """A measured value, in mm.

    Raises when it is not on file, when it has no provenance, or when it is recorded in
    units this does not work in. All three are cases where continuing would produce
    geometry that looks right and is wrong.

    A value marked `provisional = true` is returned like any other. It is a real number
    that builds a real part; what it is not is measured, and the checks say so until
    somebody picks up a caliper.
    """
    if start is not None and not isinstance(start, (str, os.PathLike)):
        raise MeasurementError(f"measured({name!r}) takes the name and nothing else, not {start!r}. Its value comes from {FILENAME}, so record it there")
    start = pathlib.Path(start).resolve() if start else _caller_dir(2)
    path = _find(start)
    if path is None:
        raise MeasurementError(
            f"no {FILENAME} above {start}, so there is nothing measured to ask for. "
            f"Measure {name!r}, then record it:\n\n"
            f'  [{name}]\n  value = 0\n  unit = "mm"\n  how = "how you measured it"\n\n'
            f"If there is nobody to ask right now, add `provisional = true` and put "
            f"your best guess in. The checks will keep reminding you."
        )
    book = _read(path)
    if name not in book:
        have = ", ".join(sorted(book)) or "nothing yet"
        raise MeasurementError(
            f"nothing measured called {name!r} in {path.name}. have: {have}. "
            f"Ask for the measurement rather than guessing one: a wrong number here "
            f"builds, checks clean, and prints."
        )
    entry = book[name]
    if "value" not in entry:
        raise MeasurementError(f"{path.name}: {name} has no value")
    if "how" not in entry:
        raise MeasurementError(
            f"{path.name}: {name} does not say how it was measured. A value without "
            f"provenance is a guess with a filename on it."
        )
    unit = entry.get("unit", "mm")
    if unit != "mm":
        raise MeasurementError(f"{path.name}: {name} is in {unit!r}, and nurb works in mm")
    used = READ.get()
    if used is not None:
        used.add(name)
    return entry["value"]


# A stored dimension only counts for a build that actually read it.
READ = contextvars.ContextVar("nurb_measurements_read", default=None)

# In READ beside the names, when the build read something the project does not hold: a font
# installed on this computer, or a file by its own path. Nothing here can tell when one of
# those changes, so such a build is never kept to be used again.
OUTSIDE = "/outside"


def outside():
    used = READ.get()
    if used is not None:
        used.add(OUTSIDE)


def watch_files(*inside):
    """Call `outside()` for any file Python opens during a build that is in neither its project nor these folders."""
    import os

    from .meshpart import ROOT

    folders = tuple({os.path.join(form(os.fspath(d)), "") for d in inside for form in (os.path.abspath, os.path.realpath)})

    def opened(event, args):
        if event != "open" or READ.get() is None or not isinstance(args[0], (str, bytes, os.PathLike)):
            return
        path = os.path.abspath(os.fsdecode(args[0]))
        root = ROOT.get()
        if not path.startswith(folders) and not (root and pathlib.Path(os.path.realpath(path)).is_relative_to(root)):
            outside()

    sys.addaudithook(opened)

    # On Windows build123d opens every font of the computer along with the first letters of a process, whatever they are
    # drawn in. That is no part reading a font: the one it is drawn in is told by whoever finds it (`text`).
    from build123d.text import FontManager

    listing = FontManager.register_system_fonts

    def unread(self):
        token = READ.set(None)
        try:
            return listing(self)
        finally:
            READ.reset(token)

    FontManager.register_system_fonts = unread


# The stepped values a fit test printed, collected while its part builds so the app can
# offer exactly the steps that are on the plate. The builder opens a fresh dict per build.
STEPPED = contextvars.ContextVar("nurb_fit_steps", default=None)

# Below this a fit is not a tighter press but a bind that varies by machine (the doctrine).
FLOOR = 0.1


def fit_steps(name, by=0.1, count=5, floor=FLOOR):
    """The clearances a stepped fit test prints, around the measured starting value.

    A fit test that prints one clearance answers yes or no, and a miss costs another
    print. Printing the mating feature at a few clearances side by side names the value
    in one print. These are those clearances: `count` values `by` apart with the
    measured one among them, lifted so none is under `floor` (0.1, or the least the
    feature accepts, like a thread's 0.3). Label each step with its
    value (`add_text(tab, f"{c:g}")`) so the person can say which one fit.

    The values are recorded on the build, so the app asks "Which one fit?" with exactly
    these numbers and writes the chosen one back as `name`. One fit test steps one
    measurement.
    """
    if not isinstance(count, int) or isinstance(count, bool) or not 2 <= count <= 9:
        raise MeasurementError(f"fit_steps: count must be a whole number from 2 to 9, not {count!r}")
    if not isinstance(by, (int, float)) or isinstance(by, bool) or not 0.01 <= by <= 1:
        raise MeasurementError(f"fit_steps: by must be from 0.01 to 1 mm, not {by!r}")
    start = measured(name, start=_caller_dir(2))
    values = [start + (i - count // 2) * by for i in range(count)]
    lift = max(0.0, floor - values[0])
    values = [round(v + lift, 3) for v in values]
    seen = STEPPED.get()
    if seen is not None:
        other = next((n for n in seen if n != name), None)
        if other is not None:
            raise MeasurementError(
                f"fit_steps: this fit test already steps {other!r}. One fit test steps one "
                f"measurement, so make a second fit test for {name!r}."
            )
        seen[name] = values
    return values
