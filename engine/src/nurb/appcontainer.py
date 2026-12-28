"""Windows' own walls, an AppContainer: a process with an identity of its own, which Windows refuses every file that doesn't
name it, the internet and other programs' things. `sandbox.py` says when they are used. Only whoever starts such a process
needs this file. What runs inside is there from its first moment and puts nothing up itself.

- No administrator is needed. Each process gets a fresh identity, so nothing one of them could open is open to the next.
  Windows wants it registered for as long as the process runs, so that goes with the process, and what a crash of nurb left
  goes at the next start (`tidy`).
- nurb's own files name one shared right, `ENGINE`, which every such process carries (`open_engine`). A project's folders name
  the one process that works on it, from when it settles in until it ends (`share`, `unshare`).
"""

import contextlib
import ctypes
import functools
import os
import pathlib
import subprocess
import sys
import tempfile
import threading
import uuid
from ctypes import wintypes as w

ENGINE = "nurbEngine"
READ, CHANGE = 0x1200A9, 0x1301BF
_naming = threading.Lock()  # a rule is read, added to and written back


class _Startup(ctypes.Structure):
    _fields_ = [("size", w.DWORD), ("r", w.LPWSTR), ("desktop", w.LPWSTR), ("title", w.LPWSTR), ("places", w.DWORD * 7), ("flags", w.DWORD), ("show", w.WORD), ("more", w.WORD),
                ("r2", ctypes.c_void_p), ("stdin", w.HANDLE), ("stdout", w.HANDLE), ("stderr", w.HANDLE), ("attributes", ctypes.c_void_p)]


class _Started(ctypes.Structure):
    _fields_ = [("process", w.HANDLE), ("thread", w.HANDLE), ("pid", w.DWORD), ("tid", w.DWORD)]


class _Right(ctypes.Structure):
    _fields_ = [("sid", ctypes.c_void_p), ("on", w.DWORD)]


class _Identity(ctypes.Structure):
    _fields_ = [("sid", ctypes.c_void_p), ("rights", ctypes.c_void_p), ("count", w.DWORD), ("r", w.DWORD)]


class _Limits(ctypes.Structure):
    _fields_ = [("times", ctypes.c_int64 * 2), ("flags", w.DWORD), ("least", ctypes.c_size_t), ("most", ctypes.c_size_t), ("processes", w.DWORD), ("affinity", ctypes.c_size_t), ("priority", w.DWORD), ("scheduling", w.DWORD),
                ("io", ctypes.c_uint64 * 6), ("process_memory", ctypes.c_size_t), ("job_memory", ctypes.c_size_t), ("peaks", ctypes.c_size_t * 2)]


class _Access(ctypes.Structure):
    _fields_ = [("may", w.DWORD), ("mode", w.DWORD), ("inherit", w.DWORD), ("r", ctypes.c_void_p), ("op", w.DWORD), ("form", w.DWORD), ("kind", w.DWORD), ("who", ctypes.c_void_p)]


@functools.cache
def _windows():
    kernel, base, advapi, userenv = (ctypes.WinDLL(name, use_last_error=True) for name in ("kernel32", "kernelbase", "advapi32", "userenv"))
    p, d, z = ctypes.c_void_p, w.DWORD, ctypes.c_size_t
    kernel.CreateJobObjectW.restype = w.HANDLE
    kernel.CreateJobObjectW.argtypes = [p, p]
    kernel.SetInformationJobObject.argtypes = [w.HANDLE, ctypes.c_int, p, d]
    kernel.TerminateJobObject.argtypes = [w.HANDLE, w.UINT]
    kernel.InitializeProcThreadAttributeList.argtypes = [p, d, d, p]
    kernel.UpdateProcThreadAttribute.argtypes = [p, d, z, p, z, p, p]
    kernel.DeleteProcThreadAttributeList.argtypes = [p]
    kernel.CreateProcessW.argtypes = [w.LPCWSTR, w.LPWSTR, p, p, w.BOOL, d, p, w.LPCWSTR, p, p]
    kernel.WaitForSingleObject.argtypes = [w.HANDLE, d]
    kernel.GetExitCodeProcess.argtypes = [w.HANDLE, p]
    kernel.CloseHandle.argtypes = [w.HANDLE]
    kernel.OpenProcess.restype = w.HANDLE
    kernel.OpenProcess.argtypes = [d, w.BOOL, d]
    base.DeriveCapabilitySidsFromName.argtypes = [w.LPCWSTR, p, p, p, p]
    userenv.CreateAppContainerProfile.argtypes = [w.LPCWSTR, w.LPCWSTR, w.LPCWSTR, p, d, p]
    userenv.DeleteAppContainerProfile.argtypes = [w.LPCWSTR]
    advapi.GetNamedSecurityInfoW.argtypes = [w.LPCWSTR, d, d, p, p, p, p, p]
    advapi.SetNamedSecurityInfoW.argtypes = [w.LPCWSTR, d, d, p, p, p, p]
    advapi.SetEntriesInAclW.argtypes = [w.ULONG, p, p, p]
    kernel.LocalFree.argtypes = [p]
    return kernel, base, advapi, userenv


def _sure(done):
    if not done:
        raise ctypes.WinError(ctypes.get_last_error())
    return done


@functools.cache
def _engine_right():
    _, base, _, _ = _windows()
    groups, rights, a, b = ctypes.POINTER(ctypes.c_void_p)(), ctypes.POINTER(ctypes.c_void_p)(), w.DWORD(), w.DWORD()
    _sure(base.DeriveCapabilitySidsFromName(ENGINE, ctypes.byref(groups), ctypes.byref(a), ctypes.byref(rights), ctypes.byref(b)))
    return rights[0]  # kept as long as this process lives


PREFIX = "nurb.build."


class Identity:
    """A new one, that no file names yet, for one process. Its name says whose it is, for `tidy`."""

    def __init__(self):
        *_, userenv = _windows()
        self.name, sid = f"{PREFIX}{os.getpid()}.{uuid.uuid4().hex[:16]}", ctypes.c_void_p()
        if wrong := userenv.CreateAppContainerProfile(self.name, "nurb", "Builds a design", None, 0, ctypes.byref(sid)):
            raise OSError(f"Windows made no identity for the build: {wrong & 0xFFFFFFFF:#x}")
        self.sid = sid.value

    def forget(self):
        """Take it and its empty folder out of Windows' list. Not while it runs: a library that asks for the person's folders fails."""
        _windows()[-1].DeleteAppContainerProfile(self.name)


def tidy():
    """Forget the identities of a nurb that is gone."""
    kernel, *_, userenv = _windows()
    for left in pathlib.Path(os.environ["LOCALAPPDATA"], "Packages").glob(f"{PREFIX}*"):
        whose = left.name.removeprefix(PREFIX).partition(".")[0]
        if not whose.isdigit() or int(whose) == os.getpid():
            continue
        if there := kernel.OpenProcess(0x1000, False, int(whose)):  # only asks
            code = w.DWORD()
            kernel.GetExitCodeProcess(there, ctypes.byref(code))
            kernel.CloseHandle(there)
            if code.value == 259:
                continue
        userenv.DeleteAppContainerProfile(left.name)


def _name(folder, sid, mode, may=0, flags=4):
    with _naming:
        _name_it(folder, sid, mode, may, flags)


def _name_it(folder, sid, mode, may, flags):
    kernel, _, advapi, _ = _windows()
    old, new, whole = ctypes.c_void_p(), ctypes.c_void_p(), ctypes.c_void_p()
    path = os.path.realpath(folder)  # a rule on a link stays on the link
    if wrong := advapi.GetNamedSecurityInfoW(path, 1, 4, None, None, ctypes.byref(old), None, ctypes.byref(whole)):
        raise ctypes.WinError(wrong)
    try:
        said = _Access(may=may, mode=mode, inherit=3, who=sid)
        if wrong := advapi.SetEntriesInAclW(1, ctypes.byref(said), old, ctypes.byref(new)):
            raise ctypes.WinError(wrong)
        if wrong := advapi.SetNamedSecurityInfoW(path, 1, flags, None, None, new, None):
            raise ctypes.WinError(wrong)
    finally:
        kernel.LocalFree(new)
        kernel.LocalFree(whole)


def share(folder, who, change=False):
    """Let this identity read a folder and all in it, or change it too."""
    may = CHANGE if change else READ
    _name(folder, who.sid, 2, may)
    # A folder that was shut by itself takes nothing over from the one above. Older nurbs made such ones.
    for shut in os.scandir(folder):
        if shut.is_dir(follow_symlinks=False) and not shut.is_junction():
            _name(shut.path, who.sid, 2, may, flags=4 | 0x20000000)


def unshare(folder, who):
    _name(folder, who.sid, 4)


def open_engine(folders):
    """Let every such process read nurb, its Python and its packages. Takes seconds, once after each install."""
    for folder in dict.fromkeys(os.path.realpath(f) for f in folders):
        _name(folder, _engine_right(), 2, READ)


class Program:
    """`line` started inside, with what a `subprocess.Popen` answers to. `said` is the number of the file for its output. `handles` are the ones it gets, `errors` the file or
    its number that its error output goes to, and `most` how many processes it may be. It ends when this process does."""

    def __init__(self, line, identity, env, cwd, handles=(), pipes=False, most=1, memory=0, seconds=0, errors=None, said=None):
        import msvcrt

        kernel, *_ = _windows()
        self.identity = identity
        self.returncode, self.stdin, self.stdout, close = None, None, None, []
        startup = _Startup(size=ctypes.sizeof(_Startup), flags=0x100)
        nothing = open(os.devnull, "r+b")
        close.append(nothing.close)
        startup.stdin = startup.stdout = startup.stderr = msvcrt.get_osfhandle(nothing.fileno())
        if pipes:
            theirs, ours = os.pipe()
            self.stdin = open(ours, "wb", buffering=0)
            back, said = os.pipe()
            self.stdout = open(back, "rb", buffering=0)
            startup.stdin, startup.stdout = msvcrt.get_osfhandle(theirs), msvcrt.get_osfhandle(said)
            close += [functools.partial(os.close, theirs), functools.partial(os.close, said)]
        if said is not None:
            startup.stdout = msvcrt.get_osfhandle(said)
        if errors is not None:
            with contextlib.suppress(OSError):  # an app without a console may have none
                startup.stderr = msvcrt.get_osfhandle(errors if isinstance(errors, int) else errors.fileno())
        given = [*dict.fromkeys([startup.stdin, startup.stdout, startup.stderr, *map(int, handles)])]
        self._job = _sure(kernel.CreateJobObjectW(None, None))
        attributes = None
        try:
            limits = _Limits(flags=0x8 | 0x2000 | (0x100 if memory else 0) | (0x2 if seconds else 0), processes=most, process_memory=memory)
            limits.times[0] = seconds * 10**7
            _sure(kernel.SetInformationJobObject(self._job, 9, ctypes.byref(limits), ctypes.sizeof(limits)))
            right = _Right(sid=_engine_right(), on=4)
            who = _Identity(sid=identity.sid, rights=ctypes.addressof(right), count=1)
            passed, jobs, size = (w.HANDLE * len(given))(*given), (w.HANDLE * 1)(self._job), ctypes.c_size_t()
            kernel.InitializeProcThreadAttributeList(None, 3, 0, ctypes.byref(size))
            room = ctypes.create_string_buffer(size.value)
            _sure(kernel.InitializeProcThreadAttributeList(room, 3, 0, ctypes.byref(size)))
            attributes = room
            for number, value in ((0x20009, who), (0x20002, passed), (0x2000D, jobs)):
                _sure(kernel.UpdateProcThreadAttribute(room, 0, number, ctypes.byref(value), ctypes.sizeof(value), None, None))
            startup.attributes = ctypes.addressof(room)
            # Without this one Windows doesn't start it: it puts the folder of the identity in its place, and in that of TEMP.
            env = {"LOCALAPPDATA": os.environ["LOCALAPPDATA"], **env}
            block = ctypes.create_unicode_buffer("".join(f"{k}={v}\0" for k, v in sorted(env.items(), key=lambda kv: kv[0].upper())) + "\0")
            words, started = ctypes.create_unicode_buffer(subprocess.list2cmdline(line)), _Started()
            were = {handle: os.get_handle_inheritable(handle) for handle in given}
            for handle in given:
                os.set_handle_inheritable(handle, True)
            # No console, and in place of a window about what is missing, an end with its number.
            before = kernel.SetErrorMode(0x8007)
            try:
                _sure(kernel.CreateProcessW(line[0], words, None, None, True, 0x80000 | 0x400 | 0x8, block, str(cwd), ctypes.byref(startup), ctypes.byref(started)))
            finally:
                kernel.SetErrorMode(before)
                for handle, was in were.items():
                    os.set_handle_inheritable(handle, was)
            kernel.CloseHandle(started.thread)
            self._process, self.pid = started.process, started.pid
        except BaseException:
            kernel.CloseHandle(self._job)
            identity.forget()
            raise
        finally:
            if attributes is not None:
                kernel.DeleteProcThreadAttributeList(attributes)
            for one in close:
                one()

    def poll(self):
        if self.returncode is None:
            with_code = w.DWORD()
            kernel, *_ = _windows()
            if kernel.WaitForSingleObject(self._process, 0) == 0:
                kernel.GetExitCodeProcess(self._process, ctypes.byref(with_code))
                self.returncode = with_code.value
                kernel.CloseHandle(self._process)
                kernel.CloseHandle(self._job)
                self.identity.forget()
        return self.returncode

    def wait(self, timeout=None):
        if self.returncode is None and _windows()[0].WaitForSingleObject(self._process, 0xFFFFFFFF if timeout is None else int(timeout * 1000)) != 0:
            raise subprocess.TimeoutExpired("a walled program", timeout)
        return self.poll()

    def kill(self):
        if self.poll() is None:
            _windows()[0].TerminateJobObject(self._job, 1)

    terminate = kill


def run(line, said, seconds):
    """(exit code, what it wrote) of a program in there that gets `said`. Raises OSError or subprocess.TimeoutExpired."""
    process = Program(line, Identity(), {"SYSTEMROOT": os.environ["SYSTEMROOT"], **python()[1]}, os.environ["SYSTEMROOT"], pipes=True)
    heard = []

    def tell():
        with contextlib.suppress(OSError):
            rest = memoryview(said)
            while rest:
                rest = rest[process.stdin.write(rest):]
        process.stdin.close()

    threads = [threading.Thread(target=tell, daemon=True), threading.Thread(target=lambda: heard.append(process.stdout.read()), daemon=True)]
    try:
        for one in threads:
            one.start()
        code = process.wait(seconds)
        threads[1].join(5)
        return code, (heard or [b""])[0]
    finally:
        process.kill()
        process.wait(5)


# A package with programs of its own and nurb's folder, and never nurb itself, which would load the kernel.
CHECK = """import sys
try:
    import numpy
    open(sys.argv[1]).close()
    open(sys.argv[2]).close()
    print("open")
except PermissionError as exc:
    print("walled" if exc.filename == sys.argv[2] else exc)
except Exception as exc:
    print(exc)
"""
_state, _looking = None, threading.Lock()


def _holds():
    """Whether a Python in there starts, finds what it needs, and is kept out of a file of the person's."""
    with tempfile.NamedTemporaryFile(delete_on_close=False) as mine:
        mine.close()
        code, said = run([python()[0], "-P", "-c", CHECK, __file__, mine.name], b"", 20)
        if said.strip() == b"walled":
            return True
        print(f"walls: not yet: {code:#x} {said[:300].decode('utf-8', 'replace').strip()}", file=sys.stderr, flush=True)
        return False


def prepare():
    """The rules for nurb's own files, while nurb sets itself up. A failure is no reason not to: designs are built without walls then."""
    try:
        open_engine(engine())
    except OSError as exc:
        print(f"walls: Windows took no rules: {exc}", file=sys.stderr, flush=True)


def _look():
    try:
        tidy()
        if not _holds():
            prepare()
            return _holds()
        return True
    except (OSError, subprocess.SubprocessError, AttributeError) as exc:
        print(f"walls: Windows has none for nurb: {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
        return False


def ready(wait=True):
    """Whether nurb can use them here. Tried once, and again only when nurb starts the next time."""
    global _state
    if _state is None:
        if not _looking.acquire(blocking=wait):
            return False
        try:
            if _state is None:
                _state = _look()
        finally:
            _looking.release()
    return _state


def give_up(why):
    """Something that worked at the start doesn't. From here on designs are built as on a system without walls."""
    global _state
    _state = False
    print(f"walls: given up until nurb starts again: {why}", file=sys.stderr, flush=True)


def python():
    """Python itself, and what tells it which environment it is for: the one in there starts another one, which is one too many."""
    return os.path.realpath(getattr(sys, "_base_executable", None) or sys.executable), {"__PYVENV_LAUNCHER__": sys.executable}


MOST = 24  # processes at a time: a compiler starts three or four


@functools.cache
def _open_kit(folder):
    open_engine([folder])


def behind(line, kit, read, write):
    """The command that runs `line` in there and ends as it does, for whoever wants a command and no `Program`. See `sandbox.behind`."""
    for folder in (kit, *read):
        _open_kit(str(folder))
    return [sys.executable, "-I", "-S", __file__, str(write), os.environ["LOCALAPPDATA"], "--", *line]


def _stand_in(write, line):
    """In a process of its own: the program inside, with this one's outputs and environment, and its end as this one's."""
    who = Identity()
    try:
        share(write, who, change=True)
        process = Program(line, who, dict(os.environ), write, errors=2, said=1, most=MOST)
    except OSError as exc:
        print(f"walls: {exc}", file=sys.stderr, flush=True)
        who.forget()
        return 126  # sandbox.NOT_STARTED
    code = process.wait()
    unshare(write, who)
    return code


def engine():
    """The folders all of nurb is in. In a checkout its own is beside the environment, and Python looks for it by its folder."""
    own, home = pathlib.Path(__file__).resolve().parents[1], pathlib.Path(sys.prefix).resolve()
    return [*([] if own.is_relative_to(home) else [own]), home, pathlib.Path(sys.base_prefix)]


if __name__ == "__main__":  # see `behind`
    os.environ["LOCALAPPDATA"] = sys.argv[2]
    sys.exit(_stand_in(sys.argv[1], sys.argv[4:]))
