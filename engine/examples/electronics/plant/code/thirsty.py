"""The plant's face and its watering, for the CLUE. Only what CircuitPython has built in, so nothing else is copied.

Right cheek (B): water now, or go on after a stop. Both cheeks for 3 seconds: learn the sensor again.
"""
import struct
import time

import analogio
import board
import digitalio
import displayio
import microcontroller
import pwmio
import terminalio
import vectorio
import watchdog

import wiring
from watering import Plant

PINK, WHITE, BLACK, BLUE = 0xFF8FA3, 0xFFFFFF, 0x000000, 0x58B4F0

pump = pwmio.PWMOut(wiring.PUMP, frequency=20000, duty_cycle=0)     # off before anything else can fail
soil = analogio.AnalogIn(wiring.SOIL)


def button(pin):
    b = digitalio.DigitalInOut(pin)
    b.switch_to_input(digitalio.Pull.UP)
    return b


left, right = button(board.BUTTON_A), button(board.BUTTON_B)


def volts():
    total = 0
    for _ in range(50):
        total += soil.value
        time.sleep(0.002)
    return total / 50 / 65535 * soil.reference_voltage


def color(value):
    p = displayio.Palette(1)
    p[0] = value
    return p


def dot(value, x, y, r):
    return vectorio.Circle(pixel_shader=color(value), radius=r, x=x, y=y)


def bar(value, x, y, w, h):
    return vectorio.Rectangle(pixel_shader=color(value), width=w, height=h, x=x, y=y)


def words(text, y):
    """A line of the built-in font, twice its size."""
    font = terminalio.FONT
    w, h = font.get_bounding_box()[:2]
    grid = displayio.TileGrid(font.bitmap, pixel_shader=displayio.Palette(2), width=max(1, len(text)), height=1, tile_width=w, tile_height=h)
    grid.pixel_shader[1] = WHITE
    for n, letter in enumerate(text):
        glyph = font.get_glyph(ord(letter))
        grid[n] = glyph.tile_index if glyph else 0
    g = displayio.Group(scale=2, x=120 - len(text) * w, y=y)
    g.append(grid)
    return g


shown = None


def face(mood, *lines):
    """happy, thirsty, drinking or lost."""
    global shown
    if shown == (mood, lines):
        return
    shown = mood, lines
    g = displayio.Group()
    look = {"thirsty": 10, "lost": -10}.get(mood, 0)
    for x in (75, 165):
        g.append(dot(WHITE, x, 80, 32))
        g.append(dot(BLACK, x, 80 + look, 13))
    if mood == "happy":
        g.append(dot(PINK, 120, 140, 26))
        g.append(bar(BLACK, 90, 112, 60, 28))
    elif mood == "drinking":
        g.append(dot(BLUE, 120, 142, 18))
    else:
        g.append(bar(PINK, 98, 145, 44, 8))
    for n, line in enumerate(lines):
        g.append(words(line, 180 + 28 * n))
    board.DISPLAY.root_group = g


def wait_for(b):
    """A whole press, let go again, so it doesn't count for what comes next."""
    for pressed in (False, True, False):
        while (not b.value) != pressed:
            time.sleep(0.05)
        time.sleep(0.05)


def learn():
    """Two readings with the real sensor, kept on the board."""
    face("thirsty", "Sensor in the air", "then right cheek")
    wait_for(right)
    air = volts()
    face("drinking", "Sensor in water", "then right cheek")
    wait_for(right)
    wet = volts()
    if air - wet < 0.3 or wet < 0.5:
        face("lost", "I feel no", "difference")
        time.sleep(4)
        return learn()
    microcontroller.nvm[0:12] = struct.pack("<4sff", b"soil", air, wet)
    return air, wet


def learned():
    mark, air, wet = struct.unpack("<4sff", bytes(microcontroller.nvm[0:12]))
    return (air, wet) if mark == b"soil" else learn()


def drink(seconds):
    """Softly up to full speed in half a second, so the start never asks for a big current."""
    try:
        for step in range(1, 26):
            pump.duty_cycle = 65535 * step // 25
            time.sleep(0.02)
        time.sleep(max(0, seconds - 0.5))
    finally:
        pump.duty_cycle = 0


def run():
    air, wet = learned()
    plant = Plant(air, wet, wet + 0.6 * (air - wet))
    dog = microcontroller.watchdog
    dog.timeout = 8                             # if the code hangs, it is stopped, and the board starts again below
    dog.mode = watchdog.WatchDogMode.RAISE      # never RESET: that can't be switched off, and would cut into a copy from the computer
    held = said = 0
    while True:
        dog.feed()
        now, v = time.monotonic(), volts()
        if not right.value and not left.value:
            held = held or now
            if now - held > 3:
                microcontroller.nvm[0:4] = b"none"
                microcontroller.reset()
        else:
            held = 0
            if not right.value:
                plant.button()
                face("drinking", "Slurp!")
                drink(1.0)
        seconds, state = plant.step(now, v)
        if seconds:
            face("drinking", "Slurp!")
            drink(seconds)
        elif state == "happy":
            face("happy")
        elif state == "thirsty":
            face("thirsty", "So thirsty")
        elif "wire" in state:
            face("lost", "Is a wire", "loose?")
        elif "soil" in state:
            face("lost", "Put me back", "in the soil")
        elif "glass" in state:
            face("lost", "Is the glass", "empty?")
        else:
            face("lost", "Enough", "for today")
        if now - said > 10:                     # one line nurb can read over USB
            print("nurb soil=%.2f state=%s" % (v, state))
            said = now
        time.sleep(0.2)


try:
    run()
except watchdog.WatchDogTimeout:
    pump.duty_cycle = 0
    microcontroller.reset()
