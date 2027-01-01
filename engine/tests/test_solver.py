"""SciPy's solver from threads that end, as the serve calls it. On Windows that ended the whole process, so it runs in one of its own."""

import subprocess
import sys

import pytest

CODE = """
import sys, threading
from scipy.optimize import linprog
from nurb import sheets
solve = linprog if sys.argv[1] == "bare" else sheets._solved
def work():
    answer = solve([0.0, 1.0], A_ub=[[1.0, -1.0], [-1.0, -1.0]], b_ub=[-1.0, -1.0], bounds=[(None, None), (0, None)])
    assert abs(answer.x[1] - 1) < 1e-9
for _ in range(int(sys.argv[2])):
    threads = [threading.Thread(target=work) for _ in range(4)]
    [t.start() for t in threads]
    [t.join() for t in threads]
print("alive")
"""


@pytest.mark.skipif(sys.platform != "win32", reason="Windows' own")
def test_the_solver_outlives_the_threads_that_ask_it():
    done = subprocess.run([sys.executable, "-c", CODE, "nurb", "500"], capture_output=True, text=True, timeout=120)
    assert done.stdout.strip() == "alive", (done.returncode, done.stderr[-500:])


def test_what_is_wrong_with_a_question_is_heard():
    from nurb import sheets

    with pytest.raises(ValueError):
        sheets._solved([1.0], A_ub=[[1.0, 2.0]], b_ub=[1.0])
