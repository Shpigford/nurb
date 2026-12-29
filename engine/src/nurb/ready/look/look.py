"""The head of something that drives: a small servo that looks round while its wheels stand still."""
import time

import pwmio

import wheels
import wiring

LEFT, RIGHT = 700, 2300                         # millionths of a second for 0 and 180 degrees, as nurb's piece `servo` has it
SIDE = 60                                       # degrees to each side, so the head never pulls on its cables
_out = pwmio.PWMOut(wiring.HEAD, frequency=50, duty_cycle=0)
_at = None


def _put(degrees):
    global _at
    _at = degrees
    _out.duty_cycle = int((LEFT + (RIGHT - LEFT) * degrees / 180) * 65535 / 20000)


def to(degrees, seconds=0.5):
    """Look to 90, which is straight ahead, or up to 60 degrees to a side. The wheels stop for it, and it lets go before they
    can turn again, because batteries give only so much at once. False: it sleeps or is on the cable, and nothing moved."""
    wheels.stop()
    degrees = max(90 - SIDE, min(90 + SIDE, degrees))
    start, steps = _at, max(1, int(seconds / 0.02))
    for n in range(1, steps + 1):
        if not wheels.awake():
            rest()
            return False
        _put(degrees if start is None else start + (degrees - start) * n / steps)
        time.sleep(0.02)
    time.sleep(0.1)                             # it arrives a little later than it is told
    rest()
    return True


def rest():
    """It lets go: quiet, and it draws almost nothing. A light head stays where it is."""
    _out.duty_cycle = 0
