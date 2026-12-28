"""What nurb fetches for a board from its maker, and the only place that knows how: CircuitPython's files, and the makers'
programs that some boards need to get it.

- Nothing is fetched before somebody has asked for it, and each file only once.
- nurb takes no file but the one whose hash it knows. A program is compared again each time before it runs.
- A program gets no window, no terminal and nothing to ask. It gets the port it is for by name, and never looks for one.
- It sees no settings of the person's: they could name another port.
"""

import contextlib
import hashlib
import io
import os
import pathlib
import platform
import subprocess
import sys
import urllib.error
import urllib.request
import zipfile

from .board_finding import Trouble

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


def fetch(it, folder, what):
    """One file, {url, size, sha256}, from this computer or from its maker. Never one that isn't exactly the known one.
    `what` is its name in a sentence."""
    path = pathlib.Path(folder) / f"{it['sha256'][:16]}{pathlib.PurePosixPath(it['url']).suffix}"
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


def _put(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_suffix(".part")
    part.write_bytes(data)
    os.replace(part, path)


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
