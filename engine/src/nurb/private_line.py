"""The line between the nurb app and the engine it started, for what only a person may do.

A request over HTTP doesn't show who sent it: any program on this computer can send one. This line is the engine's
standard input, so only the app that started the engine has its other end. The app asks here what a press would do, shows
exactly that in a modal that no page can read, and sends the press, with the words somebody typed there. No route, tool or page has
another way to it, and an engine that the app only found running has no line at all.

A yes is to one thing as a whole. `look` says what would happen now: the words for the modal, and everything it would
be done with. The answer carries a ticket for exactly that, which works once. When any of what it would be done with has
changed by the time of the press, nothing happens, and what is done is done with what was looked at and never with something
read anew. So whatever the modal tells of has to be in there; what only changes by itself, like a network that comes and
goes, stays out.

A press can lead to another screen, with a ticket of its own: a password that doesn't seem right is asked for again.

What takes long and needs no yes can go on behind a question that is being read. It ends with the question, whether that is
answered or closed.

Work here can need nurb.app, and only the app has the session for that. So while a request runs, `ask` sends the app a
request of its own, under the same word, and waits for what the site said.

An answer goes back over standard output, behind a word that only this one request knew, because whatever the engine
starts can write there too. What somebody typed is never in an answer, an error or a log.
"""

import contextlib
import functools
import json
import os
import pathlib
import queue
import re
import secrets
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor

ASKED = "NURB_PRIVATE_LINE"  # set by an app that holds the other end
MARK = "\x1enurb"  # begins each answer, so the app keeps it out of the log
LONGEST = 4 * 1024 * 1024  # characters of one request: what the site says comes this way too
VALID = 600  # seconds from the look to the press
PARTS = "parts"  # what the engine asks under by itself: on_hand.rs in the app has two calls for it, which only read
PATIENT = 3700  # seconds for one request to the site: a big file over a slow line. The app ends one that is stuck


FAILED = "That didn't work. Close this and try again."


class No(Exception):
    """Why it can't be done, in a sentence for the person. Never with anything they typed in it. `code` is for the app's page,
    which has a card of its own for some."""

    def __init__(self, says, code=None):
        super().__init__(says)
        self.code = code


_asking = threading.local()


def ask(method, path, body=None, key=None):
    """(status, answer) of the site for a request the app makes with its session. `body` is bytes, or a dict to send as JSON,
    and `key` goes along as the Idempotency-Key. OSError when no answer came: nobody knows then what happened."""
    line, back = _asking.on
    return line._ask(back, method, path, body, key)


@contextlib.contextmanager
def hands(many=8, far=None):
    """`do(work, *args)` for work beside this thread, all for the request that it runs. It gives a future. What waits when this ends in
    an error never begins."""
    on, pool = getattr(_asking, "on", None), ThreadPoolExecutor(many)

    def one(work, *args):
        _asking.on, _asking.far = on, far
        return work(*args)

    try:
        yield functools.partial(pool.submit, one)
        pool.shutdown()
    finally:
        pool.shutdown(cancel_futures=True)


def together(work, each, far=None):
    """`work` done with every one of `each`, eight at a time, all for the request that this thread runs. The first error ends it,
    once what is on its way has come back. `far` tells the app of a project's files how much of it was there before, of how much, or with
    {"modal": False} that they don't belong to the question in the modal and go on when it closes."""
    with hands(far=far) as do:
        return [one.result() for one in [do(work, it) for it in each]]


def take():
    """The line, as a file of its own, or None without one. Called before the engine starts anything: whatever it starts
    gets its standard input, and from here on that is empty."""
    if os.environ.pop(ASKED, None) != "1":
        return None
    line, nothing = os.dup(0), os.open(os.devnull, os.O_RDONLY)  # the copy is closed to anything started later
    os.dup2(nothing, 0)
    os.close(nothing)
    return line


class Thing:
    """What lets a thing send its owner messages, made by the app for this one press. As private as what somebody types. Whoever
    puts it on the board sets `there` once it is, and the answer says so, also when something else went wrong after that.
    With "Send a test message" it has no key: the app has sent that itself, and `came` and `phones` are for `wifi_words.tested`."""

    def __init__(self, key=None, room=None, came=None, phones=0):
        self.key, self.room, self.there, self.came, self.phones = key, room, False, came, phones


class Line:
    """`kinds` is what the app may ask for: {kind: (look, do)}. `look(about)` gives (what the modal shows, or a function
    that finds it out when that takes a while and a press needn't do it again, all that it would be done with), and `do(that, act, words, stop, thing)` does it, with a Thing or None. `act` is the button's, `stop` is an event for somebody who doesn't want
    to wait any longer. It may take minutes, and returns what the modal shows next, or None to close it. A third one is
    `behind(that, stop)`, for what goes on while the question is read. `do` may come before it is through, with the same `stop`."""

    def __init__(self, kinds, write=None, now=None):
        """`now` is what the app may have done or told without the modal, {kind: do(about)}: nothing in it makes anything public."""
        self.kinds, self.now, self.write = kinds, now or {}, write or _write
        self.asked = {}
        self.tickets, self.running, self.lock = {}, {}, threading.Lock()

    def listen(self, line, ended=lambda: None):
        """Hear requests until the app is gone, and then call `ended`. Each is answered on its own, so a long one holds up nothing."""

        def hear():
            with os.fdopen(line, encoding="utf-8", errors="replace", newline="\n") as heard:
                while request := heard.readline(LONGEST):
                    if not request.endswith("\n"):
                        break  # too long, or cut off as the app went: what follows can't be told apart
                    threading.Thread(target=self.answer, args=(request,), name="nurb-private", daemon=True).start()
            ended()

        threading.Thread(target=hear, name="nurb-private-line", daemon=True).start()

    def answer(self, request):
        try:
            asked = json.loads(request)
            if asked["what"] == "answer":  # what the site said to an `ask`
                with self.lock:
                    waits = self.asked.get(asked["n"])
                return waits.put(asked) if waits else None
            back, what = asked["back"], {"look": self._look, "do": self._do, "behind": self._behind, "stop": self._stop, "now": self._now}[asked["what"]]
            if not (isinstance(back, str) and back.isalnum()):
                return
        except (ValueError, KeyError, TypeError, RecursionError):
            return  # nobody to answer
        asked["thing"] = thing = _thing(asked.get("thing")) or _tested(asked.get("tested"))
        _asking.on = self, back
        try:
            said = what(asked)
        except No as why:
            said = {"no": str(why), **({"code": why.code} if why.code else {})}
            if any(word in said["no"] for word in _typed(asked)):  # whoever wrote that sentence forgot the rule
                said = {"no": FAILED}
        except Exception as wrong:  # its words can hold what somebody typed
            print(f"private line: {asked['what']} failed: {type(wrong).__name__}", file=sys.stderr, flush=True)
            said = {"no": FAILED}
        if thing and thing.key:
            said["key"] = thing.there
        self.write(f"{MARK} {back} {json.dumps(said)}\n")

    def parts(self, method, path, body=None):
        """(status, answer) of the app that lists what somebody owns, whenever nurb needs it. OSError without one."""
        return self._ask(PARTS, method, path, body, None, patient=40)

    def _ask(self, back, method, path, body, key, patient=PATIENT):
        n, waits = secrets.token_hex(8), queue.Queue()
        with self.lock:
            self.asked[n] = waits
        # A file can have 90 MB, so it goes by its name, in a folder that only this account can open.
        with tempfile.TemporaryDirectory(prefix="nurb-send-") if isinstance(body, bytes) else contextlib.nullcontext() as folder:
            sends = {"method": method, "path": path, "key": key}
            if folder:
                (file := pathlib.Path(folder) / "body").write_bytes(body)
                sends |= {"file": str(file), "far": getattr(_asking, "far", None)}
            elif body is not None:
                sends["json"] = body
            try:
                self.write(f"{MARK} {back} {json.dumps({'ask': sends, 'n': n})}\n")
                said = waits.get(timeout=patient)
            except queue.Empty:
                raise OSError("no answer") from None
            finally:
                with self.lock:
                    del self.asked[n]
        if not isinstance(said.get("status"), int) or not isinstance(said.get("answer"), dict):
            raise OSError("no answer")
        return said["status"], said["answer"]

    def _now(self, asked):
        if asked.get("kind") not in self.now:
            raise No("This nurb can't do that yet. Restart nurb and try again.")
        return {"said": self.now[asked["kind"]](asked.get("about"))}

    def _look(self, asked):
        kind, about = asked.get("kind"), asked.get("about")
        if not isinstance(kind, str) or kind not in self.kinds:
            raise No("This nurb can't do that yet. Restart nurb and try again.")
        shows, exactly = self.kinds[kind][0](about)
        return self._shown(kind, about, shows, exactly)

    def _shown(self, kind, about, shows, exactly):
        shows = shows() if callable(shows) else shows
        ticket, now = secrets.token_hex(16), time.monotonic()
        with self.lock:
            self.tickets = {t: one for t, one in self.tickets.items() if one[4] > now}
            self.tickets[ticket] = kind, about, shows, exactly, now + VALID, threading.Event()
        return {"shows": shows, "ticket": ticket}

    def _do(self, asked):
        with self.lock:
            kind, about, shows, exactly, until, stop = self.tickets.pop(ticket := asked.get("ticket"), (None, None, None, None, 0, threading.Event()))
            self.running[ticket] = stop
        try:
            return self._pressed(asked, kind, about, shows, exactly, until, stop)
        finally:
            stop.set()  # nobody reads that question any more
            with self.lock:
                self.running.pop(ticket, None)

    def _pressed(self, asked, kind, about, shows, exactly, until, stop):
        if time.monotonic() > until:
            raise No("This took too long. Start again.")
        look, do = self.kinds[kind][:2]
        button = next((one for one in shows["buttons"] if one["act"] == asked.get("act")), None)
        if button is None:
            raise No(FAILED)
        if look(about)[1] != exactly:
            raise No("Something has changed since you saw this. Close this and start again.")
        words, wanted = asked.get("words"), {field["name"] for field in shows.get("fields", ())}
        may_be_empty = {field["name"] for field in shows.get("fields", ()) if field.get("optional")}
        if not isinstance(words, dict) or set(words) != wanted or not all(isinstance(word, str) and (word or button.get("empty") or name in may_be_empty) for name, word in words.items()):
            raise No("Something is still empty.")
        then = do(exactly, button["act"], words, stop, asked["thing"])
        return {"done": True} if then is None else self._shown(kind, about, then, exactly)

    def _behind(self, asked):
        with self.lock:
            kind, _, _, exactly, _, stop = self.tickets.get(asked.get("ticket"), (None,) * 6)
        behind = self.kinds[kind][2:] if kind else ()
        for work in behind:
            work(exactly, stop)
        return {"done": True}

    def _stop(self, asked):
        """The modal is closed, with a press on its way or without one."""
        with self.lock:
            one = self.tickets.pop(asked.get("ticket"), None)
            stop = one[-1] if one else self.running.get(asked.get("ticket"))
        if stop:
            stop.set()
        return {"done": True}


def _typed(asked):
    words, thing = asked.get("words"), asked.get("thing")
    return [*([word for word in words.values() if isinstance(word, str) and word] if isinstance(words, dict) else []), *([thing.key, thing.room] if thing and thing.key else [])]


def _thing(it):
    """Anything but a key and a room as the app makes them is none."""
    if isinstance(it, dict) and all(isinstance(it.get(k), str) and re.fullmatch(form, it[k]) for k, form in (("key", r"[A-Za-z0-9_-]{43}"), ("room", "[0-9a-f]{64}"))):
        return Thing(it["key"], it["room"])
    return None


def _tested(it):
    """What came of a test message: "sent" to so many phones, "nobody", "quiet" or "failed"."""
    if isinstance(it, dict) and it.get("came") in ("sent", "nobody", "quiet", "failed") and type(it.get("phones")) is int:
        return Thing(came=it["came"], phones=it["phones"])
    return None


def _write(said):
    """In one piece, and on a line of its own also behind something half written."""
    sys.stdout.flush()
    data = f"\n{said}".encode()
    while data:
        data = data[os.write(1, data):]
