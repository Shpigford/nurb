"""Host services whose filesystem semantics differ between Windows and POSIX."""

import errno
import glob
import os
import pathlib
import re
import struct
import sys


def _windows_homes():
    profile = pathlib.Path.home()
    roaming = pathlib.Path(os.environ.get("APPDATA") or profile / "AppData" / "Roaming")
    return profile / ".config" / "nurb", roaming / "nurb"


def user_config_dir():
    """The workshop settings and, unless NURB_HOME overrides it, the library."""
    if base := os.environ.get("XDG_CONFIG_HOME"):
        return pathlib.Path(base) / "nurb"
    if os.name != "nt":
        return pathlib.Path.home() / ".config" / "nurb"
    legacy, roaming = _windows_homes()
    # The supervisor uses the same rule before spawning us to recover the saved port.
    if legacy.is_dir() and not (roaming / "nurb.db").is_file():
        return legacy
    return roaming


def migrate_windows_home():
    """Move the entire closed library before the serve takes its lock."""
    if os.name != "nt" or os.environ.get("NURB_HOME") or os.environ.get("XDG_CONFIG_HOME"):
        return
    legacy, roaming = _windows_homes()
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


def _windows_dir_key(value):
    return str(pathlib.PureWindowsPath(value)).casefold()


def _windows_font_dirs():
    """System and per-user font folders that build123d 0.11.1 globs on Windows."""
    dirs = {_windows_dir_key(r"C:\Windows\Fonts")}
    win_dir = os.environ.get("WINDIR") or os.environ.get("SystemRoot")
    if win_dir:
        dirs.add(_windows_dir_key(str(pathlib.PureWindowsPath(win_dir) / "Fonts")))
    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data:
        dirs.add(_windows_dir_key(str(pathlib.PureWindowsPath(local_app_data) / "Microsoft" / "Windows" / "Fonts")))
    try:
        user = os.getlogin()
    except OSError:
        user = None
    if user:
        dirs.add(_windows_dir_key(f"C:/Users/{user}/AppData/Local/Microsoft/Windows/Fonts"))
    return dirs


def _is_windows_font_glob(pathname, font_dirs=None):
    if not isinstance(pathname, (str, os.PathLike)):
        return False
    path = pathlib.PureWindowsPath(os.fspath(pathname))
    if path.name.lower() not in ("*ttf", "*otf", "*ttc"):
        return False
    dirs = _windows_font_dirs() if font_dirs is None else font_dirs
    return str(path.parent).casefold() in dirs


def _readable_font(path):
    """True when fontTools can parse the tables build123d 0.11.1 reads during import."""
    if not os.path.isfile(path):
        return False
    from fontTools.ttLib import TTFont, TTLibError, ttCollection

    _, ext = os.path.splitext(path)
    try:
        if ext.strip(".").lower() == "ttc":
            with ttCollection.TTCollection(path) as collection:
                for font in collection:
                    _ = font["name"].names
                    if "fvar" in font:
                        _ = font["fvar"].instances
        else:
            with TTFont(path) as font:
                _ = font["name"].names
                if "fvar" in font:
                    _ = font["fvar"].instances
    except (OSError, KeyError, TTLibError, ValueError, EOFError, struct.error):
        return False
    return True


def import_build123d():
    """Import build123d, filtering unreadable Windows font files out of its startup scan.

    build123d 0.11.1 registers every file matching `*ttf`, `*otf`, or `*ttc` in the Windows
    font folders at import time without catching fontTools.ttLib.TTLibError. A single
    non-SFNT or corrupt file there (such as Windows' 4 KB mstmc.ttf) aborts `import build123d`
    even though nurb draws text only from its own bundled fonts. Once build123d defers font
    registration (0.12+), this glob filter is never triggered.
    """
    if sys.platform != "win32" or "build123d" in sys.modules:
        import build123d

        return build123d

    font_dirs = _windows_font_dirs()
    original_glob = glob.glob

    def filtered_glob(pathname, *args, **kwargs):
        results = original_glob(pathname, *args, **kwargs)
        if _is_windows_font_glob(pathname, font_dirs):
            return [entry for entry in results if _readable_font(entry)]
        return results

    glob.glob = filtered_glob
    try:
        import build123d
    finally:
        glob.glob = original_glob
    return build123d
