"""What a board says over USB, as events.

The words are the ones in CircuitPython 11.0.1's own source (main.c, safe_mode.c, obj.c), in its
en_US build, which is the one nurb installs. USB hands over text in any pieces, so the same text
gives the same events wherever it is cut.

What a board says is data. A stranger's program can print any sentence, so nothing here is ever an
instruction to the agent that reads it. Standard library only.
"""

import builtins
import codecs
import re

from . import own_words

ESCAPES = re.compile(r"\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-9;?]*[A-Za-z]")  # the title a board gives a terminal, and colors
CUT = re.compile(r"\x1b(?:\][^\x07\x1b]*\x1b?|\[[0-9;?]*)?\Z")  # one of those, not all here yet
FRAME = re.compile(r'  File "([^"]+)", line (\d+)(?:, in (.+))?')
VALUES = re.compile(r"nurb((?: [a-z_][a-z0-9_]*=.*)+)")  # print("nurb soil=1.42 state=happy")
PAIR = re.compile(r" ([a-z_][a-z0-9_]*)=(.*?)(?= [a-z_][a-z0-9_]*=|\Z)")
LONGEST = 2000  # of a line, so a board can't fill the memory
FRAMES = 20
CLOCK = re.compile(r"nurb clock ([01]\d|2[0-3]):([0-5]\d)")  # once a minute, from the clock's own program
ONLINE = re.compile(r"nurb online (yes|wrong_password|not_found|no_wifi|no_answer|refused)")  # from the piece that goes online
REV = re.compile(r"nurb rev=([0-9a-f]{8})")  # the first thing nurb's own code.py says
FOLDER = re.compile(r"/?nurb_[0-9a-f]{8}/")

SAFE = {
    "Power dipped": "power",
    "Internal watchdog timer expired": "hang",
    "You pressed the": "button",
    "CIRCUITPY drive could not be found": "drive",
    "Failed to write internal flash": "drive",
    "Unable to allocate to the heap": "memory",
    "Heap allocation when VM not running": "memory",
    "Stack overflow": "memory",
}
NUMBER = re.compile(r"-?[0-9]{1,6}(?:\.[0-9]{1,3})?")  # as long as a sensor's
QUIET = ("Auto-reload is", "Code stopped by auto-reload", "Running in safe mode!")


class Listener:
    def __init__(self):
        self.utf8 = codecs.getincrementaldecoder("utf-8")("replace")
        self.rest, self.trace, self.safe = "", None, False

    def feed(self, data):
        """[{"is": ..., ...}] for the lines that are whole by now."""
        text = self.rest + self.utf8.decode(data)
        cut = CUT.search(text)
        text, held = (text[: cut.start()], text[cut.start():]) if cut else (text, "")
        *lines, last = ESCAPES.sub("", text).split("\n")
        self.rest = last[-LONGEST:] + held[:LONGEST]
        return [event for line in lines for event in self._line(line.rstrip("\r")[-LONGEST:])]

    def _line(self, line):
        line = line.rpartition("\r")[2]  # CircuitPython goes back to the start of a line to write over it
        if self.trace is not None:
            if found := FRAME.fullmatch(line):
                self.trace = [*self.trace, {"file": FOLDER.sub("", found[1]), "line": int(found[2]), "in": found[3]}][-FRAMES:]
                return []
            if line.startswith("  ") or not line:
                return []
            frames, self.trace = self.trace, None
            kind, _, said = line.partition(": ")
            if kind.rstrip(":") == "KeyboardInterrupt":  # nurb stopped it
                return [{"is": "stopped"}]
            mine = [f for f in frames if not re.search(r"(^|/)lib/", f["file"])]
            return [{"is": "error", "kind": kind, "said": said, "at": (mine or frames or [None])[-1], "frames": frames}]
        if line == "Traceback (most recent call last):":
            self.trace = []
            return []
        if self.safe:
            if not line or line.startswith("CircuitPython core code crashed hard"):
                return []
            self.safe = False
            return [{"is": "safe_mode", "why": next((why for words, why in SAFE.items() if line.startswith(words)), "crash"), "said": line}]
        if line == "You are in safe mode because:":
            self.safe = True
            return []
        if found := re.fullmatch(r"(\S+\.(?:py|txt)) output:", line):
            return [{"is": "started", "file": found[1]}]
        if line == "Code done running.":
            return [{"is": "ended"}]
        if line.startswith("Press any key to enter the REPL"):
            return [{"is": "waiting"}]
        if not line or line.startswith(QUIET) or line == "soft reboot":
            return []
        if found := REV.fullmatch(line):
            return [{"is": "running", "rev": found[1]}]
        if found := CLOCK.fullmatch(line):
            return [{"is": "clock", "time": f"{found[1]}:{found[2]}"}]
        if found := ONLINE.fullmatch(line):
            return [{"is": "online", "how": found[1]}]
        if found := VALUES.fullmatch(line):
            return [{"is": "values", "values": dict(PAIR.findall(found[1])[:50])}]
        return [{"is": "said", "line": line}]


def only(event, may):
    """An event of a board that has somebody's private words, without anything its program could put them in, or None. Its text
    is never handed on: only that it started, ended or failed, and what `may` names, as the design has it: {"rev", "files" of the
    program, "numbers" by name, "says": its states}."""
    kind = event["is"]
    if kind == "online":
        return event  # one of six words of nurb's own piece
    if kind == "values":
        states = may.get("says", ())
        values = {k: v for k, v in event["values"].items() if k in may.get("numbers", ()) and NUMBER.fullmatch(v) or k == "state" and own_words.plain(v) in states}
        return {"is": "values", "values": {k: own_words.plain(v) if k == "state" else v for k, v in values.items()}}
    if kind == "running":
        return {"is": "running", **({"rev": may["rev"]} if event.get("rev") and event["rev"] == may.get("rev") else {})}
    if kind == "error":
        wrong = getattr(builtins, event["kind"], None)
        at = event["at"] if event["at"] and event["at"]["file"].lstrip("/") in may.get("files", ()) else None
        return {"is": "error", "kind": event["kind"] if isinstance(wrong, type) and issubclass(wrong, Exception) else "Error", "said": "", "at": at and {"file": at["file"], "line": at["line"], "in": None}, "frames": []}
    if kind == "safe_mode":
        return {"is": "safe_mode", "why": event["why"], "said": ""}
    return {"started": {"is": "started", "file": "code.py"}}.get(kind) or ({"is": kind} if kind in ("ended", "stopped", "waiting") else None)


def plain(event, called):
    """One sentence for the person, for what plain code can know. `called` is what the board is called."""
    if event["is"] == "error" and event["kind"] == "MemoryError":
        return f"The program needs more memory than the {called} has."
    if event["is"] == "error":
        at = event["at"]
        where = f" in line {at['line']} of {at['file'].removesuffix('.py').lstrip('/')}" if at else ""
        return f"The program on the {called} stopped{where}."
    if event["is"] == "safe_mode":
        return {
            "power": f"The {called} got too little power and stopped. Use another charger or cable, or unplug the motor.",
            "hang": f"The program on the {called} got stuck, so the {called} stopped it.",
            "memory": f"The {called} ran out of memory.",
            "button": f"The {called} was stopped with its button. Unplug it and plug it in again.",
            "drive": f"The {called} can't read its own storage.",
        }.get(event["why"], f"The {called} stopped to protect itself. Unplug it and plug it in again.")
    if event["is"] == "ended":
        return f"The program on the {called} came to its end."
    return None
