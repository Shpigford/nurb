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


class _FakeConnection:
    """Replays fixed frames to the serve's read loop, so reply-matching can be checked
    without a real build. It captures the request so the matching reply echoes its token."""

    def __init__(self):
        self.frames, self.request = [], None

    def send(self, obj):
        self.request = obj
        self.frames = [
            answers.write({"glb_bytes": b"x", "error": None, "stats": {"bbox": [1, 1, 1]}, "n": "other"}),
            answers.write({"glb_bytes": b"ok", "error": None, "stats": {"bbox": [9, 9, 9]}, "n": obj["nonce"]}),
        ]

    def poll(self, timeout=None):
        return True

    def recv_bytes(self):
        return self.frames.pop(0)

    def close(self):
        pass


def test_the_serve_keeps_only_the_reply_that_matches_its_request(monkeypatch):
    from nurb import engine_run

    worker = engine_run._EngineWorker()
    worker.connection = _FakeConnection()
    worker.process = type("Alive", (), {"is_alive": lambda self: True})()
    # Keep the stub connection: a real settle would start a worker and replace it.
    monkeypatch.setattr(worker, "_settle", lambda root: None)
    result = worker.run({"op": "build", "scratch_root": "/tmp/x"}, timeout=5)
    # The reply whose token does not match this request is dropped; the matching one is kept.
    assert result["stats"]["bbox"] == [9, 9, 9]
