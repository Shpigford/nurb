"""How far the next thing in front of the sensor is, by sound. On the cable."""
import time

from chain import talk

SENSOR, FAR = 0x2F, 400


def cm():
    """Centimeters, the middle one of three readings. 400 when nothing is in reach, None when the sensor doesn't answer.

    Under 2 cm it can't measure. Soft things like a coat swallow the sound, so they may count as nothing."""
    three = []
    for _ in range(3):
        said = talk(SENSOR, b"\x01", 2, 0.03)
        if said is None:
            return None
        mm = said[0] << 8 | said[1]
        three.append(mm / 10 if 20 <= mm <= FAR * 10 else FAR)
        time.sleep(0.03)
    return sorted(three)[1]
