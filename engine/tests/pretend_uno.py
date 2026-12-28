"""A pretend Arduino on the other end of a `board_wire.Wire`: the program that takes new ones, the memory it writes, and a line of what its own program says."""

import time

from nurb.board_finding import Trouble

PAGE = 128


class Uno:
    def __init__(self, speed=115200, chip=b"\x1e\x95\x0f", says=b"nurb soil=512 state=happy\r\n", every=0.5):
        self.flash, self.loads_at, self.chip, self.says, self.every = bytearray(b"\xff" * 32768), speed, chip, says, every
        self.baud, self.plugged, self.loading, self.at, self.out, self.box, self.next = 115200, True, 0.0, 0, b"", b"", 0.0
        self.pages, self.pull_at, self.forgets = 0, None, None  # how many pages were written, at which one the cable comes out, and which page it keeps wrong

    def wire(self, port=None):
        self.box = self.out = b""
        return self

    def _here(self):
        if not self.plugged:
            raise Trouble("gone", "The board went away.")

    def runs(self):
        """What its chip does after a restart: "nothing" while its first step jumps to itself or there is none, or "program"."""
        return "nothing" if self.flash[:2] in (b"\xff\xcf", b"\xff\xff") else "program"

    # ---- the line

    def speed(self, baud):
        self._here()
        self.baud = baud

    def restart(self):
        self._here()
        self.loading, self.box, self.out = time.monotonic() + 1, b"", b""

    def close(self):
        pass

    def read(self, seconds=0.05):
        self._here()
        now = time.monotonic()
        if not self.out and not self.loading > now and self.runs() == "program" and self.baud == 115200 and now >= self.next:
            self.next, self.out = now + self.every, self.says
        if not self.out:
            time.sleep(min(seconds, 0.01))
        said, self.out = self.out, b""
        return said

    def write(self, data):
        self._here()
        if self.loading <= time.monotonic() or self.baud != self.loads_at:
            return
        self.box += data
        while self.box and (long := self._long()) <= len(self.box):
            one, self.box = self.box[:long], self.box[long:]
            self._do(one)

    def _long(self):
        kind = self.box[0]
        if kind == 0x64:
            return 5 + (self.box[1] << 8 | self.box[2]) if len(self.box) > 3 else 99999
        return {0x30: 2, 0x75: 2, 0x50: 2, 0x51: 2, 0x55: 4, 0x74: 5}[kind]

    def _do(self, one):
        assert one[-1:] == b"\x20"
        self.loading, answer = time.monotonic() + 1, b""
        if one[0] == 0x75:
            answer = self.chip
        elif one[0] == 0x55:
            self.at = (one[1] | one[2] << 8) * 2
        elif one[0] == 0x74:
            answer = bytes(self.flash[self.at:self.at + (one[1] << 8 | one[2])])
        elif one[0] == 0x64:
            assert self.at % PAGE == 0 and self.at < 32256, "never over the program that takes new ones"
            self.pages += 1
            if self.pages == self.pull_at:
                self.plugged = False
                raise Trouble("gone", "The board went away.")
            page = one[4:-1]
            self.flash[self.at:self.at + PAGE] = b"\0" * PAGE if self.at == self.forgets else page
        elif one[0] == 0x51:
            self.loading = 0.0
        self.out += b"\x14" + answer + b"\x10"
