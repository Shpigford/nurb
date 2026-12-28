"""Weighs, with the NAU7802 board on the cable and a load cell in its clamps."""
import time

from chain import talk

SCALE = 0x2A
_nothing, _per_gram, _ready = None, None, False


def _start():
    global _ready
    if talk(SCALE, b"\x00\x01") is None:
        return False
    talk(SCALE, b"\x00\x00")
    talk(SCALE, b"\x00\x86", 0, 0.6)             # awake, with its own steady 3 V for the load cell
    talk(SCALE, b"\x01\x2f")                    # 3.0 V, 128 times stronger
    talk(SCALE, b"\x02\x00")                    # 10 readings a second
    talk(SCALE, b"\x15\x30")
    talk(SCALE, b"\x1c\x80")
    talk(SCALE, b"\x00\x96", 0, 0.5)
    talk(SCALE, b"\x02\x04")                    # finds its own zero
    for _ in range(100):
        time.sleep(0.02)
        state = talk(SCALE, b"\x02", 1)
        if state is None or state[0] & 8:       # gone, or it found none
            return False
        if not state[0] & 4:
            _ready = True
            return True
    return False


def raw(times=5):
    """What the board counts, the average of some readings. None when it doesn't answer."""
    global _ready
    if not _ready and not _start():
        return None
    total = 0
    for _ in range(times):
        for _ in range(30):
            state = talk(SCALE, b"\x00", 1)
            if state is None or not state[0] & 0x04:
                _ready = False                  # it lost its power for a moment
                return None
            if state[0] & 0x20:
                break
            time.sleep(0.01)
        else:
            return None
        said = talk(SCALE, b"\x12", 3)
        if said is None:
            return None
        count = said[0] << 16 | said[1] << 8 | said[2]
        total += count - (1 << 24) if count & 0x800000 else count
    return total / times


def empty():
    """What is on it now counts as nothing. Call it at the start, or when somebody presses a button."""
    global _nothing
    _nothing = raw(10)
    return _nothing is not None


def teach(grams):
    """With a known weight on it, after empty(). Returns the number to keep, for `per_gram`."""
    global _per_gram
    now = raw(10)
    if now is None or _nothing is None or not grams or now == _nothing:
        return None
    _per_gram = (now - _nothing) / grams
    return _per_gram


def per_gram(number):
    """The number teach() gave, from another day."""
    global _per_gram
    _per_gram = number


def grams():
    """The weight. None when the board doesn't answer, or before empty() and teach()."""
    now = raw()
    return None if now is None or _nothing is None or not _per_gram else (now - _nothing) / _per_gram
