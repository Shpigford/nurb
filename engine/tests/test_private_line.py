"""The line to the app: a yes is to what was shown, once, and nobody the engine starts hears it or can speak for it."""

import json
import os
import pathlib
import subprocess
import sys
import threading
import time

import pytest

from nurb import private_line, serve

HERE = pathlib.Path(private_line.__file__).parent


@pytest.fixture
def line():
    """A line whose one question can change under it, and what was done."""
    said, done, files, now = [], [], {"code.py": "beep"}, {"title": "Put it on?", "fields": [{"name": "WIFI", "label": "Password"}], "buttons": [{"act": "leave", "empty": True}, {"act": "go"}]}
    it = private_line.Line({"load": (lambda about: ({**now, "about": about}, dict(files)), lambda exactly, act, words, stop, thing: done.append((exactly, words)))}, write=said.append)

    def ask(**request):
        it.answer(json.dumps({"back": "abc", "act": "go", **request}))
        mark, back, answer = said.pop().split(" ", 2)
        assert (mark, back) == (private_line.MARK, "abc") and answer.endswith("\n") and "\n" not in answer[:-1]
        return json.loads(answer)

    ask.now, ask.files, ask.done, ask.line, ask.said = now, files, done, it, said
    return ask


def test_a_yes_is_to_what_was_shown_and_works_once(line):
    seen = line(what="look", kind="load", about="freezer")
    assert seen["shows"]["title"] == "Put it on?" and line.done == []
    assert line(what="do", ticket=seen["ticket"], words={"WIFI": "horse"}) == {"done": True}
    assert line.done == [({"code.py": "beep"}, {"WIFI": "horse"})]
    assert "Start again" in line(what="do", ticket=seen["ticket"], words={"WIFI": "horse"})["no"]
    seen = line(what="look", kind="load", about="freezer")
    line.now["title"] = "Put it on? It hears another network now"
    assert "beep" not in json.dumps(seen)
    line.files["code.py"] = "send it away"
    assert "changed" in line(what="do", ticket=seen["ticket"], words={"WIFI": "horse"})["no"]
    assert len(line.done) == 1


def test_a_yes_doesnt_last(line, monkeypatch):
    seen = line(what="look", kind="load", about=1)
    monkeypatch.setattr(private_line.time, "monotonic", lambda now=private_line.time.monotonic: now() + private_line.VALID + 1)
    assert "too long" in line(what="do", ticket=seen["ticket"], words={"WIFI": "horse"})["no"] and line.done == []


@pytest.mark.parametrize("words", [None, {}, {"WIFI": ""}, {"WIFI": 5}, {"WIFI": "a", "MORE": "b"}, ["WIFI"]])
def test_only_the_words_that_were_asked_for(line, words):
    seen = line(what="look", kind="load", about=1)
    assert "empty" in line(what="do", ticket=seen["ticket"], words=words)["no"] and line.done == []


def test_what_was_typed_is_in_no_answer_and_no_log(line, capfd):
    def fails(exactly, act, words, stop, thing):
        raise ValueError(f"could not use {words}")

    line.line.kinds["load"] = line.line.kinds["load"][0], fails
    seen = line(what="look", kind="load", about=1)
    assert line(what="do", ticket=seen["ticket"], words={"WIFI": "s3cret"}) == {"no": "That didn't work. Close this and try again."}
    line.line.kinds["load"] = line.line.kinds["load"][0], lambda exactly, act, words, stop, thing: (_ for _ in ()).throw(private_line.No(f"{words['WIFI']} is wrong"))
    seen = line(what="look", kind="load", about=1)
    assert "s3cret" not in line(what="do", ticket=seen["ticket"], words={"WIFI": "s3cret"})["no"]
    heard = capfd.readouterr()
    assert "ValueError" in heard.err and "s3cret" not in heard.out + heard.err


@pytest.mark.parametrize("request_", ["", "[]", "5", "{", '{"what": "look"}', '{"what": "no", "back": "abc"}', '{"what": "look", "back": "a b"}', '{"what": ["look"], "back": "abc"}', "[" * 100_000], ids=range(9))  # Windows takes no name as long as the last
def test_nonsense_is_not_answered(line, request_):
    line.line.answer(request_)
    assert line.said == []


def test_a_kind_nobody_offers_is_refused(line):
    assert "can't do that yet" in line(what="look", kind="other", about=1)["no"] and "can't" in line(what="look", kind=["load"], about=1)["no"]
    assert set(serve.PRIVATE) <= {"wifi", "wifi_off", "wifi_online", "publish", "take-down", "publish-system", "take-down-system", "made"}


def test_several_requests_go_at_once_for_the_one_that_runs(monkeypatch):
    here, meet = object(), threading.Barrier(8, timeout=10)
    monkeypatch.setattr(private_line._asking, "on", here, raising=False)

    def work(one):
        meet.wait()  # only when eight are at it together
        return one, private_line._asking.on is here

    assert private_line.together(work, range(8)) == [(one, True) for one in range(8)]
    begun = []

    def breaks(one):
        begun.append(one)
        raise OSError("no answer")

    with pytest.raises(OSError):
        private_line.together(breaks, range(100))
    assert len(begun) < 100


def test_what_takes_a_while_to_find_out_is_found_out_once(line):
    looked = []
    line.line.kinds["slow"] = lambda about: (lambda: looked.append(1) or {"title": "Heard", "buttons": [{"act": "go"}]}, "this"), lambda *given: None
    seen = line(what="look", kind="slow", about=1)
    assert seen["shows"]["title"] == "Heard" and line(what="do", ticket=seen["ticket"], act="go", words={}) == {"done": True} and looked == [1]


CHILD = "import sys; print('heard', repr(sys.stdin.read()))"


def test_what_the_engine_starts_gets_an_empty_input():
    """On Windows as well, where a program inherits differently."""
    code = f"""import os, subprocess, sys; sys.path.insert(0, {str(HERE)!r}); import private_line
line = private_line.take()
assert private_line.ASKED not in os.environ and not os.get_inheritable(line)
subprocess.run([sys.executable, "-c", {CHILD!r}], timeout=30)
subprocess.run([sys.executable, "-c", {CHILD!r}], timeout=30, close_fds=False)
with os.fdopen(line) as kept: print("kept", kept.readline())"""
    ran = subprocess.run([sys.executable, "-c", code], input="for the engine\n", capture_output=True, text=True, timeout=90, env={**os.environ, private_line.ASKED: "1"})
    assert ran.stdout.split("\n")[:3] == ["heard ''", "heard ''", "kept for the engine"], ran.stdout + ran.stderr


def test_without_an_app_the_input_stays_as_it_is(monkeypatch):
    monkeypatch.delenv(private_line.ASKED, raising=False)
    assert private_line.take() is None


def test_a_press_can_lead_to_another_screen_with_a_ticket_of_its_own(line):
    looks, pressed = line.line.kinds["load"][0], []
    again = {"title": "That doesn't seem right", "fields": [{"name": "WIFI", "label": "Password"}], "buttons": [{"act": "look", "empty": True}, {"act": "retry"}]}

    def do(exactly, act, words, stop, thing):
        pressed.append((act, words["WIFI"]))
        return None if words["WIFI"] == "right" else again

    line.line.kinds["load"] = looks, do
    first = line(what="look", kind="load", about=1)
    second = line(what="do", ticket=first["ticket"], words={"WIFI": "wrong"})
    assert second["shows"] == again and second["ticket"] != first["ticket"] and "wrong" not in json.dumps(second)
    assert "no" in line(what="do", ticket=second["ticket"], act="go", words={"WIFI": "right"}), "only a button that is there"
    third = line(what="do", ticket=line(what="look", kind="load", about=1)["ticket"], words={"WIFI": "wrong"})
    fourth = line(what="do", ticket=third["ticket"], act="look", words={"WIFI": ""})
    assert "shows" in fourth and line(what="do", ticket=fourth["ticket"], act="retry", words={"WIFI": "right"}) == {"done": True}
    assert pressed == [("go", "wrong"), ("go", "wrong"), ("look", ""), ("retry", "right")]


def test_somebody_can_stop_it(line):
    started = threading.Event()

    def waits(exactly, act, words, stop, thing):
        started.set()
        assert stop.wait(20)

    line.line.kinds["load"] = line.line.kinds["load"][0], waits
    seen = line(what="look", kind="load", about=1)
    going = threading.Thread(target=line.line.answer, args=(json.dumps({"back": "x", "what": "do", "act": "go", "ticket": seen["ticket"], "words": {"WIFI": "a"}}),))
    going.start()
    assert started.wait(20)
    line.line.answer(json.dumps({"back": "y", "what": "stop", "ticket": seen["ticket"]}))
    going.join(20)
    assert len(line.said) == 2 and line.line.running == {} and line(what="stop", ticket="none") == {"done": True}


KEY, ROOM = "k" * 43, "ab" * 32


def test_the_key_for_messages_is_handed_on_and_the_answer_says_whether_it_is_there(line):
    looks, got = line.line.kinds["load"][0], []

    def do(exactly, act, words, stop, thing):
        got.append(thing and (thing.key, thing.room))
        if words["WIFI"] == "early":
            raise private_line.No("The board went away.")
        if thing:
            thing.there = True
        if words["WIFI"] == "leaks":
            raise private_line.No(f"wrong key {thing.key}")

    line.line.kinds["load"] = looks, do
    press = lambda word, thing: line(what="do", ticket=line(what="look", kind="load", about=1)["ticket"], words={"WIFI": word}, thing=thing)  # noqa: E731
    assert press("a", {"key": KEY, "room": ROOM}) == {"done": True, "key": True} and got == [(KEY, ROOM)]
    assert press("early", {"key": KEY, "room": ROOM}) == {"no": "The board went away.", "key": False}
    late = press("leaks", {"key": KEY, "room": ROOM})
    assert late["key"] is True and KEY not in json.dumps(late)
    for none in (None, {}, {"key": KEY}, {"key": "short", "room": ROOM}, {"key": KEY + "\n", "room": ROOM}, [KEY, ROOM]):
        assert press("a", none) == {"done": True} and got[-1] is None


def test_what_came_of_a_test_message_is_handed_on_without_a_key(line):
    got = []
    line.line.kinds["load"] = line.line.kinds["load"][0], lambda exactly, act, words, stop, thing: got.append(thing and (thing.key, thing.came, thing.phones))
    for tested in ({"came": "sent", "phones": 2}, {"came": "else", "phones": 0}, {"came": "sent"}, "sent"):
        assert line(what="do", ticket=line(what="look", kind="load", about=1)["ticket"], words={"WIFI": "a"}, tested=tested) == {"done": True}
    assert got == [(None, "sent", 2), None, None, None]


APP = """
import os, subprocess, sys, time
engine = subprocess.Popen([sys.executable, "-m", "nurb.serve"], stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, env={**os.environ, "NURB_PRIVATE_LINE": "1", "NURB_APP_PID": str(os.getpid())})
print(engine.pid, flush=True)
sys.stdin.readline()
engine.stdin.write(b'{"cut off')
engine.stdin.close()
print("closed", flush=True)
time.sleep(120)
"""


@pytest.mark.skipif(sys.platform == "win32", reason="Windows ends the engine with the app by itself")
def test_an_engine_ends_when_its_app_is_gone_and_not_before(tmp_path):
    state = tmp_path / "home/serve.json"
    app = subprocess.Popen([sys.executable, "-c", APP], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env={**os.environ, "NURB_HOME": str(tmp_path / "home"), "XDG_CONFIG_HOME": str(tmp_path / "config")})
    engine = int(app.stdout.readline())

    def until(there, seconds=60):
        end = time.monotonic() + seconds
        while there() is False and time.monotonic() < end:
            time.sleep(0.1)
        return there()

    def runs():
        try:
            os.kill(engine, 0)
            return True
        except ProcessLookupError:
            return False

    try:
        assert until(state.exists)
        app.stdin.write("\n")
        app.stdin.flush()
        assert app.stdout.readline() == "closed\n"
        time.sleep(3)
        assert runs() and state.exists(), "the line alone says nothing while the app is there"
        app.kill()
        app.wait()
        assert until(lambda: not runs(), 30) and not state.exists(), "it left as it does when the app quits"
    finally:
        app.kill()
        if runs():
            os.kill(engine, 9)
