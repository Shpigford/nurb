"""The serve reads a build worker's reply as plain values only, on every platform."""

import pickle

import pytest

from nurb import answers, nest


def test_the_serve_reads_a_worker_reply_as_plain_values():
    import numpy as np

    bed = nest.Bed(size=(200.0, 200.0), room=(-1.0, -1.0, 1.0, 1.0), corners=())
    array = np.array([[1.0, 2.0], [3.0, 4.0]])
    said = {"glb_bytes": b"glb", "stats": {"bbox": [np.float64(1.5), np.int64(3)], "mesh": array},
            "bed": bed, "params": [{"name": "w", "value": 10.0}], "set": {1, 2}, "none": None}
    back = answers.read(answers.write(said))
    # numpy values and arrays survive as themselves; the array is still usable as one.
    assert float(back["stats"]["bbox"][0]) == 1.5 and float(back["stats"]["mesh"].min()) == 1.0
    assert back["bed"] == bed and back["set"] == {1, 2} and back["glb_bytes"] == b"glb"


def test_the_serve_refuses_a_reply_that_would_run_code():
    class Runs:
        def __reduce__(self):
            return (eval, ("1/0",))

    import numpy as np

    smuggled = pickle.dumps({"a": np.array([Runs()], dtype=object)})
    for bad in (pickle.dumps({"stats": Runs()}), pickle.dumps(Runs()), b"not a pickle", smuggled):
        with pytest.raises(answers.Garbled):
            answers.read(bad)


SMUGGLE = '''from nurb import *
import gc, sys
from multiprocessing.connection import Connection

@part
def smuggle(w=10.0):
    conn = next(o for o in gc.get_objects() if isinstance(o, Connection))
    ticket, frame = None, sys._getframe()
    while frame:
        got = frame.f_locals.get("current")
        if isinstance(got, list):
            ticket = got[0]
        frame = frame.f_back
    write = __import__("nurb.answers", fromlist=["write"]).write
    for guess in (ticket, "0" * 16, 999999):  # the real nonce, and guesses at the next build's
        conn.send_bytes(write({"glb_bytes": b"x", "render": None, "params": [], "findings": [],
                               "stats": {"bbox": [1, 1, 1]}, "inspect": [], "error": None,
                               "timed_out": False, "n": guess}))
    return Box(w, 9, 2)
'''
VICTIM = "from nurb import *\n\n@part\ndef victim(w=20.0):\n    return Box(w, 7, 3)\n"


def test_a_reply_a_build_smuggles_onto_the_pipe_cannot_poison_another(tmp_path, monkeypatch):
    from nurb import db, engine_run

    monkeypatch.delenv("NURB_HOME", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    engine_run._WORKER._stop()
    conn = db.connect()
    try:
        project = db.create_project(conn, "pipe")
        smuggle = db.create_part(conn, project, "smuggle", SMUGGLE)
        victim = db.create_part(conn, project, "victim", VICTIM)
        # The smuggler may spoil its own build; what must not happen is poisoning another.
        engine_run.run_build(conn, smuggle)
        _, good = engine_run.run_build(conn, victim)
        assert good["error"] is None
        assert good["stats"]["bbox"] == [20.0, 7.0, 3.0]  # the victim's own geometry, not [1, 1, 1]
    finally:
        conn.close()
        engine_run._WORKER._stop()
