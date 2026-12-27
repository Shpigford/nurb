"""Putting CircuitPython on a board that has none, or an old one.

Such a board has a small program of its maker's, the loader, that shows up as a drive. A file in the
UF2 format copied onto it becomes the board's program. The board then restarts by itself, so a drive
that vanishes is how it looks when it worked.

- What was on the board is kept first: its files, and the program itself, where the loader hands it out. A
  Pico's doesn't, and then the page says so before anybody presses the button (`loses` in board_finding.BOARDS).
- A loader older than 0.6.1 loses a file as big as today's CircuitPython (the maker's own notes say
  so), so the loader is updated first. One older than 0.4.0 can't update itself, and nurb says so.
- The files come from their maker, over https, only when somebody has asked for this. nurb knows their
  size and hash, and takes no others.
- The loader writes as it goes, so a cable pulled in the middle can leave a board that doesn't show
  itself any more. Its loader is still there: the board's button brings it back, and the
  update starts over. nurb says so wherever that can be.
- A watchdog that is still on doesn't matter here: every loader from 0.4.0 on feeds it.
"""

import contextlib
import hashlib
import os
import pathlib
import time
import urllib.error
import urllib.request

from . import board_copy, board_kept
from .board_finding import BOARDS, Trouble, by_hand
from .board_wire import knock

FILES = {
    "clue_nrf52840_express": {
        "python": {
            "version": (11, 0, 1),
            "url": "https://downloads.circuitpython.org/bin/clue_nrf52840_express/en_US/adafruit-circuitpython-clue_nrf52840_express-en_US-11.0.1.uf2",
            "size": 1352704,
            "sha256": "e321ac7f94f8538c23c5f0a8af2bc04db1dcc1996ab7a3b9cc3ca00a080dfcbc",
        },
        "loader": {
            "version": (0, 11, 0),
            "url": "https://github.com/adafruit/Adafruit_nRF52_Bootloader/releases/download/0.11.0/update-clue_nrf52840_bootloader-0.11.0_nosd.uf2",
            "size": 77312,
            "sha256": "45e6b5b25b18588447f4dac1de3312371316cda47354274a667771f96141b174",
        },
        "loader_enough": (0, 6, 1),
        "loader_updates_itself": (0, 4, 0),
        "help": "https://learn.adafruit.com/adafruit-clue/update-bootloader",
    },
    # Their loader is part of the chip: it can't be too old, and nothing can break it.
    "raspberry_pi_pico": {
        "python": {
            "version": (11, 0, 1),
            "url": "https://downloads.circuitpython.org/bin/raspberry_pi_pico/en_US/adafruit-circuitpython-raspberry_pi_pico-en_US-11.0.1.uf2",
            "size": 1828864,
            "sha256": "ce8943f41f8e04aee73f86dc36ffe707f2886f83a80959442b1c24a09fae2765",
        },
    },
    "raspberry_pi_pico_w": {
        "python": {
            "version": (11, 0, 1),
            "url": "https://downloads.circuitpython.org/bin/raspberry_pi_pico_w/en_US/adafruit-circuitpython-raspberry_pi_pico_w-en_US-11.0.1.uf2",
            "size": 2841600,
            "sha256": "59e7aa1df53ba710b98a1bf1d5a3da7c937ecfc632bb8444d62ccab6f2f9bd8a",
        },
    },
}
STEP = 64 * 1024
SETTLES = 10  # seconds until a board that got all of a program has left its loader


def fetch(it, folder):
    """One of the maker's files, from this computer or from its maker. Never one that isn't exactly the known one."""
    path = pathlib.Path(folder) / f"{it['sha256'][:16]}.uf2"
    with contextlib.suppress(OSError):
        if hashlib.sha256(data := path.read_bytes()).hexdigest() == it["sha256"]:
            return data
    try:
        with urllib.request.urlopen(urllib.request.Request(it["url"], headers={"User-Agent": "nurb"}), timeout=30) as answer:
            data = answer.read(it["size"] + 1)
    except (urllib.error.URLError, TimeoutError, OSError):
        raise Trouble("offline", "nurb couldn't get CircuitPython from its maker. Check the internet connection and try again.") from None
    if hashlib.sha256(data).hexdigest() != it["sha256"]:
        raise Trouble("offline", "What came from CircuitPython's maker isn't the file nurb knows, so nurb didn't use it. Try again later.")
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_suffix(".part")
    part.write_bytes(data)
    os.replace(part, path)
    return data


def _send(drive, data, arrived=lambda part: None):
    """Copy a program onto a loader's drive. The board restarts as soon as it has the last block, often before the
    computer has finished, so an error here says nothing: the caller looks at what comes back."""
    with contextlib.suppress(OSError):
        with open(pathlib.Path(drive) / "nurb.uf2", "wb") as f:
            for at in range(0, len(data), STEP):
                f.write(data[at:at + STEP])
                f.flush()
                os.fsync(f.fileno())  # each piece, so that what is said to have arrived has
                arrived(min(1.0, (at + STEP) / len(data)))


def update(board, look, wire_to, backup, files, say=lambda words, press=None, done=None: None, seconds=60, patience=180):
    """Bring a board to today's CircuitPython.

    `look()` gives the one Found board of this kind that is plugged in, or None. `wire_to(port)` opens its line,
    `backup` is a new folder, `files` the folder for downloads. `say(words, press)` tells the person what happens,
    and `press` is what they have to do, when nurb can't. Returns the Found board, and how many files were kept."""
    if board not in FILES:
        raise Trouble("unknown_board", "nurb can't update this board yet. Its maker's website says how to put CircuitPython on it.")
    known, name, press = FILES[board], BOARDS[board]["name"], by_hand(board, "to_loader")

    def wait(ok, seconds, twice=False):
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if (found := look()) and ok(found):
                return found
            time.sleep(0.25)
        if twice:
            raise Trouble("no_loader", f"The {name} didn't get ready for the update. Unplug it, plug it in again and try once more.")
        return None

    first = look()
    say("Getting CircuitPython", done=0.0)
    python = fetch(known["python"], files)
    loader = fetch(known["loader"], files) if "loader" in known else None
    now = look()
    if now is None:
        raise Trouble("gone", f"The {name} isn't plugged in.")
    if first and (first.mode, first.uid) != (now.mode, now.uid):
        # What the person was told before the press was about the other one.
        raise Trouble("swapped", "Another board was plugged in meanwhile, so nurb changed nothing. Try again with the board you mean.")
    kept = 0
    if now.mode == "python":
        # Its files are never left behind unsaved only because the drive is slow to show up.
        now = now if now.drive else wait(lambda f: f.mode != "python" or f.drive, 20)
        if now is None:
            raise Trouble("no_drive", f"nurb sees the {name}, and not its drive, so it can't keep a copy of what is on it. {by_hand(board, 'to_safe')}")
    if now.mode == "python":
        say("Keeping a copy of what is on the board")
        kept = _keep_files(now, wire_to, backup)
    for turn in range(4):
        found = _loader(now, wait, name, press, say)
        if not found.drive:
            found = wait(lambda f: f.mode == "loader" and f.drive, 20) or found
        if not found.drive:
            raise board_copy.closed() if found.closed else Trouble("no_drive", f"The {name} is ready for the update, and its drive doesn't show up on this computer. Unplug it, plug it in again and try once more.")
        if found.read_only:
            raise Trouble("read_only", f"This computer doesn't let nurb write on the drive of the {name}.")
        program = backup / "program.uf2"
        if turn == 0 and not program.exists():
            say("Keeping a copy of what is on the board")
            kept += _keep_program(found.drive, program)
        if loader and (not found.version or found.version < known["loader_updates_itself"]):
            raise Trouble("old_loader", f"This {name} is one of the first, and nurb can't update it by itself. Nothing on it has changed: unplug it and plug it in again to use it as before. Its maker shows how to update it: {known['help']}")
        older = loader is not None and found.version < known["loader_enough"]
        words = "Updating the board. Leave it plugged in"
        start, end = (0.2, 0.3) if older else (0.3, 0.95)
        say(words, done=start)
        _send(found.drive, loader if older else python, lambda part: say(words, done=start + (end - start) * part))
        # It restarts. What it comes back as says whether it worked.
        wait(lambda f: f.port != found.port or f.mode != "loader" or not f.drive, SETTLES)
        now = wait(lambda f: f.mode == "python" and f.drive and f.version or f.mode == "other" or f.mode == "loader" and f.drive, seconds) or look()
        if now is None:
            now = _back(wait, name, press, say, patience)
        if not older and now.mode == "python" and now.version == known["python"]["version"]:
            return now, kept
    raise Trouble("not_updated", f"The update of the {name} didn't work. {press} Then try once more.")


def _back(wait, name, press, say, seconds):
    # A new loader may have written over the end of the old program, which then can't start or show itself.
    say(f"Waiting for the {name}", press)
    found = wait(lambda f: True, seconds)
    if found is None:
        raise Trouble("gone", f"The {name} didn't come back. {press} Then try once more.")
    return found


def _keep_files(found, wire_to, backup):
    wire = None
    with contextlib.suppress(Trouble):
        # Best without its program writing at the same time. One that can't be stopped can still be copied.
        wire = wire_to(found.port)
        board_copy.quiet(wire)
    try:
        return board_copy.keep(found.drive, backup)
    except OSError as wrong:
        if (trouble := board_copy.on_drive(wrong, found.board)).why == "gone":
            trouble = Trouble("gone", "nurb couldn't copy what is on the board, so it changed nothing. Plug it in again and try once more.")
        raise trouble from None
    finally:
        if wire:
            wire.close()


def _keep_program(drive, to):
    """The program that is on the board, as the loader gives it. Copied back onto the loader's drive, it runs again."""
    try:
        data = (pathlib.Path(drive) / "CURRENT.UF2").read_bytes()
    except FileNotFoundError:
        return 0
    except OSError:
        raise Trouble("gone", "nurb couldn't copy the program that is on the board, so it changed nothing. Plug it in again and try once more.") from None
    to.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    to.write_bytes(data)
    board_kept.close(to.parent)
    return 1


def _loader(now, wait, name, press, say):
    """The board in its loader: by itself, or with the person's help."""
    if now.mode == "loader":
        return now
    say(f"Getting the {name} ready")
    with contextlib.suppress(Trouble):
        knock(now.port.device)
        if found := wait(lambda f: f.mode == "loader", 15):
            return found
    say(f"Waiting for the {name}", press)
    return wait(lambda f: f.mode == "loader", 180, twice=True)
