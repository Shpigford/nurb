"""The engine for `npm run look`: nurb's own serve, blind for the boards on this computer. The only board it can find is the pretend one
of the tests, and for the app's page it answers in place of the shell, with the pretend nurb.app and nothing of the real one.

    look_engine.py <port> <port of what look.py and the app's page ask it>"""

import itertools
import json
import os
import pathlib
import re
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.append(str(ROOT / "engine/tests"))

from pretend_board import BUILT_IN, Board, fill  # noqa: E402
from people_site import through_the_app  # noqa: E402
from pretend_parts import Pretend  # noqa: E402

from nurb import board_finding, board_link, board_wire, db, on_hand, private_line, serve  # noqa: E402

# What a Pico has besides, and the pretend one of the tests doesn't.
BUILT_IN |= {"analogbufio", "audiobusio", "audiocore", "audiopwmio", "bitmaptools", "busdisplay", "countio", "fourwire", "fontio", "i2cdisplaybus", "keypad", "pulseio", "rotaryio", "vectorio"}
HOME = pathlib.Path(os.environ["NURB_HOME"])
FRESH = "print('Hello World!')\n"
ERROR = b'Traceback (most recent call last):\r\n  File "code.py", line 5, in <module>\r\n  File "/%s/%s", line 12, in run\r\nOSError: [Errno 19] No such device\r\n\r\nCode done running.\r\n'


class Desk:
    """What is plugged in: nothing, or the pretend board."""

    board, kind, says, numbers = None, None, b"", itertools.count(1)

    def look(self, *_, **__):
        if self.board is None or not self.board.plugged:
            return []
        self.board.look()
        return [board_finding.Found("python", self.board.port, self.kind, str(self.board.folder), False, (11, 0, 1))]

    def wire(self, device, still=False):
        if self.board is None or device != self.board.port.device:
            raise OSError("npm run look opens no real port")
        return self.board.wire()

    def set(self, kind=None, says=""):
        """Another board each time, with a number of its own, so nurb remembers nothing of the one before."""
        if self.board:
            self.board.plugged = False
            self.board.over = True
        self.board = None
        if kind:
            uid = f"{time.time_ns():016X}"[-16:]
            self.kind, self.says = kind, says.encode() + b"\r\n"
            folder = fill(HOME / "pretend" / uid / "CIRCUITPY", board=kind, uid=uid, code=FRESH)
            self.board = Board(folder, board=kind, uid=uid, speaks=self.says)
            felt = []  # its sensor is in air at first, and in water a few seconds after nurb began to read it
            self.board.volts = lambda: 2.9 if time.monotonic() - (felt or felt.append(time.monotonic()) or felt)[0] < 5 else 1.2

    def cable(self, there):
        """Pulls the cable, or pushes it in again: the board starts its program anew."""
        with self.board.lock:
            self.board.plugged = there
            if there:
                self.board._reset()

    def stop(self):
        """Its program ends with an error, in the file that is really on it."""
        put = next(p for p in self.board.folder.iterdir() if p.name.startswith("nurb_"))
        entry = (self.board.folder / "code.py").read_text().split()[-1] + ".py"
        with self.board.lock:
            self.board.speaks = b""
            self.board.out += ERROR % (put.name.encode(), entry.encode())
            self.board.mode = "ended"

    def talk(self):
        """A real one says its values again and again."""
        while True:
            time.sleep(2)
            if (board := self.board) and board.speaks:
                with board.lock:
                    if board.mode == "running" and (board._program()[1] or "").startswith("nurb_"):
                        board.out += self.says


class Shell:
    """What the page of the app asks the shell for, as far as a page in a browser can have it. The private line is the engine's own. Only
    the modal has no window here, so whatever asks in it is refused in words."""

    site, session, here, port = None, None, None, None
    # An AI that is signed in and never says anything, and nothing else going on.
    QUIET = {
        "agent_statuses": [{"id": "codex", "label": "ChatGPT", "installed": True, "usesGeminiKey": False, "loggedIn": True, "account": None, "detail": None, "note": "", "install": None}],
        **dict.fromkeys(("turn_list", "take_open_links", "take_v1_folders", "chat_config", "probe_chat_config"), []),
        **dict.fromkeys(("phones_state", "engine_state", "debug_log", "set_default_agent", "turn_focus", "turn_moved", "turn_unwatch"), None),
        **dict.fromkeys(("provision_status", "parts_import_ok"), True),
        "crash_reports": False, "serve_log": "", "project_dir": str(HOME), "dictation_kind": "none", "library_chat": [str(HOME), "npm run look"], "spacemouse": {"seen": False, "on": False},
    }

    def __init__(self):
        self.waits, self.lock = {}, threading.Lock()

    def line(self):
        with self.lock:
            self.here = self.here or private_line.Line(serve.PRIVATE, self.heard, serve.PRIVATE_NOW)
        return self.here

    def ask(self, method, path, body=None, key=None):
        """(status, answer) of the pretend site."""
        raw = isinstance(body, bytes)
        request = urllib.request.Request(f"{self.site}/api/v1{path}", body if raw else None if body is None else json.dumps(body).encode(), {
            **({} if raw else {"Content-Type": "application/json"}), **({"Authorization": f"Bearer {self.session}"} if self.session else {}), **({"Idempotency-Key": key} if key else {})}, method=method)
        try:
            with urllib.request.urlopen(request, timeout=60) as said:
                return said.status, json.loads(said.read())
        except urllib.error.HTTPError as no:
            return no.code, json.loads(no.read())

    def heard(self, said):
        """The engine's side of its line: an answer, or something to ask the site for."""
        _, back, rest = said.strip().split(" ", 2)
        said = json.loads(rest)
        if "ask" not in said:
            return self.waits.pop(back).append(said)
        asks = said["ask"]
        status, answer = self.ask(asks["method"], asks["path"], pathlib.Path(asks["file"]).read_bytes() if "file" in asks else asks.get("json"), asks.get("key"))
        status, answer = through_the_app(asks["path"], status, answer, answer.get("email"))
        self.here.answer(json.dumps({"what": "answer", "n": said["n"], "status": status, "answer": answer}))

    def people_now(self, kind, about=None):
        if self.site is None:
            raise private_line.No("There is no site.", "closed")
        if not self.session and kind not in ("find", "found", "take", "where", "maker"):
            raise private_line.No("You’re signed out.", "signed_out")
        back, said = f"look{time.time_ns()}", []
        self.waits[back] = said
        self.line().answer(json.dumps({"what": "now", "back": back, "kind": kind, "about": {**(about or {}), "host": self.site}}))
        if not said or "no" in said[0]:
            raise private_line.No(said[0]["no"] if said else private_line.FAILED, said[0].get("code") if said else None)
        return said[0]["said"]

    def people_state(self):
        if self.site is None:
            return None
        if not self.session:
            return {"email": None, "offers": True, "systems": True}
        me = self.ask("GET", "/me")[1]
        name = me["name"]
        return {"email": me["email"], "name": name, "shown": me["shown"], "address": name and f"{self.site.removeprefix('http://')}/@{name}", "page": name and f"{self.site}/@{name}", "offers": True, "systems": True}

    def people_ask(self, kind, about):
        """The app asks in its modal first. Here the yes is taken for granted, to see what comes after it."""
        me, said = self.people_state(), []
        for step in ({"what": "look", "kind": kind, "about": {**about, "host": self.site, "shown": me["shown"] or me["name"], "page": me["address"]}}, {"what": "do", "act": "yes", "words": {}}):
            back = f"look{time.time_ns()}"
            self.waits[back] = answer = []
            self.line().answer(json.dumps({**step, "back": back, **({"ticket": said[0]["ticket"]} if said else {})}))
            said = answer
            if not said or "no" in said[0]:
                raise private_line.No(said[0]["no"] if said else private_line.FAILED, said[0].get("code") if said else "other")
            if said[0].get("shows"):
                print(json.dumps({key: said[0]["shows"].get(key) for key in ("title", "before")}, ensure_ascii=False), flush=True)

    def people_say(self, **news):
        return self.ask("PATCH", "/me", {key: said for key, said in news.items() if said is not None})[1]

    def people_sign_out(self, everywhere=False):
        self.session = None

    def on_hand_connect(self):
        parts("on")

    def on_hand_disconnect(self):
        parts("off")

    def on_hand_keep(self, about):
        serve.PRIVATE_NOW["on_hand_did"]({**about, "did": "kept", "more": serve.PRIVATE_NOW["on_hand_parts"](about)["parts"]})

    def on_hand_take_off(self, about):
        """The app asks in its modal first. Here the yes is taken for granted, to see what comes after it."""
        serve.PRIVATE_NOW["on_hand_did"]({**about, "did": "built", "more": "a-change"})

    def on_hand_undo(self, about):
        serve.PRIVATE_NOW["on_hand_did"]({**about, "did": "undone", "more": None})

    def on_hand_bring(self):
        serve.PRIVATE_NOW["on_hand_sent"]({"url": "https://partstash.com/from-nurb"})

    def serve_info(self, asked=False):
        return {"url": self.page, "port": self.port, "pid": os.getpid(), "token": ""}

    def about_info(self):
        return {"appVersion": serve.__version__, "nurbVersion": serve.__version__, "occtVersion": None, "osVersion": "npm run look", "arch": "aarch64"}

    def platform_info(self):
        return {"os": "macos", "agentSandbox": "seatbelt", "workerSandbox": "seatbelt", "selfUpdates": False}

    def write_texts(self, agent, input):
        """A pretend answer, so that the screen has something to show. It costs nobody anything."""
        return {name: f"{said['title']}: what it holds, how that goes in, and which size to pick." for name, said in json.loads(input).items()}

    def invoke(self, command, args):
        if command in self.QUIET:
            return self.QUIET[command]
        if command not in ("people_now", "people_ask", "people_state", "people_say", "people_sign_out", "on_hand_connect", "on_hand_disconnect", "on_hand_keep", "on_hand_take_off", "on_hand_undo", "on_hand_bring", "serve_info", "about_info", "platform_info", "write_texts"):
            print(f"the page asked its shell for {command}, which npm run look doesn't have", file=sys.stderr, flush=True)
            raise private_line.No(f"npm run look has no {command}: that is the shell's own.")
        return getattr(self, command)(**args)

    def sign_in(self, site, email):
        self.site, self.session = site, None
        if email:
            self.ask("POST", "/sign-in/code", {"email": email})
            with urllib.request.urlopen(f"{site}/codes/{email}", timeout=10) as said:
                code = re.search(r"\d{6}", said.read().decode())[0]
            self.session = next(word for word in self.ask("POST", "/sign-in", {"email": email, "code": code})[1].values() if isinstance(word, str) and len(word) > 30)


def parts(state):
    """The pretend list of what somebody owns: "off" with nurb's offer of it, "on", "silent", "lost", or None for the nurb that people have."""
    on_hand.OPEN, on_hand.ask, on_hand.share, on_hand.welcome = state is not None, Pretend(), lambda: 100, lambda: True
    on_hand.ask.status = None if state == "silent" else 200
    serve.PRIVATE_NOW["on_hand"]({"state": "on" if state == "silent" else state or "off"})
    on_hand._write(dismissed=False)


def wanted(project):
    """The kind of board its design is for."""
    conn = db.connect()
    try:
        program = board_link.wants(conn, project)
    finally:
        conn.close()
    if program is None or program["blocked"] or board_link.on_a_line(program["board"]):
        raise private_line.No("There is no pretend board for this design: " + ("it has no program." if program is None else program["blocked"] or "its board has no drive."))
    return program["board"]


desk, shell = Desk(), Shell()


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        asked = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or "{}")
        status = 200
        try:
            match self.path:
                case "/look/board":
                    said = desk.stop() if asked.get("stop") else desk.cable(asked["cable"]) if "cable" in asked else desk.set(asked.get("project") and wanted(asked["project"]), asked.get("says", ""))
                case "/look/parts":
                    said = parts(asked["state"])
                case "/look/site":
                    said = shell.sign_in(asked["site"], asked.get("email"))
                case _:
                    shell.page = self.headers.get("Origin")
                    said = shell.invoke(self.path.rpartition("/")[2], asked)
        except private_line.No as no:
            status, said = 400, {"code": no.code, "says": str(no)} if no.code else str(no)
        out = json.dumps(said).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    def log_message(self, *_):
        pass


for name in ("ports", "mounts", "numberless"):
    setattr(board_finding, name, lambda *_, **__: [])
board_finding.mount_loaders = board_finding.mount_by_hand = lambda *_, **__: None
board_finding.boards, board_wire.Wire, board_wire.knock = desk.look, desk.wire, desk.wire
shell.port = int(sys.argv[1])
threading.Thread(target=ThreadingHTTPServer(("127.0.0.1", int(sys.argv[2])), Handler).serve_forever, daemon=True).start()
threading.Thread(target=desk.talk, daemon=True).start()
serve.main(shell.port)
