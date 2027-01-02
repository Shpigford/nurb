"""A tag on something that gets lost among others. Its light blinks when the box calls it. The same program goes on every tag."""
import time

import digitalio

import nearby
import wiring

GROUP = "finder"                        # the same word in finder.py, and another one in every project

light = digitalio.DigitalInOut(wiring.LIGHT)
light.switch_to_output(False)
me = nearby.own_name()
nearby.join(GROUP, me)
said = None
while True:
    now = time.monotonic_ns() // 1000000
    nearby.step()
    box = nearby.heard("box")
    called = box == me
    light.value = called and now // 250 % 2 == 0
    nearby.say("on" if called else "here")
    if said is None or now - said >= 10000:
        said = now
        print("nurb state=" + ("called" if called else "waiting" if box else "no_box"))
    time.sleep(0.05)
