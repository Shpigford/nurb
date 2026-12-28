"""A program onto an Arduino Uno or Nano, and what is on one, over its serial line.

A small program at the end of the chip's memory listens for a second after each restart, and takes pages of 128 bytes. It speaks
STK500 (Atmel's application note 061), the few words of it that Arduino's own tools use too.

- Nothing is written before the chip has said that it is an ATmega328P. A 3D printer behind the same USB chip has another one.
- The first page goes last. Until then it holds one step that jumps to itself, so when the cable comes out halfway the chip
  does nothing and all its pins are let go. It takes a new program all the same.
- Every page is read back before the first one goes on.
- These boards have no number of their own. nurb writes one beside its program, in the last page there is room for, with the
  version and what the program has to look like. So it knows both again after the cable was out.
"""

import hashlib
import secrets
import struct
import time

from .board_arduino import BOARDS, MARK
from .board_finding import Found, Trouble

PAGE = 128
CHIP = b"\x1e\x95\x0f"  # an ATmega328P
SPEEDS = (115200, 57600)  # of the program that takes new ones: today's, and the one on older Nanos and most copies of them
TALKS = 115200  # and of the person's own
STAYS = b"\xff\xcf" * (PAGE // 2)  # jumps to itself, wherever it starts
_NOTE = struct.Struct("<5s6s8sH16s")
_NAME = b"nurb\x01"


class _Loader:
    def __init__(self, wire, name):
        self.wire, self.name = wire, name
        for speed in SPEEDS:
            wire.speed(speed)
            for _ in range(2):
                wire.restart()
                if self._hello():
                    if self.ask(b"\x75", 3) != CHIP:
                        raise Trouble("other_chip", f"This isn't an {name}: it has another chip. nurb changed nothing on it.")
                    self.ask(b"\x50")
                    return
        raise Trouble("no_answer", f"It didn't answer like an {name}. If something is plugged into its pins 0 and 1, take that out and try again. nurb changed nothing on it.")

    def _hello(self):
        for _ in range(5):
            self.wire.write(b"\x30\x20")
            got, end = b"", time.monotonic() + 0.2
            while time.monotonic() < end:
                got += self.wire.read(0.05)
                if got.endswith(b"\x14\x10"):
                    while self.wire.read(0.05):  # what it said to the ones before
                        pass
                    return True
        return False

    def ask(self, said, answers=0):
        """What it answers to one command, `answers` bytes of it."""
        self.wire.write(said + b"\x20")
        got, end = b"", time.monotonic() + 1
        while len(got) < answers + 2 and time.monotonic() < end:
            got += self.wire.read(0.1)
        if len(got) != answers + 2 or got[:1] != b"\x14" or got[-1:] != b"\x10":
            raise Trouble("no_answer", f"The {self.name} stopped answering. Nothing is broken: unplug it, plug it in again and try once more.")
        return got[1:-1]

    def _at(self, at):
        self.ask(b"\x55" + struct.pack("<H", at // 2))  # it counts in words

    def read(self, at):
        self._at(at)
        return self.ask(b"\x74" + struct.pack(">H", PAGE) + b"F", PAGE)

    def write(self, at, page):
        self._at(at)
        self.ask(b"\x64" + struct.pack(">H", PAGE) + b"F" + page)

    def leave(self):
        """Its program starts, and is heard from now on."""
        self.ask(b"\x51")
        self.wire.speed(TALKS)


def _pages(image):
    return [image[at:at + PAGE].ljust(PAGE, b"\xff") for at in range(0, len(image), PAGE)]


def meet(wire, port, kind):
    """(the board on this line as Found, (the version of nurb's on it, whether something else is), everything that is on it).
    Its program starts again after that."""
    known = BOARDS[kind]
    loader, mark = _Loader(wire, known["name"]), known["room"]
    has = b"".join(loader.read(at) for at in range(0, mark + MARK, PAGE))
    loader.leave()
    name, uid, rev, long, sha = _NOTE.unpack_from(has, mark)
    ours = name == _NAME
    whole = ours and hashlib.sha256(has[:long]).digest()[:16] == sha
    theirs = not whole and has[:PAGE] != STAYS and has[:mark].strip(b"\xff") != b""
    board = Found("arduino", port.__class__(port.device, port.usb, (uid if ours else secrets.token_bytes(6)).hex().upper(), port.product, port.still), kind)
    return board, ((rev.decode("ascii", "replace"), True) if whole else None, theirs), has[:mark].rstrip(b"\xff")


def put(wire, kind, image, rev, uid, say=lambda words, done=None: None):
    """This program onto the board and started. Whatever goes wrong before the end, the chip does nothing after it."""
    known = BOARDS[kind]
    mark, name = known["room"], known["name"]
    if len(image) > mark:
        raise ValueError("more than there is room for")  # board_arduino.build has said so before
    note = _NOTE.pack(_NAME, bytes.fromhex(uid), rev.encode("ascii"), len(image), hashlib.sha256(image).digest()[:16]).ljust(PAGE, b"\xff")
    first, *others = _pages(image)
    goes = [*((PAGE * n, page) for n, page in enumerate(others, 1)), (mark, note)]
    loader, steps = _Loader(wire, name), 2 * len(goes) + 2
    say(f"Copying to the {name}", done=0.0)
    loader.write(0, STAYS)
    for n, (at, page) in enumerate(goes, 1):
        loader.write(at, page)
        say(f"Copying to the {name}", done=n / steps)
    for n, (at, page) in enumerate(goes, len(goes) + 1):
        if loader.read(at) != page:
            raise Trouble("not_whole", f"The {name} didn't keep the program as it was sent. Try once more, with another cable if it happens again.")
        say(f"Checking what is on the {name}", done=n / steps)
    loader.write(0, first)
    if loader.read(0) != first:
        loader.write(0, STAYS)
        raise Trouble("not_whole", f"The {name} didn't keep the program as it was sent. Try once more, with another cable if it happens again.")
    loader.leave()
    say(f"Starting the {name}", done=1.0)


def hex_file(image):
    """A program as the file that Arduino's tools read, to keep a copy of what was on a board."""
    rows = [bytes([len(part), at >> 8, at & 255, 0]) + part for at in range(0, len(image), 16) for part in [image[at:at + 16]]]
    return "".join(f":{(row + bytes([-sum(row) & 255])).hex().upper()}\n" for row in [*rows, b"\x00\x00\x00\x01"])
