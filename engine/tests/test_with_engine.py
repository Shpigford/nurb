"""A helper process ends with the engine, also while Python stands still in it."""

import os
import signal
import subprocess
import sys

import pytest

# What a long cut is to Python: a call that keeps its lock and doesn't come back.
CUT = """
import ctypes, os, sys
print(os.getpid(), *sys.argv[1:], flush=True)
ctypes.PyDLL("kernel32").Sleep(60_000) if sys.platform == "win32" else ctypes.PyDLL(None).sleep(60)
"""
ENGINE = """
import sys
from nurb import with_engine
helper = with_engine.start(sys.argv[1], "a word", stdin=-1, stdout=sys.stdout)
sys.stdin.readline()
"""


@pytest.mark.parametrize("hard", [True, False], ids=["killed", "ends"])
def test_a_helper_in_a_long_cut_ends_with_the_engine(hard):
    engine = subprocess.Popen([sys.executable, "-c", ENGINE, CUT], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    helper, *words = engine.stdout.readline().split()
    try:
        assert words == ["a", "word"] and engine.poll() is None
        if hard:
            engine.kill()
        # The helper has the same output, so this waits for the end of both.
        engine.communicate(None if hard else "\n", timeout=20)
    except BaseException:
        engine.kill()
        os.kill(int(helper), signal.SIGTERM)
        raise
