"""The board's own light, warm and a little uneven, like a candle."""
import math
import time

import board
import neopixel

light = neopixel.NeoPixel(board.NEOPIXEL, 1, brightness=1, auto_write=True)
said = -10

while True:
    now = time.monotonic()
    much = 0.55 + 0.2 * math.sin(now * 2.1) + 0.1 * math.sin(now * 5.3)
    light[0] = (int(150 * much), int(70 * much), int(12 * much))
    if now - said >= 10:
        said = now
        print("nurb state=glowing")
    time.sleep(0.04)
