"""What nurb fetches for a board from its maker, and the only place that knows how: CircuitPython's files, and the makers'
programs that some boards need to get it.

- Nothing is fetched before somebody has asked for it, and each file only once.
- nurb takes no file but the one whose hash it knows. A program is compared again each time before it runs.
- A program gets no window, no terminal and nothing to ask. It gets the port it is for by name, and never looks for one.
- It sees no settings of the person's: they could name another port.
- A kit is many files. Only the ones nurb needs are unpacked, and each is held against the packed ones once whenever nurb
  starts, its programs again before each use.
"""

import contextlib
import hashlib
import io
import os
import pathlib
import platform
import re
import subprocess
import sys
import tarfile
import threading
import urllib.error
import urllib.request
import zipfile

from .board_finding import Trouble
from .platform_support import patiently

TOOLS = {
    # Puts software on an ESP32. MIT or Apache 2.0. For Linux the ones that need nothing of the system's.
    "espflash": {
        "version": "4.7.0",
        "url": "https://github.com/esp-rs/espflash/releases/download/v4.7.0/espflash-{}.zip",
        "for": {
            ("darwin", "arm64"): ("aarch64-apple-darwin", 7928264, "4313a4cf3e05036d4e1d8edeef938a11661eb5b9ba5759cabbf48ad4f6fbc180"),
            ("darwin", "x86_64"): ("x86_64-apple-darwin", 8059620, "3e3ca415f15f58000d351ca8dd22137c2d04384a8153f65b831553074601ee03"),
            ("linux", "arm64"): ("aarch64-unknown-linux-musl", 7971289, "a2081c002f6050a287007a93ba01cdd4c9d111181b69d5ddf7bdb71d33841c65"),
            ("linux", "x86_64"): ("x86_64-unknown-linux-musl", 8307510, "a9bf20c76ab42d0d4330bbc33707c4424d5541f5129149d889dbfa8dab476910"),
            ("win32", "x86_64"): ("x86_64-pc-windows-msvc", 7763057, "2b10333e4f4f1a26024259b0cc1942ba17f27b3c530621c6111f4c10ac70213e"),
        },
        "env": {"ESPFLASH_SKIP_UPDATE_CHECK": "true"},
        "empty": ("espflash.toml", "espflash_ports.toml"),  # it takes the first settings it finds, and looks where it runs first
    },
}


_ARDUINO = "https://downloads.arduino.cc/"
_GCC = _ARDUINO + "tools/avr-gcc-7.3.0-atmel3.6.1-arduino7-"
KITS = {
    # What makes a program for an Arduino out of its text. Arduino's own, GPL 3 or later. For Macs with an Apple chip Arduino has
    # none that runs without Rosetta, so nurb builds the same one (scripts/avr-kit). Its sources have to stay beside it for as long as it is there.
    "avr-gcc": {
        "called": "what it needs for this board", "version": "avr-gcc 7.3.0",
        "for": {
            ("darwin", "arm64"): ("https://github.com/Shpigford/nurb/releases/download/avr-kit-7.3.0-nurb1/avr-kit-7.3.0-nurb1-macos-arm64.tar.xz", 10887264, "453ca3e20205357aa16c3b2a7861d2edcaf9a299e89f4979874705952c01e3f6"),
            ("darwin", "x86_64"): (_GCC + "x86_64-apple-darwin14.tar.bz2", 36684546, "f6ed2346953fcf88df223469088633eb86de997fa27ece117fd1ef170d69c1f8"),
            ("linux", "arm64"): (_GCC + "aarch64-pc-linux-gnu.tar.bz2", 38045723, "03d322b9df6da17289e9e7c6233c34a8535d9c645c19efc772ba19e56914f339"),
            ("linux", "x86_64"): (_GCC + "x86_64-pc-linux-gnu.tar.bz2", 37630618, "bd8c37f6952a2130ac9ee32c53f6a660feb79bee8353c8e289eb60fdcefed91e"),
            ("win32", "x86_64"): (_GCC + "i686-w64-mingw32.zip", 52519412, "a54f64755fff4cb792a1495e5defdd789902a2a3503982e81b898299cf39800e"),
        },
        # The other chips' libraries are two thirds of it.
        "takes": re.compile(
            r"(bin/avr-(gcc|g\+\+|gcc-ar|ar|as|ld|objcopy|size)(\.exe)?|avr/bin/(as|ld|ar)(\.exe)?|(bin|avr/bin|libexec/gcc/avr/7\.3\.0)/[\w.+-]+\.dll"
            r"|libexec/gcc/avr/7\.3\.0/(cc1|cc1plus|collect2|lto1|lto-wrapper|liblto_plugin[\w.-]*)(\.exe)?|avr/include/.+|avr/lib/ldscripts/avr5\..+"
            r"|avr/lib/avr5/(crtatmega328p\.o|lib(c|m|atmega328p|printf_flt|printf_min|scanf_flt|scanf_min)\.a)"
            r"|lib/gcc/avr/7\.3\.0/(include|include-fixed)/.+|lib/gcc/avr/7\.3\.0/avr5/libgcc\.a|lib/gcc/avr/7\.3\.0/device-specs/specs-(atmega328p|avr5)|licenses/.+|NOTICE\.txt)"
        ),
    },
    # Arduino's own part of each program, and its small libraries. LGPL 2.1 or later, and the same file for every computer.
    "arduino-core": {
        "called": "Arduino's part of the program", "version": "arduino-core 1.8.8",
        "for": {None: (_ARDUINO + "cores/staging/avr-1.8.8.tar.bz2", 7162150, "a234c2a43dcd01ce54be665806f183b8e6ec4e966d2e3e0c3358b63023d6390c")},
        "takes": re.compile(r"cores/arduino/.+|variants/(standard|eightanaloginputs)/.+|libraries/(EEPROM|SPI|SoftwareSerial|Wire)/src/.+"),
    },
}
_whole, _unpacking = {}, threading.Lock()  # {folder: {program: its hash}} of the kits held against their packed files since nurb started


def fetch(it, folder, what):
    """One file, {url, size, sha256}, from this computer or from its maker. Never one that isn't exactly the known one.
    `what` is its name in a sentence."""
    path = _packed(it["url"], it["sha256"], folder)
    with contextlib.suppress(OSError):
        if hashlib.sha256(data := path.read_bytes()).hexdigest() == it["sha256"]:
            return data
    try:
        with urllib.request.urlopen(urllib.request.Request(it["url"], headers={"User-Agent": "nurb"}), timeout=30) as answer:
            data = answer.read(it["size"] + 1)
    except (urllib.error.URLError, TimeoutError, OSError):
        raise Trouble("offline", f"nurb couldn't get {what} from its maker. Check the internet connection and try again.") from None
    if hashlib.sha256(data).hexdigest() != it["sha256"]:
        raise Trouble("offline", f"What came from the maker of {what} isn't the file nurb knows, so nurb didn't use it. Try again later.")
    _put(path, data)
    return data


def _packed(url, sha256, folder):
    return pathlib.Path(folder) / f"{sha256[:16]}{pathlib.PurePosixPath(url).suffix}"


def _put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_name(path.name + ".part")
    part.write_bytes(data)
    patiently(lambda: os.replace(part, path))


def _here():
    machine = platform.machine().lower()
    machine = {"aarch64": "arm64", "amd64": "x86_64"}.get(machine, machine)
    return sys.platform, "x86_64" if sys.platform == "win32" else machine  # Windows on ARM runs these too


def tool(name, folder):
    """The program `name`, ready to run, in a folder of its own under `folder`. It is fetched when it isn't there."""
    known = TOOLS[name]
    if _here() not in known["for"]:
        raise Trouble("no_tool", f"nurb needs {name} for this board, and its maker has none for this computer.")
    which, size, sha256 = known["for"][_here()]
    packed = fetch({"url": known["url"].format(which), "size": size, "sha256": sha256}, folder, name)
    path = pathlib.Path(folder) / f"{name}-{known['version']}" / (f"{name}.exe" if sys.platform == "win32" else name)
    data = zipfile.ZipFile(io.BytesIO(packed)).read(path.name)
    if not path.is_file() or path.read_bytes() != data:
        _put(path, data)
    path.chmod(0o755)
    for settings in known["empty"]:
        (path.parent / settings).write_bytes(b"")
    return path


def run(name, words, folder, seconds):
    """Run a maker's program with these words after its name. Returns (whether it worked, all it said). It is stopped after `seconds`."""
    path = tool(name, folder)
    own = f"{name.upper()}_"
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(own)} | TOOLS[name]["env"]
    try:
        ran = subprocess.run(
            [str(path), *words], cwd=path.parent, env=env, timeout=seconds,
            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace",
            creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0,
        )
    except subprocess.TimeoutExpired:
        raise Trouble("busy", "The board stopped answering. Unplug it, plug it in again and try once more.") from None
    except OSError:
        raise Trouble("no_tool", f"This computer didn't let nurb run {name}, which this board needs.") from None
    return ran.returncode == 0, ran.stdout


def _files(packed, takes):
    """(path below the kit's one folder, what is in it, whether it is a program) of each file nurb needs out of a packed kit."""
    if packed[:2] == b"PK":
        whole = zipfile.ZipFile(io.BytesIO(packed))
        every = {name: (lambda name=name: whole.read(name), True) for name in whole.namelist() if not name.endswith("/")}
    else:
        tar, every = tarfile.open(fileobj=io.BytesIO(packed)), {}
        for it in tar:  # in its order, because reading back and forth in a packed file unpacks it again and again
            path = it.name.removeprefix("./").partition("/")[2]
            if (it.isfile() or it.islnk() or it.issym()) and takes.fullmatch(path):
                every[it.name] = (tar.extractfile(it).read, bool(it.mode & 0o100))
    for name, (read, runs) in every.items():
        path = name.removeprefix("./").partition("/")[2]
        if takes.fullmatch(path) and not {"", ".", ".."} & set(path.split("/")) and "\\" not in path and ":" not in path:
            yield path, read(), runs


def have(name, folder):
    """Whether a kit is on this computer already, so that using it fetches nothing."""
    its = KITS[name]["for"].get(None) or KITS[name]["for"].get(_here())
    with contextlib.suppress(OSError):
        return its is not None and _packed(its[0], its[2], folder).stat().st_size == its[1]
    return False


def missing(folder):
    """How many MB still have to be fetched for an Arduino, or 0."""
    sizes = [its[1] for name, it in KITS.items() if (its := it["for"].get(None) or it["for"].get(_here())) and not have(name, folder)]
    return round(sum(sizes) / 1e6)


def kit(name, folder):
    """The folder of the kit `name`, whole. It is fetched when it isn't there."""
    known = KITS[name]
    if (its := known["for"].get(None) or known["for"].get(_here())) is None:
        raise Trouble("no_tool", "nurb can't write programs for this board on this computer yet.")
    url, size, sha256 = its
    into = pathlib.Path(folder) / f"{name}-{sha256[:16]}"
    with _unpacking:
        programs = _whole.get(into)
        if programs is not None and all(_is(into / path, sha) for path, sha in programs.items()):
            return into
        packed, programs = fetch({"url": url, "size": size, "sha256": sha256}, folder, known["called"]), {}
        for path, data, runs in _files(packed, known["takes"]):
            sha, at = hashlib.sha256(data).hexdigest(), into / path
            if at.is_symlink() or not _is(at, sha):
                _put(at, data)
            if runs and re.match(r"(avr/)?bin/|libexec/", path):
                at.chmod(0o755)
                programs[path] = sha
        _whole[into] = programs
    return into


def _is(path, sha256):
    try:
        return hashlib.sha256(path.read_bytes()).hexdigest() == sha256
    except OSError:
        return False
