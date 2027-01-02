"""The box that finds things: turn the knob to a number, press it, and the tag with that number blinks.

A tag gets its number the first time it is heard, and keeps it when the power fails. Press again, and the light goes out.
"""
import time

import microcontroller

import knob
import nearby
import screen

GROUP = "finder"                        # the same word in tag.py, and another one in every project
BLINKS = 30000                          # milliseconds
DARK = 60000                            # the screen wears out, so it goes dark when nobody has turned the knob
MOST = 60                               # tags

kept = microcontroller.nvm
tags = []
if kept[0] == 0x4E and kept[1] <= MOST:     # else it is new, or something else was on this board
    tags = [str(kept[2 + 6 * n:8 + 6 * n], "ascii") for n in range(kept[1])]


def keep(tag):
    """The number of tags comes last: when the power fails before that, this one is only heard again."""
    tags.append(tag)
    at = 2 + 6 * (len(tags) - 1)
    kept[at:at + 6] = tag.encode()
    kept[0:2] = bytes((0x4E, len(tags)))


nearby.join(GROUP, "box")
chosen, turned, until, used, said = 0, None, 0, 0, None
while True:
    now = time.monotonic_ns() // 1000000
    nearby.step()
    for who in nearby.others():
        if len(who) == 7 and who[0] == "t" and who[1:] not in tags and len(tags) < MOST:
            keep(who[1:])
            used = now
    clicks, pressed = knob.clicks(), knob.pressed()
    if clicks is not None and clicks != turned:
        if turned is not None and tags:
            chosen, until = (chosen + clicks - turned) % len(tags), 0
        turned, used = clicks, now
    if pressed and tags:
        until, used = 0 if now < until else now + BLINKS, now
    calls = now < until
    me = "t" + tags[chosen] if tags else None
    nearby.say(me if calls else "nobody")
    if clicks is None:
        state = "check_knob_plug"
    elif not tags:
        state = "no_tags"
    elif not calls:
        state = "ready"
    elif nearby.heard(me) == "on":
        state = "blinks"
    else:                               # it takes a second or two until a tag has heard it
        state = "calls" if nearby.heard(me) or until - now > BLINKS - 6000 else "no_answer"
    if calls or now - used < DARK:
        seen = screen.show(*(("No tags", "yet") if not tags else (str(chosen + 1), {"blinks": "blinks", "calls": "calling", "no_answer": "no answer"}.get(state, "press me"))))
    else:
        seen = screen.show()
    if said is None or now - said >= 10000:
        said = now
        print("nurb tags=%d chosen=%d state=%s" % (len(tags), chosen + 1 if tags else 0, state if seen else "check_screen_plug"))
    time.sleep(0.05)
