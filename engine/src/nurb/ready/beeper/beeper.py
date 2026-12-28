"""Beeps, from the buzzer on the cable."""
import time

from chain import talk

BUZZER = 0x34


def beep(hertz=2730, seconds=0.2, loud=4):
    """One tone, and the program waits until it is over. 2730 is the loudest. `loud` goes from 1 to 4. False when the
    buzzer doesn't answer."""
    ms = max(1, int(seconds * 1000))
    if talk(BUZZER, (0x03, hertz >> 8, hertz & 255, max(1, min(4, loud)), ms >> 8, ms & 255)) is None:
        return False
    talk(BUZZER, b"\x08\x01")                    # it stops by itself, also when the program doesn't go on
    time.sleep(seconds)
    return True


def tune(*notes):
    """Several, one after the other: tune((880, 0.1), (0, 0.1), (1320, 0.3)). A tone of 0 is a pause."""
    for hertz, seconds in notes:
        if hertz:
            beep(hertz, seconds)
        else:
            time.sleep(seconds)
