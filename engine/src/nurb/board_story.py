"""What a board has told nurb lately, as the page shows it: a small curve and the last things that happened.

It comes from the one line a program prints (`nurb soil=1.42 state=happy drinks=3 drank=2.0 each=2.0`), and from nothing
else. A name that isn't in the line isn't in the story, so an older program has a shorter one. nurb hears a board only
while its cable is in this computer and somebody has the project open, so a time without a word is a gap and never a line
drawn through it. Kept in memory, and gone when nurb is.
"""

import math
import re
from collections import deque

from . import own_words

WINDOW = 12 * 3600  # seconds the curve goes back
EVERY = 30  # seconds between two points that are kept
GAP = 45  # seconds without a word, after which nobody knows what happened
POINTS = 160  # what a page gets
AGAIN = 3600  # seconds without a fault, before the same one is worth a word again
# Said once: after that the person has it.
FIRST, LOOSE = "first", "loose"


def number(text):
    try:
        value = float(text)
    except (TypeError, ValueError):
        return None
    return value if math.isfinite(value) else None


class Story:
    def __init__(self, project):
        self.project, self.since, self.at = project, None, None
        self.points, self.happened = deque(maxlen=WINDOW // EVERY + 10), deque(maxlen=50)
        self.facts, self.tracks = {}, None
        self.changing = None  # the facts from before a new version went on
        self.lost = -AGAIN  # when the sensor was last silent

    def loaded(self, newer):
        """The code went on. What a newer version says of itself is compared with what the one before said."""
        self.changing = dict(self.facts) if newer else {}

    def feed(self, at, event):
        """One event of `board_listen`. Returns what is worth a word in the chat: FIRST, LOOSE or None."""
        if event["is"] in ("started", "running"):
            if self.changing is None and not (self.happened and self.happened[-1]["is"] == "woke" and at - self.happened[-1]["at"] < 5):
                self._note(at, "woke")
            return None
        if event["is"] != "values":
            return None
        values, before, heard = event["values"], self.facts, self.at is not None and at - self.at < GAP
        self.since = self.since or at
        self._point(at, values, heard)
        self.facts, self.at = dict(values), at
        if self.changing is not None:
            was, now = number(self.changing.get("each")), number(values.get("each"))
            if self.changing:
                self._note(at, "learned", **({"was": was, "now": now} if was is not None and now is not None and was != now else {}))
            else:
                self._note(at, "woke")
            self.changing = None
        return self._drank(at, values, before, heard) or self._went_quiet(at, values)

    def _note(self, at, what, **more):
        self.happened.append({"at": round(at), "is": what, **more})

    def _point(self, at, values, heard):
        # The first number in the line is the one the project is about, also while its sensor says "none".
        name = next((k for k, v in values.items() if k == self.tracks or number(v) is not None), None)
        if name is None or name != self.tracks:
            self.points.clear()
            self.tracks = name
        if name is None:
            return
        if not heard and self.points:
            self.points.append((round(at), None))
        last = self.points[-1] if self.points else None
        if last and last[1] is not None and at - last[0] < EVERY and len(self.points) > 1 and self.points[-2][1] is not None:
            self.points.pop()
            at = last[0]
        self.points.append((round(at), number(values[name])))

    def _drank(self, at, values, before, heard):
        """The board counts its drinks itself. nurb gives one a time only when it heard the count go up."""
        now, was = number(values.get("drinks")), number(before.get("drinks"))
        if not heard or now is None or was is None or now != was + 1:
            return None
        seconds = number(values.get("drank"))
        self._note(at, "drink", first=now == 1, **({} if seconds is None else {"seconds": seconds}))
        return FIRST if now == 1 else None

    def _went_quiet(self, at, values):
        """Once an hour at most: a wire that is almost loose comes and goes."""
        if not loose(values.get("state", "")):
            return None
        news, self.lost = at - self.lost > AGAIN, at
        return LOOSE if news else None

    def told(self, now):
        """For the page: {"since", "name", "points": [[when, value or null]], "happened", "drinks"}."""
        points = [p for p in self.points if now - p[0] < WINDOW]
        step = math.ceil(len(points) / POINTS) or 1
        thin = [p for n, p in enumerate(reversed(points)) if n % step == 0 or p[1] is None][::-1]
        happened = [it for it in self.happened if now - it["at"] < WINDOW]
        return {
            "since": points[0][0] if points else None,
            "name": self.tracks,
            "points": [list(p) for p in thin],
            "happened": happened[-3:],
            "drinks": [it["at"] for it in happened if it["is"] == "drink"],
        }


def loose(state):
    """Whether a program says that a wire came off. "Open or wire loose" is a lid that is open most of the time."""
    return re.search(r"wire|plug", state) is not None and re.search(r"[ _]or[ _]", state) is None


def loose_wire(told):
    """The wire a sensor's reading comes in by, as {"n", "color"}: the one that is loose when a board reads nothing."""
    return next((join for join in told["joins"] if join["kind"] == "wire" and join.get("signal") and not join.get("drives")), None)


def words(what, values, told, at):
    """What nurb writes in the chat when it happens, or None. `told` is the design's circuit, `at` the time on the clock."""
    if not any("pump" in device["name"].lower() for device in told["devices"]) or not any("soil" in (join.get("signal") or "") for join in told["joins"]):
        # What follows are a plant's words. Any other project has its own, or nothing.
        row, own = next(((row, said) for row in told.get("programs", ()) if (said := own_words.said(row, values))), (None, None)) if what == LOOSE else (None, None)
        if own is None:
            return None
        return f"{own} Its board said so at {at}." if row.get("own") else f"“{own}” That is how this project puts “{own_words.plain(values['state'])}”, which its board said at {at}."
    if what == FIRST:
        smiled = " The box smiled." if any(device.get("screen") for device in told["devices"]) else ""
        return f"First drink, {at}. The plant said nothing.{smiled}"
    if what == LOOSE and (wire := loose_wire(told)):
        read = number(values.get(wire["signal"]))
        color = f"the {wire['color']} wire" if wire.get("color") else "its signal wire"
        said = f"The sensor went quiet at {at}."
        if read is not None and read < 0.1:
            said += f" I read 0 V, so {color} is probably loose, or the sensor gets no power."
        else:
            said += f" {color[:1].upper() + color[1:]} is probably loose."
        return said + ("\n\nThe board says that the pump is off." if values.get("pump") == "off" else "")
    return None
