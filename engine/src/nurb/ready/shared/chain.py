"""The cable with the small white or black plugs. Every part on it shares two wires, and each answers to a number of its own.

A loose plug never stops the program: a part that doesn't answer gives None, and is asked again the next time.
"""
import time

import board
import busio

import wiring

_bus = None


def bus():
    """The two wires, for a screen. It raises RuntimeError while nothing is plugged in."""
    global _bus
    if _bus is None:
        # A Pico and a CLUE both have this line, GP4 and GP5 on a Pico, and a CLUE has parts of its own on it.
        _bus = board.I2C() if hasattr(board, "I2C") else busio.I2C(wiring.SCL, wiring.SDA)
    return _bus


def talk(number, say, hear=0, wait=0):
    """Sends these bytes to a part, waits, and gives back as many bytes as it should answer. None: it doesn't answer."""
    try:
        wires = bus()
        for _ in range(200):                    # a screen may be busy on the same wires
            if wires.try_lock():
                break
            time.sleep(0.001)
        else:
            return None
        try:
            answer = bytearray(hear)
            if say and hear and not wait:       # in one go, as the data sheets draw it
                wires.writeto_then_readfrom(number, bytes(say), answer)
                return answer
            if say:
                wires.writeto(number, bytes(say))
            if wait:
                time.sleep(wait)
            if hear:
                wires.readfrom_into(number, answer)
            return answer
        finally:
            wires.unlock()
    except (OSError, RuntimeError):
        return None
