"""How used the air is, from the CO2 sensor on the cable."""
import time

from chain import talk

SENSOR = 0x62
_last, _since = None, None


def _whole(said):
    """Its maker puts a check number behind every two bytes, so half an answer never counts."""
    for at in range(0, len(said), 3):
        crc = 0xFF
        for byte in said[at:at + 2]:
            crc ^= byte
            for _ in range(8):
                crc = (crc << 1 ^ 0x31) & 0xFF if crc & 0x80 else crc << 1
        if crc != said[at + 2]:
            return False
    return True


def read():
    """(CO2 in ppm, degrees Celsius, humidity in percent), new every 5 seconds. None in its first seconds, or its plug is loose."""
    global _last, _since
    ready = talk(SENSOR, b"\xe4\xb8", 3, 0.002)
    if ready is None:
        _last = _since = None
        return None
    now = time.monotonic()
    if _since is None or now - _since > 20:         # it only measures when it is told to, also after its plug was loose
        talk(SENSOR, b"\x21\xb1", 0, 0.002)
        _since = now
    if _whole(ready) and (ready[0] & 7 or ready[1]):
        said = talk(SENSOR, b"\xec\x05", 9, 0.002)
        if said is not None and _whole(said):
            _since = now
            _last = said[0] << 8 | said[1], (said[3] << 8 | said[4]) * 175 / 65535 - 45, (said[6] << 8 | said[7]) * 100 / 65535
    return _last
