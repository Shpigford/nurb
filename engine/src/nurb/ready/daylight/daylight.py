"""How bright it is, from the VEML7700 light sensor on the cable."""
import time

from chain import talk

SENSOR = 0x10


def lux():
    """About 1 is a dark room with a night light, 100 a room in the evening, 400 a desk by day. It ends at 4400, which is
    anything brighter. None when the sensor doesn't answer."""
    state = talk(SENSOR, b"\x00", 2)
    if state is None:
        return None
    if state[0] or state[1]:                    # it sleeps whenever it gets power
        talk(SENSOR, b"\x00\x00\x00")
        time.sleep(0.25)
    said = talk(SENSOR, b"\x04", 2)
    return None if said is None else (said[1] << 8 | said[0]) * 0.0672
