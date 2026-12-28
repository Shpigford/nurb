"""The walls around the build worker.

A part is Python that an AI wrote, and it can arrive from a stranger's share link. So the process that runs it has nothing allowed, and gets back only what a
build needs:

- It reads nurb itself, its Python and packages, the system's libraries, the fonts
  installed here, and its own project as the serve wrote it out. Every other file is
  closed: the rest of the person's files, other projects, nurb's database and logins.
- It writes only to its project's work folder and the shared font cache.
- It reaches no network, no other program and no system service.

One worker builds one project (`engine_run._EngineWorker`), because what one part left
in memory is there for the next. What a build needs from anywhere else, the serve reads
and hands over: copies of nurb's own settings, and answers about the slicer.

macOS does it with Seatbelt, Linux with Landlock for the files and seccomp for the rest, and
Windows with an AppContainer (`appcontainer.py`), which a process is started in. Where the
system hasn't got it or refuses it, the worker contains crashes and timeouts, but does not isolate filesystem, network or process access. `capabilities` reports
that distinction to the desktop; a process boundary is not an OS sandbox.
"""

import ctypes
import errno
import functools
import os
import pathlib
import platform
import re
import stat
import struct
import sys
import tempfile

# What macOS itself keeps for every program: libraries, fonts, time zones, and the shared
# cache the dynamic linker maps. No person's file is in any of them.
SYSTEM = (
    "/System/Library", "/System/Volumes/Preboot/Cryptexes", "/System/Cryptexes", "/usr/lib", "/usr/share",
    "/Library/Fonts", "/Library/Apple/System/Library", "/Library/Apple/usr", "/private/var/db/timezone", "/private/var/db/dyld",
    "/private/var/db/oah",
)
DEVICES = ("/dev/null", "/dev/zero", "/dev/random", "/dev/urandom")
FONTS = (".ttf", ".otf", ".ttc")
# The same on Linux, also where Nix and Guix keep it, and what a library asks to see how many cores there are.
LINUX = (
    "/usr/lib", "/usr/lib64", "/usr/lib32", "/usr/share", "/usr/local/lib", "/usr/local/share", "/lib", "/lib64", "/nix/store", "/gnu/store",
    "/etc/ld.so.cache", "/etc/fonts", "/etc/localtime", "/proc/cpuinfo", "/proc/meminfo", "/sys/devices/system/cpu",
)

# What the walls let this process read, once they are up. None is everything.
_open = None

CLOSED = (
    "A part can only read files in its own project, so this file was not opened. Do not look for another way to "
    "read it. If the part needs it, ask the person to attach it to the chat, or bring it in with add_object (a mesh "
    "or STEP model) or import_artwork (a logo or drawing), and read it by the name it is kept under."
)


INSIDE = "NURB_WALLED"  # in the environment of a process that nurb started inside Windows' walls


def _appcontainer(wait):
    if INSIDE in os.environ:
        return True
    from . import appcontainer

    return appcontainer.ready(wait)


def capabilities(wait=False):
    """What there is here. On Windows nurb tries it out as it starts, and until that is done it is nothing, unless somebody can `wait`."""
    kind = ("seatbelt" if sys.platform == "darwin" else "landlock" if sys.platform == "linux" and _landlock()
            else "appcontainer" if sys.platform == "win32" and _appcontainer(wait) else "process")
    confined = kind != "process"
    return {"kind": kind, "filesystem": confined, "network": confined, "programs": confined}


def walled(kind="part", wait=False):
    """Whether nurb keeps code away from the person's files and the internet here. There are walls of two kinds: around the
    code of a "part", which starts no program (`confine`), and around a "program" of nurb's own that reads what somebody else
    wrote and starts others from its folder (`behind`)."""
    if kind not in ("part", "program"):
        raise ValueError(f"no such walls: {kind!r}")
    here = capabilities(wait)
    return here["filesystem"] and here["network"]


def _quoted(path):
    return '"' + str(path).replace("\\", "\\\\").replace('"', '\\"') + '"'


def use_temp(folder):
    """Point this process's temp files at `folder`, before the walls go up."""
    folder = pathlib.Path(folder)
    folder.mkdir(parents=True, exist_ok=True, mode=0o777 if os.name == "nt" else 0o700)  # see platform_support.PRIVATE
    for name in ("TMPDIR", "TEMP", "TMP"):
        os.environ[name] = str(folder)
    tempfile.tempdir = str(folder)


def engine():
    """Where nurb, its Python and its packages live."""
    return [pathlib.Path(__file__).parent, *map(pathlib.Path, (sys.prefix, sys.base_prefix, sys.exec_prefix))]


def _fonts():
    """The person's font folders, and the fonts in them that are links to somewhere else."""
    folders = [pathlib.Path.home() / f for f in (("Library/Fonts",) if sys.platform == "darwin" else (".local/share/fonts", ".fonts"))]
    linked = []
    for folder in folders:
        for found, _, names in os.walk(folder):
            for name in names:
                path = pathlib.Path(found, name)
                if path.is_symlink() and path.resolve().suffix.lower() in FONTS:
                    linked.append(path.resolve())
    return [*folders, *linked]


def profile(read, write):
    """The Seatbelt profile. Paths are real ones, since that is what macOS compares."""
    engine_code = [os.path.realpath(p) for p in engine()]
    read = [os.path.realpath(p) for p in read]
    write = [os.path.realpath(p) for p in write]
    folders = [*engine_code, *SYSTEM, *read, *write]
    # Finding a file's real path asks about each folder above it. Their names, never their contents.
    above = sorted({str(p) for folder in folders for p in pathlib.PurePath(folder).parents} | {"/dev", "/etc", "/tmp", "/var"})
    said = lambda kind, paths: " ".join(f"({kind} {_quoted(p)})" for p in paths)  # noqa: E731
    return "\n".join([
        "(version 1)",
        "(deny default)",
        f"(allow file-read* {said('subpath', folders)} {said('literal', DEVICES)})",
        f"(allow file-read-metadata {said('literal', above)})",
        f"(allow file-map-executable {said('subpath', [*engine_code, *SYSTEM])})",
        # Inside these folders, never the folder itself: swapped for a link, it would
        # point the next worker's walls at whatever the link names.
        *(f"(allow file-write* (require-all (subpath {_quoted(p)}) (require-not (literal {_quoted(p)}))))" for p in write),
        '(allow file-write* (literal "/dev/null"))',
        # Facts about the computer, but not about its other programs, whose command lines can hold keys.
        "(allow sysctl-read)",
        '(deny sysctl-read (sysctl-name-regex #"^kern[.]proc"))',
        "(deny process-info*)",
        "(allow process-info* (target self))",
        "(allow signal (target self))",
    ])


def confine(read, write):
    """Wall in this process and everything it starts, for good. Raises OSError when
    the system refuses, so a caller can fail closed rather than build in the open."""
    global _open
    if sys.platform == "linux" and walled():
        read = [*read, *_fonts()]
        _confine_linux([*engine(), *LINUX, *DEVICES, *read], [*write, "/dev/null"])
        _open = tuple(os.path.realpath(p) for p in (*engine(), *LINUX, *DEVICES, *read, *write))
        _look_as_on_a_mac()
    if sys.platform == "win32" and INSIDE in os.environ:  # the walls are there since this process began
        _open = tuple(os.path.realpath(p) for p in (*engine(), os.environ["SYSTEMROOT"], *read, *write, *filter(None, [os.environ.get("NURB_BROUGHT_FONTS")])))
        _look_as_on_a_mac()
        made = os.mkdir
        # Python shuts a folder made with 0o700, as `tempfile` does, to everybody but the account. This process is less than that.
        os.mkdir = lambda path, mode=0o777, *, dir_fd=None: made(path, 0o777, dir_fd=dir_fd)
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
    read = [*read, *_fonts()]
    error = ctypes.c_char_p()
    if lib.sandbox_init(profile(read, write).encode(), 0, ctypes.byref(error)) != 0:
        said = error.value.decode(errors="replace") if error.value else "no reason given"
        raise OSError(f"macOS would not sandbox the build worker: {said}")
    _open = tuple(os.path.realpath(p) for p in (*engine(), *SYSTEM, *DEVICES, *read, *write))


# macOS leaves some things open under "deny default", so they are said: what other programs are, and memory and messages shared
# between programs, for which only the call itself can be closed. One stays open: an empty system notification, by name.
ALONE = b"""(version 1)
(deny default)
(deny syscall-unix (syscall-number SYS_shmget) (syscall-number SYS_shmat) (syscall-number SYS_shmctl) (syscall-number SYS_shmsys)
  (syscall-number SYS_semget) (syscall-number SYS_semop) (syscall-number SYS_semctl) (syscall-number SYS_semsys)
  (syscall-number SYS_msgget) (syscall-number SYS_msgctl) (syscall-number SYS_msgsnd) (syscall-number SYS_msgrcv) (syscall-number SYS_msgsys))
(deny process-info*)
(allow process-info* (target self))
(allow signal (target self))
""" + b"".join(
    # A message to the kernel can hold memory that has no address, where no limit counts it. Nothing in there sends any. Only
    # messages: without new ports as well, macOS's own malloc crashes once a program has some 80 MB.
    b"(when (defined? 'MSC_%s_trap) (deny syscall-mach (machtrap-number MSC_%s_trap)))\n" % (name, name)
    for name in (b"mach_msg", b"mach_msg_overwrite", b"mach_msg2")
)


def confine_alone():
    """Wall in this process with nothing in there but itself: no file, no network, no other program, not even nurb.
    For one that has loaded all it needs. Raises OSError when that isn't so afterwards, and does nothing where nurb has no walls."""
    if sys.platform == "linux" and walled():
        _seccomp(_only())
    if sys.platform != "darwin":
        return
    lib = ctypes.CDLL("/usr/lib/libSystem.dylib")
    lib.sandbox_init.argtypes = [ctypes.c_char_p, ctypes.c_uint64, ctypes.POINTER(ctypes.c_char_p)]
    error = ctypes.c_char_p()
    # Inside somebody else's sandbox macOS refuses this one. Those walls were made for something else, so they don't count.
    if lib.sandbox_init(ALONE, 0, ctypes.byref(error)) != 0:
        raise OSError("macOS would not wall the program in")


# ---------------------------------------------------------------- Linux

# The number of each call to the kernel that is named below, on x86_64 and on aarch64, which never had some of them.
CALLS = {
    "read": (0, 63), "write": (1, 64), "open": (2, None), "close": (3, 57), "fstat": (5, 80), "lseek": (8, 62), "mmap": (9, 222), "mprotect": (10, 226),
    "munmap": (11, 215), "brk": (12, 214), "rt_sigaction": (13, 134), "rt_sigprocmask": (14, 135), "rt_sigreturn": (15, 139), "ioctl": (16, 29),
    "sched_yield": (24, 124), "mremap": (25, 216), "madvise": (28, 233), "shmget": (29, 194), "shmat": (30, 196), "shmctl": (31, 195), "nanosleep": (35, 101),
    "getpid": (39, 172), "socket": (41, 198), "connect": (42, 203), "accept": (43, 202), "bind": (49, 200), "listen": (50, 201), "socketpair": (53, 199),
    "clone": (56, 220), "fork": (57, None), "vfork": (58, None), "execve": (59, 221), "exit": (60, 93), "kill": (62, 129), "semget": (64, 190), "semop": (65, 193),
    "semctl": (66, 191), "shmdt": (67, 197), "msgget": (68, 186), "msgsnd": (69, 189), "msgrcv": (70, 188), "msgctl": (71, 187), "fcntl": (72, 25),
    "truncate": (76, 45), "chmod": (90, None), "fchmod": (91, 52), "chown": (92, None), "fchown": (93, 55), "lchown": (94, None), "gettimeofday": (96, 169),
    "getrlimit": (97, 163), "getrusage": (98, 165), "times": (100, 153), "ptrace": (101, 117), "syslog": (103, 116), "rt_sigqueueinfo": (129, 138),
    "sigaltstack": (131, 132), "utime": (132, None), "setpriority": (141, 140), "sched_setparam": (142, 118), "sched_setscheduler": (144, 119),
    "pivot_root": (155, 41), "setrlimit": (160, 164), "chroot": (161, 51), "acct": (163, 89), "mount": (165, 40), "umount2": (166, 39), "swapon": (167, 224),
    "swapoff": (168, 225), "reboot": (169, 142), "sethostname": (170, 161), "init_module": (175, 105), "delete_module": (176, 106), "gettid": (186, 178),
    "setxattr": (188, 5), "lsetxattr": (189, 6), "fsetxattr": (190, 7), "removexattr": (197, 14), "lremovexattr": (198, 15), "fremovexattr": (199, 16),
    "tkill": (200, 130), "futex": (202, 98), "sched_setaffinity": (203, 122), "sched_getaffinity": (204, 123), "restart_syscall": (219, 128),
    "semtimedop": (220, 192), "clock_settime": (227, 112), "clock_gettime": (228, 113), "clock_getres": (229, 114), "clock_nanosleep": (230, 115),
    "exit_group": (231, 94), "tgkill": (234, 131), "utimes": (235, None), "mq_open": (240, 180), "mq_unlink": (241, 181), "kexec_load": (246, 104),
    "add_key": (248, 217), "request_key": (249, 218), "keyctl": (250, 219), "ioprio_set": (251, 30), "inotify_add_watch": (254, 27), "migrate_pages": (256, 238),
    "openat": (257, 56), "fchownat": (260, 54), "futimesat": (261, None), "fchmodat": (268, 53), "unshare": (272, 97), "set_robust_list": (273, 99),
    "get_robust_list": (274, 100), "move_pages": (279, 239), "utimensat": (280, 88), "accept4": (288, 242), "rt_tgsigqueueinfo": (297, 240),
    "perf_event_open": (298, 241), "fanotify_init": (300, 262), "prlimit64": (302, 261), "open_by_handle_at": (304, 265), "setns": (308, 268), "getcpu": (309, 168),
    "process_vm_readv": (310, 270), "process_vm_writev": (311, 271), "kcmp": (312, 272), "finit_module": (313, 273), "sched_setattr": (314, 274),
    "seccomp": (317, 277), "getrandom": (318, 278), "kexec_file_load": (320, 294), "bpf": (321, 280), "execveat": (322, 281), "userfaultfd": (323, 282),
    "membarrier": (324, 283), "rseq": (334, 293),
    # From here on both have the same.
    **{name: (n, n) for name, n in {
        "pidfd_send_signal": 424, "io_uring_setup": 425, "io_uring_enter": 426, "io_uring_register": 427, "open_tree": 428, "move_mount": 429, "fsopen": 430,
        "fsconfig": 431, "fsmount": 432, "fspick": 433, "pidfd_open": 434, "clone3": 435, "openat2": 437, "pidfd_getfd": 438, "process_madvise": 440,
        "mount_setattr": 442, "landlock_create_ruleset": 444, "landlock_add_rule": 445, "landlock_restrict_self": 446, "process_mrelease": 448, "fchmodat2": 452,
        "setxattrat": 463, "removexattrat": 466, "open_tree_attr": 467, "file_setattr": 469,
    }.items()},
}
NEWEST = 469  # what a later kernel adds is refused like on one that hasn't got it
MACHINES = {"x86_64": (0, 0xC000003E), "aarch64": (1, 0xC00000B7)}  # the column above, and the kernel's name for it

# Landlock knows files. It leaves these open, some of them only in its first versions.
REFUSED = (
    # another program, and anything that reaches into one
    "fork vfork execve execveat ptrace process_vm_readv process_vm_writev process_madvise process_mrelease kcmp pidfd_open pidfd_getfd pidfd_send_signal "
    "tkill rt_sigqueueinfo rt_tgsigqueueinfo setpriority ioprio_set migrate_pages move_pages get_robust_list perf_event_open userfaultfd "
    # the network, and the sockets other programs listen on. The line to the serve is there already
    "socket socketpair connect bind listen accept accept4 "
    "shmget shmat shmctl shmdt semget semop semtimedop semctl msgget msgsnd msgrcv msgctl mq_open mq_unlink add_key request_key keyctl "
    # calls that do what others do, past these rules
    "io_uring_setup io_uring_enter io_uring_register bpf open_by_handle_at truncate inotify_add_watch fanotify_init "
    # what only root may, which somebody's nurb in a container can be
    "mount umount2 pivot_root chroot open_tree open_tree_attr move_mount fsopen fsconfig fsmount fspick mount_setattr unshare setns swapon swapoff reboot "
    "sethostname acct syslog clock_settime init_module finit_module delete_module kexec_load kexec_file_load"
).split()
# Python copies these along with a file and would fail with it, so they do nothing and say it went well.
IDLE = "chmod fchmod fchmodat fchmodat2 chown fchown lchown fchownat utime utimes futimesat".split()
UNKNOWN = "setxattr lsetxattr fsetxattr setxattrat removexattr lremovexattr fremovexattr removexattrat file_setattr".split()
# All that a program needs which has everything loaded. Without `open` in it there is no file.
ENOUGH = (
    "read write close fstat lseek mmap mprotect munmap mremap madvise brk rt_sigaction rt_sigprocmask rt_sigreturn sigaltstack nanosleep clock_nanosleep "
    "clock_gettime clock_getres gettimeofday times getrusage getcpu getpid gettid getrandom futex sched_yield sched_getaffinity set_robust_list rseq "
    "membarrier getrlimit setrlimit restart_syscall exit exit_group"
).split()

_ALLOW, _ERRNO = 0x7FFF0000, 0x00050000  # and the number of the error; none is a call that did nothing
_LOAD, _AND, _RETURN, _EQUAL, _LEAST = 0x20, 0x54, 0x06, 0x15, 0x35  # the kernel's little language for a filter


def _call(name, *args):
    """A call to the kernel that Python has no function for. -1 is a refusal, and `ctypes.get_errno` says why."""
    libc = ctypes.CDLL(None, use_errno=True)
    libc.syscall.restype = ctypes.c_long
    column, _ = MACHINES[platform.machine()]
    return libc.syscall(ctypes.c_long(CALLS[name][column]), *(ctypes.c_long(a) if isinstance(a, int) else a for a in args))


@functools.cache
def _landlock():
    """The version of Landlock this kernel has, or 0 without it or without seccomp."""
    if platform.machine() not in MACHINES or _call("seccomp", 2, 0, ctypes.byref(ctypes.c_uint32(_ERRNO))) != 0:
        return 0
    return max(0, _call("landlock_create_ruleset", None, 0, 1))


def _on(name, *body):
    """Lines of a filter for one call. They have to end in an answer."""
    number = CALLS[name][MACHINES[platform.machine()][0]]
    return [] if number is None else [(_EQUAL, 0, len(body), number), *body]


def _when(name, arg, mask, values, then, otherwise):
    """One answer when this argument has one of these values, and another when not."""
    tests = [(_EQUAL, len(values) - n, 0, value) for n, value in enumerate(values)]
    return _on(name, (_LOAD, 0, 0, 16 + 8 * arg), (_AND, 0, 0, mask), *tests, (_RETURN, 0, 0, otherwise), (_RETURN, 0, 0, then))


def _filter(rules, otherwise):
    lines = [(_LOAD, 0, 0, 4), (_EQUAL, 1, 0, MACHINES[platform.machine()][1]), (_RETURN, 0, 0, _ERRNO | errno.EPERM), (_LOAD, 0, 0, 0),
             (_LEAST, 0, 1, NEWEST + 1), (_RETURN, 0, 0, _ERRNO | errno.ENOSYS), *rules, (_RETURN, 0, 0, otherwise)]
    return b"".join(struct.pack("=HBBI", *line) for line in lines)


def _own(name, *values):
    """This call only about this process itself."""
    return _when(name, 0, 0xFFFFFFFF, [*values, os.getpid()], _ALLOW, _ERRNO | errno.EPERM)


STARTS = ("fork", "vfork", "execve", "execveat")


def _not(starts=False):
    """Everything but what a design has no business with. `starts` is for a program that starts others: Landlock says which."""
    no = _ERRNO | errno.EPERM
    said = [*((n, no) for n in REFUSED if not (starts and n in STARTS)), *((n, _ERRNO) for n in IDLE), *((n, _ERRNO | errno.EOPNOTSUPP) for n in UNKNOWN),
            # Their arguments are out of a filter's sight, and the C library has another way for both.
            ("clone3", _ERRNO | errno.ENOSYS), ("openat2", _ERRNO | errno.ENOSYS)]
    # Emptying a file while opening it for reading, and opening it for neither: early Landlock looks at neither.
    opens = lambda name, arg: _when(name, arg, 0x203, [0x200, 0x203, 3], no, _ALLOW)  # noqa: E731
    return _filter([
        *(line for name, answer in said for line in _on(name, (_RETURN, 0, 0, answer))),
        *([] if starts else _when("clone", 0, 0x10000, [0x10000], _ALLOW, no)),  # a thread, and never a process
        *_own("kill"), *_own("tgkill"), *(line for name in ("prlimit64", "sched_setaffinity", "sched_setparam", "sched_setscheduler", "sched_setattr") for line in _own(name, 0)),
        *_when("fcntl", 1, 0xFFFFFFFF, [8, 10, 15], no, _ALLOW),  # whom a file sends a signal to, and which
        *_when("ioctl", 1, 0xFFFFFFFF, [0x8901, 0x8902, 0x5412, 0x541C], no, _ALLOW),  # the same for a socket, and typing into the terminal
        *opens("open", 1), *opens("openat", 2),
        # The times of an open file are fine, and so is no name for it. Any other does nothing.
        *_on("utimensat", (_LOAD, 0, 0, 24), (_EQUAL, 0, 3, 0), (_LOAD, 0, 0, 28), (_EQUAL, 0, 1, 0), (_RETURN, 0, 0, _ALLOW), (_RETURN, 0, 0, _ERRNO)),
    ], _ALLOW)


def _only():
    """Nothing but ENOUGH."""
    return _filter([*(line for name in ENOUGH for line in _on(name, (_RETURN, 0, 0, _ALLOW))), *_own("tgkill"), *_own("prlimit64", 0)], _ERRNO | errno.EPERM)


def _no_new_rights():
    """No program this one could start gets more than it has. Without that promise the kernel takes no rules from it."""
    if ctypes.CDLL(None).prctl(38, 1, 0, 0, 0) != 0:
        raise OSError("Linux would not wall the program in")


def _seccomp(lines):
    """Hold this process to a filter, with the threads it has."""
    class Program(ctypes.Structure):
        _fields_ = [("length", ctypes.c_ushort), ("lines", ctypes.c_char_p)]

    _no_new_rights()
    # On every thread, and without the brake some kernels put on a filtered program.
    if _call("seccomp", 1, 1 | 4, ctypes.byref(Program(len(lines) // 8, lines))) != 0:
        raise OSError(ctypes.get_errno(), "Linux would not hold the program to its calls")


def _look_as_on_a_mac():
    for name in ("exists", "isfile", "isdir"):
        setattr(os.path, name, _as_on_a_mac(getattr(os.path, name)))


def _as_on_a_mac(asks):
    """Seatbelt says that a closed file isn't there, and the others only refuse to open it. Many libraries look first, and the
    kernel makes an empty shape of a STEP file it can't open, without a word."""
    def answer(path):
        if not isinstance(path, int) and closed(path):
            real = os.path.realpath(path)
            if not any(p.startswith(real.rstrip(os.sep) + os.sep) for p in _open):  # a folder above an open one is there
                return False
        return asks(path)
    return answer


def _confine_linux(read, write, run=()):
    # Landlock holds the thread that asks and those it starts later, never one that is there already.
    if len(os.listdir("/proc/self/task")) > 1:
        raise OSError("nurb had started more than one thread before the walls went up")
    version = _landlock()
    # All there is to say about files in this version. What isn't said here stays open.
    known = (1 << 13) - 1 | (1 << 13 if version > 1 else 0) | (1 << 14 if version > 2 else 0) | (1 << 15 if version > 4 else 0)
    start, look, change = 1 << 0, 1 << 2 | 1 << 3, 1 << 1 | 1 << 4 | 1 << 5 | 1 << 7 | 1 << 8 | 1 << 12 | 1 << 13 | 1 << 14
    of_a_file = 1 << 0 | 1 << 1 | 1 << 2 | 1 << 14
    rules = _call("landlock_create_ruleset", struct.pack("=Q", known), 8, 0)
    if rules < 0:
        raise OSError(ctypes.get_errno(), "Linux would not make walls")
    try:
        for paths, may in ((read, look), (write, look | change), (run, look | start)):
            for path in dict.fromkeys(os.path.realpath(p) for p in paths):
                try:
                    folder = os.open(path, os.O_PATH | os.O_CLOEXEC)
                except OSError:
                    continue  # this computer hasn't got it
                try:
                    allowed = may & known & (-1 if stat.S_ISDIR(os.fstat(folder).st_mode) else of_a_file)
                    if _call("landlock_add_rule", rules, 1, struct.pack("=Qi", allowed, folder), 0) != 0:
                        raise OSError(ctypes.get_errno(), "Linux would not open the walls for the project")
                finally:
                    os.close(folder)
        _no_new_rights()
        if _call("landlock_restrict_self", rules, 0) != 0:
            raise OSError(ctypes.get_errno(), "Linux would not put the walls up")
    finally:
        os.close(rules)
    _seccomp(_not(starts=bool(run)))


# What the kernel itself opens to start a program that uses the system's libraries.
LOADERS = ("/lib64/ld-linux-x86-64.so.2", "/lib/ld-linux-aarch64.so.1")


NOT_STARTED = 126  # what `behind` ends with when the program never ran, as a shell says it


def behind(line, kit, read, write):
    """The command `line` inside walls: it reads its `kit`, the folders in `read` and the system's libraries, writes into the
    folder `write`, starts only what is in the kit (on Windows also what the system brings, inside the same walls), and reaches no network. Only where `walled("program")`."""
    if sys.platform == "darwin":
        return ["/usr/bin/sandbox-exec", "-p", _program_profile(kit, read, write), *line]
    if sys.platform == "win32":
        from . import appcontainer

        return appcontainer.behind(line, kit, read, write)
    # A small Python with one thread puts the walls up and becomes the program. Whatever that starts is inside them too.
    return [sys.executable, "-I", "-S", __file__, str(kit), str(write), *map(str, read), "--", *line]


def _program_profile(kit, read, write):
    kit, write, *read = (pathlib.Path(os.path.realpath(path)) for path in (kit, write, *read))
    above = sorted({str(p) for folder in (kit, write, *read) for p in folder.parents} | {"/dev", "/etc", "/tmp", "/var"})
    said = lambda kind, paths: " ".join(f"({kind} {_quoted(p)})" for p in paths)  # noqa: E731
    return "\n".join([
        "(version 1)",
        "(deny default)",
        f"(allow file-read* {said('subpath', [kit, write, *read, *SYSTEM])} {said('literal', ['/dev/null', '/dev/urandom'])})",
        f"(allow file-read-metadata {said('literal', above)})",
        '(allow file-read-data (literal "/"))',  # macOS reads the names in there as it starts any program
        f"(allow file-map-executable {said('subpath', [kit, *SYSTEM])})",
        f'(allow file-write* (require-all (subpath {_quoted(write)}) (require-not (literal {_quoted(write)}))) (literal "/dev/null"))',
        "(allow process-fork)",
        f"(allow process-exec* (subpath {_quoted(kit)}))",
        "(allow sysctl-read)",
        '(deny sysctl-read (sysctl-name-regex #"^kern[.]proc"))',
        "(deny process-info*)",
        "(allow process-info* (target self))",
        "(allow signal (target same-sandbox))",
    ])


def closed(path):
    """Whether the walls keep this process out of `path`."""
    if _open is None:
        return False
    real = os.path.realpath(path)
    return not any(real == p or real.startswith(p + os.sep) for p in _open)


def refuse(path):
    """Say so when a part names a file that is not its project's, before a reader trips over it."""
    if closed(path):
        raise ValueError(f"{path}: {CLOSED}")


def named_closed(exc):
    """Whether what went wrong names a file the walls keep out."""
    named = [exc.filename, exc.filename2] if isinstance(exc, OSError) else []
    named = [os.fsdecode(n) for n in named if isinstance(n, (str, bytes))] or re.findall(r"(?:/|[A-Za-z]:\\)[^'\"\n]+", str(exc))
    return any(os.path.isabs(n) and closed(n) for n in named)


if __name__ == "__main__":  # see `behind`
    _to = sys.argv.index("--")
    _kit, _write, *_read = sys.argv[1:_to]
    _line = sys.argv[_to + 1 :]
    try:
        # Its libraries and nothing else of the system: a program needs none of the rest.
        _confine_linux([*(p for p in LINUX if "/lib" in p or p == "/etc/ld.so.cache"), "/dev/urandom", *_read], [_write, "/dev/null"], [_kit, *LOADERS])
        os.execv(_line[0], _line)
    except OSError:
        sys.exit(NOT_STARTED)
