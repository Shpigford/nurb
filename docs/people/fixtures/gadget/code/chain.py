import time

import board
import busio

import wiring

_bus = None


def bus():
    global _bus
    if _bus is None:
        _bus = board.I2C() if hasattr(board, "I2C") else busio.I2C(wiring.SCL, wiring.SDA)
    return _bus


def talk(number, say, hear=0, wait=0):
    try:
        wires = bus()
        for _ in range(200):
            if wires.try_lock():
                break
            time.sleep(0.001)
        else:
            return None
        try:
            answer = bytearray(hear)
            if say and hear and not wait:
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
