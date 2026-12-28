"""Hold BOOT, press RST, let go: how somebody brings an ESP32-S2 or S3 into the small program that takes new software.

Such a board is its own USB device. When it starts that program, its port goes and another one comes, with one of three
numbers that the chip itself has and no finished thing does. nurb only looks at the system's list of ports for that. It opens
the port that came while somebody was pressing, and never one that was there before.

A board that goes and comes back as something else was only started again. What has no effect at all can't be seen, so
time counts as a try too.
"""

import time

from .board_book import BOARDS
from .board_which import _is_printer

JTAG = (0x303A, 0x1001)  # the S3. It has this number with other programs too, and the tool can bring it over by itself
LOADERS = (JTAG, (0x303A, 0x0002), (0x303A, 0x0009))
NORMAL, ONE, CHAT = 30, 120, 240  # seconds until nurb says that this is normal, tries one button, and leaves it to the chat
TRIES = 3


def by_press(kind):
    """Whether nurb puts CircuitPython on this kind after somebody pressed its buttons."""
    known = BOARDS.get(kind, {})
    return known.get("install") == "esp" and known["carry"] == "drive" and known["chip"] in ("esp32s2", "esp32s3") and "python" in known


class Press:
    def __init__(self):
        self.seen, self.gone, self.since = None, frozenset(), time.monotonic()
        self.again = 0  # how often it only started again
        self.found = None  # the port that came

    def look(self, ports):
        """Take in what is plugged in now. Returns the port that is ready for new software, or None."""
        now, was = frozenset(p for p in ports if not _is_printer(p)), self.seen
        self.seen = now
        if was is None:
            return None
        new = now - was
        self.gone |= was - now
        ready = [p for p in new if p.usb in LOADERS]
        if len(ready) == 1:
            self.found, self.gone = ready[0], frozenset()
            return self.found
        if new and self.gone:
            self.again, self.gone = self.again + 1, frozenset()
        return None

    def missed(self):
        """It came with the right number, and the tool got no answer: it only started again."""
        self.found, self.again = None, self.again + 1

    def told(self):
        """What the page shows under the pictures."""
        waited = time.monotonic() - self.since
        hint = "chat" if waited > CHAT else "one" if self.again >= TRIES or waited > ONE else "order" if self.again else "normal" if waited > NORMAL else None
        return {"step": "hold", "again": self.again, **({"hint": hint} if hint else {})}
