"""A thing somebody made goes on their Wi-Fi: from the app's own window onto the board, and off it again.

These are the kinds "wifi", "wifi_off" and "wifi_online" (for a test message, later) of `private_line`, and the only way to a program with private words. What a press
is for is one whole: this board, these files, whom they talk to, the thing and its list of sentences. `_exactly` gathers
it, the line compares it at the press, and `Desk.load` looks once more right before the password is written.

What was typed is handed on and not kept. The name of the network stays in memory for the next screen, and so do the names
the board hears: they are for that window alone. To try again nobody types anything: the words are on the board.
"""

import math
import re
import time

from . import board_wifi, going_online, wifi_words
from .board_copy import KEEP
from .board_finding import BOARDS, OLDEST, Trouble, called
from .private_line import FAILED, No

NUMBER = re.compile("[0-9a-f]{32}")
CHANGED = "Something has changed since you saw this. Close this and start again."


def _told(work):
    """What went wrong with the board, as the window says it."""

    def do(*given):
        try:
            return work(*given)
        except Trouble as wrong:
            raise No(wrong.plain) from None

    return do


class Typed:
    """What goes on a board besides its program, for one press. `there` is called as soon as the words are on it."""

    def __init__(self, exactly, words, stop, there):
        self.program, self.uid, self.words, self.stop, self.there = exactly["program"], exactly["uid"], words, stop, there
        self.files = exactly["beside"]
        self.project, self.thing, self.list = exactly["project"], exactly["thing"], exactly["list"]

    def told(self, program):
        """What nurb keeps about it on this computer: whose it is, and what the board may tell. Never a word of it."""
        return {**program["private"], "project": self.project, "thing": self.thing, "list": self.list, "files": sorted(program["files"])}


class Online:
    def __init__(self, desk):
        self.desk = desk
        self.tried = {}  # board number -> (the network's name, the names it heard)

    def kinds(self):
        return {"wifi": (_told(self.look), _told(self.do)), "wifi_off": (_told(self.look_off), _told(self.do_off)), "wifi_online": (_told(self.look_online), _told(self.do))}

    # ---- on it

    def _exactly(self, about):
        project, device, thing, listed = _about(about)
        program = self.desk.goes(project, device)
        private = program["private"]
        if not private:
            raise No("Its program doesn’t go online, so there is nothing to type.")
        if going_online.WIFI[0] not in private["names"]:
            raise No("Its program asks for something and never goes online, and nurb can’t ask for that yet.")
        messages = going_online.RELAY in program["talks_to"] and bool(program["tells"])
        if messages and not (thing and listed):
            raise No("Set up its messages to your phone first.")
        board = self.desk.the_one(program["board"])
        if board.mode != "python" or not board.version or board.version < OLDEST:
            raise No(f"The {called(program['board'])} needs today’s CircuitPython first. Close this and put that on it.")
        title, picture = self.desk.drawn(project, program["device"])
        return {"project": project, "device": program["device"], "uid": board.uid, "program": program, "messages": messages,
                "thing": thing if messages else None, "list": listed if messages else None, "title": title, "picture": picture, "beside": self.desk.beside(program, listed if messages else None),
                "asks": {name: program["asks"].get(name, name) for name in private["names"] if name not in (*going_online.WIFI, *going_online.THING)}}

    def look(self, about):
        until = time.monotonic() + 12
        exactly = self._exactly(about)
        # Listening for networks stops the board's program for a moment, so a press doesn't do it again.
        return (lambda: _told(self._first)(exactly, until)), exactly

    def _first(self, it, until):
        # What the board says is wrong can't be what stays on it.
        if self.desk.keeps(it) and self.desk.online(self.desk.the_one(it["program"]["board"])) not in ("wrong_password", "refused"):
            return wifi_words.again(it["title"], going_online.said(it["program"]["talks_to"]), it["messages"], it["program"]["private"]["stranger"], it["picture"])
        return self._ask(it, until=until)

    def _ask(self, it, network="", wrong=None, until=math.inf):
        heard = self.tried[it["uid"]][1] if wrong else self.desk.hears(it["project"], it["program"]["board"], it["uid"], until)
        self.tried[it["uid"]] = network, heard
        return wifi_words.ask(it["title"], going_online.said(it["program"]["talks_to"]), network, heard, it["messages"], it["program"]["private"]["stranger"], it["picture"], wrong, it["asks"])

    def do(self, it, act, words, stop, thing):
        title, picture = it["title"], it["picture"]
        network, heard = self.tried.get(it["uid"], ("", []))
        if act == "test":
            if not thing or not thing.came:
                raise No(FAILED)
            if thing.came == "quiet":
                return self._join(it, network)  # nurb.app hears from it that way, and the app tries the message once more
            return wifi_words.tested(title, thing.came, thing.phones, picture)
        if act == "another":
            return self._ask(it)
        if act == "rename":
            return wifi_words.not_heard(title, network, board=picture)
        if act == "connect":
            network = words.get("network", network)
            own = [(name, words[name]) for name in it["asks"]]
            if wrong := _wrong(network, words["password"], own):
                return self._ask(it, network, wrong) if "network" in words else wifi_words.refused(title, network, _esp(it), picture, wrong["password"])
            if it["messages"] and not (thing and thing.key):
                raise No(FAILED)
            self.tried[it["uid"]] = network, heard
            self._load(it, board_wifi.private(network, words["password"], thing if it["messages"] else None, own), stop, thing)
        elif act == "keep":
            if not self.desk.keeps(it):
                raise No(CHANGED)
            self._load(it, KEEP, stop, None)
        elif act in ("use", "look", "anyway"):
            name = wifi_words.sibling(network, heard) if act == "use" else words["network"]
            if not name:
                raise No(FAILED)
            if wrong := _wrong(name):
                return wifi_words.not_heard(title, name, board=picture, wrong=wrong["network"])
            if name != network:
                self.desk.renames(it, name)
                network = name
                self.tried[it["uid"]] = network, heard
            if act == "anyway":
                return None  # it isn't in reach here, and may be where the thing goes
        elif act != "retry":
            raise No(FAILED)
        return None if stop.is_set() else self._join(it, network)

    def _load(self, it, words, stop, thing):
        def there():
            if thing:
                thing.there = True

        self.desk.load(it["project"], "person", it["device"], Typed(it, words, stop, there))

    def _join(self, it, network):
        came, heard = self.desk.joins(it["project"], it["program"]["board"], it["uid"], it["messages"])
        if came == "missing":
            self.tried[it["uid"]] = network, heard
        title, picture = it["title"], it["picture"]
        if it.get("only_tests") and came not in ("online", "joined"):
            return wifi_words.no_reason(title, picture)  # nobody can type a new password for it now
        return {
            "online": lambda: wifi_words.online(title, it["messages"], picture),
            "joined": lambda: wifi_words.no_answer(title, picture),
            # Nothing that was typed is kept, so what else the design asks for is asked for again with the password.
            "refused": lambda: wifi_words.refused(title, network, _esp(it), picture) if network and not it["asks"] else self._ask(it, network, {"password": "This password doesn’t seem right."} if network else None),
            "missing": lambda: wifi_words.not_heard(title, network, heard, picture) if network else self._ask(it),
        }.get(came, lambda: wifi_words.no_reason(title, picture))()

    # ---- a test message, once it is online

    def look_online(self, about):
        """It is about what is on the board already, so it asks nothing of the design as it is now."""
        project, device, thing, _ = _about(about)
        program = self.desk.wanting(project, device)
        board = self.desk.the_one(program["board"])
        whose = self.desk.words_of(board) or {}
        if not thing or (whose.get("project"), whose.get("thing")) != (project, thing) or going_online.RELAY not in program["talks_to"] or not program["tells"]:
            raise No("Put its code on the board first.")
        if program["private"] and not program["blocked"] and not program["ask"]:
            exactly = self._exactly(about)
        else:
            title, picture = self.desk.drawn(project, program["device"])
            exactly = {"project": project, "device": program["device"], "uid": board.uid, "program": program, "messages": True, "thing": thing, "title": title, "picture": picture, "only_tests": True}
        return wifi_words.online(exactly["title"], True, exactly["picture"]), exactly

    # ---- and off it

    def look_off(self, about):
        project, device, thing, _ = _about(about)
        kind = self.desk.kind(project, device)
        board = self.desk.the_one(kind)
        whose = self.desk.words_of(board)
        if whose is None:
            raise No(f"There is no Wi-Fi password on this {called(kind)}.")
        mine = whose.get("project") in (None, project)
        if not mine and thing:
            raise No("The Wi-Fi on this board is there for another project. Open that one to take it off.")
        title, picture = self.desk.drawn(project, device) if mine else ("", None)
        return wifi_words.take_off(title, bool(thing), picture), {"project": project, "board": kind, "uid": board.uid, "thing": thing, "title": title, "picture": picture}

    def do_off(self, it, act, words, stop, thing):
        self.desk.takes_off(it["project"], it["board"], it["uid"])
        self.tried.pop(it["uid"], None)
        return wifi_words.is_off(it["title"], it["picture"])


def _about(about):
    """(the project, the board in its design, the thing's number, its list's), the last two when it sends messages."""
    if not isinstance(about, dict) or not isinstance(about.get("project"), str) or not isinstance(about.get("board"), str | None):
        raise No(FAILED)
    numbers = [about.get(name) or None for name in ("thing", "list")]
    if not all(one is None or isinstance(one, str) and NUMBER.fullmatch(one) for one in numbers):
        raise No(FAILED)
    return about["project"], about.get("board"), *numbers


def _wrong(network, password=None, own=()):
    """{field: what is wrong} for words that no Wi-Fi has, or None."""
    for name, words in (("network", (network, "")), *([("password", (network, password))] if password is not None else [])):
        try:
            board_wifi.private(*words)
        except ValueError as why:
            return {name: str(why)}
    return next(({name: wrong} for name, word in own if (wrong := board_wifi.fault(word))), None)


def _esp(it):
    """These say the same when the router's kind of security doesn't fit."""
    return BOARDS[it["program"]["board"]]["chip"].startswith("esp")
