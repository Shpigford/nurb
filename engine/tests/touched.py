"""What each test uses of this repository: the functions of nurb that ran, in its build workers too, and the files it read or listed.

NURB_TEST_TOUCHED=<folder> writes that down, tests/picked.py reads it to find the tests a change touches, and tests/once.py knows by
it whether a design it built before would still come out the same."""

import functools
import json
import os
import pathlib
import subprocess
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[2]
SOURCE = f"{ROOT}{os.sep}engine{os.sep}src{os.sep}nurb{os.sep}"
HERE = f"{ROOT}{os.sep}"
SKIP = tuple(f"{ROOT}{os.sep}{name}" for name in (".git", ".context", "node_modules", "engine/.venv", "desktop/src-tauri/target", "engine/.pytest_cache"))
TOOL = 4  # of the six that sys.monitoring has room for, one that no debugger, profiler or coverage tool takes

now = set()  # what ran since `begin`
_heard, _say, _heard_as = set(), None, None  # in a worker: what it told already, where to, and its name


def _add(what):
    if _say is None:
        now.add(what)
    elif what not in _heard:
        _heard.add(what)
        os.write(_say, f"{_heard_as}\t{what}\n".encode())


def _ran(code, _offset):
    if code.co_filename.startswith(SOURCE):
        # A function inside another one is part of its text.
        name = code.co_qualname.split(".<locals>")[0]
        _add(f"{code.co_filename[len(HERE):]}::{name}")
    return sys.monitoring.DISABLE


def _opened(event, args):
    if event in ("open", "os.listdir", "os.scandir"):
        path = args[0]
        if not isinstance(path, (str, bytes, os.PathLike)):
            return
        path = os.path.abspath(os.fsdecode(path))
        if path.startswith(HERE) and not path.startswith(SKIP) and not path.endswith(".pyc"):
            if sys._getframe(1).f_code.co_filename.startswith("<frozen importlib"):
                return  # an import, and what runs of it is heard anyway
            _add(path[len(HERE):] + ("" if event == "open" else "/"))
    elif event == "subprocess.Popen":
        # A program of ours in a process that nobody listens to counts as read.
        for arg in args[1] if isinstance(args[1], (list, tuple)) else ():
            arg = os.fsdecode(arg) if isinstance(arg, (str, bytes, os.PathLike)) else ""
            if arg.startswith("nurb."):
                arg = SOURCE + arg[5:].replace(".", os.sep) + ".py"
            if arg.startswith(HERE) and not arg.startswith(SKIP) and os.path.isfile(arg):
                _add(arg[len(HERE):])


def listen():
    watch = sys.monitoring
    if watch.get_tool(TOOL) is None:
        watch.use_tool_id(TOOL, "nurb-touched")
        watch.register_callback(TOOL, watch.events.PY_START, _ran)
        watch.set_events(TOOL, watch.events.PY_START)
        sys.addaudithook(_opened)


def begin():
    now.clear()
    sys.monitoring.restart_events()


class Workers:
    """Has every build worker, and the helpers a worker hires, tell what they run. They write to a file that was opened outside their walls."""

    def __init__(self, fd, owner=None):
        self.fd, self.owner = fd, owner
        self.count, self.running, self.lock = 0, {}, threading.Lock()

    def start(self, engine_run, child):
        with self.lock:
            self.count += 1
            name = self.owner or f"{os.getpid()}-{self.count}"
        code = ("import sys; from multiprocessing.connection import Connection; sys.path.append(sys.argv[4]); import touched; "
                "touched.worker(int(sys.argv[2]), sys.argv[3]); from nurb import engine_run; engine_run._worker_main(Connection(int(sys.argv[1])))")
        ran = subprocess.Popen(
            [sys.executable, "-P", "-c", code, str(child.fileno()), str(self.fd), name, os.path.dirname(__file__)], pass_fds=(child.fileno(), self.fd), stdin=subprocess.DEVNULL, cwd="/",
            env={**{k: v for k, v in os.environ.items() if engine_run.ENVIRONMENT.fullmatch(k)}, **engine_run.ONE_THREAD},
        )
        with self.lock:
            self.running[name] = ran
        return ran

    def alive(self):
        with self.lock:
            names = list(self.running)
            self.running = {name: ran for name, ran in self.running.items() if ran.poll() is None}
        return names

    def patch(self, engine_run):
        workers = self

        def init(self, child):
            self.ran = workers.start(engine_run, child)
            self.pid, self.terminate, self.kill = self.ran.pid, self.ran.terminate, self.ran.kill

        engine_run._Alone.__init__ = init


def worker(fd, name):
    """In a build worker, before its walls are up."""
    global _say, _heard_as
    _say, _heard_as = fd, name
    listen()
    from nurb import engine_run

    Workers(fd, name).patch(engine_run)  # what a helper runs belongs to whoever hired it


def remembering(function):
    """`function` of a test file with a cache of its own: whoever gets an answer out of it also gets what making it used."""
    used = {}

    @functools.wraps(function)
    def ask(*args, **values):
        before, key = set(now), (args, tuple(sorted(values.items())))
        begin()
        try:
            return function(*args, **values)
        finally:
            used.setdefault(key, set()).update(now)
            now.update(before, used[key])

    return ask


class Recorder:
    """The pytest plugin."""

    def __init__(self, folder):
        self.folder = pathlib.Path(folder)
        self.folder.mkdir(parents=True, exist_ok=True)
        self.out = open(self.folder / f"tests-{os.getpid()}.jsonl", "a", encoding="utf-8")
        self.workers = Workers(os.open(self.folder / f"workers-{os.getpid()}.tsv", os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600))
        from nurb import engine_run

        self.workers.patch(engine_run)
        listen()

    def pytest_collection_finish(self, session):
        for module in {item.module for item in session.items if getattr(item, "module", None)}:
            for name, value in list(vars(module).items()):
                if isinstance(value, functools._lru_cache_wrapper):
                    setattr(module, name, remembering(value))

    def pytest_runtest_logstart(self, nodeid):
        # What nurb remembers from the test before would hide what this one needs.
        for name, module in list(sys.modules.items()):
            if name.startswith("nurb."):
                for value in list(vars(module).values()):
                    if isinstance(value, functools._lru_cache_wrapper) and value.__module__.startswith("nurb"):
                        value.cache_clear()
        begin()

    def write(self, name):
        self.out.write(json.dumps([name, sorted(now), self.workers.alive()]) + "\n")
        self.out.flush()

    # A fixture that several tests share runs for the first one only, so what runs before a test counts for its whole file.
    def pytest_runtest_call(self, item):
        self.write(item.nodeid.split("::")[0])
        begin()

    def pytest_runtest_teardown(self, item):
        self.write(item.nodeid)
