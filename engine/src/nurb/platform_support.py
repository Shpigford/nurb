"""Host services whose filesystem semantics differ between Windows and POSIX."""

import errno
import json
import os
import pathlib
import re
import struct
import sys
import tempfile
import time


def _windows_homes():
    profile = pathlib.Path.home()
    roaming = pathlib.Path(os.environ.get("APPDATA") or profile / "AppData" / "Roaming")
    return profile / ".config" / "nurb", roaming / "nurb"


def user_config_dir():
    """The workshop settings and, unless NURB_HOME overrides it, the library."""
    from . import only_a_test

    legacy, roaming = usual = _windows_homes()
    if base := os.environ.get("XDG_CONFIG_HOME"):
        folder = pathlib.Path(base) / "nurb"
    # The supervisor uses the same rule before spawning us to recover the saved port.
    elif os.name != "nt" or legacy.is_dir() and not (roaming / "nurb.db").is_file():
        folder = legacy  # ~/.config/nurb
    else:
        folder = roaming
    return only_a_test.settings(folder, usual)


def migrate_windows_home():
    """Move the entire closed library before the serve takes its lock."""
    if os.name != "nt" or os.environ.get("NURB_HOME") or os.environ.get("XDG_CONFIG_HOME"):
        return
    from . import only_a_test

    legacy, roaming = usual = _windows_homes()
    only_a_test.settings(legacy, usual)
    if roaming.exists() or not legacy.is_dir() or legacy.is_symlink() or legacy.is_junction():
        return
    try:
        roaming.parent.mkdir(parents=True, exist_ok=True)
        # Windows rename refuses an existing destination or open serve.lock. Never
        # copy a live database or separate it from its WAL, settings and tokens.
        legacy.rename(roaming)
    except OSError as exc:
        # A busy folder or redirected AppData on another drive can stay in place.
        print(f"Could not move the nurb library to {roaming}: {exc}", file=sys.stderr, flush=True)


# Only for its owner. On Windows Python shuts a folder made with 0o700 to everything but its owner, a walled worker of nurb's
# too, and what nurb keeps is in the person's own part of the disk there, which other accounts can't open.
PRIVATE = 0o777 if os.name == "nt" else 0o700


class _Throwaway(tempfile.TemporaryDirectory):
    """One that never costs somebody their result because another program still looks into it as it goes away."""

    def cleanup(self):
        try:
            patiently(super().cleanup)
        except HeldOpen as exc:
            print(f"  a temporary folder stays, because another program uses it: {exc}", file=sys.stderr, flush=True)


def temporary_folder(within=None, prefix="tmp"):
    """A `TemporaryDirectory` inside another folder, open to whoever may open that one."""
    folder = _Throwaway(dir=within, prefix=prefix)
    if os.name == "nt":  # made again, for the reason above
        patiently(lambda: os.rmdir(folder.name))
        os.mkdir(folder.name)
    return folder


class HeldOpen(PermissionError):
    """Another program still has the file open."""


def patiently(act, seconds=2.0):
    """`act` on a file, again for a moment while Windows says no. It refuses to delete, replace or even read a file
    that another program has open in a certain way, and virus scanners and backups do that all the time, briefly. A folder
    also counts as full (145) until the last one lets go of a file that was deleted in it."""
    until = time.monotonic() + seconds
    while True:
        try:
            return act()
        except OSError as exc:
            if os.name != "nt" or not isinstance(exc, PermissionError) and getattr(exc, "winerror", None) != 145:
                raise
            if time.monotonic() >= until:
                raise HeldOpen(*exc.args) from exc
            time.sleep(0.05)


def kept_json(file, otherwise, changing=False):
    """What a small file of nurb's own holds, or `otherwise` while there is none. `changing` is for who writes it back: then one that
    can't be read is an error and never an empty one, because what is written back would be all that is left. One that isn't JSON
    any more is put aside first, as `<name>.broken`."""
    try:
        return json.loads(patiently(lambda: file.read_text(encoding="utf-8")))
    except FileNotFoundError:
        return otherwise
    except ValueError:
        if changing:
            patiently(lambda: os.replace(file, file.with_name(f"{file.name}.broken")))
        return otherwise
    except OSError:
        if changing:
            raise
        return otherwise


def take_lock(path):
    """Hold one non-inherited descriptor until the owning serve exits.

    Both locks are released by the kernel after a crash. Never unlink the lock file:
    replacing its inode would let a second serve lock a different file at the same path.
    """
    fd = patiently(lambda: os.open(path, os.O_CREAT | os.O_RDWR, 0o600))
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


def import_build123d():
    """Import build123d, so one broken Windows font cannot stop lettering.

    On Windows, build123d registers every font in the system and user font folders on
    the first Text call, nurb's bundled fonts included, and catches only fontTools'
    TTLibError. A file with a readable header and a missing table raises KeyError, a
    truncated one AssertionError, and then no text draws at all. So on Windows a font that will not register is
    skipped, as build123d already skips one that will not open.
    """
    from . import when_used

    with when_used.loading():
        import build123d
        import trimesh  # noqa: F401  -- it takes from the same packages
    from build123d.text import FontManager

    register = FontManager.register_font
    if sys.platform == "win32" and not hasattr(register, "__wrapped__"):

        def tolerant(self, path, *args, **kwargs):
            try:
                return register(self, path, *args, **kwargs)
            except (OSError, KeyError, ValueError, EOFError, AssertionError, struct.error):
                return []

        tolerant.__wrapped__ = register
        FontManager.register_font = tolerant
    return build123d
