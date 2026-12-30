"""What an Adafruit CLUE has on board: screen, speaker, two buttons, white lights, and its sensors. Nothing to buy or to wire."""
import array
import time

import audiobusio
import board
import digitalio
import pwmio

import words

_wires, _shown = board.I2C(), None
_ears = audiobusio.PDMIn(board.MICROPHONE_CLOCK, board.MICROPHONE_DATA, sample_rate=16000, bit_depth=16)
_heard = array.array("H", [0] * 320)
_voice = pwmio.PWMOut(board.SPEAKER, frequency=440, duty_cycle=0, variable_frequency=True)
_lamp = digitalio.DigitalInOut(board.WHITE_LEDS)
_lamp.switch_to_output(False)


def _button(pin):
    it = digitalio.DigitalInOut(pin)
    it.switch_to_input(digitalio.Pull.UP)
    return it


_a, _b = _button(board.BUTTON_A), _button(board.BUTTON_B)


def _talk(number, say, hear=0, wait=0):
    while not _wires.try_lock():
        time.sleep(0.001)
    try:
        _wires.writeto(number, bytes(say))
        if wait:
            time.sleep(wait)
        answer = bytearray(hear)
        if hear:
            _wires.readfrom_into(number, answer)
        return answer
    finally:
        _wires.unlock()


def show(*lines):
    """Up to four lines on its screen, as big as they fit: show("21.5 C") or show("Get up!", "Walk a bit")."""
    global _shown
    if lines != _shown:
        words.draw(board.DISPLAY, lines)
        _shown = lines


def upside_down():
    """Call it once, first, when the board stands on its head in the case, with its USB port at the bottom. The picture is
    turned, and a() is still the button on the left as somebody sees it."""
    global _a, _b
    board.DISPLAY.rotation = (board.DISPLAY.rotation + 180) % 360
    _a, _b = _b, _a


def a():
    """Is the left button down?"""
    return not _a.value


def b():
    """Is the right button down?"""
    return not _b.value


def beep(hertz=880, seconds=0.2):
    """One tone from its small speaker. It is quiet: in the same room, not in the next one."""
    _voice.frequency, _voice.duty_cycle = hertz, 32768
    time.sleep(seconds)
    _voice.duty_cycle = 0


def lamp(on):
    """The two white lights at its top."""
    _lamp.value = bool(on)


def air():
    """(degrees Celsius, humidity in percent). The board warms its own sensor by a few degrees, so it isn't a thermometer."""
    said = _talk(0x44, b"\x24\x00", 6, 0.02)
    return (said[0] << 8 | said[1]) * 175 / 65535 - 45, (said[3] << 8 | said[4]) * 100 / 65535


_talk(0x39, b"\x81\xc0")                         # it gathers light for 0.18 seconds
_talk(0x39, b"\x8f\x09")                         # 4 times stronger, near and light
_talk(0x39, b"\x80\x07")                         # on: light and nearness


def light():
    """How bright it is in front of the screen, from 0 to 65535. Not lux: compare it with what it says in the dark."""
    said = _talk(0x39, b"\x94", 2)
    return said[1] << 8 | said[0]


def near():
    """From 0 to 255 as a hand comes closer than about 20 cm. It doesn't see farther."""
    return _talk(0x39, b"\x9c", 1)[0]


_talk(0x6A, b"\x10\x40")                         # 104 times a second
_talk(0x6A, b"\x12\x44")


def shaking(seconds=1):
    """How far it moves around where it is at rest, in thousandths of gravity. Up to 15 is a still table, 30 and more a machine
    that runs. It takes as long as you say."""
    all_, many = [], max(10, int(seconds / 0.02))
    for _ in range(many):
        said = _talk(0x6A, b"\x28", 6)
        three = [said[n + 1] << 8 | said[n] for n in (0, 2, 4)]
        all_.append([(v - 65536 if v & 0x8000 else v) * 0.061 for v in three])
        time.sleep(0.02)
    middle = [sum(one[n] for one in all_) / many for n in range(3)]
    return sum(max(abs(one[n] - middle[n]) for n in range(3)) for one in all_) / many


def loud():
    """How loud it is right now: a quiet room is under 100, talking beside it a few hundred, a clap thousands."""
    _ears.record(_heard, len(_heard))
    middle = sum(_heard) // len(_heard)
    return sum(abs(v - middle) for v in _heard) // len(_heard)
