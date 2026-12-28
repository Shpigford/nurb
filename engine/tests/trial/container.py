"""Runs inside.py free, and in an AppContainer with one process, on Windows. Says how long the access rules take."""
import ctypes, json, msvcrt, os, pathlib, shutil, socket, subprocess, sys, tempfile, threading, time
from ctypes import wintypes as w

HERE = pathlib.Path(__file__).parent
kernel, userenv, advapi = (ctypes.WinDLL(n, use_last_error=True) for n in ("kernel32", "userenv", "advapi32"))


class Startup(ctypes.Structure):
    _fields_ = [("cb", w.DWORD), ("r", w.LPWSTR), ("desktop", w.LPWSTR), ("title", w.LPWSTR), *((n, w.DWORD) for n in "x y xs ys xc yc fill flags".split()), ("show", w.WORD), ("cb2", w.WORD), ("r2", ctypes.c_void_p), ("i", w.HANDLE), ("o", w.HANDLE), ("e", w.HANDLE), ("attributes", ctypes.c_void_p)]


class Info(ctypes.Structure):
    _fields_ = [("process", w.HANDLE), ("thread", w.HANDLE), ("pid", w.DWORD), ("tid", w.DWORD)]


class Capabilities(ctypes.Structure):
    _fields_ = [("sid", ctypes.c_void_p), ("list", ctypes.c_void_p), ("count", w.DWORD), ("r", w.DWORD)]


class Limits(ctypes.Structure):
    _fields_ = [("process_time", ctypes.c_int64), ("job_time", ctypes.c_int64), ("flags", w.DWORD), ("least", ctypes.c_size_t), ("most", ctypes.c_size_t), ("processes", w.DWORD), ("affinity", ctypes.c_size_t), ("priority", w.DWORD), ("scheduling", w.DWORD),
                ("io", ctypes.c_uint64 * 6), ("process_memory", ctypes.c_size_t), ("job_memory", ctypes.c_size_t), ("peak_process", ctypes.c_size_t), ("peak_job", ctypes.c_size_t)]


kernel.CreateJobObjectW.restype = w.HANDLE
kernel.InitializeProcThreadAttributeList.argtypes = [ctypes.c_void_p, w.DWORD, w.DWORD, ctypes.POINTER(ctypes.c_size_t)]
kernel.UpdateProcThreadAttribute.argtypes = [ctypes.c_void_p, w.DWORD, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_void_p]
kernel.CreateProcessW.argtypes = [w.LPCWSTR, w.LPWSTR, ctypes.c_void_p, ctypes.c_void_p, w.BOOL, w.DWORD, ctypes.c_void_p, w.LPCWSTR, ctypes.c_void_p, ctypes.c_void_p]


def sure(ok, what):
    if not ok:
        raise ctypes.WinError(ctypes.get_last_error(), what)


def container(name="nurb.trial"):
    sid = ctypes.c_void_p()
    made = userenv.CreateAppContainerProfile(name, name, name, None, 0, ctypes.byref(sid)) & 0xFFFFFFFF
    if made == 0x800700B7:
        made = userenv.DeriveAppContainerSidFromAppContainerName(name, ctypes.byref(sid)) & 0xFFFFFFFF
    print("profile:", hex(made))
    text = w.LPWSTR()
    sure(advapi.ConvertSidToStringSidW(sid, ctypes.byref(text)), "sid")
    return sid, text.value


def start(line, env, cwd, sid):
    """(what it said, how it ended)"""
    r, wr = os.pipe()
    os.set_inheritable(wr, True)
    out = msvcrt.get_osfhandle(wr)
    os.set_handle_inheritable(out, True)
    job = kernel.CreateJobObjectW(None, None)
    limits = Limits(flags=0x8 | 0x2000, processes=1)
    sure(kernel.SetInformationJobObject(w.HANDLE(job), 9, ctypes.byref(limits), ctypes.sizeof(limits)), "job")
    caps, handles, jobs = Capabilities(sid=sid), (w.HANDLE * 1)(out), (w.HANDLE * 1)(job)
    size = ctypes.c_size_t()
    kernel.InitializeProcThreadAttributeList(None, 3, 0, ctypes.byref(size))
    room = ctypes.create_string_buffer(size.value)
    sure(kernel.InitializeProcThreadAttributeList(room, 3, 0, ctypes.byref(size)), "list")
    for number, value in ((0x20009, caps), (0x20002, handles), (0x2000D, jobs)):
        sure(kernel.UpdateProcThreadAttribute(room, 0, number, ctypes.byref(value), ctypes.sizeof(value), None, None), hex(number))
    startup, info = Startup(cb=ctypes.sizeof(Startup), flags=0x100, o=out, e=out, attributes=ctypes.addressof(room)), Info()
    block = ctypes.create_unicode_buffer("".join(f"{k}={v}\0" for k, v in sorted(env.items())) + "\0")
    sure(kernel.CreateProcessW(line[0], ctypes.create_unicode_buffer(subprocess.list2cmdline(line)), None, None, True, 0x80000 | 0x400 | 0x8, block, str(cwd), ctypes.byref(startup), ctypes.byref(info)), "start")
    os.close(wr)
    heard = []
    listener = threading.Thread(target=lambda: heard.append(os.fdopen(r, "rb").read()), daemon=True)
    listener.start()
    if kernel.WaitForSingleObject(info.process, 70_000):
        kernel.TerminateJobObject(w.HANDLE(job), 9)
    listener.join(5)
    code = w.DWORD()
    kernel.GetExitCodeProcess(info.process, ctypes.byref(code))
    return (heard or [b""])[0].decode("utf-8", "replace"), hex(code.value)


def main():
    top = pathlib.Path(tempfile.mkdtemp(dir=pathlib.Path.home()))
    room, work, secret = top / "room", top / "work", top / "secret.txt"
    room.mkdir(), work.mkdir(), secret.write_text("PLANTED")
    parts = pathlib.Path(sys.prefix).parent / "src/nurb/starter_parts"
    for name in ("name_tag", "hook"):
        found = next((p for p in parts.rglob("*.py") if p.stem == name), None) or sorted(parts.rglob("*.py"))[0]
        shutil.copy(found, room)
    server = socket.create_server(("127.0.0.1", 0))
    python = os.path.realpath(sys._base_executable)
    kernel.SetErrorMode(0x8007)  # a program that can't start says so and shows no window
    line = [python, "-P", str(HERE / "inside.py"), str(room), str(work), str(secret), str(pathlib.Path.home()), str(server.getsockname()[1])]
    env = {"SYSTEMROOT": os.environ["SYSTEMROOT"], "TEMP": str(work), "TMP": str(work), "USERPROFILE": str(pathlib.Path.home()), "LOCALAPPDATA": os.environ["LOCALAPPDATA"], "__PYVENV_LAUNCHER__": sys.executable, "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1", "OPENBLAS_NUM_THREADS": "4"}
    print("base", python, "venv", sys.prefix)
    for n in range(2):
        free = subprocess.run(line, env=env, cwd=work, capture_output=True, text=True)
        print("FREE", free.stdout[-1500:], free.stderr[-600:], flush=True)
    sid, text = container()
    print("ordinary account:", not ctypes.windll.shell32.IsUserAnAdmin(), text[:12])
    site = pathlib.Path(sys.prefix)
    for folder, may in ((pathlib.Path(os.path.realpath(sys.base_prefix)), "RX"), (site, "RX"), (site.parent / "src", "RX"), (HERE, "RX"), (room, "RX"), (work, "M")):
        t = time.monotonic()
        done = subprocess.run(["icacls", str(folder), "/grant", f"*{text}:(OI)(CI){may}", "/Q"], capture_output=True, text=True)
        files = sum(len(f) for _, _, f in os.walk(folder))
        sample = next((pathlib.Path(a, f[0]) for a, _, f in os.walk(folder) if f), None)
        its = sample and text in subprocess.run(["icacls", str(sample)], capture_output=True, text=True).stdout or sample and "nurb.trial" in subprocess.run(["icacls", str(sample)], capture_output=True, text=True).stdout
        print("RULE", folder.name, may, done.returncode, f"{time.monotonic() - t:.2f} s", files, "files; a file inside has it:", its, done.stdout.strip()[-120:], flush=True)
    linked = [p for p in (site / "Lib/site-packages").rglob("*.py")][:400]
    print("LINKED", sum(p.stat().st_nlink > 1 for p in linked), "of", len(linked))
    for name, code in (("starts", "print(1)"), ("path", "import os,sys;print(sys.prefix, os.path.realpath(sys.prefix), os.path.exists(os.path.expanduser('~')))"), ("numpy", "import numpy;print(numpy.__version__)"), ("kernel", "import build123d;print('ok')")):
        t = time.monotonic()
        print("STEP", name, start([python, "-P", "-X", "faulthandler", "-c", code], env, work, sid), round(time.monotonic() - t, 2), flush=True)
    for n in range(3):
        t = time.monotonic()
        said, code = start(line, env, work, sid)
        print("WALLED", code, round(time.monotonic() - t, 2), "s", said[-3000:], flush=True)


main()
