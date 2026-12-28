"""A build of a design that lies in this repository, made once for all test processes: the big ones take ten seconds and more, and
dozens of tests look at the same few. Whoever asks first builds, and everybody gets a copy of their own."""

import hashlib
import json
import os
import pathlib
import pickle
import time

FOLDER = "NURB_TEST_ONCE"  # set by tests/conftest.py, one for each run


def build(root, name, values=None):
    """What `engine_run._build_in_process(root, name, values, defer_render=True)` says."""
    from nurb import engine_run

    key = hashlib.sha256(json.dumps([str(pathlib.Path(root).resolve()), name, values or {}], sort_keys=True).encode()).hexdigest()[:24]
    file = pathlib.Path(os.environ[FOLDER], key)
    began = time.monotonic()
    while not file.exists():
        try:
            os.close(os.open(f"{file}.lock", os.O_CREAT | os.O_EXCL))
        except (FileExistsError, PermissionError):  # Windows says the second while the other one takes it away
            if time.monotonic() - began < 90:
                time.sleep(0.1)
                continue
        try:
            made = pickle.dumps(engine_run._build_in_process(root, name, values or None, defer_render=True))
            own = f"{file}.{os.getpid()}"
            pathlib.Path(own).write_bytes(made)
            os.replace(own, file)
        finally:
            pathlib.Path(f"{file}.lock").unlink(missing_ok=True)
    return pickle.loads(file.read_bytes())
