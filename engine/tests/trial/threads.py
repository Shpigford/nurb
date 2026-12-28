"""Which threads a warm worker has when it settles in a project, and which of them a rule set then holds."""
import ctypes, glob, json, os, platform, subprocess, sys, tempfile, threading, time

libc = ctypes.CDLL(None, use_errno=True)
tasks = lambda: sorted(open(f"/proc/self/task/{t}/comm").read().strip() for t in os.listdir("/proc/self/task"))

def landlock(paths):
    class Rules(ctypes.Structure):
        _fields_ = [("files", ctypes.c_uint64)]
    class Path(ctypes.Structure):
        _pack_ = 1
        _fields_ = [("may", ctypes.c_uint64), ("fd", ctypes.c_int32)]
    fd = libc.syscall(444, ctypes.byref(Rules((1 << 13) - 1)), 8, 0)
    assert fd >= 0, os.strerror(ctypes.get_errno())
    for p in paths:
        at = os.open(p, os.O_PATH)
        assert libc.syscall(445, fd, 1, ctypes.byref(Path(12, at)), 0) == 0, os.strerror(ctypes.get_errno())
    assert libc.prctl(38, 1, 0, 0, 0) == 0
    assert libc.syscall(446, fd, 0) == 0, os.strerror(ctypes.get_errno())

def reads(path):
    try:
        open(path).close()
        return "reads"
    except OSError as e:
        return type(e).__name__

if sys.argv[1:] == ["warm"]:
    t = time.monotonic()
    from nurb import engine_run
    import nurb.builder
    print("  import", round(time.monotonic() - t, 2), "s, threads:", tasks())
elif sys.argv[1:] == ["held"]:
    go, said = threading.Event(), {}
    early = threading.Thread(target=lambda: (go.wait(), said.update(early=reads("/etc/passwd"))))
    early.start()
    landlock([sys.prefix, sys.base_prefix])
    late = threading.Thread(target=lambda: said.update(late=reads("/etc/passwd")))
    late.start(); late.join(); go.set(); early.join()
    print("  itself:", reads("/etc/passwd"), said)
elif sys.argv[1:] == ["speed"]:
    import numpy as np
    from nurb import engine_run
    from nurb import raster
    p = np.random.default_rng(1).random((400_000, 3)); m = np.eye(3)
    for name, f in (("points @ 3x3", lambda: [p @ m for _ in range(50)]), ("500 x 500", lambda: [np.ones((500, 500)) @ np.ones((500, 500)) for _ in range(20)]), ("svd 300", lambda: np.linalg.svd(np.random.default_rng(1).random((300, 300))))):
        f(); t = time.monotonic(); f(); print("  ", name, round((time.monotonic() - t) * 1000, 1), "ms")
else:
    print(platform.release(), platform.machine(), platform.libc_ver(), os.cpu_count(), "cores; rules version", libc.syscall(444, None, 0, 1), "; lsm", reads("/sys/kernel/security/lsm") == "reads" and open("/sys/kernel/security/lsm").read())
    for one in ({}, {"OPENBLAS_NUM_THREADS": "1"}):
        for what in ("warm", "speed"):
            print(what, one, flush=True)
            subprocess.run([sys.executable, __file__, what], env={**os.environ, **one})
    print("held", flush=True)
    subprocess.run([sys.executable, __file__, "held"])
