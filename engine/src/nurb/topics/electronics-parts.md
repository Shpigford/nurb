functions: known, chain, true_shape
covers: bought parts nurb knows by name, with their numbers, pictures, true shapes and tried programs: a page for each, to read when a project needs it

## Parts nurb knows

Every one can be bought in December 2026 and was read at its maker: what it runs on and draws, how each wire and plug ends, its size and its holes. Its program is tried in the language of the boards. **Choose from here first.** Another part takes looking up, and one without a number ends in a check that fails.

Read the pages you need, several at once: `read_guide(topic="electronics-parts/pico, motion, lights")`. Always the board's, and `power` when it isn't by a socket.

PAGES

**In the design** take a part by its name, and never copy or rewrite it:

```python
from nurb import *
from nurb.electronics import *

PICO, MOTION, LIGHTS = known("pico", soldered=True), known("motion", soldered=True), known("lights")

@assembly
def night_light():
    # Flat, side by side, all looking at the person: that keeps the case thin.
    pico = device(PICO, Pos(-26, 0, 6) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    motion = device(MOTION, Pos(4, 0, 6) * true_shape(MOTION), called="motion", front="+Z", top="+Y")
    lights = device(LIGHTS, Pos(0, 44, 6) * true_shape(LIGHTS), called="lights", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    chain(pico, motion, lights)                     # four soldered wires, then a cable
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "glow", says={"glowing": "Somebody moved, so the light is on.", "waiting": "Nobody has moved.",
                             "check_motion_wire": "The motion sensor doesn't answer. Its plug may be loose."},
         tries=("Walk past.", "The front glows.", "glowing"))
    return [use("case"), pico, motion, lights, power_cable(charger, pico)]
```

**Always `true_shape()`, never a block you draw.** It lies flat, its front up, with its real holes: `Rot(90, 0, 0)` stands it up, facing `-Y`. Each page ends with where its holes, plugs and heights are on that shape, so never build one only to measure it. On a screen: `screen=[(Circle(4), "#ffffff")]`.

**On the list** for `show_things_needed` a part brings its picture: `{"name": "Motion sensor", "note": "SparkFun SEN-17374", "known": "motion", "where": "get"}`. The first part is soldered, topic `soldering`, and each one after it takes a cable.

**In the program** each part has a ready piece of the same name. Take it with `save_code(name="motion", source="ready")`, before your own program, and `import motion`. Never write another one for it, and don't change it: yours says when and what, and the pieces say how. A loose plug gives None. Of `button`, `motion` and `beeper` a CLUE's cable takes two and a Pico's all three. Two of the same part never go on one cable.

Sound: a Pico hears with `microphone`, and a CLUE by itself. Boards that talk to each other without a cable: topic `electronics-radio`.

**Another board they own:** `read_guide(topic="electronics-parts/feather rp2040")`, by what they call it.

**A board, sensor, motor or display they own that isn't here:** look it up, and nurb knows it from then on: `read_guide(topic="electronics-new")`.
