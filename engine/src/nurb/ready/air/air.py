"""How warm and how damp it is, from the AHT20 sensor on the cable."""
from chain import talk

SENSOR = 0x38


def _sum(said):
    """The check number its maker puts behind each answer, so half an answer never counts."""
    crc = 0xFF
    for byte in said:
        crc ^= byte
        for _ in range(8):
            crc = (crc << 1 ^ 0x31) & 0xFF if crc & 0x80 else crc << 1
    return crc


def read():
    """(degrees Celsius, humidity in percent), or None when the sensor doesn't answer."""
    state = talk(SENSOR, b"\x71", 1)
    if state is None:
        return None
    if state[0] & 0x18 != 0x18:                 # new, or without power for a moment
        talk(SENSOR, b"\xbe\x08\x00", 0, 0.01)
    said = talk(SENSOR, b"\xac\x33\x00", 7, 0.09)
    if said is None or said[0] & 0x80 or _sum(said[:6]) != said[6]:
        return None
    damp = said[1] << 12 | said[2] << 4 | said[3] >> 4
    warm = (said[3] & 0x0F) << 16 | said[4] << 8 | said[5]
    return warm * 200 / 1048576 - 50, damp * 100 / 1048576


def fahrenheit(celsius):
    return celsius * 1.8 + 32
