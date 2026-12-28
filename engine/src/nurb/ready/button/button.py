"""The button with a light in it, on the cable."""
from chain import talk

BUTTON = 0x6F


def pressed():
    """True once for each press, also for one that came while the program slept. None when the button doesn't answer."""
    state = talk(BUTTON, b"\x03", 1)
    if state is None:
        return None
    if state[0] & 2:
        talk(BUTTON, (0x03, state[0] & 4))      # heard, so it doesn't count again
        return True
    return False


def held():
    """Is a finger on it right now?"""
    state = talk(BUTTON, b"\x03", 1)
    return None if state is None else bool(state[0] & 4)


def glow(light):
    """Its light, from 0 for off to 255."""
    talk(BUTTON, (0x19, max(0, min(255, int(light)))))
    talk(BUTTON, b"\x1a\x01")
    talk(BUTTON, b"\x1b\x00\x00")               # steady, not pulsing
    talk(BUTTON, b"\x1d\x00\x00")
