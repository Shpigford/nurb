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
