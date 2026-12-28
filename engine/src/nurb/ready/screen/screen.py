"""Words on the small screen on the cable."""
import board
import busdisplay
import displayio
import i2cdisplaybus

import words
from chain import bus, talk

_screen = _shown = _line = None

# START and how BusDisplay is called are from Adafruit's driver, adafruit_displayio_ssd1306: MIT license,
# Copyright (c) 2019 Scott Shawcroft for Adafruit Industries.
# https://github.com/adafruit/Adafruit_CircuitPython_DisplayIO_SSD1306
START = (
    b"\xae\x00\x20\x01\x00\x81\x01\xcf\xa1\x00\xa6\x00\xc8\x00\xa8\x01\x3f\xd5\x01\x80"
    b"\xd9\x01\xf1\xda\x01\x12\xdb\x01\x40\x8d\x01\x14\xaf\x00"
)


def show(*lines):
    """Up to four lines, as big as they fit and in the middle: show("21.5 C") or show("Freezer", "-18 C"). False when the
    screen doesn't answer."""
    global _screen, _shown, _line
    if talk(0x3D, b"\x00") is None:             # its plug is out, and it forgets how to start
        if _line is not None:
            _line.deinit()
        _screen = _shown = _line = None
        return False
    if _screen is not None and lines == _shown:
        return True
    try:
        if _screen is None:
            if not hasattr(board, "DISPLAY"):   # it would turn a CLUE's own screen off, until its reset button is pressed
                displayio.release_displays()
            _line = i2cdisplaybus.I2CDisplayBus(bus(), device_address=0x3D)
            _screen = busdisplay.BusDisplay(
                _line, START, width=128, height=64, color_depth=1, grayscale=True,
                pixels_in_byte_share_row=False, set_column_command=0x21, set_row_command=0x22, data_as_commands=True, single_byte_bounds=True)
    except (OSError, RuntimeError, ValueError):
        return False
    words.draw(_screen, lines)
    _shown = lines
    return True
