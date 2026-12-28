"""A small servo: an arm that turns to where you say and stays there."""
import time

import pwmio

import wiring

LEFT, RIGHT = 700, 2300                         # millionths of a second, a little less than it can, so it never pushes against its end
_out = pwmio.PWMOut(wiring.SERVO, frequency=50, duty_cycle=0)
_at = None


def _put(degrees):
    global _at
    _at = max(0, min(180, degrees))
    _out.duty_cycle = int((LEFT + (RIGHT - LEFT) * _at / 180) * 65535 / 20000)


def turn(degrees, seconds=0.6):
    """From 0 to 180, in about this time. The first turn after a start is as fast as it can."""
    start = _at
    if start is not None:
        steps = max(1, int(seconds / 0.02))
        for n in range(1, steps):
            _put(start + (degrees - start) * n / steps)
            time.sleep(0.02)
    _put(degrees)
    time.sleep(0.4 if start is None else 0.1)


def rest():
    """It lets go: quiet, and it draws almost nothing. A light arm stays where it is."""
    _out.duty_cycle = 0
