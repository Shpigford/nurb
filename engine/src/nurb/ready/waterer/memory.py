"""What the board remembers when the power goes, also when it goes while the board is saving. Plain Python, like watering.

Its memory is erased a whole page at a time. So a new copy never goes where the last good one is. A board with two pages, like
the CLUE, writes them in turn. One with a single page, like the Pico, writes each copy behind the last, because an empty place
needs no erasing. Only when that page is full is it erased, once in more than a hundred times.
"""
import struct

PAGE = 4096


def check(data):
    """A number that tells a whole copy from half of one."""
    total = 1
    for n, byte in enumerate(data):
        total = (total + (n + 1) * byte) & 0xFFFF
    return struct.pack("<H", total)


class Memory:
    def __init__(self, nvm, shape):
        """`shape` says what it holds, as struct does. `said` is the newest good copy, or None."""
        self.nvm, self.shape = nvm, "<I" + shape    # each copy starts with its number
        self.size = struct.calcsize(self.shape) + 2
        self.turns = len(nvm) >= 2 * PAGE
        self.number, self.said, self.free = 0, None, 0
        held = bytes(nvm[0:2 * PAGE if self.turns else PAGE])
        for at in (0, PAGE) if self.turns else range(0, PAGE - self.size + 1, self.size):
            copy = held[at:at + self.size]
            if copy != b"\xff" * self.size:
                if not self.turns:
                    self.free = at + self.size      # behind everything that was ever written, good or not
                if check(copy[:-2]) == copy[-2:]:
                    number, *said = struct.unpack(self.shape, copy[:-2])
                    if number > self.number:
                        self.number, self.said = number, said
                        if self.turns:
                            self.free = PAGE - at   # the other page

    def write(self, *said):
        if self.said == list(said):
            return
        data = struct.pack(self.shape, self.number + 1, *said)
        data += check(data)
        if self.turns:
            self.nvm[self.free:self.free + self.size] = data
            self.free = PAGE - self.free
        elif self.free + self.size <= PAGE:
            self.nvm[self.free:self.free + self.size] = data
            self.free += self.size
        else:
            self.nvm[0:PAGE] = data + b"\xff" * (PAGE - self.size)
            self.free = self.size
        self.number, self.said = self.number + 1, list(said)
