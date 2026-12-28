"""The walls around the build worker.

A part is Python that an AI wrote, and it can arrive from a stranger's share link. So on
macOS the process that runs it starts with nothing allowed, and gets back only what a
build needs:

- It reads nurb itself, its Python and packages, the system's libraries, the fonts
  installed here, and its own project as the serve wrote it out. Every other file is
  closed: the rest of the person's files, other projects, nurb's database and logins.
- It writes only to its project's work folder and the shared font cache.
- It reaches no network, no other program and no system service.

One worker builds one project (`engine_run._EngineWorker`), because what one part left
in memory is there for the next. What a build needs from anywhere else, the serve reads
and hands over: copies of nurb's own settings, and answers about the slicer.

On other platforms the worker contains crashes and timeouts, but does not isolate
filesystem, network or process access. `capabilities` reports that distinction to the
desktop; a process boundary is not an OS sandbox.
"""

import ctypes
import os
import pathlib
import re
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

# What the walls let this process read, once they are up. None is everything.
_open = None

CLOSED = (
    "A part can only read files in its own project, so this file was not opened. Do not look for another way to "
    "read it. If the part needs it, ask the person to attach it to the chat, or bring it in with add_object (a mesh "
    "or STEP model) or import_artwork (a logo or drawing), and read it by the name it is kept under."
)


def capabilities():
    confined = sys.platform == "darwin"
    return {"kind": "seatbelt" if confined else "process", "filesystem": confined, "network": confined, "programs": confined}


def walled():
    """Whether nurb keeps the code of a design away from the person's files and the internet here."""
    here = capabilities()
    return here["filesystem"] and here["network"]


def _quoted(path):
    return '"' + str(path).replace("\\", "\\\\").replace('"', '\\"') + '"'


def use_temp(folder):
    """Point this process's temp files at `folder`, before the walls go up."""
    folder = pathlib.Path(folder)
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    for name in ("TMPDIR", "TEMP", "TMP"):
        os.environ[name] = str(folder)
    tempfile.tempdir = str(folder)


def engine():
    """Where nurb, its Python and its packages live."""
    return [pathlib.Path(__file__).parent, *map(pathlib.Path, (sys.prefix, sys.base_prefix, sys.exec_prefix))]


def _fonts():
    """The person's font folder, and the fonts in it that are links to somewhere else."""
    folder = pathlib.Path.home() / "Library/Fonts"
    linked = []
    for found, _, names in os.walk(folder):
        for name in names:
            path = pathlib.Path(found, name)
            if path.is_symlink() and path.resolve().suffix.lower() in FONTS:
                linked.append(path.resolve())
    return [folder, *linked]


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
    macOS refuses, so a caller can fail closed rather than build in the open."""
    global _open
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
    For one that has loaded all it needs. Raises OSError when that isn't so afterwards, and does nothing off a Mac."""
    if sys.platform != "darwin":
        return
    lib = ctypes.CDLL("/usr/lib/libSystem.dylib")
    lib.sandbox_init.argtypes = [ctypes.c_char_p, ctypes.c_uint64, ctypes.POINTER(ctypes.c_char_p)]
    error = ctypes.c_char_p()
    # Inside somebody else's sandbox macOS refuses this one. Those walls were made for something else, so they don't count.
    if lib.sandbox_init(ALONE, 0, ctypes.byref(error)) != 0:
        raise OSError("macOS would not wall the program in")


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
    named = [os.fsdecode(n) for n in named if isinstance(n, (str, bytes))] or re.findall(r"/[^'\"\n]+", str(exc))
    return any(os.path.isabs(n) and closed(n) for n in named)
