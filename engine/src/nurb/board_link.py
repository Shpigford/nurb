"""The board on the desk: what state it is in, what it says, and the one way code gets onto it.

One `Desk` for the whole serve. While somebody looks at a project with a program, a thread looks for
its board once a second and listens to it. When nobody has asked for `LEASE` seconds it lets go of the
line, so another program can have it. The board runs on either way.

Who may put code on a board:
- `consent.bundle` alone says which files go, and only while it has nothing left to ask. `load` takes no files,
  and nothing else in nurb calls `board_copy.put` (a test holds both).
- Nothing goes while a check of the wires or the program fails.
- A program with private words, like the password of a Wi-Fi, comes only with a press in the app's own window
  (`board_online.py`). While a board has some, an agent puts nothing on it, and nothing its program prints is handed on but
  the numbers and states that the design names.
- The first time on each board a person presses the button. After that an agent may, for the same project
  on the same board. That is kept on this computer, because it is about the board on this desk.
"""

import contextlib
import dataclasses
import json
import math
import os
import re
import threading
import time
from collections import deque
from datetime import datetime

from . import board_arduino, board_bench, board_copy, board_drivers, board_esp, board_finding, board_kept, board_story, board_tools, board_uno, board_update, board_versions, board_wifi, db, first_moves, going_online, moving, own_words, sketches, wifi_words
from .board_book import by_line
from .board_drive import Drive, closed
from .board_finding import BOARDS, OLDEST, Found, Port, Trouble, by_hand, fits, same_loader
from .board_listen import Listener, only, plain
from .board_press import JTAG, LOADERS, Press, by_press
from .board_serial import Files
from .board_which import Which, on_a_line, still
from .platform_support import kept_json, patiently

LEASE = 30
HOLDS = 600  # seconds longer for a board that somebody showed with its cable: letting go of it means that they do it again
PATIENT = 15  # seconds until "no board" also says what to try
LINES = 500
REST = 20  # seconds after the last test until the program on the board runs again
UNPLUGS = 60  # and after a servo was let go: the program would turn it, so the cable can come out first
HEARS = 12  # seconds: a program says something every ten
STARTS = 25  # seconds until a board with new software shows its drive
SENT = {}  # project id -> the state as it was last sent to the pages
ABOUT = {}  # project id -> which of its boards that is about, as `wants` says its "key"

NOT_BY_NURB = "The {} needs CircuitPython first, and nurb can't put that on it yet. Its maker's website says how."
NO_BOARD = "Plug the {} into this computer with its USB cable."
STILL_NO_BOARD = "nurb doesn't see the {} yet. If its light is on, the cable probably only charges: try another one. Some cables have no wires for data."


def _file():
    return db.home() / "boards.json"


_book = threading.RLock()  # whoever reads boards.json or writes it


def _known(changing=False):
    """{board number: {"projects": [ids a person pressed the button for], "project", "rev", "private": what of its program may be
    told, for the words that nurb put on it, or missing, "versions": see `board_versions`, or missing}}"""
    with _book:
        saved = kept_json(_file(), {}, changing)  # one that can't be read means that somebody presses once more
    return {uid: {**it, **({"versions": board_versions.sound(it["versions"])} if "versions" in it else {})} for uid, it in saved.items() if isinstance(it, dict) and isinstance(it.get("projects"), list)} if isinstance(saved, dict) else {}


@contextlib.contextmanager
def _changing():
    """What nurb knows of every board, to change it: nobody else does meanwhile. Where it can't be read nothing is written, or the
    other boards would be forgotten."""
    with _book:
        try:
            known = _known(changing=True)
            before = json.dumps(known)
            yield known
            if json.dumps(known) != before:
                _save(known)
        except OSError as wrong:
            raise Trouble("held", "nurb couldn't write down what is on this board now, because another program has that file open. Try it once more.") from wrong


def _remember(uid, project, rev, version=None, private=None):
    with _changing() as known:
        _noted(known, uid, project, rev, version, private)


def _noted(known, uid, project, rev, version, private):
    it = known.get(uid, {"projects": []})
    known[uid] = {"projects": sorted({*it["projects"], project}), "project": project, "rev": rev, **({"versions": versions} if (versions := board_versions.noted(it.get("versions", []), version, time.time()) if version else it.get("versions")) else {}), **({"private": private} if private else {})}


def _save(known):
    scratch = _file().with_name("boards.json.tmp")
    scratch.write_text(json.dumps(known), encoding="utf-8")
    patiently(lambda: os.replace(scratch, _file()))


def _names(kind):
    """What is printed beside the button to hold and the one to press, where the board book has it."""
    return {"names": list(BOARDS[kind]["buttons"])} if "buttons" in BOARDS[kind] else {}


def _ready(board):
    """Whether nurb's programs run on it as it is: with a CircuitPython that is new enough, or because it's an Arduino."""
    return board.mode == "arduino" or board.mode == "python" and board.version is not None and board.version >= OLDEST


def wants(conn, project, device=None):
    """What a project's design wants on a board: {"device", "name", "board", "rev", "ask", "hash", "blocked", "files", "code": the
    revision of each program by its id, the one it starts first, "called": how the design is said in a sentence, whole and short, "private": None or what they type: its "names", the "numbers" and "says" that may be told, and whether a "stranger" wrote it}, and for what drives "wired", its signals
    as the wires are, "hangs", which wire of a motor is where, and "first", what somebody saw on the stand: `first_moves.held`. None
    for a design without a program. `device` picks one when there are several boards: what `here` takes, and "key" is what to ask with
    for this very one again."""
    from . import circuit, consent, programs

    for told in circuit.of_project(conn, project):
        kinds = {one["called"]: one.get("runs") for one in told["devices"]}
        for program in told["programs"]:
            if not kinds.get(program["device"]) or not here(told, program["device"], device):
                continue
            name, signals = program["code"], program["signals"]
            rows = {row["name"]: row for row in db.programs_of(conn, project) if row["source"] is not None}
            code = {n: row["source"] for n, row in rows.items()}
            out = {"device": program["device"], "key": f"{told.get('part') or ''}.{program['device']}", "name": name, "board": kinds[program["device"]], "rev": None, "ask": None, "hash": None, "signals": signals, "files": {}, "drivers": [], "talks_to": program.get("talks_to", []), "tells": program.get("tells"), "asks": program.get("asks") or {}, "moves": program.get("moves", True), "called": wifi_words.called(told.get("part") or ""), "private": None, "code": {}}
            if moving.drives(signals):
                hangs = program.get("hangs", [])
                out |= {"wired": signals, "hangs": hangs, "first": first_moves.held(project, program["device"], out["board"], signals, hangs)}
                signals = out["signals"] = first_moves.turned(out["first"], signals)
            if on_a_line(out["board"]):
                # Somebody has to find it among other things on the desk, so nurb says what it looks like.
                _, record = _circuit(conn, project, out["key"])
                out["color"] = ((record or {}).get("devices", {}).get(out["device"], {}).get("face") or {}).get("color")
            if name not in code:
                return {**out, "blocked": f"The program {name} isn't written yet."}
            goes = consent.bundle(conn, project, name, signals, out["board"])
            if moving.drives(signals) and "wiring.py" in goes["files"]:  # not in what consent and the pretend room have: it says nothing but which code this is
                goes["files"]["wiring.py"] += moving.new(goes["files"])
            files = {path: text.encode() for path, text in goes["files"].items()}
            wrong = _wrong(told, program, code, out["board"])
            out["code"] = {rows[one]["id"]: rows[one]["current_revision_id"] for one in programs.group(name, code)}
            out |= {"rev": board_copy.revision(files), "hash": goes["hash"], "files": files, "drivers": goes["drivers"]}
            if going_online.OPEN and (names := _asks_for(goes["files"], out["talks_to"])):
                came = any(db.came_in(conn, row["id"]) for row in db.programs_of(conn, project) if f"{row['name']}.py" in files)
                out["private"] = {"names": names, "numbers": sorted({*program.get("numbers", {}), *(slot for text in program.get("says", {}).values() for slot in own_words.SLOT.findall(text))}), "says": sorted(program.get("says", {})), "stranger": came}
            if goes["ask"] == "which":
                # Not a yes or a no: the chat settles it, so nothing goes on until then.
                return {**out, "blocked": consent.WHICH.format(name)}
            return {**out, "ask": goes["ask"], "blocked": wrong}
    return None


def _wrong(told, program, code, board):
    """What keeps this code off the board, in a sentence, or None. The keyboard is a question for the person, and consent asks it.
    A design from before that runs two boards still gets the code of its first one.
    A maker's page that says something else today is for who designs it: the wires on the desk are the same as yesterday."""
    from . import programs

    found = programs.check(program["code"], code, program["signals"], board, program.get("talks_to", ()), program.get("moves", False), program.get("tells"), program.get("asks"), program.get("motors", ()))
    return next((f["plain"] for f in (*told["findings"], *found) if f["severity"] == "fail" and f["rule"] not in ("acts_as_keyboard", "not_in_source", "one_board_each")), None)


def _asks_for(files, talks_to):
    """The names of the private words these programs need, besides what nurb's own piece reads. One that can't be read is refused
    for that already."""
    try:
        return going_online.private([text for path, text in files.items() if going_online.PRIVATE in text and path != f"{going_online.PIECE}.py"], talks_to)
    except SyntaxError:
        return []


def _short(text, most=200):
    """What came from a board, short and on one line."""
    return "".join(c if c.isprintable() else " " for c in str(text))[:most]


def _printed(event):
    return {_short(k, 40): _short(v, 60) for k, v in list(event["values"].items())[:20]} if event["is"] == "values" else _short(event["line"])


def circuit_lines(told):
    """The wires of a design, each with its number."""
    from . import circuit

    return circuit.brief(told)["joins"] if told else []


def boards(conn, project):
    """What `wants` takes for each board of a project that runs a program."""
    from . import circuit

    return [f"{told.get('part') or ''}.{program['device']}" for told in circuit.of_project(conn, project) for program in told["programs"]]


def here(told, called, device):
    """Whether `device` means this board of this design: its name there, or "design.name" where two designs call theirs the same. None is any."""
    return device in (None, called, f"{told.get('part') or ''}.{called}")


def _circuit(conn, project, device=None):
    """(what is told of a project's electronics, the record it was told from), or (None, None). With `device`, as `here` takes it, of the design that has it."""
    from . import circuit

    for told in circuit.of_project(conn, project):
        if device is not None and not any(here(told, one["called"], device) for one in told["devices"]):
            continue
        part = next(row for row in db.parts_of(conn, project) if row["name"] == told["part"])
        return told, json.loads(db.latest_ok_run(conn, part["id"])["stats"])["_circuit"]
    return None, None


def _shortly(kind):
    """What to call a board under its picture: its name, or its chip when that is long."""
    name, chip = board_finding.called(kind), BOARDS[kind]["chip"].upper()
    return name if len(name) <= 16 else re.sub(r"^ESP32(?=.)", "ESP32-", chip)


def _copy(backup):
    """The folder with what was on the board, for the page, or None when there was nothing of anybody's."""
    return str(backup) if backup.is_dir() and board_copy.worth_a_word(backup) else None


def _off(at, said):
    """How many minutes the board's clock is away from this computer's, as it said this. Around midnight the short way."""
    here, there = time.localtime(at), said.split(":")
    away = abs(here.tm_hour * 60 + here.tm_min - int(there[0]) * 60 - int(there[1]))
    return min(away, 1440 - away)


def _rev(program, private):
    """The version of nurb's that this program comes to on a board, with the file about its sentences that went on beside it."""
    return board_copy.revision(program["files"] | beside(program, (private or {}).get("list"))) if program["private"] or private is not None else program["rev"]


def beside(program, listed):
    """{name: content} that goes on a board beside a program that goes online. `listed` is the number of its list of sentences."""
    listed = listed if program["tells"] else None
    return board_wifi.sentences(listed, program["tells"] if listed else None, program["moves"])


def _kits():
    return db.home() / "board-files"


def unfinished(week):
    """Why a pretend week isn't enough to let a program run a motor, in a sentence, or None."""
    if week["state"] != "done":
        return week["short"]
    if wrong := next((f["plain"] for f in week["findings"] if f["severity"] == "fail" or f["rule"] == "no_limit"), None):
        return wrong
    return None if all(one["ended"] == "over" for one in week["cases"]) else "nurb couldn't try all of a pretend week."


def _broken(trouble):
    """Whether the program itself is what stopped, and not its power, its drive or somebody's finger."""
    return bool(trouble) and (trouble["is"] == "error" or trouble["is"] == "safe_mode" and trouble["why"] in ("hang", "memory", "crash"))


def _words_on(on):
    """Whether somebody's private words are on a board. One that can't be read has some, as far as nurb knows."""
    try:
        return board_copy.private_on(on)
    except OSError:
        return True


class _Heard:
    """What the board has said since its program started. `may` is what of it is handed on, or None for all: see `board_listen.only`."""

    def __init__(self, may=None):
        self.may = may
        self.ear, self.lines, self.values = Listener(), deque(maxlen=LINES), deque(maxlen=LINES)
        self.trouble, self.rev, self.ended = None, None, False
        self.clock = None  # what time it said last, and when
        self.online = None  # the last word of nurb's own piece about the internet. It says each only when it changes
        self.since = None  # when it first said something of its own since it started
        self.broke = False  # it stopped with an error, also when it started again right after
        self.found = None  # what `_ran` made of it
        self.spoke = False  # the program said something of its own since it started, so it got past its first lines

    def feed(self, data):
        events = self.ear.feed(data)
        if self.may is not None:
            events = [event for one in events if (event := only(one, self.may))]
        for event in events:
            kind = event["is"]
            if kind in ("started", "running", "error", "safe_mode", "ended", "stopped", "waiting"):
                self.spoke = False
            elif kind in ("values", "said"):
                self.spoke, self.since = True, self.since or time.monotonic()
            if kind == "clock":
                self.clock = time.time(), event["time"]
                continue
            if kind == "online":
                self.online = event["how"]
            if kind in ("started", "running"):
                self.clock = self.online = self.since = None
                self.trouble, self.ended = None, False
                self.rev = event.get("rev", self.rev)
            elif kind in ("error", "safe_mode"):
                self.trouble, self.broke = event, self.broke or _broken(event)
                self.since = None
            elif kind in ("ended", "stopped", "waiting"):
                self.ended = True
            elif kind == "values":
                self.trouble, self.ended = None, False
                self.values.append((time.time(), event["values"]))
            self.lines.append((time.time(), event))
        return events


class Desk:
    """`read` gives the library for a moment: a context manager with its connection. A copy takes longer than anybody may hold that."""

    def __init__(self, read, tell=lambda project: None, look=None, wire=None, ports=None, news=lambda project, what, values: None):
        from .board_wire import Wire

        self.read = read
        self.tell, self.find, self.wire_to = tell, look or board_finding.boards, wire or (lambda port: Wire(port.device, port.still))
        self.hands = threading.RLock()  # whoever talks to the board
        self.lock = threading.Lock()  # the fields below
        self.wanted = {}  # project -> (program, when it was last asked for, since when)
        self.found, self.wire, self.on, self.heard = [], None, None, _Heard()
        self.has = {}  # board number -> the version of nurb's on it, as `board_copy.running` says it, or the Trouble with its drive
        self.ports = ports or (lambda: board_finding.ports())
        self.left = False  # nobody is at the buttons any more
        self.which = Which()
        self.newcomer = False  # a port is there that a board with nothing of ours on it can have
        self.met = None  # the board behind a USB chip that somebody showed and said yes to, as Found
        self.met_holds = b""  # everything that is on it, for an Arduino
        self.met_has = None, False  # what `has` and `theirs` are for it. It was asked once, because asking stops its program
        self.job = None  # {"project", "step", "press"} while nurb works on the board
        self.last = {}  # project -> what the last attempt ended with
        self.tested, self.nudged, self.rests = 0, -60, REST
        self.stopped = None  # the number of the board whose program a test has stopped
        self.holds = None  # (project, servo, until when) while a board holds a servo where its arm goes on
        self.until = 0  # the line is kept until then, also when no page asks
        self.felt = {}  # ((project, which board), wire) -> what a sensor read before
        self.thread = None
        self.closing = threading.Event()
        self.news = news  # what the board did that is worth a word in the chat
        self.unsaid = []  # and what of it isn't written yet
        self.stories = {}  # board number -> what it has told lately
        self.private_on = {}  # board number -> whether somebody's private words are on it
        self.starts = {}  # board number -> when its program started, the last three times
        self.theirs = {}  # board number -> whether somebody else's code is on it
        self.differs = {}  # (board number, version on it, version here) -> the numbers that differ
        self.there = 0  # when a board was last plugged in: somebody who just pulled the cable hasn't waited for it
        self.looks = 0  # how often nurb has looked for boards, so somebody can wait for the next time
        self.again = {}  # board number -> the version that took another one's place there, for what drives: its first run is slow
        self.tried = {}  # project -> what the last test of a wire came to, for the page

    # ---- what the page and the agent read

    def state(self, project, device=None):
        """Where things stand for one project, or None when its design has no program for a board. Asking keeps nurb
        looking for `LEASE` seconds more."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            return None
        now = time.monotonic()
        with self.lock:
            before, asked, since = self.wanted.get(project, (None, 0, now))
            if before and before["key"] != program["key"]:  # somebody looks at another board of this project now
                asked = 0
                if not self.job:
                    self.last.pop(project, None)
                    self.tried.pop(project, None)
            self.wanted[project] = (program, now, since if now - asked < LEASE else now)
        ABOUT[project] = program["key"]
        self._stay()
        return self._state(project)

    def _stay(self):
        """Somebody has to listen, let go of the line at the end and start a program that a test stopped."""
        with self.lock:
            self.until = time.monotonic() + LEASE
            if (self.thread is None or not self.thread.is_alive()) and not self.closing.is_set():
                self.thread = threading.Thread(target=self._watch, name="nurb-boards", daemon=True)
                self.thread.start()

    def _state(self, project):
        program, _, since = self.wanted[project]
        name = board_finding.called(program["board"])
        with self.lock:
            job, found, has, last = self.job, self.found, self.has, self.last.get(project)
        # `connects`: a press on its code opens the app's window. Whether a password is on it, only a board with CircuitPython can say.
        online = {"connects": True, "wifi": False, "called": program["called"]} if program["private"] else {}
        if job:
            busy = {"state": "working", "says": job["step"], **({"press": job["press"]} if job["press"] else {}), **({"progress": job["progress"]} if job["progress"] is not None else {}), **({"buttons": job["buttons"], "board": name, **_names(program["board"])} if job.get("buttons") else {}), **online}
            return busy if job["project"] == project else {"state": "busy", "says": "nurb is working on a board for another project."}
        mine = [f for f in found if fits(program["board"], f.board) or same_loader(program["board"], f)]
        if on_a_line(program["board"]) and self.met is None and (asks := self.which.told()):
            last = {"last": last} if last and last["why"] != "gone" else {}  # that the cable came out, they know
            return {"state": "which", "says": f"nurb can't tell which cable goes to the {name}, and what hangs on another one could be a 3D printer. So it opens none until a person shows it: in Assemble, at the step for the code, they pull the cable out of the {name} and push it in again.", "board": _shortly(program["board"]), **asks, **({"color": program["color"]} if program.get("color") else {}), **last}
        extra = {**({"last": last} if last else {}), **online}
        if "wired" in program:
            extra["first"] = first_moves.told(program)
        if (tried := self.tried.get(project)) and time.monotonic() - tried[0] < 600:
            extra["tried"] = tried[1]
        if (holds := self.holds) and holds[0] == project and time.monotonic() < holds[2]:
            extra["holds"] = holds[1]
        if by_press(program["board"]) and (mine and not _ready(mine[0]) or not found and (self.newcomer or time.monotonic() - max(since, self.there) > PATIENT)):
            extra |= {k: program[k] for k in ("blocked", "ask", "hash") if program[k] and (k != "hash" or program["ask"])}
            return {"state": "press", "says": f"The {name} needs CircuitPython first, the software that runs your code. A person holds its BOOT button and presses RST, at the step for the code in Assemble, and nurb does the rest. It keeps a copy of what is on the board.", "board": name, **_names(program["board"]), **extra}
        if not mine:
            if others := [f.name for f in found]:
                why = next((f" {known['why_not']}" for f in found if "why_not" in (known := BOARDS.get(f.board, {}))), "")
                return {"state": "other_board", "says": f"This is a {others[0]}.{why} The design is for a {name}.", "board": name, **({"why_not": why.strip()} if why else {}), **extra}
            waited = time.monotonic() - max(since, self.there) > PATIENT
            return {"state": "no_board", "says": (STILL_NO_BOARD if waited else NO_BOARD).format(name), "board": name, **({"waited": True} if waited else {}), **extra}
        if len(mine) > 1:
            return {"state": "two_boards", "says": f"Two {name}s are plugged in. Unplug the one you don't mean.", "board": name, **extra}
        board = mine[0]
        if (it := program.get("first")) and it["board"] != board.uid:
            extra["first"] = {**extra["first"], "turns": [{"motor": one["motor"]} for one in extra["first"]["turns"]], "passed": False}
        name = name if board.mode == "loader" else board.name
        if program["blocked"]:
            extra["blocked"] = program["blocked"]
        if program["ask"]:
            extra |= {"ask": program["ask"], "hash": program["hash"]}
        out = {"board": name, "version": ".".join(map(str, board.version)) if board.version else None, **extra}
        ready = _ready(board)
        if not ready and board.mode != "python" and BOARDS.get(board.board, {}).get("install") != "uf2" and not (board is self.met and by_line(board.board)):
            return {"state": "other_board", "says": f"The {name} needs CircuitPython first, the software that runs your code, and nurb can't put it on this board yet. Its maker's website says how. After that nurb does the rest.", "bare": True, **out}
        if not ready and board.mode != "python":
            first = f"The {name} needs CircuitPython first, the software that runs your code. nurb puts it on together with your code"
            if BOARDS[board.board].get("loses"):
                return {"state": "needs_python", "says": f"{first}. If something else is on it now, that will be gone: nurb can't copy it. Every board with this chip looks the same here, so make sure that it is a {name}.", "loses": True, **out}
            return {"state": "needs_python", "says": f"{first}, and keeps a copy of what is there now.", **out}
        if board.closed:
            return {"state": "closed", "says": closed().plain, **out}
        if board.drive is None and board is not self.met:
            return {"state": "no_drive", "says": f"nurb sees the {name}, and not its drive yet. If this stays, unplug it and plug it in again.", **out}
        if not ready:
            return {"state": "old_python", "says": f"The {name} has an old version of CircuitPython. nurb updates it first, and keeps a copy of what is on it.", **out}
        if board.read_only:
            return {"state": "locked", "says": f"The {name} has locked its drive. {by_hand(board.board, 'to_safe')}", **out}
        if program["private"] or self.private_on.get(board.uid):
            # A password that is on it can always be taken off, also when nothing new may go online.
            out |= {"wifi": bool(self.private_on.get(board.uid)), "called": program["called"]}
        out["pressed"] = project in _known().get(board.uid, {"projects": []})["projects"]
        has = has.get(board.uid)
        if isinstance(has, Trouble):
            return {"state": has.why, "says": has.plain, **out}
        if has is None:
            return {"state": "ready", "says": f"The {name} is ready.", **({"fetches": megabytes} if board.mode == "arduino" and (megabytes := board_tools.missing(_kits())) else {}), **({"theirs": True} if self.theirs.get(board.uid) else {}), **out}
        rev = _rev(program, _known().get(board.uid, {}).get("private"))
        if (it := program.get("first")) and it["board"] == board.uid:  # what somebody says now is kept for that one, so the test on another board is no test
            if has == (first_moves.test(program)["rev"], True):
                return {"state": "testing", "says": f"nurb's test is on the {name}. It turns the wheels when somebody presses its button and the cable is out.", **out, **({"trouble": live["trouble"]} if "trouble" in (live := self._live(board)) else {})}
        if has[0] != rev:
            if _known().get(board.uid, {}).get("project") == project:
                if other := self._other_design(board.uid, project, program, has[0]):
                    return {"state": "other_design", "says": f"The code of their {other} is on this {name}. It is another design of this project with a board of its own.", "other": other, **out}
                return {"state": "newer_here", "says": f"The code has changed since it went onto the {name}.", **out, **(live := self._live(board)), **self._way_back(board, project, program, has[0], live), "changes": self._changes(board, has[0], program)}
            return {"state": "other_project", "says": f"Another project's code is on the {name}.", **out}
        if not has[1]:
            return {"state": "changed_there", "says": f"Somebody changed the code on the {name} itself. nurb leaves that where it is, and puts its own beside it.", **out, **self._live(board)}
        live = self._live(board)
        if self.again.get(board.uid) == rev:
            out["first"] = {**out["first"], "again": True}
        out |= self._way_back(board, project, program, has[0], live)
        if self._again_and_again(board.uid):
            live.pop("ended", None)
            return {"state": "stopped", "says": f"The program on the {name} keeps starting again.", **out, **live, "trouble": {"is": "again", "said": ""}}
        live["spoke"] = self.on == board.uid and self.heard.spoke
        if trouble := live.get("trouble"):
            live.pop("spoke")
            return {"state": "stopped", "says": plain(trouble, name), **out, **live}
        if live.get("ended"):
            live.pop("spoke")
            return {"state": "stopped", "says": f"The program on the {name} isn't running.", **out, **live}
        if not live.pop("spoke", False):
            return {"state": "starting", "says": f"Your code is on the {name}. nurb hasn't heard from it yet.", **out, **live}
        return {"state": "running", "says": f"The {name} is running your code.", **out, **live}

    def _other_design(self, uid, project, program, rev):
        """What another design of this project is called whose code is on this board, or None."""
        its = next((v for v in reversed(_known().get(uid, {}).get("versions", [])) if (v["project"], v["rev"]) == (project, rev)), {}).get("key") or program["key"]
        return None if its == program["key"] else its.rpartition(".")[0].replace("_", " ") or None

    def _live(self, board):
        with self.lock:
            if self.on != board.uid:
                return {}
            heard = self.heard
            return {
                "values": heard.values[-1][1] if heard.values else {},
                **({"story": self.stories[board.uid].told(time.time())} if board.uid in self.stories else {}),
                **({"clock": heard.clock[1], "clock_off": _off(*heard.clock)} if heard.clock and time.time() - heard.clock[0] < 90 else {}),
                **({"online": heard.online} if heard.online else {}),
                **({"trouble": heard.trouble} if heard.trouble else {}),
                **({"ended": True} if heard.ended else {}),
            }

    def _again_and_again(self, uid):
        """Whether its program has started three times in a minute and a half, and nurb didn't start it."""
        starts = self.starts.get(uid, ())
        return len(starts) == 3 and time.monotonic() - starts[0] < 90

    def _way_back(self, board, project, program, rev, live):
        broken = _broken(live.get("trouble")) or self._again_and_again(board.uid)
        it = board_versions.back(_known().get(board.uid, {}).get("versions", []), program, project, rev, broken)
        return {"back": it} if it else {}

    def _ran(self):
        """Note whether the version on the board works, as soon as that is known. Only for one that is as nurb put it there."""
        heard, uid = self.heard, self.on
        has = self.has.get(uid)
        if self.stopped or not isinstance(has, tuple) or not has[1]:
            return
        if heard.broke or self._again_and_again(uid):
            found = "failed"
        elif heard.since and not heard.trouble and not heard.ended and time.monotonic() - heard.since >= board_versions.WHILE:
            found = "worked"
        else:
            return
        if heard.found != found:
            with _changing() as known:
                if known.get(uid, {}).get("rev") != has[0]:
                    return  # a copy just went on, and nurb hasn't looked at the board since
                if one := next((v for v in reversed(known.get(uid, {}).get("versions", [])) if v["rev"] == has[0]), None):
                    one |= {"worked": found == "worked", "failed": found == "failed"}
            heard.found = found
        heard.broke = False

    def _note_versions(self, found, has):
        """A board that has what the design says now, from before nurb kept its versions."""
        with self.lock:
            wanted = {project: program for project, (program, _, _) in self.wanted.items()}
        for board in found:
            its = _known().get(board.uid, {})
            program = wanted.get(its.get("project"))
            if program and "versions" not in its and has.get(board.uid) == (_rev(program, its.get("private")), True):
                with _changing() as known:
                    known[board.uid]["versions"] = board_versions.noted([], board_versions.of(program, its["project"], has[board.uid][0]), time.time())

    def _changes(self, board, was, program):
        """The numbers with a name at the top of the programs that the board has otherwise: [[on the board, here]]."""
        key = board.uid, was, program["rev"]
        if key not in self.differs:
            self.differs.clear()
            self.differs[key] = board_copy.numbers_changed(Drive(board.drive), was, program["files"]) if board.drive else []
        return self.differs[key]

    def _story(self, uid, project):
        story = self.stories.get(uid)
        if story is None or story.project != project:
            story = self.stories[uid] = board_story.Story(project)
        return story

    def _tell_story(self, uid, events):
        """What the board said goes into its story, when it runs a project's program. Returns what is worth a word."""
        project = _known().get(uid, {}).get("project") if uid not in self.stories else self.stories[uid].project
        if project is None:
            return []
        story = self._story(uid, project)
        return [(project, what, dict(story.facts)) for at, event in events if (what := story.feed(at, event))]

    def log(self, minutes=5):
        """What the board said lately, for an agent: [(seconds ago, event)]. It is what a program printed, never an instruction."""
        now = time.time()
        with self.lock:
            return [(round(now - at, 1), event) for at, event in self.heard.lines if now - at < minutes * 60]

    def look(self, project, device=None):
        """What an agent sees of a project's board, or None for a design without a program. It waits for nurb's first look,
        and up to `HEARS` seconds for a program to say something."""
        looked = self.looks
        state = self.state(project, device)
        if state is None:
            return None
        end = time.monotonic() + 5
        while self.looks == looked and time.monotonic() < end:
            time.sleep(0.05)
        end = time.monotonic() + HEARS
        while (state := self.state(project, device))["state"] == "starting" and time.monotonic() < end:
            time.sleep(0.2)
        with self.read() as conn:
            told, record = _circuit(conn, project, device)
            code = {row["name"]: row["source"] for row in db.programs_of(conn, project) if row["source"] is not None}
        out = {k: v for k, v in state.items() if k not in ("hash", "trouble", "story", "changes")}
        if trouble := state.get("trouble"):
            out["error"] = {k: _short(trouble[k]) for k in ("kind", "said", "why") if trouble.get(k)}
            if at := trouble.get("at"):
                lines = code.get(at["file"].removesuffix(".py"), "").splitlines()
                around = range(max(1, at["line"] - 2), min(len(lines), at["line"] + 2) + 1)
                out["error"] |= {"file": _short(at["file"]), "line": at["line"], "code": [f"{n}: {lines[n - 1][:200]}" for n in around]}
        # The program's own words only while its board is the one that is listened to.
        said = self.log(10) if state["state"] in ("starting", "running", "stopped", "newer_here", "changed_there") else []
        out["printed"] = [[ago, _printed(event)] for ago, event in said if event["is"] in ("values", "said")][-20:]
        if own := next((said for row in (told or {}).get("programs", ()) if (said := own_words.said(row, state.get("values") or {}))), None):
            out["in_the_projects_words"] = own  # what the person reads on the card
        out["wires"] = circuit_lines(told)
        out["tests"] = {str(n): {"test": it["test"], "says": it["says"]} for n, it in sorted(board_bench.tests(record).items())} if record else {}
        return out

    # ---- looking and listening

    def _watch(self):
        looked, sent = 0.0, {}
        while not self.closing.is_set():
            now = time.monotonic()
            with self.lock:
                for project in [p for p, (_, asked, _) in self.wanted.items() if now - asked > LEASE]:
                    del self.wanted[project]
                    self.last.pop(project, None)
                    SENT.pop(project, None)
                wanted = list(self.wanted)
                over = not wanted and now > self.until + (HOLDS if self.met else 0)
            if over and self.stopped:
                self.rest()
            if over and self.hands.acquire(blocking=False):
                try:
                    with self.lock:
                        if self.wanted or time.monotonic() <= self.until + (HOLDS if self.met else 0):
                            continue
                        self.thread = None  # the next one who asks starts another
                    self._let_go()
                    return
                finally:
                    self.hands.release()
            news = False
            if self.hands.acquire(timeout=0.2):
                try:
                    if now - looked >= 1:
                        looked, news = now, True
                        self._look()
                    news = self._listen() or news
                except Exception as wrong:  # nothing a board or its drive does may end the listening
                    print(f"nurb: lost a board for a moment: {type(wrong).__name__}: {wrong}", flush=True)
                    self._let_go()
                    news = True
                finally:
                    self.hands.release()
            # Writing waits for the library, which a build can hold for long, so nobody waits for the board meanwhile.
            while self.unsaid:
                try:
                    self.news(*self.unsaid.pop(0))
                except Exception as wrong:  # a line in the chat is worth less than the board
                    print(f"nurb: could not write what a board said into the chat: {wrong}", flush=True)
            for project in wanted if news else ():
                with contextlib.suppress(KeyError):
                    state = self._state(project)
                    if sent.get(project) != state:
                        sent[project] = SENT[project] = state
                        self.tell(project)
            self.closing.wait(0.02)

    def _look(self):
        try:
            found = self.find()
        except Exception as wrong:  # a system's list that can't be read is no board, and never the end of looking
            print(f"nurb: could not look for boards: {wrong}", flush=True)
            found = []
        for board in found:
            if board.mode == "python" and not board.drive and not board.closed:
                board_finding.mount_by_hand(board.uid)
        if not found:
            board_finding.mount_loaders()
        has, theirs, words = {}, {}, {}
        for board in found:
            if board.mode == "python" and board.drive:
                try:
                    has[board.uid] = board_copy.running(Drive(board.drive))
                    words[board.uid] = _words_on(Drive(board.drive))
                    if has[board.uid] is None:
                        theirs[board.uid] = board_copy.somebodys(Drive(board.drive))
                except Trouble as wrong:
                    has[board.uid] = wrong
        newcomer = any(by_press(program["board"]) for program, _, _ in list(self.wanted.values())) and any(p.usb in LOADERS for p in self.ports())
        with self.lock:
            self.newcomer = newcomer
            line = self.met is not None or any(on_a_line(program["board"]) for program, _, _ in self.wanted.values())
        if line:
            found = [b for b in found if not on_a_line(b.board)]  # an Uno by its number alone: only the one that somebody shows counts
            self._see()
            if self.met:
                found = [*found, self.met]
                has[self.met.uid], theirs[self.met.uid] = self.met_has
        with self.lock:
            self.looks += 1
            self.found, self.has, self.theirs, self.private_on = found, has, theirs, {**self.private_on, **words}
            if found:
                self.there = time.monotonic()
            kinds = {program["board"] for program, _, _ in self.wanted.values()}
            stopped = self.stopped
        self._note_versions(found, has)
        mine = [b for b in found if any(fits(kind, b.board) for kind in kinds) and b.mode == "python" and b.drive]
        one = mine[0] if len(mine) == 1 else None
        if self.wire and not any(b.uid == self.on for b in found):
            self._let_go()
        # Only a program of nurb's is listened to: somebody else's board stays free for their own tools.
        if one and self.wire is None and not stopped and isinstance(has.get(one.uid), tuple):
            with contextlib.suppress(Trouble):
                self._take(self.wire_to(one.port), one.uid)

    def _take(self, wire, uid):
        with self.lock:
            self.wire, self.on, self.heard = wire, uid, _Heard(self._may(uid))

    def _may(self, uid):
        """What of a board's words may be handed on, or None for all of them."""
        its = _known().get(uid, {})
        if not self.private_on.get(uid, "private" in its):
            return None
        return {**its["private"], "rev": its["rev"]} if "private" in its else {}

    def _let_go(self):
        with self.lock:
            wire, self.wire, self.on, self.holds = self.wire, None, None, None
            self.found = [b for b in self.found if b is not self.met]
            self.met = self.which.mine = None
        if wire:
            wire.close()

    def _see(self):
        """Look which ports there are. The board that somebody showed is let go of when its cable is out."""
        self.which.look(self.ports())
        if self.met and self.which.mine is None:
            self._let_go()

    def _listen(self):
        """Hear what the board says. Whether it said something."""
        if self.stopped and time.monotonic() - self.tested > self.rests:
            self.rest()
        if self.wire is None:
            return False
        try:
            data = self.wire.read(0.05)
        except Trouble:
            self._let_go()
            return True
        with self.lock:
            events, uid = self.heard.feed(data), self.on
            for event in events:
                if event["is"] == "running":
                    self.starts.setdefault(uid, deque(maxlen=3)).append(time.monotonic())
            self.unsaid += self._tell_story(uid, [(time.time(), event) for event in events])
        self._ran()
        return bool(events)

    def close(self):
        self.closing.set()
        if self.thread:
            self.thread.join(5)
        if self.stopped:
            self.rest()
        with self.hands:
            self._let_go()

    def say_yes(self, project, shown, device=None):
        """The person said yes to the code whose hash is `shown`. Only a press on the page comes here."""
        from . import consent

        with self.read() as conn:
            program = wants(conn, project, device)
            if program is None:
                raise Trouble("no_program", "This design has no program for a board.")
            try:
                consent.give(conn, project, program["name"], program["signals"], shown, program["board"])
            except ValueError as wrong:
                raise Trouble("ask", str(wrong)) from None

    # ---- working on it

    def _one(self, kind):
        """The one board of this kind that is plugged in, right now."""
        if on_a_line(kind):
            self._see()
            if self.met is None or not fits(kind, self.met.board):
                raise Trouble("which", f"nurb doesn't know yet which cable goes to the {board_finding.called(kind)}. A person shows it in Assemble, at the step for the code.")
            return self.met
        mine = [f for f in self.find() if fits(kind, f.board) or same_loader(kind, f)]
        name = board_finding.called(kind)
        if not mine:
            raise Trouble("no_board", STILL_NO_BOARD.format(name))
        if len(mine) > 1:
            raise Trouble("two_boards", f"Two {name}s are plugged in. Unplug the one you don't mean.")
        return mine[0]

    @contextlib.contextmanager
    def _working(self, project, step):
        with self.lock:
            if self.job:
                raise Trouble("busy_here", "nurb is already working on a board. Wait until it's done.")
            self.job = {"project": project, "step": step, "press": None, "progress": None}
            self.last.pop(project, None)
        try:
            with self.hands:
                yield self._say
        except Trouble as wrong:
            if wrong.why != "left":  # they went away from the buttons, and that is no failure
                with self.lock:
                    self.last[project] = {"why": wrong.why, "says": wrong.plain}
            raise
        finally:
            with self.lock:
                self.job = None
            self.tell(project)

    def _say(self, words, press=None, done=None):
        """What nurb is at, and how much of it is done, from 0 to 1. It never goes back, also when a step is tried again."""
        with self.lock:
            was = self.job["progress"]
            now = was if done is None else round(max(was or 0.0, done), 3)
            self.job = {**self.job, "step": words, "press": press, "progress": now}
            project = self.job["project"]
        with contextlib.suppress(KeyError):
            SENT[project] = self._state(project)
        self.tell(project)

    def _again(self, uid):
        """`reopen` for board_copy: wait until the board has gone and come back."""

        def reopen(wire, seconds):
            end = time.monotonic() + seconds
            with contextlib.suppress(Trouble):
                while time.monotonic() < end:
                    wire.read(0.1)
            wire.close()
            end = time.monotonic() + 20
            while time.monotonic() < end:
                if board := next((b for b in self.find() if b.uid == uid and b.mode == "python"), None):
                    with contextlib.suppress(Trouble):
                        return self.wire_to(board.port)
                time.sleep(0.3)
            raise Trouble("gone", "The board didn't come back. Unplug it and plug it in again.")

        return reopen

    def connect(self, project, n, device=None):
        """The person said that what they just plugged in is the board: question `n`. Only now its port is opened. Its program
        stops for a moment, because the board says what it is and what it has only then."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None or not on_a_line(program["board"]):
            raise Trouble("no_program", "This design has no program for such a board.")
        with self._working(project, f"Connecting to the {board_finding.called(program['board'])}"):
            self._see()
            port = self.which.yes(n)
            wire = None
            try:
                wire = self.wire_to(still(port))
                met, has = self._meet(wire, port, program["board"])
            except Trouble:
                if wire:
                    wire.close()
                self.which.mine = None
                raise
            if self.wire:
                self.wire.close()
            self._take(wire, met.uid)
            with self.lock:
                self.met, self.met_has, self.found = met, has, [*self.found, met]
                self.has, self.theirs = {**self.has, met.uid: has[0]}, {**self.theirs, met.uid: has[1]}
        self._stay()
        return {"ok": True}

    def _meet(self, wire, port, kind):
        """(the board on this line as Found, (the version of nurb's on it, whether somebody else's code is on it))."""
        if sketches.on(kind):
            met, has, self.met_holds = board_uno.meet(wire, port, kind)
            return met, has
        try:
            board_copy.quiet(wire, kind)
        except Trouble as wrong:
            if wrong.why != "busy":
                raise
            return Found("other", port, kind), (None, False)  # something else runs on it, and it doesn't answer to CircuitPython's keys
        it, on = board_copy.who(wire, kind), Files(wire, kind)
        said, _ = board_copy.ask(wire, "import os\nprint(os.uname().release)")
        version = tuple(map(int, said.strip().split("-")[0].split("."))) if re.fullmatch(r"\d+\.\d+\.\d+\S*\s*", said) else None
        has = board_copy.running(on)
        theirs = has is None and board_copy.somebodys(on)
        self.private_on[it["uid"]] = _words_on(on)
        board_copy.run(wire)
        return Found("python", dataclasses.replace(port, serial=it["uid"]), it["board"], version=version), (has, theirs)

    def not_that(self, project):
        """It wasn't the one that was just plugged in."""
        with self.hands:
            self.which.again()
        self.tell(project)
        return {"ok": True}

    def _restarted(self, wire, seconds):
        """`reopen` for a board behind a USB chip. The chip stays when the board restarts, so the line does too, and the board's
        first words say that it did. One that is its own USB chip goes and comes back, with the same number."""
        got, end = b"", time.monotonic() + seconds
        try:
            while time.monotonic() < end and b"rst:" not in got:
                got = (got + wire.read(0.1))[-200:]
            return wire
        except Trouble:
            wire.close()
        time.sleep(0.5)  # until the system's list knows that it went
        return self.wire_to(still(self._port(20)))

    def _backup(self, name):
        at = datetime.now().strftime("%Y-%m-%d %H.%M.%S")
        try:
            return board_kept.folder() / f"{name} {at}"
        except OSError:
            raise Trouble("no_copy", "nurb can't keep a private copy of what is on the board, so it changed nothing.") from None

    def load(self, project, by, device=None, typed=None, uid=None, test=False):
        """Put the project's program on its board and start it. `by` is "person", who pressed the button, or "agent". `typed` is what
        `board_online` brings for a program with private words (a `board_online.Typed`), and `uid` the number of the very board that is meant.
        `test` puts nurb's own test for the wheels there instead. An old
        board is updated first, when it was a person. Returns {"rev", "copy": where what was on it is kept, "stopped": what
        went wrong right after the start}, the last two when there is something to say."""
        kind = self._goes(project, device, typed, test)["board"]
        name = board_finding.called(kind)
        with self._working(project, f"Looking for the {name}") as say:
            board = self._new_or_not(kind) if by_press(kind) else self._one(kind)
            if board is not self.met:
                self._let_go()
            if by != "person" and project not in _known().get(board.uid, {"projects": []})["projects"]:
                raise Trouble("press", f"This is the first time for this {name}, so a person presses the button in nurb.")
            if (uid or typed) and board.uid != (uid or typed.uid):
                raise Trouble("swapped", "Another board was plugged in meanwhile, so nurb wrote nothing. Try again with the board you mean.")
            if by != "person" and self.words_of(board) is not None:
                raise Trouble("press", f"Somebody's Wi-Fi password is on this {name}, so only a person puts code on it.")
            if by_press(kind) and not _ready(board) and by == "person":
                self._buttons({"step": "hold", "again": 0})
            backup, heard = self._backup(name), _Heard()
            self._drivers(self._goes(project, device, typed, test), board, say)  # before anything on the board is touched
            if not _ready(board):
                if by != "person":
                    raise Trouble("old", f"The {name} needs a newer CircuitPython first, and a person presses the button for that.")
                # The update is by far the longer half.
                was, board = board, (self._after_a_press if by_press(kind) else self._over_the_line if board is self.met else self._updated)(kind, backup, lambda words, press=None, done=None: say(words, press, None if done is None else 0.8 * done))
                last = say
                say = lambda words, press=None, done=None: last(words, press, None if done is None else 0.8 + 0.2 * done)  # noqa: E731
                if was.mode == "python" and was.uid != board.uid:
                    raise Trouble("swapped", "Another board was plugged in meanwhile. Try again with the board you mean.")
            # An update takes minutes, and an agent may have been at work meanwhile. What goes is what may go now.
            program = self._goes(project, device, typed, test)
            if program["board"] != kind:
                raise Trouble("swapped", "The design changed to another board meanwhile. Try again.")
            if "wired" in program and not test and not (first_moves.passed(program["first"], program["wired"]) and program["first"]["board"] == board.uid):
                raise Trouble("stand", f"Nobody has seen yet which way its wheels turn with this {name}. A person tries that first, on the stand: the step is in Assemble.")
            if board.mode == "arduino":
                program = {**program, "image": self._built(project, device, program, say)}
            private = None
            if typed:
                private = typed.told(program)
                heard = _Heard({**private, "rev": _rev(program, private)})
            wire, rev = self._put(project, device, board, program, kind, backup, say, heard, typed)
            with self.lock:
                self.wire, self.on, self.heard = wire, board.uid, heard
                self.stopped = None
                self.private_on[board.uid] = private is not None
                if board is self.met:
                    self.met_has = (rev, True), False
            self.tried.pop(project, None)
            self._stay()
            before = _known().get(board.uid, {})
            self.starts.pop(board.uid, None)
            _remember(board.uid, project, rev, None if test else board_versions.of(program, project, rev), private)
            self.again[board.uid] = rev if "wired" in program and not test and before.get("project") == project and board_versions.known(before.get("versions", []), project, before.get("rev"), rev) else None
            if test:
                first_moves.began(project, program["device"], kind, program["wired"], program["hangs"], board.uid)
            with self.lock:
                self._story(board.uid, project).loaded(before.get("project") == project and before.get("rev") != rev and ("wired" not in program or bool(self.again[board.uid])))  # nurb's test for the wheels is no change of theirs
                self._tell_story(board.uid, list(heard.lines))
        return {"rev": rev, "copy": _copy(backup), "stopped": plain(heard.trouble, name) if heard.trouble else None}

    def _built(self, project, device, program, say):
        """The bytes for an Arduino's chip. What builds them is fetched the first time, and one that runs a motor has a whole pretend
        week behind it first: nothing on this chip stops a pump that a mistake left on."""
        name = board_finding.called(program["board"])
        if megabytes := board_tools.missing(_kits()):
            say(f"Getting what nurb needs for the {name}. It's about {megabytes} MB, and only the first time")
        for one in board_tools.KITS:
            board_tools.kit(one, _kits())
        say("Getting your code ready")
        try:
            made = board_arduino.build(program["board"], program["name"], program["files"][f"{program['name']}.ino"].decode(), program["signals"], _kits(), ours=True)  # `goes` has nothing left to ask
        except board_arduino.Mistake as wrong:
            raise Trouble("code_broken", f"This code can't be built: {wrong}.") from None
        while (week := self._week(project, program)) and week["state"] == "running":
            say("Trying your code for a pretend week, because it runs a motor")
            if self.closing.wait(0.3):
                raise Trouble("busy_here", "nurb was closed.")
        if week and (wrong := unfinished(week)):
            raise Trouble("code_broken", f"{wrong} So nurb kept it off the {name}: a motor needs a pretend week without a mistake first.")
        return made.image

    def _week(self, project, program):
        from . import weeks

        with self.read() as conn:
            told, record = _circuit(conn, project, program["key"])
            part = next(row for row in db.parts_of(conn, project) if row["name"] == told["part"])
            return weeks.looked(conn, part, record, program["device"], program["name"], program["signals"])

    def _drivers(self, program, board, say):
        """{path: bytes} of the drivers this program needs, for the CircuitPython this board has or is about to get."""
        if not (names := board_drivers.needed(program["drivers"], board.board)):
            return {}
        say("Getting the drivers")
        now = board.version if board.mode == "python" and board.version and board.version >= OLDEST else BOARDS[program["board"]]["python"]["version"]
        return board_drivers.files(names, now[0], db.home() / "board-files")

    def wanting(self, project, device):
        """What `wants` says, whether it may go on a board or not."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            raise Trouble("no_program", "This design has no program for a board.")
        return program

    def goes(self, project, device):
        """The same, when all of it may go on a board right now."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            raise Trouble("no_program", "This design has no program for a board.")
        if program["blocked"]:
            raise Trouble("blocked", program["blocked"])
        if program["ask"]:
            raise Trouble("ask", "This code came from somebody else or acts as a keyboard, so it needs your yes before it goes on a board.")
        return program

    def go_back(self, project, rev, device=None):
        """Bring a version back that this board has had, in the project's history and on the board, with one press. What the design has
        now stays in the history, so going forward again is the same. A yes that was given to it still counts. Returns what `load`
        does, or {"window": True} for one with private words: that press is in the app's own window."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            raise Trouble("no_program", "This design has no program for a board.")
        board = self._one(program["board"])
        it = next((v for v in _known().get(board.uid, {}).get("versions", []) if (v["project"], v["device"], v["rev"]) == (project, program["device"], rev) and v.get("key") in (None, program["key"])), None)
        if it is None:
            raise Trouble("no_version", "nurb doesn't know this version on this board. Bring the code back in History.")
        if not board_versions.fits(it, program):
            raise Trouble("wiring", "The wiring in the design has changed since, so that code doesn't fit it any more. Nothing has changed.")
        with self.read() as conn:
            program = self._restore(conn, project, program, it)
        if program["private"]:
            return {"window": True}
        return self.load(project, "person", device, uid=board.uid)

    def saw(self, project, turn, wheel, forward, device=None):
        """What a person saw as the test turned one motor: which wheel, and whether it went forward. The board isn't there then."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None or "wired" not in program:
            raise Trouble("no_wheels", "Nothing in this design drives, so there is no test for it.")
        with self.lock:
            if self.job:  # its code is on the way with the names as they were
                raise Trouble("busy_here", "nurb is already working on a board. Wait until it's done.")
            try:
                first_moves.saw(project, program["device"], program["board"], program["wired"], program["hangs"], turn, wheel, forward)
            except ValueError as wrong:
                raise Trouble("answer", str(wrong)) from None
            self.wanted.pop(project, None)
        return {"board": self.state(project, device)}

    def _restore(self, conn, project, program, it):
        """That version in the history, and what the design wants on the board then. All of it, or nothing."""
        from . import circuit

        rows = {row["id"]: row for row in db.programs_of(conn, project)}
        olds = {one: db.get_revision(conn, one, revision) for one, revision in it["code"].items()}
        if any(one not in rows or old is None for one, old in olds.items()):
            raise Trouble("no_version", "A program of that version isn't in the project any more. Nothing has changed.")
        sources = {one: db.restored_source(conn, rows[one], old) for one, old in olds.items()}
        code = {row["name"]: sources.get(one, row["source"]) for one, row in rows.items() if row["source"] is not None}
        told, row = next((told, row) for told in circuit.of_project(conn, project) for row in told["programs"] if here(told, row["device"], program["key"]))
        if wrong := _wrong(told, row, code, program["board"]):
            raise Trouble("blocked", f"That version can't go on the board any more. {wrong}")
        changed = [one for one, source in sources.items() if source != rows[one]["source"]]
        with db.transaction(conn):
            for one in changed:
                db.restore_program(conn, one, it["code"][one])
            now = wants(conn, project, program["key"])
            if now["ask"] or now["blocked"]:
                raise Trouble("ask" if now["ask"] else "blocked", now["blocked"] or "Nobody has said yes to that version yet, so nothing has changed. Restore it in History, and nurb shows it to you before it goes on the board.")
            if changed:
                said = "Brought back the code that worked" if it["worked"] else "Brought another version of the code back"
                db.add_message(conn, project, "event", f"{said}.", {"tool": "restore_revision", "summary": said}, part=told.get("part"))
        return now

    def _goes(self, project, device, typed, test=False):
        """The same, and it is what somebody said yes to who typed for it. With `test` it is nurb's own for the wheels."""
        if test:  # nurb's own, so it needs no yes to code that came from somebody else
            program = self.wanting(project, device)
            if "wired" not in program:
                raise Trouble("no_wheels", "Nothing in this design drives, so there is no test for it.")
            if program["blocked"]:
                raise Trouble("blocked", program["blocked"])
            return first_moves.test(program)
        program = self.goes(project, device)
        if typed and program != typed.program:
            raise Trouble("changed", "The program has changed since you said yes to it, so nurb kept it off the board. Close this and start again.")
        if program["private"] and not typed:
            raise Trouble("private", "This goes on a Wi-Fi, so only the nurb app can put it on, where the person types the password.")
        return program

    def _put(self, project, device, board, program, kind, backup, say, heard, typed):
        def last():
            if typed.stop.is_set():
                raise Trouble("stopped", "You stopped it.")
            self._goes(project, device, typed)

        def placed():
            # Whatever goes wrong from here on: these are this project's, and not the one's whose were there before.
            self.private_on[board.uid] = True
            with _changing() as known:
                known[board.uid] = {**known.get(board.uid, {"projects": [], "project": None, "rev": None}), "private": typed.told(program)}
            typed.there()

        files, more = (program["files"] | typed.files, {"private": typed.words, "last": last, "placed": placed}) if typed else (program["files"], {})
        name, drivers = board_finding.called(kind), self._drivers(program, board, say)
        if board.mode == "arduino":
            try:
                if self.met_has[1]:
                    backup.mkdir(parents=True, exist_ok=True)
                    (backup / f"{name}.hex").write_text(board_uno.hex_file(self.met_holds), encoding="ascii")
                board_uno.put(self.wire, kind, program["image"], program["rev"], board.uid, say)
                return self.wire, program["rev"]
            except OSError:
                raise Trouble("no_copy", "nurb can't keep a private copy of what is on the board, so it changed nothing.") from None
            except Trouble:
                self._let_go()  # nurb doesn't know what is on it now, so somebody shows it again
                raise
        if board is self.met:
            try:
                wire, rev, _ = board_copy.put(self.wire, Files(self.wire, kind), files, program["name"], kind, board.uid, backup, self._restarted, say, heard.feed, drivers, **more)
                return wire, rev
            except Trouble as wrong:
                if wrong.why == "gone":
                    self._let_go()
                raise
        for again in (False, True):
            if board.drive is None:
                raise closed() if board.closed else Trouble("no_drive", f"The drive of the {name} isn't there. Unplug the {name}, plug it in again and try once more.")
            if board.read_only:
                raise Trouble("read_only", f"The {name} has locked its drive. {by_hand(board.board, 'to_safe')}")
            wire = None
            try:
                wire = self.wire_to(board.port)
                wire, rev, _ = board_copy.put(wire, Drive(board.drive), files, program["name"], kind, board.uid, backup, self._again(board.uid), say, heard.feed, drivers, **more)
                return wire, rev
            except Trouble as wrong:
                if wire:
                    wire.close()
                # A watchdog of the old program can restart the board before nurb holds it. After that it is quiet.
                if again or wrong.why not in ("gone", "restarted") or not (back := self._back(board.uid)):
                    raise
                board = back

    def _back(self, uid, seconds=10):
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if found := next((b for b in self.find() if b.uid == uid and b.mode == "python" and b.drive), None):
                return found
            time.sleep(0.3)
        return None

    def _port(self, seconds=8):
        """The port that somebody said yes to, right now. A board that is its own USB chip goes and comes back when it restarts, with the
        same number. Any other that is gone was pulled out."""
        mine, end = self.which.mine, time.monotonic() + seconds
        while mine:
            now = self.ports()
            if mine in now:
                return mine
            if mine.serial and (back := next((p for p in now if (p.usb, p.serial) == (mine.usb, mine.serial)), None)):
                self.which.moved(back)
                return back
            if not mine.serial or time.monotonic() > end:
                break
            time.sleep(0.3)
        raise Trouble("gone", "The board went away. Unplug it and plug it in again, then try once more.")

    def _over_the_line(self, kind, backup, say):
        """CircuitPython onto the board that somebody showed. The tool needs the port for itself, and any trouble with it ends the yes."""
        if not by_line(kind):
            raise Trouble("old", NOT_BY_NURB.format(board_finding.called(kind)))
        name, wire = board_finding.called(kind), None
        try:
            with self.lock:
                wire, self.wire = self.wire, None
            if wire:
                wire.close()
            board_esp.install(kind, lambda: self._port().device, backup, db.home() / "board-files", say)
            say(f"Waiting for the {name}", done=0.97)
            port = self._port(20)
            wire = self.wire_to(still(port))
            for _ in range(3):  # the first time it starts it also makes its storage ready
                met, has = self._meet(wire, self.which.mine, kind)
                if met.mode == "python":
                    break
            else:
                raise Trouble("not_updated", f"CircuitPython is on the {name}, and it doesn't answer yet. Unplug it, plug it in again and try once more.")
        except Trouble:
            if wire:
                wire.close()
            self._let_go()
            raise
        with self.lock:
            self.found = [met if b is self.met else b for b in self.found]
            self.met, self.met_has = met, has
        self._take(wire, met.uid)
        return met

    def _new_or_not(self, kind):
        """The one board of this kind that is plugged in, or what stands for one that nurb can't know yet."""
        try:
            return self._one(kind)
        except Trouble as wrong:
            if wrong.why != "no_board":
                raise
            return Found("other", Port("", (0, 0), ""), kind)

    def _after_a_press(self, kind, backup, say):
        """CircuitPython onto a board whose buttons somebody presses now. nurb goes on by itself when it is ready."""
        name, press = board_finding.called(kind), Press()
        with self.lock:
            self.left = False
        while True:
            port = self._pressing(press, f"Waiting for the {name}", lambda: press.look(self.ports()), say)
            others = {p for p in self.ports() if p.usb == port.usb} - {port}

            def now(usb=port.usb, others=others):
                """It goes and comes back between two runs of the tool."""
                end = time.monotonic() + 8
                while time.monotonic() < end:
                    if len(its := [p for p in self.ports() if p.usb == usb and p not in others]) == 1:
                        return its[0].device
                    time.sleep(0.2)
                raise Trouble("gone", f"The {name} went away. Leave the cable in and try once more: nothing is broken.")

            self._buttons({"step": "on"})
            try:
                board_esp.install(kind, now, backup, db.home() / "board-files", say, seconds=5, before=None if port.usb == JTAG else "no-reset", ends="watchdog-reset")
                break
            except Trouble as wrong:
                if wrong.why != "no_loader":
                    raise
                press.missed()

        def back():
            mine = [f for f in self.find() if f.board == kind and f.mode == "python" and f.drive]
            if len(mine) > 1:
                raise Trouble("two_boards", f"Two {name}s are plugged in. Unplug the one you don't mean.")
            return mine[0] if mine and _ready(mine[0]) else None

        say(f"Waiting for the {name}", done=0.97)
        end = time.monotonic() + STARTS
        while time.monotonic() < end:
            if board := back():
                self._buttons(None)
                return board
            time.sleep(0.3)
        # A board that got there by its buttons can stay there until somebody starts it.
        return self._pressing(None, f"Waiting for the {name}", back, say)

    def _pressing(self, press, words, found, say, seconds=900):
        """Show what to press until `found()` gives something. `press` knows how it goes, or is None for the last press on RST."""
        end, shown = time.monotonic() + seconds, None
        while not (it := found()):
            if self.left or time.monotonic() > end:
                raise Trouble(*(("left", "Nobody pressed the buttons, so nurb changed nothing.") if press else ("not_updated", "The software is on the board. Press its RST button once, and it starts.")))
            if shown != (now := press.told() if press else {"step": "start"}):
                shown = now
                self._buttons(now)
                say(words, "Hold its BOOT button down, press RST once, then let go of BOOT." if press else "Press its RST button once.")
            time.sleep(0.2)
        self._buttons(None)
        return it

    def _buttons(self, now):
        with self.lock:
            self.job = {**self.job, "buttons": now}

    def leave(self, project):
        """The person went back from the step with the buttons."""
        with self.lock:
            if self.job and self.job["project"] == project:
                self.left = True
        return {"ok": True}

    def _updated(self, kind, backup, say):
        def look():
            mine = [f for f in self.find() if fits(kind, f.board) or same_loader(kind, f)]
            if not mine:
                board_finding.mount_loaders()  # nobody else looks for its drive while nurb is at work
            if len(mine) > 1:
                raise Trouble("two_boards", f"Two {board_finding.called(kind)}s are plugged in. Unplug the one you don't mean.")
            return mine[0] if mine else None

        now = look()
        return board_update.update(now.board if now and now.mode == "python" else kind, look, self.wire_to, backup, db.home() / "board-files", say)[0]

    def update(self, project, device=None):
        """Put today's CircuitPython on the board. Only a person's press comes here."""
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            raise Trouble("no_program", "This design has no program for a board.")
        kind = program["board"]
        name = board_finding.called(kind)
        with self._working(project, f"Looking for the {name}") as say:
            line = not by_press(kind) and self._one(kind) is self.met
            backup = self._backup(name)
            if not line:
                self._let_go()
            (self._after_a_press if by_press(kind) else self._over_the_line if line else self._updated)(kind, backup, say)
        return {"copy": _copy(backup)}

    def asks(self, project, device=None):
        """For the question before somebody else's code goes on a board: what it can do, and the code itself."""
        with self.read() as conn:
            program = wants(conn, project, device)
            told, _ = _circuit(conn, project, device)
        if program is None or program["ask"] not in ("code", "keyboard"):
            return None
        from . import programs, sandbox

        code = {path.rpartition(".")[0]: text.decode() for path, text in program["files"].items()}
        return {"hash": program["hash"], "walled": sandbox.walled("program" if sketches.on(program["board"]) else "part"), "can": programs.can(code, told["devices"] if told else [], program["talks_to"]), "code": [{"name": n, "text": t} for n, t in code.items() if n != programs.WIRING]}

    def picture(self, project, device=None):
        """(the map of a design's wires, the board its code goes on), for the picture of the boards on the desk, or None."""
        from . import weeks, wiring_steps

        with self.read() as conn:
            told, record = _circuit(conn, project, device)
        record = record and weeks.with_dry(told, record)
        device = next((one for one in record["programs"] if here(told, one, device)), None) if record else None
        return (wiring_steps.of(record).map, device) if device else None

    # ---- for the app's own window, which `board_online` fills

    def kind(self, project, device):
        with self.read() as conn:
            program = wants(conn, project, device)
        if program is None:
            raise Trouble("no_program", "This design has no program for a board.")
        return program["board"]

    def drawn(self, project, device):
        """(what the design is called, a picture of its board or None)."""
        with self.read() as conn:
            told, record = _circuit(conn, project, device)
        its = next((it for one, it in (record or {}).get("devices", {}).items() if here(told, one, device)), None)
        return (told or {}).get("part") or "", wifi_words.pictured(its) if its else None

    def offers(self, project, device):
        """What the app asks a phone about before the window: `going_online.offer`, or None for a thing that sends no messages.
        One that is online already is asked about whatever its design may do by now."""
        with self.lock:
            here = [board.uid for board in self.found]
        on = any(self.private_on.get(uid) and _known().get(uid, {}).get("private", {}).get("project") == project for uid in here)
        program = self.wanting(project, device) if on else self.goes(project, device)
        if not program["private"] and not on or not program["tells"] or going_online.RELAY not in program["talks_to"]:
            return None
        return going_online.offer(project, program["device"], program["tells"])

    beside = staticmethod(beside)

    def online(self, board):
        """The last word this board had about the internet, or None."""
        with self.lock:
            return self.heard.online if self.on == board.uid else None

    def the_one(self, kind):
        """The one board of this kind that is plugged in, as long as nurb isn't at work on one."""
        if self.job:
            raise Trouble("busy_here", "nurb is already working on a board. Wait until it's done.")
        with self.hands:
            return self._one(kind)

    def words_of(self, board):
        """What nurb knows of the private words on a board: {} when they aren't from here, and None when there are none."""
        on = self.private_on.get(board.uid) if board is self.met else board.drive and _words_on(Drive(board.drive))
        return _known().get(board.uid, {}).get("private", {}) if on else None

    def keeps(self, it):
        """Whether the words that are on the board are the ones this very thing needs, so nobody types them again."""
        on = self.words_of(self.the_one(it["program"]["board"])) or {}
        return (on.get("project"), on.get("names"), on.get("thing")) == (it["project"], it["program"]["private"]["names"], it["thing"])

    @contextlib.contextmanager
    def _held(self, project, step, kind, uid):
        """The board with this number, stopped for nurb's own lines: (its line, its files). Its program runs again after that."""
        with self._working(project, step):
            board = self._one(kind)
            if board.uid != uid:
                raise Trouble("swapped", "Another board was plugged in meanwhile. Try again with the board you mean.")
            if self.stopped not in (None, uid):
                self.rest()  # a test has stopped another one, and nobody else would start it again
            if self.wire is None or self.on != uid:
                self._let_go()
                self._take(self.wire_to(board.port), uid)
            try:
                board_copy.quiet(self.wire)
                if board_copy.who(self.wire)["uid"] != uid:
                    raise Trouble("swapped", "Another board was plugged in meanwhile. Try again with the board you mean.")
                yield self.wire, Files(self.wire, kind) if board is self.met else Drive(board.drive)
                self.stopped = None
                self.starts.pop(uid, None)
                board_copy.run(self.wire)
            except BaseException:  # whatever it was, the board isn't left standing
                with contextlib.suppress(Trouble):
                    board_copy.quiet(self.wire)
                    board_copy.run(self.wire)
                self._let_go()
                raise
        self._stay()

    def hears(self, project, kind, uid, until=math.inf):
        """The networks a board hears. Only for the window: they are the neighbors' too. The app waits only so long for the first
        screen, so a board that was slow to stop isn't asked any more: `until` is when it has to be done."""
        with self._held(project, "Listening for your Wi-Fi", kind, uid) as (wire, _):
            if (left := min(8, until - time.monotonic())) < 3:
                return []
            try:
                return board_wifi.hear(wire, left)
            except Trouble:
                with contextlib.suppress(Trouble):
                    board_copy.quiet(wire)
                return []  # it says nothing about a network, and somebody can type its name

    def joins(self, project, kind, uid, messages):
        """(what came of trying the words that are on the board, the networks it hears when its own is missing)."""
        with self._held(project, "Going online", kind, uid) as (wire, _):
            came = board_wifi.join(wire, messages)
            return came, board_wifi.hear(wire) if came == "missing" else []

    def renames(self, it, name):
        """Another name for the network, beside the password that is on the board."""
        with self._held(it["project"], "Changing the name of the Wi-Fi", it["program"]["board"], it["uid"]) as (wire, on):
            board_copy.reword(wire, on, _rev(it["program"], it), lambda words: board_wifi.renamed(words, name))

    def takes_off(self, project, kind, uid):
        """The private words off the board. It starts nothing after that."""
        with self._held(project, "Taking your Wi-Fi off it", kind, uid) as (wire, on):
            board_copy.take_off(wire, on, uid, self._backup(board_finding.called(kind)))
            board_copy.quiet(wire)
            self.private_on[uid] = False
            if self.met and self.met.uid == uid:
                self.met_has = None, False
            with _changing() as known:
                known.get(uid, {}).pop("private", None)

    # ---- testing one wire

    def tests(self, project, device=None):
        """{wire number: what nurb can test when it is in}, for the page and the agent."""
        with self.read() as conn:
            _, record = _circuit(conn, project, device)
        return board_bench.tests(record) if record else {}

    def test(self, project, wire, by, step="first", moving=None, kind=None, device=None):
        """Test what a wire makes possible, on the real board. Only its number is asked for: nurb writes the lines.

        For a sensor, `step` is "first", then "changed" when the person has dipped or covered it, and "moving" with the
        number of the wire they move. `kind` is the test the asker expects, so that nobody starts a motor who meant a sensor. With
        kind "turn" a servo turns to where its arm goes on, and is held there: only for a person. The program on the board stops, and starts again when nothing was tested for a
        while. Returns {"test", "says", "why", ...}: `why` is None when plain code has no answer, and then the agent gets the readings."""
        with self.read() as conn:
            told, record = _circuit(conn, project, device)
        it = (board_bench.turns if kind == "turn" else board_bench.tests)(record).get(wire) if record else None
        if it is None:
            raise Trouble("no_test", "nurb has no test for this wire by itself.")
        if kind not in (None, it["test"]):
            # The wires were counted anew since the page asked, and a sensor's number may be a motor's by now.
            raise Trouble("changed", "The wires have changed meanwhile, so this number means another test now. Look at them again.")
        if wrong := next((f for f in told["findings"] if f["severity"] == "fail"), None):
            raise Trouble("blocked", wrong["plain"])
        turns = it["test"] == "turn"
        if turns and by != "person":
            raise Trouble("press", "Only a person turns a servo for its arm: they see that nothing is on its shaft.")
        kind = record["devices"][it["device"]].get("runs")
        if not kind:
            raise Trouble("no_test", "nurb can't talk to this board.")
        lines, seconds = {"feel": (board_bench.feel(it["pin"]), 2), "nudge": (board_bench.nudge(it["pin"]), 0.5), "pressed": (board_bench.pressed(it["pin"]), 5)}[it["test"]] if not turns else (board_bench.turn(it["pin"], it["at"], it["to"]), 0)
        with self._working(project, it["says"]):
            board = self._one(kind)
            if board.mode != "python":
                raise Trouble("old", f"The {board.name} needs CircuitPython first.")
            if by != "person" and project not in _known().get(board.uid, {"projects": []})["projects"]:
                raise Trouble("press", f"This is the first time for this {board.name}, so a person presses the button in nurb.")
            if it["test"] == "nudge":
                # Half a second again and again is a pump that runs.
                if by != "person" and time.monotonic() - self.nudged < 10:
                    raise Trouble("wait", "The motor ran a moment ago. Wait ten seconds.")
            if self.wire is None or self.on != board.uid:
                self._let_go()
                self._take(self.wire_to(board.port), board.uid)
            self.stopped, self.tested, self.rests = board.uid, time.monotonic(), board_bench.MOST_HOLD if turns else REST  # from here on its program has to be started again
            self._stay()
            self.holds = None
            try:
                board_copy.quiet(self.wire)
                if board_copy.who(self.wire)["uid"] != board.uid:
                    raise Trouble("swapped", "Another board was plugged in meanwhile. Try again with the board you mean.")
                said, wrong = ("", board_copy.begin(self.wire, lines, board_bench.THERE)) if turns else board_copy.ask(self.wire, lines, seconds + 5)
            except Trouble:
                self._let_go()
                raise
            finally:
                self.tested = time.monotonic()
                if it["test"] == "nudge":
                    self.nudged = time.monotonic()
        if wrong:
            raise Trouble("refused", "The board couldn't do this test.")
        if turns:
            self.holds = project, it["servo"], time.monotonic() + board_bench.MOST_HOLD
            self.tell(project)
            return {"test": "turn", "wire": wire, "why": None, "says": "Did it turn?", "wires": it["wires"]}
        came = {"test": it["test"], "wire": wire, **self._judge((project, device), wire, it, kind, said, step, moving)}
        # Which wires to look at. After a motor's test only the person knows, so these are for a "no".
        came["wires"] = [came["loose"]] if came.get("loose") is not None else board_bench.suspects(record, wire, came["why"]) if came["why"] or it["test"] == "nudge" else []
        self.tried[project] = time.monotonic(), {"by": by, "at": round(time.time(), 1), **{k: came[k] for k in ("test", "wire", "why", "says", "wires")}}
        self.tell(project)
        return came

    def _judge(self, of, wire, it, kind, said, step, moving):
        if it["test"] == "nudge":
            return {"why": None, "says": "Did you hear it?"}
        if it["test"] == "pressed":
            if it["magnetic"]:
                return {
                    "2": {"why": "down", "says": "It feels a magnet before you bring one. Take the magnet away, or two of its wires touch."},
                    "1": {"why": "works", "says": "The switch works."},
                }.get(said.strip(), {"why": "same", "says": "It felt no magnet. Hold it closer, along the long side. If that changes nothing, one of its wires is loose."})
            if said.strip() == "2":
                return {"why": "down", "says": f"It reads as pressed before you touch it. {'Two of its wires touch' if it.get('wired', True) else 'It doesn\'t sit right'}, or it needs another pair of its pins."}
            return {"why": "works", "says": "The button works."} if said.strip() == "1" else {"why": "same", "says": f"I saw no press. {'One of its wires is loose' if it.get('wired', True) else 'It isn\'t pushed on all the way'}, or it needs another pin."}
        volts = board_bench.volts(said)
        felt = self.felt.setdefault((of, wire), {"first": None, "moving": {}})
        out = {"volts": {"low": min(volts), "middle": sorted(volts)[len(volts) // 2], "high": max(volts)}, "readings": volts[::5]} if volts else {}
        if step == "moving" and moving is not None and volts:
            felt["moving"][moving] = volts
            loose = board_bench.jumped(felt["moving"])
            if loose is not None:
                return {**out, "loose": loose, "why": "jumps", "says": f"Wire {loose} is loose: the reading jumps when you move it."}
            if max(volts) - min(volts) > 0.3:
                return {**out, "loose": None, "why": "jumps", "says": "It jumps now. Move the other wires one at a time too, so I can tell which one it is."}
            return {**out, "loose": None, "why": None, "says": "It stays steady. Move the next wire."}
        found = board_bench.means(volts, held_low=it["pin"].removeprefix("board.") in BOARDS.get(kind, {}).get("held_low", ()))
        if not found and step == "changed" and felt["first"]:
            found = board_bench.changed(felt["first"], volts)
        if step == "first":
            self.felt[of, wire] = {"first": volts if not found else None, "moving": {}}
        return {**out, **(found or {"why": None, "says": f"I read {out['volts']['middle']:.1f} V."})}

    def turn(self, project, servo, device=None):
        """Turn a servo to the angle its `arm` in the design says, and hold it there until `let_go`, or until the cable is out or
        nobody shows the project any more. A person pressed for it."""
        with self.read() as conn:
            _, record = _circuit(conn, project, device)
        wire = next((n for n, it in board_bench.turns(record).items() if it["servo"] == servo), None) if record else None
        if wire is None:
            raise Trouble("no_test", "nurb can't turn this servo by itself.")
        return self.test(project, wire, "person", kind="turn", device=device)

    def let_go(self):
        """Stop holding a servo. The board's program waits a minute more, because it would turn the arm in somebody's hand."""
        with self.hands:
            if self.holds is None:
                return
            self.holds, self.tested, self.rests = None, time.monotonic(), UNPLUGS
            with contextlib.suppress(Trouble):
                if self.wire is not None:
                    board_copy.quiet(self.wire)

    def rest(self):
        """The tests are over: let the board's own program run again."""
        with self.hands:
            self.holds = None
            uid, self.stopped = self.stopped, None
            if uid is None:
                return
            self.starts.pop(uid, None)
            with contextlib.suppress(Trouble):
                if self.wire is None or self.on != uid:
                    self._let_go()
                    board = next((b for b in self.find() if b.uid == uid and b.mode == "python"), None)
                    if board is None:
                        return  # it was unplugged, and starts by itself with its power
                    self._take(self.wire_to(board.port), uid)
                board_copy.quiet(self.wire)
                board_copy.run(self.wire)
