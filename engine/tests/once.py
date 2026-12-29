"""A build of a design that lies in this repository, made once: the big ones take ten seconds and more, and dozens of tests look at
the same few. Whoever asks first builds, and everybody gets a copy of their own.

On somebody's own computer a build is kept for the next run too, and for the other worktrees. Each was made in a process of its own that
wrote down what it ran and read (touched.py), and it counts only while all of that says the same: the text of each function that ran,
everything that runs when nurb is imported, the whole design, each file that was read, and the libraries. GitHub builds anew each time, and so does a design that a test wrote itself."""

import contextlib
import hashlib
import json
import os
import pathlib
import pickle
import platform
import subprocess
import sys
import tempfile
import time

FOLDER = "NURB_TEST_ONCE"  # set by tests/conftest.py, one for each run
ROOT = pathlib.Path(__file__).resolve().parents[2]
DAYS = 3


def _made(root, name, values):
    from nurb import engine_run

    return engine_run._build_in_process(root, name, values or None, defer_render=True)


def kept():
    """The folder for all runs of this account, or None on GitHub."""
    if os.environ.get("CI") or sys.platform == "win32":
        return None
    folder = pathlib.Path(tempfile.gettempdir(), f"nurb-tests-{os.getuid()}")
    folder.mkdir(mode=0o700, exist_ok=True)
    return folder if folder.stat().st_uid == os.getuid() and not folder.stat().st_mode & 0o077 else None


def _libraries():
    return hashlib.sha256(b"\0".join([(ROOT / "engine" / "uv.lock").read_bytes(), sys.version.encode(), platform.platform().encode()])).hexdigest()[:16]


def _find(folder, design):
    """The build in there that would come out the same today, and what it used."""
    import outline

    for file in folder.glob("*.json"):
        with contextlib.suppress(OSError, ValueError):
            touched = json.loads(file.read_text("utf-8"))
            if outline.total(touched, [design], cache=folder.parents[1] / "outlines") == file.stem:
                built = file.with_suffix(".pickle").read_bytes()
                os.utime(file), os.utime(file.with_suffix(".pickle"))
                return built, touched
    return None


def _build(root, name, values, folder, design):
    """In a process of its own, so nothing is there already that it would otherwise have run."""
    import outline

    with tempfile.TemporaryDirectory() as home:
        env = {**os.environ, "XDG_CONFIG_HOME": home, "NURB_SLICER_APPLICATIONS": f"{home}/none", "NURB_HOME": home}
        ran = subprocess.run([sys.executable, __file__, str(root), name, json.dumps(values or {}), home], env=env, capture_output=True, text=True)
        if ran.returncode:
            raise RuntimeError(f"building {name} for the tests failed:\n{ran.stderr}")
        built, touched = pathlib.Path(home, "built").read_bytes(), json.loads(pathlib.Path(home, "touched").read_text("utf-8"))
    if folder and pickle.loads(built)["error"] is None:
        folder.mkdir(parents=True, exist_ok=True)
        to = folder / outline.total(touched, [design], cache=folder.parents[1] / "outlines")
        for ending, what in ((".pickle", built), (".json", json.dumps(touched).encode())):
            own = to.with_suffix(f".{os.getpid()}")
            own.write_bytes(what)
            os.replace(own, to.with_suffix(ending))
    return built, touched


def tidy():
    """What nobody used for some days goes."""
    for file in (folder := kept()) and [*folder.glob("builds/*/*"), *folder.glob("outlines/*")] or ():
        with contextlib.suppress(OSError):
            if time.time() - file.stat().st_mtime > DAYS * 86400:
                file.unlink()


def build(root, name, values=None):
    """What `engine_run._build_in_process(root, name, values, defer_render=True)` says."""
    root = pathlib.Path(root).resolve()
    key = hashlib.sha256(json.dumps([str(root), name, values or {}], sort_keys=True).encode()).hexdigest()[:24]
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
            if (always := root.is_relative_to(ROOT) and kept() or None) is None:
                made, touched = pickle.dumps(_made(root, name, values)), []
            else:
                design = root.relative_to(ROOT)
                folder = always / "builds" / hashlib.sha256(json.dumps([str(design), name, values or {}, _libraries()], sort_keys=True).encode()).hexdigest()[:24]
                made, touched = _find(folder, design) or _build(root, name, values, folder, design)
            own = f"{file}.{os.getpid()}"
            pathlib.Path(f"{file}.touched").write_text(json.dumps(touched), encoding="utf-8")
            pathlib.Path(own).write_bytes(made)
            os.replace(own, file)
        finally:
            pathlib.Path(f"{file}.lock").unlink(missing_ok=True)
    if "touched" in sys.modules:
        sys.modules["touched"].now.update(json.loads(pathlib.Path(f"{file}.touched").read_text("utf-8")))
    return pickle.loads(file.read_bytes())


if __name__ == "__main__":
    import touched

    touched.listen()
    _root, _name, _values, _to = sys.argv[1:]
    _result = _made(pathlib.Path(_root), _name, json.loads(_values))
    pathlib.Path(_to, "built").write_bytes(pickle.dumps(_result))
    pathlib.Path(_to, "touched").write_text(json.dumps(sorted(touched.now)), encoding="utf-8")
