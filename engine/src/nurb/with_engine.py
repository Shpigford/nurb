"""Processes that end when the engine does, however it ends.

One cut between two solids can take an hour, and Python stands still in that process meanwhile, so nothing written in Python
can notice there that nobody waits any more. The system has to end it. On Windows the engine holds a job, and all in it ends
with the last handle to it. Elsewhere it holds one end of a socket for each process, and when that closes, the system sends
the process a signal that ends it without a word of Python.

The engine imports this file, and each such process runs it first, so it needs nothing of nurb's here.
"""

import functools
import os
import pickle
import signal
import socket
import struct
import subprocess
import sys
import weakref


def start(code, *words, alone="-I", pass_fds=(), **more):
    """A `subprocess.Popen` of Python with this code, which finds `words` in `sys.argv[1:]`. `alone` is how much of the
    person's environment it leaves out, in Python's own words."""
    line = [sys.executable, alone, __file__]
    if sys.platform == "win32":
        process = subprocess.Popen([*line, "", code, *words], creationflags=subprocess.CREATE_NO_WINDOW, **more)
        hold(process.pid)
        return process
    ours, theirs = socket.socketpair()
    try:
        with theirs:
            process = subprocess.Popen([*line, str(theirs.fileno()), code, *words], pass_fds=(theirs.fileno(), *pass_fds), **more)
    except BaseException:
        ours.close()
        raise
    weakref.finalize(process, ours.close)
    return process


def script(path):
    """The code that runs this file as a program."""
    return f"import runpy; runpy.run_path({str(path)!r}, run_name='__main__')"


def run(path, said, seconds, **more):
    """(exit code, what it wrote) of a file run like that, which gets `said`. Raises OSError or subprocess.TimeoutExpired."""
    with start(script(path), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, **more) as process:
        try:
            wrote, _ = process.communicate(said, seconds)
        except BaseException:
            process.kill()
            raise
    return process.returncode, wrote


@functools.cache
def _job():
    """The one job of this engine. Nobody closes its handle, so Windows does when the engine is gone."""
    import ctypes

    from . import appcontainer

    kernel, *_ = appcontainer._windows()
    job, limits = kernel.CreateJobObjectW(None, None), appcontainer._Limits(flags=0x2000)
    kernel.SetInformationJobObject(job, 9, ctypes.byref(limits), ctypes.sizeof(limits))
    return job


def hold(pid):
    """On Windows: end this process with the engine. Without it, it only ends later."""
    import ctypes

    from . import appcontainer

    kernel, *_ = appcontainer._windows()
    if process := kernel.OpenProcess(0x0101, False, pid):
        kernel.AssignProcessToJobObject(ctypes.c_void_p(_job()), ctypes.c_void_p(process))
        kernel.CloseHandle(process)


def _listen(fd):
    """In the process: have the system end it when the engine's end of this socket closes."""
    import ctypes
    import fcntl
    import select

    os.set_inheritable(fd, False)
    system = ctypes.CDLL(None)
    system.signal.restype, system.signal.argtypes = ctypes.c_void_p, [ctypes.c_int, ctypes.c_void_p]
    # The system's own `_exit` answers the signal. A handler in Python would wait for the cut to be over.
    system.signal(signal.SIGIO, ctypes.cast(system._exit, ctypes.c_void_p))
    fcntl.fcntl(fd, fcntl.F_SETOWN, os.getpid())
    fcntl.fcntl(fd, fcntl.F_SETFL, fcntl.fcntl(fd, fcntl.F_GETFL) | os.O_ASYNC)
    if select.select([fd], [], [], 0)[0]:  # nothing is ever sent, so it was gone before this
        os._exit(1)


if __name__ == "__main__":
    _, _fd, _code, *_words = sys.argv
    if _fd:
        _listen(int(_fd))
    sys.argv = ["-c", *_words]
    exec(compile(_code, "<string>", "exec"), {"__name__": "__main__", "__builtins__": __builtins__})


# ---- what such a process is handed, and what it answers, over its own two pipes ----


def send(to, it):
    data = pickle.dumps(it, protocol=5)
    to.write(struct.pack("<Q", len(data)))
    to.write(data)
    to.flush()


def read(of):
    head = of.read(8)
    if len(head) < 8:
        raise EOFError
    data = of.read(struct.unpack("<Q", head)[0])
    return pickle.loads(data)
