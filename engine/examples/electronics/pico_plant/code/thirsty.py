"""The plant's face and its watering, for a Raspberry Pi Pico. Only what CircuitPython has built in, so nothing else is copied.

One press on the right cheek, any of the four buttons: one small drink, or go on after a stop.
Both cheeks for 3 seconds, the left one is the little stick: learn the sensor again.
"""
import pwmio

import wiring

pump = pwmio.PWMOut(wiring.PUMP, frequency=20000, duty_cycle=0)     # off before anything else can fail

import time

import busdisplay
import busio
import digitalio
import displayio
import fourwire
import microcontroller
import terminalio
import vectorio
import watchdog

from memory import Memory
from watering import MAX_DAY, PULSE, SOAK, THIRSTY, Plant

PINK, WHITE, BLACK, BLUE = 0xFF8FA3, 0xFFFFFF, 0x000000, 0x58B4F0
SENSOR = 0x36
# What the screen's chip, an ST7789, wants to hear at the start: a command, how many bytes follow (128 more: wait), the bytes, the wait
START = (
    b"\x01\x80\x96"          # start anew, 150 ms
    b"\x11\x80\xff"          # wake up, 500 ms
    b"\x3a\x81\x55\x0a"      # 16 bits for each dot
    b"\x36\x01\x70"          # upright with the stick at the left, as in its maker's own example
    b"\x21\x80\x0a"          # this glass shows colors the other way round
    b"\x13\x80\x0a"          # all of the picture
    b"\x29\x80\xff"          # on, 500 ms
)


def key(pin):
    k = digitalio.DigitalInOut(pin)
    k.switch_to_input(digitalio.Pull.UP)
    return k


buttons = [key(p) for p in (wiring.BUTTON_A, wiring.BUTTON_B, wiring.BUTTON_X, wiring.BUTTON_Y)]
stick = [key(p) for p in (wiring.STICK_PRESS, wiring.STICK_UP, wiring.STICK_DOWN, wiring.STICK_LEFT, wiring.STICK_RIGHT)]


def down(keys):
    return any(not k.value for k in keys)


displayio.release_displays()
lines = fourwire.FourWire(
    busio.SPI(clock=wiring.SCREEN_CLK, MOSI=wiring.SCREEN_DIN),
    command=wiring.SCREEN_DC, chip_select=wiring.SCREEN_CS, reset=wiring.SCREEN_RST, baudrate=24000000,
)
screen = busdisplay.BusDisplay(lines, START, width=240, height=240, backlight_pin=wiring.SCREEN_BL)

# ---------------------------------------------------------------- what the board keeps when the power goes
# What the sensor said in the air and in water, stopped, how long ago each drink was, and all drinks ever.
memory, NEVER = Memory(microcontroller.nvm, "HHB6sH"), b"\xff" * 6


def kept():
    """What it learned and what it drank, or None before it learned anything."""
    if memory.said is None or memory.said[0] == memory.said[1]:
        return None
    air, water, stopped, ago, _ = memory.said
    return air, water, [n for n in ago if n != 255], stopped == 1


def keep(ago, stopped):
    memory.write(memory.said[0], memory.said[1], int(stopped), bytes(ago) + NEVER[len(ago):], drinks())


def forget():
    memory.write(0, 0, 0, NEVER, drinks())


def drinks(more=0):
    """All drinks of this box, ever. drinks(1) counts one more, once it is over: one that a power cut stopped was none."""
    ever = memory.said[4] if memory.said else 0
    if more:
        ever = min(ever + more, 65535)
        memory.write(*memory.said[:4], ever)
    return ever


# ---------------------------------------------------------------- the sensor
i2c = None


def feel():
    """What the sensor says, from about 200 in the air to 2000 in water, or None when it doesn't answer."""
    global i2c
    try:
        if i2c is None:
            i2c = busio.I2C(wiring.SOIL_CLOCK, wiring.SOIL_DATA)      # fails while nothing is plugged in
        while not i2c.try_lock():
            pass
        try:
            total = 0
            for _ in range(5):
                i2c.writeto(SENSOR, b"\x0f\x10")                      # ask for the first pad
                time.sleep(0.01)
                two = bytearray(2)
                i2c.readfrom_into(SENSOR, two)
                said = two[0] << 8 | two[1]
                if said > 4095:                                       # it wasn't ready
                    return None
                total += said
            return total // 5
        finally:
            i2c.unlock()
    except (OSError, RuntimeError, ValueError):
        if i2c is not None:
            i2c.deinit()
            i2c = None
        return None


# ---------------------------------------------------------------- the face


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


def face(mood, *said):
    """happy, thirsty, drinking or lost."""
    global shown
    if shown == (mood, said):
        return
    shown = mood, said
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
    for n, line in enumerate(said):
        g.append(words(line, 180 + 28 * n))
    screen.root_group = g


# ---------------------------------------------------------------- the first time


def wait_for_a_press(state):
    """A whole press, let go again, so it doesn't count for what comes next. nurb hears what it waits for."""
    told = None
    for pressed in (False, True, False):
        while down(buttons) != pressed:
            if told is None or time.monotonic() - told > 10:
                told = time.monotonic()
                print("nurb state=" + state)
            time.sleep(0.05)
        time.sleep(0.05)


def ask(state, mood, *said):
    """Show it until somebody presses, and then what the sensor says."""
    face(mood, *said)
    wait_for_a_press(state)
    while (said_now := feel()) is None:
        face("lost", "Is a wire", "loose?")
        time.sleep(0.5)
    return said_now


def learn():
    """Two readings with the real sensor, kept on the board."""
    forget()
    air = ask("learning air", "thirsty", "Sensor in the air", "then right cheek")
    water = ask("learning water", "drinking", "Tip in water", "then right cheek")       # never its plug
    if water - air < 200:
        face("lost", "I feel no", "difference")
        time.sleep(4)
        return learn()
    memory.write(air, water, 0, NEVER, drinks())
    return kept()


# ---------------------------------------------------------------- the pump


def tell(air, water, felt, state, drank, on="off"):
    """The one line nurb reads over USB: what it feels, as its sensor counts it and 0 for nothing, what it does, and its own numbers."""
    print("nurb soil=%d state=%s air=%d wet=%d thirsty=%d each=%.1f wait=%d most=%d drinks=%d drank=%.1f pump=%s" % (
        felt or 0, state, air, water, air + THIRSTY * (water - air), PULSE, SOAK, MAX_DAY, drinks(), drank, on))


def drink(seconds):
    """Up to full speed in half a second, which keeps the start gentle."""
    try:
        for step in range(1, 26):
            pump.duty_cycle = 65535 * step // 25
            time.sleep(0.02)
        time.sleep(max(0, seconds - 0.5))
    finally:
        pump.duty_cycle = 0
    drinks(1)


def run():
    air, water, ago, stopped = kept() or learn()
    plant = Plant(ago, stopped, keep)
    began = time.monotonic()                    # a new copy of the code doesn't set the clock back
    dog = microcontroller.watchdog
    dog.timeout = 8                             # stops a loop that never ends, and a chip that hangs: the board starts anew, the pump off
    dog.mode = watchdog.WatchDogMode.RESET
    held = said = drank = 0
    told, was = None, down(buttons)
    while True:
        dog.feed()
        now, felt = time.monotonic() - began, feel()
        wet = None if felt is None else (felt - air) / (water - air)
        pressed = down(buttons)
        if pressed and down(stick):
            held = held or now
            if now - held > 3:
                forget()
                microcontroller.reset()
        else:
            held = 0
            if pressed and not was and wet is not None and (small := plant.press(now)):      # never blind, not even for a press
                face("drinking", "Slurp!")
                tell(air, water, felt, "drinking", small, "on")
                drink(small)
                drank = small
        was = pressed
        seconds, state = plant.step(now, wet)
        if seconds:
            face("drinking", "Slurp!")
            tell(air, water, felt, "drinking", seconds, "on")
            drink(seconds)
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
            tell(air, water, felt, state, drank)
            said, told = now, state
        time.sleep(0.2)


run()
