"""As many copies of one part as a printer's bed holds, turned and nested into each other.

A slicer's own fill packs each part's convex hull at a few angles, so the mouth of a hook
stays empty. This searches with the part's real outline at any angle. The search is a
heuristic: it stops when one more copy would not go on, which is not a proof that none could.

The kernel's share is one outline and one mesh, read in the build worker (`shadow`,
`engine_run._copies_in_process`). Everything after is plain 2D, so a fill never holds up a
build. A copy is everything the part prints as: one piece, or all of an assembly's.

Positions are [piece, degrees, x, y] with the bed's middle at 0, 0, each piece turned about
its own middle.
"""

import json
import math
import os
import pathlib
import queue
import struct
import subprocess
import sys
import threading
import time
import uuid
from dataclasses import dataclass, field

import numpy as np

GAP = 1.0
# Tree supports lean out past the part, and a slicer does not keep them off the next copy.
SUPPORTED_GAP = 5.0
MAX_GAP = 10.0
EDGE = 1.0  # what stays empty along the bed's edge
TOWER_FOOT = 10.0  # clear around a prime tower for the brim it spreads into, and a nozzle past it
# Past this a slicer takes minutes to open the file, and the screen cannot draw it.
MOST = 400
SECONDS = 90  # for the whole search
ROUND = 25  # for one attempt at one more copy
SEARCHES = 3  # at once, from different starts: which start finds the last copy is luck
SIMPLIFY = 0.05
WONT_FIT = "initial placement"  # the solver's words for a piece wider than the bed


def shadow(mesh):
    """A mesh's outline from above, as [[x, y], ...] counter-clockwise.

    Over its whole height, because two copies must not touch anywhere. Holes are left
    out: the solver cannot put a copy inside one.
    """
    from manifold3d import CrossSection, FillRule, JoinType

    flat = np.asarray(mesh.vertices, dtype=np.float64)[:, :2][np.asarray(mesh.faces)]
    a, b = flat[:, 1] - flat[:, 0], flat[:, 2] - flat[:, 0]
    area = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
    # The top's triangles cover the shadow; the bottom's cover it a second time.
    up = flat[area > 1e-9]
    # Out by the simplification first, so the outline never cuts into the part.
    whole = CrossSection(list(up), FillRule.Positive).offset(SIMPLIFY, JoinType.Round, 2.0, 32).simplify(SIMPLIFY)
    loops = [np.asarray(loop) for loop in whole.to_polygons()]
    solid = [loop for loop in loops if _area(loop) > 0]
    if not solid:
        raise ValueError("This part has no outline to lay out.")
    if len(solid) > 1:  # bodies that do not touch still print as one copy
        solid = [np.asarray(whole.hull().to_polygons()[0])]
    return solid[0].tolist()


def _area(loop):
    x, y = np.asarray(loop).T
    return float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2


@dataclass(frozen=True)
class Bed:
    """Where copies may go, centred on 0, 0."""

    size: tuple  # what the person knows the bed as, (width, depth)
    room: tuple  # (x0, y0, x1, y1): the rectangle the search fills
    corners: tuple  # rectangles inside the room the printer uses itself
    edge: tuple = ()  # the bed's outline when it is not a rectangle, counter-clockwise
    kept: tuple = ()  # every area kept clear, to draw
    origin: tuple = (0.0, 0.0)  # where the bed's middle is in the slicer's coordinates
    tower: tuple = ()  # where the prime tower of a multi-color plate goes, in the slicer's coordinates


def bed_of(size, machine=None, filaments=1):
    """The `Bed` for a printer: its size, and the slicer profile that knows the rest. More
    than one filament keeps a back corner for the tower the slicer purges them into."""
    from . import slicing

    width, depth = float(size[0]), float(size[1])
    area = slicing._points((machine or {}).get("printable_area") or [])
    # A two-nozzle printer has a strip at each side only one nozzle reaches.
    reaches = [slicing._points(part.split(",")) for part in (machine or {}).get("extruder_printable_area") or [] if part]
    if area:
        xs, ys = zip(*area)
        origin = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
    else:
        origin = (width / 2, depth / 2)

    def rect(points):
        xs, ys = zip(*points)
        return (min(xs) - origin[0], min(ys) - origin[1], max(xs) - origin[0], max(ys) - origin[1])

    plate = [-width / 2, -depth / 2, width / 2, depth / 2]
    room = list(plate)
    for points in [area, *reaches]:
        if points:
            x0, y0, x1, y1 = rect(points)
            room = [max(room[0], x0), max(room[1], y0), min(room[2], x1), min(room[3], y1)]
    kept = []
    if room[0] > plate[0]:
        kept.append((plate[0], plate[1], room[0], plate[3]))
    if room[2] < plate[2]:
        kept.append((room[2], plate[1], plate[2], plate[3]))
    if room[1] > plate[1]:
        kept.append((room[0], plate[1], room[2], room[1]))
    if room[3] < plate[3]:
        kept.append((room[0], room[3], room[2], plate[3]))
    corners = []
    blocked = slicing._points(slicing.keep_clear(machine)) if machine else []
    # Bambu's profiles list rectangles one after another, four corners each.
    groups = [blocked[i:i + 4] for i in range(0, len(blocked), 4)] if len(blocked) % 4 == 0 else [blocked]
    for group in groups:
        x0, y0, x1, y1 = rect(group)
        if x1 - x0 < 0.01 or y1 - y0 < 0.01:
            continue
        kept.append((x0, y0, x1, y1))
        # A strip along most of the front costs the room that strip; a corner stays an obstacle.
        if x1 - x0 > width * 0.6 and y0 <= room[1] + 0.01:
            room[1] = max(room[1], y1)
        else:
            corners.append((x0, y0, x1, y1))
    room = [max(room[0], plate[0] + EDGE), max(room[1], plate[1] + EDGE), min(room[2], plate[2] - EDGE), min(room[3], plate[3] - EDGE)]
    tower = ()
    if filaments > 1:
        # Bambu Studio's tower measured 18 mm and 6 more per extra filament, and spreads up
        # to 8 at its foot when it is tall.
        side = 18 + 6 * (filaments - 1) + 2 * TOWER_FOOT
        corners.append((room[0], room[3] - side, room[0] + side, room[3]))
        kept.append(corners[-1])
        tower = (room[0] + TOWER_FOOT + origin[0], room[3] - side + TOWER_FOOT + origin[1])
    edge = ()
    if len(area) > 4:
        edge = tuple((x - origin[0], y - origin[1]) for x, y in area)
        if _area(edge) < 0:
            edge = edge[::-1]
    return Bed((width, depth), tuple(room), tuple(corners), edge, tuple(kept), origin, tower)


def _turned(points, degrees):
    a = math.radians(degrees)
    return points @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])


def settle(layout, outlines, bed, across):
    """The solver's strip laid on the bed: the copies that are on it whole, as
    [[piece position, ...], ...].

    The strip is as deep as the room and as long as it came out. It is slid along the
    bed, both ways round, and whatever then hangs off or touches what the printer keeps
    clear is dropped. A strip that came out too long still says how many fit that way,
    which is how the count on screen climbs while the solver is still squeezing.
    """
    from manifold3d import CrossSection

    x0, y0, x1, y1 = bed.room
    long = (x1 - x0) if across else (y1 - y0)
    deep = (y1 - y0) if across else (x1 - x0)
    slack = long - layout["width"]
    slides = [slack * i / 8 for i in (4, 3, 5, 2, 6, 1, 7, 0, 8)] if slack >= 0 else [slack * i / 24 for i in range(25)]
    best, kept = [], 0
    # Bambu Studio refuses a part whose hull reaches into what it keeps clear, even when
    # the part itself curls around it.
    hulls = [np.asarray(CrossSection([o]).hull().to_polygons()[0]) for o in outlines]
    for turn in (0, 180):
        placed = []
        for piece, degrees, x, y in layout["placed"]:
            if not across:  # the strip's length runs front to back
                degrees, x, y = degrees + 90, deep - y, x
            if turn:
                w, h = (layout["width"], deep) if across else (deep, layout["width"])
                degrees, x, y = degrees + 180, w - x, h - y
            placed.append((piece, degrees % 360, x + x0, y + y0))
        points = [_turned(outlines[p], d) + (x, y) for p, d, x, y in placed]
        low = np.array([p.min(axis=0) for p in points])
        high = np.array([p.max(axis=0) for p in points])
        for slide in slides:
            step = np.array([slide, 0.0] if across else [0.0, slide])
            lo, hi = low + step, high + step
            on = np.all(lo >= np.array([x0, y0]) - 0.02, axis=1) & np.all(hi <= np.array([x1, y1]) + 0.02, axis=1)
            for i in np.nonzero(on)[0]:
                if bed.edge and not _within(points[i] + step, bed.edge):
                    on[i] = False
            for cx0, cy0, cx1, cy1 in bed.corners:
                near = on & (lo[:, 0] < cx1) & (hi[:, 0] > cx0) & (lo[:, 1] < cy1) & (hi[:, 1] > cy0)
                for i in np.nonzero(near)[0]:
                    corner = CrossSection.square((cx1 - cx0, cy1 - cy0)).translate((cx0, cy0))
                    piece, degrees, x, y = placed[i]
                    if (CrossSection([_turned(hulls[piece], degrees) + (x, y) + step]) ^ corner).area() > 1e-3:
                        on[i] = False
            rows = [[] for _ in outlines]
            for i in np.nonzero(on)[0]:
                piece, degrees, x, y = placed[i]
                rows[piece].append([piece, round(degrees, 4), round(x + step[0], 4), round(y + step[1], 4)])
            count = min(len(row) for row in rows)
            if count > kept:
                best, kept = [list(copy) for copy in zip(*rows)], count
    return best


def _within(points, edge):
    edge = np.asarray(edge)
    along = np.roll(edge, -1, axis=0) - edge
    for at, way in zip(edge, along):
        off = points - at
        if np.any(way[0] * off[:, 1] - way[1] * off[:, 0] < -0.02 * np.hypot(*way)):
            return False
    return True


def rows(outline, bed, gap):
    """The most of one outline that straight rows hold, as `settle` gives it. The solver is
    poor at plain blocks and takes its time over them; rows are instant, so it starts here."""
    from manifold3d import CrossSection

    hull = np.asarray(CrossSection([outline]).hull().to_polygons()[0])
    sides = np.roll(hull, -1, axis=0) - hull
    # The tightest box around a shape lies along one of its hull's sides.
    angles = {round(-math.degrees(math.atan2(y, x)) % 90, 2) for x, y in sides}

    def box(degrees):
        points = _turned(outline, degrees)
        return points.min(axis=0), points.max(axis=0) - points.min(axis=0)

    tight = min(angles, key=lambda a: math.prod(box(a)[1]))
    x0, y0, x1, y1 = bed.room
    best = []
    for degrees in {0, 90, tight, tight + 90}:
        low, size = box(degrees)
        across, deep = (np.array([x1 - x0, y1 - y0]) + gap + 1e-6) // (size + gap)
        placed = [
            [0, degrees, i * (size[0] + gap) - low[0], j * (size[1] + gap) - low[1]]
            for i in range(int(across)) for j in range(int(deep))
        ][:MOST]
        if placed:
            laid = settle({"width": across * (size[0] + gap) - gap, "placed": placed}, [outline], bed, True)
            best = max(best, laid, key=len)
    return best


def apart(copies, outlines, gap):
    """True when every piece is `gap` clear of every other: the check that a layout from
    the solver is one to print, because two copies that touch come off the bed as one."""
    from manifold3d import CrossSection, JoinType

    grown = [
        CrossSection([o]).offset(max(gap / 2 - 0.03, 0.0), JoinType.Round, 2.0, 32) for o in outlines
    ]
    placed = [grown[p].rotate(d).translate((x, y)) for copy in copies for p, d, x, y in copy]
    boxes = np.array([shape.bounds() for shape in placed])
    for i in range(len(placed) - 1):
        rest = boxes[i + 1:]
        near = (rest[:, 0] < boxes[i, 2]) & (rest[:, 2] > boxes[i, 0]) & (rest[:, 1] < boxes[i, 3]) & (rest[:, 3] > boxes[i, 1])
        for j in np.nonzero(near)[0]:
            if (placed[i] ^ placed[i + 1 + j]).area() > 0.01:
                return False
    return True


class _Run:
    """One solver process, its layouts read into `heard`."""

    def __init__(self, request, heard, across):
        flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
        self.process = subprocess.Popen(
            # Isolated, so nothing beside the script or in the person's environment is imported.
            [sys.executable, "-I", str(pathlib.Path(__file__).with_name("nest_search.py"))],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, creationflags=flags,
        )
        self.across = across
        self.error = ""
        self.reader = threading.Thread(target=self._read, args=(request, heard), daemon=True)
        self.reader.start()

    def _read(self, request, heard):
        try:
            self.process.stdin.write(json.dumps(request) + "\n")
            self.process.stdin.flush()
            for line in self.process.stdout:
                heard.put((self, json.loads(line)))
            self.error = self.process.stderr.read()
        except (OSError, ValueError):
            pass  # killed while it was talking
        finally:
            heard.put((self, None))

    def stop(self):
        if self.process.poll() is None:
            self.process.kill()
        self.process.wait()


@dataclass
class Fill:
    """One part's copies on one printer's bed: what is laid out, and the search for more."""

    key: object  # everything the layout depends on; another key is another fill
    outlines: list
    bed: Bed
    gap: float
    template: bytes = b""  # one copy's mesh, its nodes named "<piece>:<paint>"
    meta: dict = field(default_factory=dict)  # for the serve: values, gap
    asked: int | None = None  # how many the person wants, or None for as many as fit
    best: list = field(default_factory=list)
    status: str = "done"
    full: bool = False  # one more was tried and would not go on
    most: bool = False  # no search could find more, so there is no reason to try again
    rounds: int = 0  # tried so far, so that searching again starts from somewhere new
    stopped: bool = False
    trying: int | None = None
    error: str | None = None
    version: int = 0
    price: dict | None = None
    id: str = field(default_factory=lambda: uuid.uuid4().hex)

    def __post_init__(self):
        self.outlines = [np.asarray(o, dtype=np.float64) for o in self.outlines]
        self._lock = threading.Lock()
        self._halt = threading.Event()
        self._thread = None

    def _tell(self, **state):
        with self._lock:
            if "best" in state:
                self.price = None
            for name, value in state.items():
                setattr(self, name, value)
            self.version += 1

    def carry_on(self, last):
        """Start from another fill's layout when this one lays the same outline on the same
        bed, so a new filament or a hole moved inside the part does not search again."""
        last.halt()
        same = last.gap == self.gap and last.bed == self.bed and len(last.outlines) == len(self.outlines)
        if same and all(np.array_equal(a, b) for a, b in zip(last.outlines, self.outlines)):
            self.best, self.full, self.most, self.rounds = last.best, last.full, last.most, last.rounds

    def ask(self, copies, again=False):
        """Lay out this many, or as many as fit for None. Only looks when it must, or to
        have another go at a plate with no room found for more when told `again`."""
        self.halt()
        if copies != self.asked:
            self.price = None
        if again and not self.most:
            self.full = False
        enough = copies is not None and copies <= len(self.best)
        if enough or self.full:
            self._tell(asked=copies, status="done", stopped=False, trying=None)
            return
        self._halt = threading.Event()
        self._tell(asked=copies, status="searching", stopped=False, error=None, trying=len(self.best) + 1)
        self._thread = threading.Thread(target=self._search, args=(self._halt, copies, again), daemon=True)
        self._thread.start()

    def stop(self):
        """Keep what is laid out so far."""
        if self.status == "searching":
            self.halt()
            if self.asked is not None:
                self.price = None
            self._tell(asked=len(self.best) or 1, status="done", stopped=True, trying=None)

    def halt(self):
        self._halt.set()
        if self._thread is not None:
            self._thread.join()
            self._thread = None

    def plates(self):
        """The plates to print, each (copies, how many times). What does not fit on one
        goes on another, and plates that come out the same are one file printed again."""
        fit = len(self.best)
        want = fit if self.asked is None else self.asked
        if not fit:
            return []
        if want > fit and not self.full:
            want = fit
        plates = [(self.best, want // fit)] if want >= fit else []
        if want % fit:
            # What is left keeps to the middle, where a bed is flattest and warmest.
            middle = sorted(self.best, key=lambda copy: math.hypot(*np.mean([p[2:] for p in copy], axis=0)))
            plates.append((middle[: want % fit], 1))
        return plates

    def summary(self):
        with self._lock:
            return {
                "id": self.id, "version": self.version, "status": self.status, "asked": self.asked, "fits": len(self.best),
                "full": self.full, "stopped": self.stopped, "trying": self.trying, "error": self.error,
                "most": self.most, "gap": self.gap, "bed": list(self.bed.size),
                "kept_clear": [list(area) for area in self.bed.kept],
                "plates": [{"count": len(copies), "times": times} for copies, times in self.plates()],
                "price": self.price,
            }

    def _search(self, halt, target, again):
        try:
            full = self._look(halt, MOST if target is None else min(target, MOST), again)
        except Exception as exc:
            self._tell(status="done", trying=None, error=str(exc) or type(exc).__name__)
            return
        if not halt.is_set():
            self._tell(status="done", trying=None, full=full)

    def _look(self, halt, target, again=False):
        """Search until `target` copies are on, or one more will not go. True for the latter."""
        from manifold3d import CrossSection, JoinType

        x0, y0, x1, y1 = self.bed.room
        started = time.monotonic()
        if not self.best and len(self.outlines) == 1:
            straight = rows(self.outlines[0], self.bed, self.gap)[:target]
            if straight and apart(straight, self.outlines, self.gap):
                self._tell(best=straight, trying=len(straight) + 1)
        each = sum(CrossSection([o]).offset(self.gap / 2, JoinType.Round, 2.0, 32).area() for o in self.outlines)
        # Nothing holds more than its area does, so that is where to stop looking.
        bound = int((x1 - x0 + self.gap) * (y1 - y0 + self.gap) / each)
        # Three quarters of it is more than a curved part can cover, and a blocky one that
        # goes past it just gets asked for more.
        ask = len(self.best) + 1 if again else max(len(self.best) + 1, math.ceil(bound * 0.75))
        wide, failed = not again, 0
        while len(self.best) < min(target, bound):
            ask = min(max(ask, len(self.best) + 1), target, bound)
            before = len(self.best)
            # The first round asks for too many on purpose, to see roughly how many go on.
            # After it, a handful of copies are settled sooner than a crowd.
            patience = min(ROUND, 6 + ask) if not wide else 4
            spare = self._round(halt, ask, patience, started + SECONDS)
            wide = False
            if halt.is_set():
                return False
            found = len(self.best)
            # A round with no room found can be bad luck. Three from fresh starts is an answer.
            failed = failed + 1 if found == before and ask == before + 1 else 0
            if failed == 3 or time.monotonic() - started >= SECONDS:
                return True
            ask = found + max(1, found // 40 if found > before else 0, spare)
        self.most = len(self.best) >= min(bound, MOST)
        return self.most

    def _round(self, halt, ask, patience, deadline):
        """Try for `ask` copies from several starts at once. Ends when they are on, when
        nothing better came for `patience` seconds, or when every start gave up. Returns
        how many more the room left over looks good for."""
        x0, y0, x1, y1 = self.bed.room
        heard = queue.Queue()
        workers = max(1, (os.cpu_count() or 4) // (SEARCHES + 1))
        runs = []
        self.rounds += 1
        try:
            for i in range(SEARCHES):
                across = i % 2 == 1
                deep = (y1 - y0) if across else (x1 - x0)
                runs.append(_Run({
                    "outlines": [o.tolist() for o in self.outlines], "copies": ask, "height": deep, "gap": self.gap,
                    "seconds": math.ceil(patience) + 5, "workers": workers, "seed": self.rounds * SEARCHES + i,
                }, heard, across))
            going = set(runs)
            newest = time.monotonic()
            while going and not halt.is_set() and time.monotonic() < min(newest + patience, deadline):
                try:
                    run, layout = heard.get(timeout=0.1)
                except queue.Empty:
                    continue
                if layout is None:
                    going.discard(run)
                    continue
                copies = settle(layout, self.outlines, self.bed, run.across)
                if len(copies) <= len(self.best) or not apart(copies, self.outlines, self.gap):
                    continue
                newest = time.monotonic()
                self._tell(best=copies, trying=len(copies) + 1)
                if len(copies) >= ask:
                    long = (x1 - x0) if run.across else (y1 - y0)
                    return int((long - layout["width"]) / (layout["width"] / ask))
            if not going and not self.best and not any(WONT_FIT in run.error for run in runs):
                said = next((run.error.strip().splitlines()[-1] for run in runs if run.error.strip()), None)
                if said:
                    raise RuntimeError(f"The layout search failed: {said}")
            return 0
        finally:
            for run in runs:
                run.stop()


TURNS = (0.0, 90.0, 180.0, 270.0)
SETTLE = 6  # seconds the solver gets for all sheets of different pieces together
FILLS = 1.15  # it never fills a sheet of odd shapes better than this much over their own area


def on_sheets(outlines, counts, size, gap):
    """Different flat pieces on as few sheets as it finds: [[[piece, degrees, x, y], ...], ...], each turned
    about its own (0, 0) and moved, with the sheet's corner at 0, 0. None when one fits no sheet.

    Boxes round the pieces are packed first, which is instant and always the same. The solver, which sees the
    real outlines, only gets a turn when the pieces are small enough together for fewer sheets than that took."""
    from manifold3d import CrossSection, JoinType

    outlines = [np.asarray(o, dtype=np.float64) for o in outlines]
    best = _boxed(outlines, counts, size, gap, TURNS[:2])
    if best is None:
        return None
    # The right way up when that takes no more sheets, because it is easier to recognize.
    upright = _boxed(outlines, counts, size, gap, TURNS[:1])
    if upright and len(upright) <= len(best):
        best = upright
    room = (size[0] + gap) * (size[1] + gap)
    area = sum(n * CrossSection([o]).offset(gap / 2, JoinType.Round, 2.0, 32).area() for o, n in zip(outlines, counts))
    if len(best) <= max(1, math.ceil(area * FILLS / room)):
        return best
    nested, left, end = [], list(counts), time.monotonic() + SETTLE
    while any(left) and len(nested) + 1 < len(best):
        sheet = _one_sheet(outlines, left, size, gap, end - time.monotonic())
        if not sheet:
            return best
        nested.append(sheet)
        for piece, *_ in sheet:
            left[piece] -= 1
    return best if any(left) else nested


def _one_sheet(outlines, left, size, gap, seconds):
    """As much of what is left as the solver gets on one sheet in this long."""
    if seconds < 1:
        return []
    kinds = [k for k, n in enumerate(left) if n]
    heard = queue.Queue()
    run = _Run({"outlines": [outlines[k].tolist() for k in kinds], "counts": [left[k] for k in kinds], "turns": TURNS, "height": size[1], "gap": gap,
                "seconds": math.floor(seconds), "workers": max(1, (os.cpu_count() or 4) // 4), "seed": 1}, heard, True)
    best = []
    try:
        end = time.monotonic() + seconds + 2
        while (wait := end - time.monotonic()) > 0:
            try:
                _, layout = heard.get(timeout=wait)
            except queue.Empty:
                break
            if layout is None:
                break
            placed = [[kinds[p], d % 360, x, y] for p, d, x, y in layout["placed"]]
            spots = [_turned(outlines[p], d) + (x, y) for p, d, x, y in placed]
            on = [one for one, spot in zip(placed, spots) if spot[:, 0].max() <= size[0] + 1e-6]
            much = lambda ones: sum(abs(_area(outlines[p])) for p, *_ in ones)  # noqa: E731
            if much(on) > much(best) + 1e-6 and apart([on], outlines, gap):
                best = on
            if len(on) == len(placed):
                break
    finally:
        run.stop()
    return best


def _boxed(outlines, counts, size, gap, turns):
    """Each piece in its box, the biggest first, in the corner of the free space it fits closest."""
    def lies(o, degrees):
        points = _turned(o, degrees)
        low = points.min(axis=0)
        return degrees, low, points.max(axis=0) - low

    ways = [[lies(o, d) for d in turns] for o in outlines]
    todo = sorted((k for k, n in enumerate(counts) for _ in range(n)), key=lambda k: (-max(ways[k][0][2]), -min(ways[k][0][2]), k))
    sheets = []
    for k in todo:
        spot = next((found for sheet in sheets if (found := _spot(sheet[1], ways[k], gap))), None)
        if spot is None:
            sheets.append(([], [(0.0, 0.0, size[0] + gap, size[1] + gap)]))
            spot = _spot(sheets[-1][1], ways[k], gap)
            if spot is None:
                return None
        free, (degrees, low, (w, h)), x, y = spot
        placed = next(sheet[0] for sheet in sheets if sheet[1] is free)
        # From the top left, where a laser starts.
        placed.append([k, degrees, x - float(low[0]), size[1] - y - float(h) - float(low[1])])
        taken = (x, y, x + w + gap, y + h + gap)
        rest = []
        for a, b, c, d in free:
            if taken[0] >= c or taken[2] <= a or taken[1] >= d or taken[3] <= b:
                rest.append((a, b, c, d))
                continue
            rest += [r for r in ((a, b, taken[0], d), (taken[2], b, c, d), (a, b, c, taken[1]), (a, taken[3], c, d)) if r[2] - r[0] > gap and r[3] - r[1] > gap]
        free[:] = [r for n, r in enumerate(rest) if not any(m != n and o[0] <= r[0] and o[1] <= r[1] and o[2] >= r[2] and o[3] >= r[3] and (o != r or m < n) for m, o in enumerate(rest))]
    return [sheet[0] for sheet in sheets]


def _spot(free, ways, gap):
    best = None
    for a, b, c, d in free:
        for way in ways:
            w, h = way[2] + gap
            if w <= c - a + 1e-6 and h <= d - b + 1e-6:
                score = (min(c - a - w, d - b - h), max(c - a - w, d - b - h), b, a)
                if best is None or score < best[0]:
                    best = score, way, a, b
    return best and (free, *best[1:])


def plate_glb(template, copies):
    """One plate as a GLB that holds one copy's mesh and draws it at every position, so a
    plate of two hundred is as light as a plate of one and needs no kernel."""
    length, _ = struct.unpack_from("<II", template, 12)
    scene = json.loads(template[20 : 20 + length])
    rest = template[20 + length :]
    meshes = {}
    for node in scene["nodes"]:
        if "mesh" in node:
            piece, paint = node["name"].split(":", 1)
            meshes.setdefault(int(piece), []).append((paint, node["mesh"]))
    nodes = []
    for copy in copies:
        for piece, degrees, x, y in copy:
            c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
            matrix = [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, x, y, 0, 1]
            nodes += [{"name": paint, "mesh": mesh, "matrix": matrix} for paint, mesh in meshes.get(piece, [])]
    scene["nodes"] = nodes
    scene["scenes"] = [{"nodes": list(range(len(nodes)))}]
    scene["scene"] = 0
    text = json.dumps(scene, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    return struct.pack("<4sII", b"glTF", 2, 20 + len(text) + len(rest)) + struct.pack("<I4s", len(text), b"JSON") + text + rest
