"""The small microphone, on two pins of a Pico. It says how loud it is, and never keeps what it hears."""
import array
import math

import audiobusio

import wiring

_ears = audiobusio.PDMIn(wiring.MIC_CLOCK, wiring.MIC_DATA, sample_rate=16000, bit_depth=16)
_heard = array.array("H", [0] * 480)
_WAKES = 160        # it sleeps between two looks, and needs 10 ms until what it says is right
# Its data sheet: at 94 decibels a tone fills a twentieth of what fits (-26 dBFS), which is 1040 on average here.
_AT_94 = 1040


def loud():
    """How loud it is right now, in rough decibels, over 20 ms. None: a wire is loose."""
    for _ in range(5):
        got = _ears.record(_heard, len(_heard))
        if got >= 2 * _WAKES:               # the board was busy when it is less
            break
    else:
        return None
    sound = _heard[_WAKES:got]
    if max(sound) == min(sound):            # even a silent room isn't as flat as that
        return None
    middle = sum(sound) / len(sound)
    swing = sum([abs(v - middle) for v in sound]) / len(sound)
    return 94 + 20 * math.log(max(swing, 1) / _AT_94, 10)
