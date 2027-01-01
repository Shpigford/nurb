"""Workers forked from one process that has the CAD kernel loaded already, for the tests on Linux.

A design's folder gets a worker of its own, and every test has a folder of its own, so files that start many workers spent much of
their time loading the kernel again: on one machine 285 seconds, and 172 like this. A forked one is there at once and is the same in all else: its environment, its
walls and its end. What starts a worker in the product is still tried by the tests in `STARTED`."""

import gc
import json
import os
import pathlib
import select
import signal
import socket
import struct
import subprocess
import sys
import threading

# Tests about the worker's own start, its walls and what it may see, and those with a switch that nurb reads as it loads.
STARTED = {"test_sandbox", "test_engine_run", "test_answers", "test_bambu", "test_desktop_portability", "test_system_tools", "test_fit_rooms", "test_own_system", "test_refit", "test_system_desk", "test_wholes", "test_around", "test_from_parts", "test_joining", "test_system_on", "test_goes_with", "test_put_together", "test_stand_ins"}

_LOCK, _TEMPLATE = threading.Lock(), []


def _template():
    with _LOCK:
        if not _TEMPLATE:
            ours, theirs = socket.socketpair(socket.AF_UNIX, socket.SOCK_SEQPACKET)
            process = subprocess.Popen([sys.executable, "-P", __file__, str(theirs.fileno())], pass_fds=(theirs.fileno(),), stdin=subprocess.DEVNULL, cwd="/", env={**os.environ, "OPENBLAS_NUM_THREADS": "1"})
            theirs.close()
            _TEMPLATE[:] = ours, process
        return _TEMPLATE[0]


class Worker:
    """What `engine_run._Alone` is, forked."""

    def __init__(self, child):
        from nurb import engine_run

        self.said, theirs = os.pipe()
        env = {**{k: v for k, v in os.environ.items() if engine_run.ENVIRONMENT.fullmatch(k)}, **engine_run.ONE_THREAD}
        try:
            socket.send_fds(_template(), [json.dumps(env).encode()], [child.fileno(), theirs, 1, 2])
        finally:
            os.close(theirs)
        self.pid, self.code, self.lock = self._read(), None, threading.Lock()

    def _read(self):
        said = os.read(self.said, 4)
        return struct.unpack("i", said)[0] if said else -signal.SIGKILL  # its template is gone

    def join(self, timeout=None):
        with self.lock:
            if self.code is None and select.select([self.said], [], [], timeout)[0]:
                self.code = self._read()
                os.close(self.said)

    @property
    def exitcode(self):
        if self.code is None and self.lock.acquire(blocking=False):  # somebody else may be waiting for its end
            self.lock.release()
            self.join(0)
        return self.code

    def is_alive(self):
        return self.exitcode is None

    def _signal(self, number):
        if self.is_alive():
            try:
                os.kill(self.pid, number)
            except ProcessLookupError:
                pass

    def terminate(self):
        self._signal(signal.SIGTERM)

    def kill(self):
        self._signal(signal.SIGKILL)


def _serve(sock):
    from multiprocessing.connection import Connection

    from nurb import (  # noqa: F401
        answers,
        assembly,
        built_parts,
        engine_run,
        features,
        probe,
        slicing,
    )

    gc.collect()
    gc.freeze()  # so the workers go on sharing this memory
    running, waiting = {}, select.poll()
    waiting.register(sock, select.POLLIN)
    while True:
        for fd, _ in waiting.poll():
            if fd != sock.fileno():
                pid, status = running.pop(fd)
                waiting.unregister(fd)
                os.close(fd)
                code = os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1])
                try:
                    os.write(status, struct.pack("i", code))
                except BrokenPipeError:
                    pass
                os.close(status)
                continue
            said, given, _, _ = socket.recv_fds(sock, 1 << 16, 4)
            if not said:
                return
            connection, status, out, err = given
            pid = os.fork()
            if not pid:
                code = 1
                try:
                    os.dup2(out, 1)
                    os.dup2(err, 2)
                    for one in (sock.fileno(), status, out, err, *running, *(theirs for _, theirs in running.values())):
                        os.close(one)
                    sock.detach()
                    os.environ.clear()
                    os.environ.update(json.loads(said))
                    slicing.APPLICATIONS = pathlib.Path(os.environ.get("NURB_SLICER_APPLICATIONS", slicing.APPLICATIONS))
                    engine_run._worker_main(Connection(connection))
                    code = 0
                except BaseException:
                    sys.excepthook(*sys.exc_info())
                finally:
                    sys.stdout.flush()
                    sys.stderr.flush()
                    os._exit(code)
            for one in (connection, out, err):
                os.close(one)
            end = os.pidfd_open(pid)
            running[end] = pid, status
            waiting.register(end, select.POLLIN)
            os.write(status, struct.pack("i", pid))


if __name__ == "__main__":
    _serve(socket.socket(fileno=int(sys.argv[1])))
