"""What boards say, cut at every possible place."""

import pytest

from nurb.board_listen import Listener, plain


def heard(text):
    data, first = text.encode(), None
    for cut in range(len(data) + 1):
        ear = Listener()
        got = ear.feed(data[:cut]) + ear.feed(data[cut:])
        first = got if first is None else first
        assert got == first, cut
    return first


def test_a_start_with_its_title_and_its_values():
    said = "\x1b[2K\x1b[0Gcode.py output:\r\n\x1b]0;🐍code.py | 11.0.1\x1b\\nurb soil=2.31 state=stopped: is the glass empty?\r\nhello\r\n\r\nCode done running.\r\n"
    assert heard(said) == [
        {"is": "started", "file": "code.py"},
        {"is": "values", "values": {"soil": "2.31", "state": "stopped: is the glass empty?"}},
        {"is": "said", "line": "hello"},
        {"is": "ended"},
    ]


def test_an_error_names_the_persons_own_line():
    error, = heard('Traceback (most recent call last):\r\n  File "code.py", line 194, in <module>\r\n  File "code.py", line 151, in run\r\n  File "/lib/neopixel.py", line 9, in show\r\nTypeError: unexpected keyword\r\n')
    assert error["at"] == {"file": "code.py", "line": 151, "in": "run"} and error["kind"] == "TypeError"
    assert plain(error, "CLUE") == "The program on the CLUE stopped in line 151 of code."
    syntax, = heard('Traceback (most recent call last):\r\n  File "code.py", line 4\r\nSyntaxError: invalid syntax\r\n')
    assert syntax["at"]["line"] == 4
    assert heard('Traceback (most recent call last):\r\n  File "code.py", line 1, in <module>\r\nKeyboardInterrupt: \r\n') == [{"is": "stopped"}]


@pytest.mark.parametrize("line, why", [
    ("Power dipped. Make sure you are providing enough power.", "power"),
    ("You pressed the reset button during boot.", "button"),
    ("You pressed the BOOT button at start up", "button"),
    ("Internal watchdog timer expired.", "hang"),
    ("CircuitPython core code crashed hard. Whoops!\r\nHard fault: memory access or instruction error.", "crash"),
])
def test_safe_mode(line, why):
    event, = heard(f"Auto-reload is off.\r\nRunning in safe mode! Not running saved code.\r\n\r\nYou are in safe mode because:\r\n{line}\r\n")
    assert event["is"] == "safe_mode" and event["why"] == why
    assert "CLUE" in plain(event, "CLUE")


def test_a_board_can_fill_no_memory_and_broken_text_is_read():
    ear = Listener()
    for _ in range(50):
        ear.feed(b"x" * 100_000)
        ear.feed(b"\x1b]0;" + b"y" * 100_000)
    assert len(ear.rest) <= 4000
    assert Listener().feed(b"\xff\xfe\r\n")[0]["is"] == "said"
    ear = Listener()
    ear.feed(b"Traceback (most recent call last):\r\n" + b'  File "a.py", line 1, in f\r\n' * 5000)
    assert len(ear.trace) <= 20


def test_a_line_is_heard_as_soon_as_it_is_whole():
    assert Listener().feed(b"\x1b[0mhello\r\nwor") == [{"is": "said", "line": "hello"}]


def test_which_version_runs_and_where_its_own_files_are():
    assert heard("\x1b]0;🐍code.py | 11.0.1\x1b\\nurb rev=1a2b3c4d\r\n") == [{"is": "running", "rev": "1a2b3c4d"}]
    assert heard("\x1b[32mnurb soil=2.31 state=dry\x1b[0m\r\n") == [{"is": "values", "values": {"soil": "2.31", "state": "dry"}}]
    error, = heard('Traceback (most recent call last):\r\n  File "code.py", line 5, in <module>\r\n  File "/nurb_1a2b3c4d/thirsty.py", line 151, in run\r\nNameError: x\r\n')
    assert error["at"] == {"file": "thirsty.py", "line": 151, "in": "run"}
