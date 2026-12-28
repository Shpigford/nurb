"""How much something shakes, like a washing machine, from the LIS3DH sensor on the cable."""
import time

from chain import talk

SENSOR = 0x18


def _now():
    said = talk(SENSOR, b"\xa8", 6)
    if said is None:
        return None
    three = [said[n + 1] << 8 | said[n] for n in (0, 2, 4)]
    return [(v - 65536 if v & 0x8000 else v) / 16 for v in three]       # thousandths of what gravity pulls


def strength(seconds=1):
    """How far it moves around where it is at rest, in thousandths of gravity. Up to 15 is a still table, 30 and more a machine
    that runs. It takes as long as you say. None when the sensor doesn't answer."""
    state = talk(SENSOR, b"\x20", 1)
    if state is None:
        return None
    if state[0] != 0x57:                        # it sleeps whenever it gets power
        talk(SENSOR, b"\x20\x57")               # 100 times a second, all three ways
        talk(SENSOR, b"\x23\x88")               # fine steps
        time.sleep(0.1)
    all_, many = [], max(10, int(seconds / 0.02))
    for _ in range(many):
        now = _now()
        if now is None:
            return None
        all_.append(now)
        time.sleep(0.02)
    middle = [sum(one[n] for one in all_) / many for n in range(3)]
    return sum(max(abs(one[n] - middle[n]) for n in range(3)) for one in all_) / many
