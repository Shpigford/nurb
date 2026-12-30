"""nurb's ready piece for the internet, against a pretend network that does everything wrong, in Python and in CircuitPython."""

import os
import pathlib
import re
import subprocess
import sys

import pytest

import nurb
from nurb import going_online, own_pieces, programs
from nurb.board_listen import Listener

PIECE = pathlib.Path(nurb.__file__).parent / "ready" / "online"
SOURCE = (PIECE / "online.py").read_text(encoding="utf-8")
WARM = going_online.sentences("the freezer alarm", {"too_warm": "The freezer is getting warm."})
RUNNER = pathlib.Path(__file__).with_name("online_on_a_board.py")
CASES = ["sends", "silent", "wrong_password", "not_found", "no_wifi", "short_password", "certificate", "no_answer", "letters", "endless", "nonsense", "cut_off", "too_often", "unknown", "no_dog", "get", "get_a_town", "get_day", "get_big", "get_many", "a_dead_address", "broken_sensor", "not_so", "enough_for_today", "server_trouble", "left_open", "slow_names", "calm", "get_calm", "taken_off"]


@pytest.mark.parametrize("interpreter", ["python", "circuitpython"])
@pytest.mark.parametrize("case", CASES)
def test_the_program_goes_on_whatever_the_network_does(case, interpreter):
    python = sys.executable if interpreter == "python" else os.environ.get("NURB_CIRCUITPYTHON")
    if not python:
        pytest.skip("NURB_CIRCUITPYTHON doesn't name CircuitPython's interpreter")
    ran = subprocess.run([python, *(["-B"] if interpreter == "python" else []), str(RUNNER), str(PIECE), case], capture_output=True, text=True, timeout=60)
    assert ran.stdout == "good\n", ran.stdout[-1500:] + ran.stderr[-1500:]


def test_every_case_is_run():
    cases = set(re.findall(r"^def (\w+)\(\):$", RUNNER.read_text(encoding="utf-8"), re.M)) - {"bodies"}
    assert cases == set(CASES)


def test_the_rules_know_this_piece_and_no_other(monkeypatch):
    assert own_pieces.mark(SOURCE) in going_online.PIECES, "it changed: add its new mark to PIECES, and take none away"
    monkeypatch.setattr(going_online, "OPEN", True)
    program = 'import online\nwhile True:\n    online.fine()\n    online.tell("too_warm")\n    online.step()\n'
    assert programs.check("one", {"one": program, "online": SOURCE}, None, "raspberry_pi_pico_w", [going_online.RELAY], True, WARM) == []


def test_nurb_hears_how_it_goes_and_the_values_stay():
    ear = Listener()
    assert ear.feed(b"nurb online yes\r\nnurb online wrong_password\r\nnurb online now\r\n") == [{"is": "online", "how": "yes"}, {"is": "online", "how": "wrong_password"}, {"is": "said", "line": "nurb online now"}]


def test_the_list_beside_the_program():
    text = going_online.list_py("ab" * 16, going_online.sentences("the freezer alarm", {"too_warm": "The freezer is warm.", "wire_loose?": "A wire came loose."}))
    space = {}
    exec(text, space)
    assert space["LIST"] == "ab" * 16 and space["MOVES"] is True and space["SAYS"] == ("too warm", "wire loose") and "freezer" not in text
    with pytest.raises(ValueError):
        going_online.list_py("nonsense", WARM)


def test_nobody_hears_of_it_while_it_is_closed(monkeypatch):
    from nurb import guide, mcp_server

    monkeypatch.setattr(going_online, "OPEN", False)
    assert "electronics-online" not in guide.topics()
    with pytest.raises(mcp_server.Refused, match="no ready program online") as wrong:
        mcp_server._ready(None, None, "online")
    assert "online" not in str(wrong.value).split("It has")[1]
    monkeypatch.setattr(going_online, "OPEN", True)
    assert "online.step()" in guide.topic_text("electronics-online") and len(guide.topic_text("electronics-online")) < 6000


def test_what_the_guide_shows_passes_the_rules(monkeypatch):
    monkeypatch.setattr(going_online, "OPEN", True)
    text = (PIECE.parents[1] / "topics" / "electronics-online.md").read_text(encoding="utf-8")
    program = re.search(r"```python\n(.*?)```", text, re.S)[1]
    assert programs.check("one", {"one": program, "online": SOURCE}, None, "raspberry_pi_pico_w", [going_online.RELAY], tells=WARM) == []
