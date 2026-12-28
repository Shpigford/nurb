"""The knob that turns without an end and can be pressed, on the cable. A full turn has 20 clicks."""
from chain import talk

KNOB, PRESS = 0x36, b"\x01\x00\x00\x00"
_down, _ready = False, False


def clicks():
    """How many clicks it was turned since it got power: more to the right, less to the left. None when it doesn't answer."""
    said = talk(KNOB, b"\x11\x30", 4, 0.008)
    if said is None:
        return None
    count = said[0] << 24 | said[1] << 16 | said[2] << 8 | said[3]
    return -(count - (1 << 32) if said[0] & 0x80 else count)


def pressed():
    """True once for each press. Ask at least ten times a second. None when it doesn't answer."""
    global _down, _ready
    if not _ready:
        for setting in (b"\x01\x03", b"\x01\x0b", b"\x01\x05"):       # it listens, and is held up while nobody presses
            if talk(KNOB, setting + PRESS) is None:
                return None
        _ready = True
    said = talk(KNOB, b"\x01\x04", 4, 0.008)
    if said is None:
        _ready = False
        return None
    before, _down = _down, not said[0] & 1
    return _down and not before
