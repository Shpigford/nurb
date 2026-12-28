"""The motion sensor on the cable. It sees a warm body that moves, up to 5 m away and not through glass."""
import time

from chain import talk

SENSOR, WARMING = 0x12, 30                      # seconds after it gets power in which it sees things that aren't there
_since = None


def seen():
    """True when somebody moved since you last asked. False too in its first 30 seconds. None when it doesn't answer."""
    global _since
    state = talk(SENSOR, b"\x03", 1)
    if state is None:
        _since = None                           # it warms up again once it is back
        return None
    if _since is None:
        _since = time.monotonic()
    if state[0] & 0x0E:
        talk(SENSOR, (0x03, state[0] & 1))      # heard, so it doesn't count again
    return time.monotonic() - _since > WARMING and bool(state[0] & 0x0F)      # once somebody is gone, it says only that
