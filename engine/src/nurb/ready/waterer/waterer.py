"""Waters a plant when its soil gets dry, on a board without a screen and with a sensor that gives volts.

When to water is in watering.py, and what survives a power cut in memory.py. Only what CircuitPython has built in.
"""
import pwmio

import wiring

pump = pwmio.PWMOut(wiring.PUMP, frequency=20000, duty_cycle=0)     # off before anything else can fail

import time

import analogio
import board
import microcontroller
import watchdog

from memory import Memory
from watering import MAX_DAY, PULSE, SOAK, THIRSTY, Plant

AIR, WET = 2.6, 1.2     # volts of the sensor in the air and in water
NEVER = 255

probe = analogio.AnalogIn(wiring.SOIL)
memory = Memory(microcontroller.nvm, "%dBBI" % MAX_DAY)     # how long ago each drink of the last day was, stopped, all drinks ever


def feel():
    """How wet, 0 as in the air and 1 as in water, or None when a wire is loose. And the volts."""
    volts = sum(probe.value for _ in range(64)) / 64 * 3.3 / 65535
    return (None if volts < 0.3 or volts > 3.1 else (AIR - volts) / (AIR - WET)), volts


def drink(seconds):
    """Up to full speed in half a second, which keeps the start gentle."""
    try:
        for step in range(1, 26):
            pump.duty_cycle = 65535 * step // 25
            time.sleep(0.02)
        time.sleep(max(0, seconds - 0.5))
    finally:
        pump.duty_cycle = 0


*ago, stopped, drinks = memory.said or [NEVER] * MAX_DAY + [0, 0]


def keep(ago, stopped):
    ago = [min(n, NEVER - 1) for n in ago][-MAX_DAY:]
    memory.write(*(ago + [NEVER] * (MAX_DAY - len(ago)) + [int(stopped), drinks]))


def tell(volts, state, drank):
    print("nurb soil=%.2f state=%s air=%.2f wet=%.2f thirsty=%.2f each=%.1f wait=%d most=%d drinks=%d drank=%.1f" % (
        volts, state, AIR, WET, AIR - THIRSTY * (AIR - WET), PULSE, SOAK, MAX_DAY, drinks, drank))


plant = Plant([n for n in ago if n != NEVER], bool(stopped), keep)
dog = microcontroller.watchdog
dog.timeout = 8                             # stops a loop that never ends: the board starts anew, the pump off
# On a CLUE the other mode could never be switched off again
dog.mode = watchdog.WatchDogMode.RESET if "pico" in board.board_id else watchdog.WatchDogMode.RAISE
began, told, drank = time.monotonic(), None, 0
while True:
    dog.feed()
    now = time.monotonic() - began
    wet, volts = feel()
    seconds, state = plant.step(now, wet)
    if seconds:
        drinks, drank = drinks + 1, seconds
        plant._keep(now)                    # the count too, before the pump runs
        tell(volts, state, drank)
        drink(seconds)
        told = now
    elif told is None or now - told >= 10:
        tell(volts, state, drank)
        told = now
    time.sleep(1)
