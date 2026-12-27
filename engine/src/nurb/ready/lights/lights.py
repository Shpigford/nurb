"""The stick with ten colored lights, on the cable. Colors go from 0 to 255."""
from chain import talk

STICK = 0x23
MOST = 5                                        # of 31. All ten in white then draw about 100 mA, which every board can give


def _bright(share):
    # Said before each color: a stick that was unplugged starts at full brightness.
    return talk(STICK, (0x77, max(1, min(MOST, int(MOST * share + 0.5)))))


def color(red, green, blue, share=1):
    """All ten in one color. `share` makes them darker: 0.2 is a fifth. None when the stick doesn't answer."""
    return None if _bright(share) is None else talk(STICK, (0x72, red, green, blue))


def one(number, red, green, blue):
    """Only this one, counted from 1 to 10. The others stay as they are."""
    if _bright(1) is not None:
        # The order for one light counts from 0 on newer sticks and from 1 on older ones. These three mean the same on both.
        for order, value in ((0x73, red), (0x74, green), (0x75, blue)):
            talk(STICK, (order, 1, number - 1, value))


def off():
    talk(STICK, b"\x78")
