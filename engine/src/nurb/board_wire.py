"""The serial line to a board: read, write, and nothing else. pyserial does the work on each system."""

import errno
import sys
import time

from .board_finding import Trouble

GONE = "The board went away. Plug it in again and try once more: nothing is broken."


LINUX = "Linux doesn't let you talk to boards yet. Run this once in a terminal, then log out and in again: sudo usermod -aG dialout $USER"


def _trouble(wrong):
    code = getattr(wrong, "errno", None)
    said = str(wrong)
    if code in (errno.EBUSY, errno.EAGAIN) or "exclusively lock" in said or "Access is denied" in said or "PermissionError(13" in said:
        return Trouble("in_use", "Another program is talking to the board. Close it, then try again.")
    if code in (errno.EACCES, errno.EPERM):
        return Trouble("not_allowed", LINUX if sys.platform.startswith("linux") else "This computer doesn't let nurb talk to the board.")
    return Trouble("gone", GONE)


class Wire:
    def __init__(self, device, still=False):
        """`still` is for a board behind a USB chip: there the chip's two control lines restart it."""
        import serial

        try:
            # Exclusive: two programs that read one board each get half of what it says.
            self.port = serial.Serial(None, 115200, timeout=0.05, write_timeout=5, exclusive=True)
            self.port.port = device
            if still:
                self.port.dtr = self.port.rts = False
            self.port.open()
        except (OSError, ValueError) as wrong:
            raise _trouble(wrong) from None

    def read(self, seconds=0.05):
        """What came, at most `seconds` later. Raises Trouble("gone") when the board is unplugged."""
        try:
            self.port.timeout = seconds
            first = self.port.read(1)
            return first + self.port.read(self.port.in_waiting) if first else b""
        except (OSError, TypeError, AttributeError):
            raise Trouble("gone", GONE) from None

    def write(self, data):
        try:
            self.port.write(data)
        except (OSError, TypeError, AttributeError):
            raise Trouble("gone", GONE) from None

    def speed(self, baud):
        try:
            self.port.baudrate = baud
        except (OSError, ValueError, TypeError, AttributeError):
            raise Trouble("gone", GONE) from None

    def restart(self):
        """Restart an Arduino with the chip's two control lines, and forget what it said before."""
        try:
            self.port.dtr = self.port.rts = False
            time.sleep(0.1)
            self.port.dtr = self.port.rts = True
            time.sleep(0.05)
            self.port.reset_input_buffer()
        except (OSError, TypeError, AttributeError):
            raise Trouble("gone", GONE) from None

    def close(self):
        try:
            self.port.close()
        except (OSError, TypeError, AttributeError):
            pass


def knock(device):
    """Open the line at 1200 baud and close it: a board takes that as a wish to be updated and goes to its loader."""
    import serial

    try:
        port = serial.Serial(device, 1200, timeout=0.05, write_timeout=1)
        time.sleep(0.1)
        try:
            port.dtr = False
        finally:
            port.close()
    except (OSError, ValueError) as wrong:
        # The board may be gone before the line is closed, which is what was asked for.
        if (trouble := _trouble(wrong)).why != "gone":
            raise trouble from None
