"""The walls around the build worker.

A part is Python, and a part can arrive from a stranger's share link, so the process
that runs it gets no network, can write only where a build writes, and can start no
program at all. Reading stays open: Python and the CAD kernel live all over the
disk, and with no way out a part can read but has nowhere to send what it read. The
slicer needs all three, so it runs outside on the finished file: it reads geometry,
never the part's code.

On macOS the walls are the same Seatbelt the agents already run under. On Linux they
are Landlock (writes only to scratch, no program started, no TCP) and a seccomp filter
that refuses every other socket and io_uring, on every thread. Landlock reaches every
thread from ABI 8; before that, the thread the part runs on and all it starts, while
OCCT's and numpy's pools from import time run only kernel code. A kernel without
Landlock builds nothing. Elsewhere the worker contains crashes and timeouts, but does
not isolate filesystem, network or process access. `capabilities` reports that
distinction to the desktop; a process boundary is not an OS sandbox.
"""

import ctypes
import os
import pathlib
import platform
import struct
import sys
import tempfile

# The ways to hand data to something outside the walls without starting a program:
# opening a link goes through Launch Services, scripting another app goes through
# Apple Events, and the clipboard is one paste away from anywhere.
SERVICES = (
    "com.apple.coreservices.launchservicesd",
    "com.apple.lsd.mapdb",
    "com.apple.coreservices.appleevents",
    "com.apple.pasteboard.1",
)


def capabilities():
    kind = "seatbelt" if sys.platform == "darwin" else "landlock" if sys.platform.startswith("linux") else "process"
    confined = kind != "process"
    return {"kind": kind, "filesystem": confined, "network": confined, "programs": confined}


def _quoted(path):
    return '"' + str(path).replace("\\", "\\\\").replace('"', '\\"') + '"'


def walls(scratch):
    """The folders a worker that builds out of `scratch` may write. Its own temp folder
    lives inside, so scratch is the one place a part can write."""
    return [os.path.realpath(scratch)]


def use_temp(scratch):
    """Point this process's temp files inside `scratch`, before the walls go up."""
    folder = pathlib.Path(scratch) / ".tmp"
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    for name in ("TMPDIR", "TEMP", "TMP"):
        os.environ[name] = str(folder)
    tempfile.tempdir = str(folder)


def profile(writable):
    allowed = " ".join(f"(subpath {_quoted(p)})" for p in writable)
    services = " ".join(f'(global-name "{name}")' for name in SERVICES)
    lines = [
        "(version 1)",
        "(allow default)",
        "(deny network*)",
        "(deny file-write*)",
        f'(allow file-write* {allowed} (literal "/dev/null") (literal "/dev/tty") (regex #"^/dev/fd/"))',
        "(deny process-exec*)",
        f"(deny mach-lookup {services})",
    ]
    return "\n".join(lines)


def confine(writable):
    """Wall in this process and everything it starts, for good. Raises OSError when
    the OS refuses, so a caller can fail closed rather than build in the open."""
    if sys.platform.startswith("linux"):
        _confine_linux(writable)
        return
    if sys.platform != "darwin":
        return
    lib = ctypes.CDLL("/usr/lib/libSystem.dylib")
    lib.sandbox_check.restype = ctypes.c_int
    if lib.sandbox_check(os.getpid(), None, 0) == 1:
        # Started inside someone else's sandbox (an agent's, say). macOS refuses a
        # second one, and the outer walls are already the ones that apply.
        return
    lib.sandbox_init.argtypes = [ctypes.c_char_p, ctypes.c_uint64, ctypes.POINTER(ctypes.c_char_p)]
    lib.sandbox_init.restype = ctypes.c_int
    error = ctypes.c_char_p()
    if lib.sandbox_init(profile(writable).encode(), 0, ctypes.byref(error)) != 0:
        said = error.value.decode(errors="replace") if error.value else "no reason given"
        raise OSError(f"macOS would not sandbox the build worker: {said}")


# Linux. Numbers are the kernel's uapi constants.
_LANDLOCK_CREATE_RULESET = 444
_LANDLOCK_ADD_RULE = 445
_LANDLOCK_RESTRICT_SELF = 446
_LANDLOCK_CREATE_RULESET_VERSION = 1
_LANDLOCK_RULE_PATH_BENEATH = 1
# Applies the walls to every thread of the process, not just the caller (ABI 8).
_LANDLOCK_RESTRICT_SELF_TSYNC = 1 << 3

_EXECUTE = 1 << 0
_WRITE_FILE = 1 << 1
_REMOVE_DIR = 1 << 4
_REMOVE_FILE = 1 << 5
_MAKE_CHAR = 1 << 6
_MAKE_DIR = 1 << 7
_MAKE_REG = 1 << 8
_MAKE_SOCK = 1 << 9
_MAKE_FIFO = 1 << 10
_MAKE_BLOCK = 1 << 11
_MAKE_SYM = 1 << 12
_REFER = 1 << 13  # ABI 2
_TRUNCATE = 1 << 14  # ABI 3
_WRITES = (_WRITE_FILE | _REMOVE_DIR | _REMOVE_FILE | _MAKE_CHAR | _MAKE_DIR | _MAKE_REG
           | _MAKE_SOCK | _MAKE_FIFO | _MAKE_BLOCK | _MAKE_SYM)
_NET_BIND_TCP = 1 << 0
_NET_CONNECT_TCP = 1 << 1
_SCOPE_ABSTRACT_UNIX_SOCKET = 1 << 0  # ABI 6
_SCOPE_SIGNAL = 1 << 1  # ABI 6

_PR_SET_NO_NEW_PRIVS = 38
_SECCOMP_SET_MODE_FILTER = 1
_SECCOMP_FILTER_FLAG_TSYNC = 1

# (syscall numbers for socket and socketpair, AUDIT_ARCH) per machine.
_SECCOMP_ARCH = {
    "x86_64": (41, 53, 0xC000003E),
    "aarch64": (198, 199, 0xC00000B7),
}
_NR_IO_URING_SETUP = 425  # the same on every architecture
_AF_NETLINK = 16


class _RulesetAttr(ctypes.Structure):
    _fields_ = [("handled_access_fs", ctypes.c_uint64), ("handled_access_net", ctypes.c_uint64),
                ("scoped", ctypes.c_uint64)]


class _PathBeneath(ctypes.Structure):
    _layout_ = "ms"  # Python 3.14 needs it named for _pack_, and 3.19 will refuse without
    _pack_ = 1
    _fields_ = [("allowed_access", ctypes.c_uint64), ("parent_fd", ctypes.c_int32)]


def _libc():
    libc = ctypes.CDLL(None, use_errno=True)
    libc.syscall.restype = ctypes.c_long
    return libc


def _fail(what):
    err = ctypes.get_errno()
    raise OSError(err, f"Linux would not sandbox the build worker: {what} ({os.strerror(err)})")


def landlock_abi():
    """The Landlock version this kernel speaks, or 0 when it has none or it is off."""
    if not sys.platform.startswith("linux"):
        return 0
    abi = _libc().syscall(_LANDLOCK_CREATE_RULESET, None, 0, _LANDLOCK_CREATE_RULESET_VERSION)
    return max(int(abi), 0)


def _confine_linux(writable):
    libc = _libc()
    abi = landlock_abi()
    if abi < 1:
        raise OSError("Linux would not sandbox the build worker: Landlock is off on this "
                      "kernel (add landlock to the kernel's lsm= list)")
    if libc.prctl(_PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0:
        _fail("no_new_privs")
    _deny_sockets(libc)
    fs = _WRITES | _EXECUTE
    if abi >= 2:
        fs |= _REFER
    if abi >= 3:
        fs |= _TRUNCATE
    net = _NET_BIND_TCP | _NET_CONNECT_TCP if abi >= 4 else 0
    scoped = _SCOPE_ABSTRACT_UNIX_SOCKET | _SCOPE_SIGNAL if abi >= 6 else 0
    attr = _RulesetAttr(fs, net, scoped)
    size = ctypes.sizeof(attr) if abi >= 6 else (16 if abi >= 4 else 8)
    ruleset = libc.syscall(_LANDLOCK_CREATE_RULESET, ctypes.byref(attr), size, 0)
    if ruleset < 0:
        _fail("landlock_create_ruleset")
    try:
        file_rights = _WRITE_FILE | (fs & _TRUNCATE)
        grants = [(p, fs & ~_EXECUTE) for p in writable]
        grants += [("/dev/null", file_rights), ("/dev/tty", file_rights)]
        for path, rights in grants:
            try:
                fd = os.open(path, os.O_PATH | os.O_CLOEXEC)
            except OSError:
                continue  # /dev/tty is absent without a terminal
            try:
                if not os.path.isdir(path):
                    rights &= file_rights
                rule = _PathBeneath(rights, fd)
                if libc.syscall(_LANDLOCK_ADD_RULE, ruleset, _LANDLOCK_RULE_PATH_BENEATH, ctypes.byref(rule), 0) != 0:
                    _fail(f"landlock_add_rule for {path}")
            finally:
                os.close(fd)
        flags = _LANDLOCK_RESTRICT_SELF_TSYNC if abi >= 8 else 0
        if libc.syscall(_LANDLOCK_RESTRICT_SELF, ruleset, flags) != 0:
            _fail("landlock_restrict_self")
    finally:
        os.close(ruleset)


def _deny_sockets(libc):
    """socket(), socketpair() and io_uring_setup() fail with EACCES in every thread. Landlock alone
    sees only TCP, and an io_uring opens sockets without calling socket()."""
    machine = platform.machine()
    if machine not in _SECCOMP_ARCH:
        raise OSError(f"no seccomp filter for {machine}, so the build worker cannot be sandboxed here")
    nr_socket, nr_socketpair, audit_arch = _SECCOMP_ARCH[machine]
    LD_W_ABS, JEQ_K, JGE_K, RET_K = 0x20, 0x15, 0x35, 0x06
    ALLOW, ERRNO_EACCES, KILL = 0x7FFF0000, 0x00050000 | 13, 0x80000000

    def op(code, jt, jf, k):
        return struct.pack("HBBI", code, jt, jf, k)

    # Every new socket outside AF_NETLINK is refused. Internet sockets are the
    # network; Unix sockets reach the session bus, which can start programs on the
    # part's behalf, and a datagram pair can still send to any socket by its path.
    # The pipe to the serve already exists, so nothing is lost.
    # Jump offsets count instructions skipped; the comments give each target.
    program = b"".join([
        op(LD_W_ABS, 0, 0, 4),                 # 0 seccomp_data.arch
        op(JEQ_K, 1, 0, audit_arch),           # 1 -> 3, else 2
        op(RET_K, 0, 0, KILL),                 # 2 another ABI could dodge the filter
        op(LD_W_ABS, 0, 0, 0),                 # 3 seccomp_data.nr
        op(JGE_K, 0, 1, 0x40000000),           # 4 x32 numbers -> 5, else 6
        op(RET_K, 0, 0, KILL),                 # 5
        op(JEQ_K, 5, 0, _NR_IO_URING_SETUP),   # 6 io_uring -> 12, else 7
        op(JEQ_K, 4, 0, nr_socketpair),        # 7 socketpair -> 12, else 8
        op(JEQ_K, 0, 2, nr_socket),            # 8 socket -> 9, else 11
        op(LD_W_ABS, 0, 0, 16),                # 9 args[0], low half: the family
        op(JEQ_K, 0, 1, _AF_NETLINK),          # 10 netlink -> 11, else 12
        op(RET_K, 0, 0, ALLOW),                # 11
        op(RET_K, 0, 0, ERRNO_EACCES),         # 12
    ])
    count = len(program) // 8
    buf = ctypes.create_string_buffer(program, len(program))

    class _Fprog(ctypes.Structure):
        _fields_ = [("len", ctypes.c_ushort), ("filter", ctypes.c_void_p)]

    prog = _Fprog(count, ctypes.addressof(buf))
    nr_seccomp = {"x86_64": 317, "aarch64": 277}[machine]
    if libc.syscall(nr_seccomp, _SECCOMP_SET_MODE_FILTER, _SECCOMP_FILTER_FLAG_TSYNC, ctypes.byref(prog)) != 0:
        _fail("seccomp")
