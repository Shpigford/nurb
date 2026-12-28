"""Which port is it? For a board behind a USB chip, where only that chip says a name.

The same chips sit in 3D printers, and opening the port of one can restart it in the middle of a print. So nurb never opens
such a port to find out. It only looks at the system's list of ports, and sees which one goes and comes back while the
person pulls the cable and pushes it in again. Then it asks, and opens that one after a yes.

- The yes is to what is on the cable now. Out of the computer, it's over: most of these chips have no number of their own, or
  all the same one, so nobody can tell what is plugged in next.
- It is also over when nobody has looked at the list for a while, because then nobody saw a cable go.
- A printer that says so itself is never asked about.
- An Arduino's own number on USB doesn't settle it either: a milling machine can have an Uno for its brain.
"""

import dataclasses
import re
import time

from .board_finding import BOARDS, Trouble

GAP = 6  # seconds without a look
PRINTERS = re.compile(r"prusa|marlin|klipper|creality|\bender\b|printer", re.I)
MAKERS = (0x2C99,)  # Prusa's own number


def on_a_line(kind):
    """Whether this kind of board gets its programs over the serial line, because it has no drive."""
    return BOARDS.get(kind, {}).get("carry") == "serial"


def _is_printer(port):
    return port.usb[0] in MAKERS or PRINTERS.search(port.product) is not None


class Which:
    def __init__(self):
        self.seen, self.printers, self.at = None, frozenset(), 0.0
        self.gone = None  # the port that went, while nurb waits for it
        self.came = None  # the one that came and waits for the yes
        self.new = False  # it came without having gone first
        self.mine = None  # the one with a yes
        self.n = 0  # which question a yes is to
        self.lost = frozenset()  # printers whose cable came out while nurb was asking

    def look(self, ports):
        """Take in what is plugged in now. Nothing is opened."""
        numbers = {usb for known in BOARDS.values() for usb in (*known["runs"], *(() if known.get("carry") == "serial" else known["sketch"]), *known["loader"])}
        ports = frozenset(p for p in ports if p.usb not in numbers)
        printers = frozenset(p for p in ports if _is_printer(p))
        now, was = ports - printers, self.seen
        # With a yes its line is open, and that breaks when the cable comes out, also while nurb is busy with it.
        late = self.mine is None and time.monotonic() - self.at > GAP
        self.lost = (self.lost | (self.printers - printers)) - printers if not late else frozenset()
        self.seen, self.printers, self.at = now, printers, time.monotonic()
        if was is None or late:
            return self.again()
        left, new = was - now, now - was
        if self.mine in left:
            self.mine = None
        if self.mine:
            return
        if len(left) > 1 or len(new) > 1:
            return self.again()  # a hub, or a computer that woke up: that says nothing about one of them
        for port in left:
            self.gone, self.came = port, None
        for port in new:
            if self.gone is None or port.usb == self.gone.usb:
                self.came, self.new, self.gone, self.n = port, self.gone is None, None, self.n + 1

    def again(self):
        """Start over: it wasn't that one."""
        self.gone = self.came = None

    def yes(self, n):
        """The person said yes to question `n`. Returns the port that may be opened."""
        if self.came is None or n != self.n:
            raise Trouble("changed", "Something was plugged in or out meanwhile, so nurb connected to nothing. Pull the cable out and push it in again.")
        self.mine, self.came = self.came, None
        return self.mine

    def moved(self, port):
        """The board restarted, and its own number is on this port now. Only for one that has a number."""
        self.seen, self.mine, self.at = (self.seen - {self.mine}) | {port}, port, time.monotonic()

    def told(self):
        """What to show, or None when nothing is plugged in that could be it."""
        if self.lost:
            step = "printer"
        elif self.came:
            step = "yes"
        elif self.gone:
            step = "push"
        elif self.seen:
            step = "pull"
        else:
            return None
        return {"step": step, "which": self.n, "things": len(self.seen or ()) + (step == "push"), "printer": bool(self.printers or self.lost), **({"new": True} if step == "yes" and self.new else {})}


def still(port):
    """This port, to be opened without moving the two lines that restart a board behind a USB chip."""
    return dataclasses.replace(port, still=True)
