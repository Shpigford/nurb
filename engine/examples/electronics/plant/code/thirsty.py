"""The plant's face and its watering, for the CLUE. Only what CircuitPython has built in, so nothing else is copied.

One press on the right cheek (B): one small drink, or go on after a stop. Both cheeks for 3 seconds: learn the sensor again.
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
from watering import MAX_DAY, PULSE, SOAK, Plant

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


def wait_for(b, state):
    """A whole press, let go again, so it doesn't count for what comes next. nurb hears what it waits for."""
    said = None
    for pressed in (False, True, False):
        while (not b.value) != pressed:
            if said is None or time.monotonic() - said > 10:
                said = time.monotonic()
                print("nurb state=" + state)
            time.sleep(0.05)
        time.sleep(0.05)


def learn():
    """Two readings with the real sensor, kept on the board."""
    face("thirsty", "Sensor in the air", "then right cheek")
    wait_for(right, "learning air")
    air = volts()
    face("drinking", "Dip to the line", "then right cheek")      # above its line the sensor isn't waterproof
    wait_for(right, "learning water")
    wet = volts()
    if air - wet < 0.3 or wet < 0.5:
        face("lost", "I feel no", "difference")
        time.sleep(4)
        return learn()
    microcontroller.nvm[0:14] = struct.pack("<4sffBB", b"soil", air, wet, 0, 0)
    return air, wet


def learned():
    mark, air, wet, used, stopped = struct.unpack("<4sffBB", bytes(microcontroller.nvm[0:14]))
    if mark not in (b"soil", b"none") or drinks() == 65535:     # another program was here, so this box never drank
        microcontroller.nvm[14:16] = bytes(2)
    if mark == b"soil":
        return air, wet, min(used, MAX_DAY), stopped == 1
    air, wet = learn()
    return air, wet, 0, False


def keep(used, stopped):
    if microcontroller.nvm[12] != used or microcontroller.nvm[13] != stopped:
        microcontroller.nvm[12:14] = bytes((used, stopped))


def drinks():
    """All drinks of this box, ever."""
    return struct.unpack("<H", bytes(microcontroller.nvm[14:16]))[0]


def tell(plant, v, state, drank, on="off"):
    """The one line nurb reads over USB: what it feels, what it does, and its own numbers, so nurb never has to guess them."""
    print("nurb soil=%.2f state=%s air=%.2f wet=%.2f thirsty=%.2f each=%.1f wait=%d most=%d drinks=%d drank=%.1f pump=%s" % (
        v, state, plant.air, plant.wet, plant.thirsty, PULSE, SOAK, MAX_DAY, drinks(), drank, on))


def drink(seconds, plant, v):
    """Up to full speed in half a second, which keeps the start gentle."""
    tell(plant, v, "drinking", seconds, "on")
    try:
        for step in range(1, 26):
            pump.duty_cycle = 65535 * step // 25
            time.sleep(0.02)
        time.sleep(max(0, seconds - 0.5))
    finally:
        pump.duty_cycle = 0
    microcontroller.nvm[14:16] = struct.pack("<H", min(drinks() + 1, 65534))      # one that a power cut stopped was none


def run():
    air, wet, used, stopped = learned()
    plant = Plant(air, wet, wet + 0.6 * (air - wet), used, stopped, keep)
    dog = microcontroller.watchdog
    dog.timeout = 8                             # stops a loop that never ends. Not a frozen chip: against that, the glass holds less than the saucer
    dog.mode = watchdog.WatchDogMode.RAISE      # never RESET: that can't be switched off, and would cut into a copy from the computer
    held = said = drank = 0
    told, was = None, True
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
            if was and not right.value and v >= 0.5 and (small := plant.press(now)):      # never blind, not even for a press
                face("drinking", "Slurp!")
                drink(small, plant, v)
                drank = small
        was = right.value
        seconds, state = plant.step(now, v)
        if seconds:
            face("drinking", "Slurp!")
            drink(seconds, plant, v)
            drank, state = seconds, "thirsty"       # it is over, and the water still has to spread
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
        if now - said > 10 or state != told and now - said > 1:
            tell(plant, v, state, drank)
            said, told = now, state
        time.sleep(0.2)


try:
    run()
except watchdog.WatchDogTimeout:
    pump.duty_cycle = 0
    microcontroller.reset()
