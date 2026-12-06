"""Host services whose filesystem semantics differ between Windows and POSIX."""

import errno
import os
import pathlib
import re


def take_lock(path):
    """Hold one non-inherited descriptor until the owning serve exits.

    Both locks are released by the kernel after a crash. Never unlink the lock file:
    replacing its inode would let a second serve lock a different file at the same path.
    """
    fd = os.open(path, os.O_CREAT | os.O_RDWR, 0o600)
    os.set_inheritable(fd, False)
    try:
        if os.name == "nt":
            import msvcrt

            # msvcrt permits locking past EOF. Keeping the file empty avoids a write
            # racing with the first byte already locked by another process.
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
        else:
            import fcntl

            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError as exc:
        os.close(fd)
        if exc.errno in (errno.EACCES, errno.EAGAIN, errno.EDEADLK):
            return None
        raise
    return fd


_DEVICES = re.compile(r"^(?:CON|PRN|AUX|NUL|CLOCK\$|CONIN\$|CONOUT\$|COM[1-9¹²³]|LPT[1-9¹²³])$", re.I)


def portable_component(name):
    """A real filename on both supported desktop filesystems, never an NT device or stream."""
    return (
        isinstance(name, str)
        and bool(name)
        and name not in (".", "..")
        and name[-1] not in " ."
        and not any(ord(char) < 32 or char in '<>:"/\\|?*' for char in name)
        and _DEVICES.fullmatch(name.split(".", 1)[0].rstrip(" .")) is None
    )


def relative_file(value):
    """Parse the portable POSIX spelling stored in a project or share bundle.

    A Windows drive, backslash, alternate data stream or device name must never acquire
    a new meaning when a library moves from a Mac to a Windows computer.
    """
    if not isinstance(value, str):
        raise ValueError(f"not a project file path: {value!r}")
    path = pathlib.PurePosixPath(value)
    if (
        path.is_absolute()
        or not path.parts
        or path.as_posix() != value
        or not all(portable_component(part) for part in path.parts)
    ):
        raise ValueError(f"not a project file path: {value!r}")
    return path


def check_case_collisions(paths):
    """Refuse distinct paths that would share a file on a normal Windows volume."""
    seen = {}
    for path in paths:
        key = path.casefold()
        if key in seen and seen[key] != path:
            raise ValueError(f"project file paths differ only in case: {seen[key]!r} and {path!r}; rename one before opening on another computer")
        seen[key] = path
