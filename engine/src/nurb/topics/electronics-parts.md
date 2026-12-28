functions: known, chain, true_shape
covers: bought parts nurb knows by name, with their numbers, pictures, true shapes and tried programs: a page for each, to read when a project needs it

## Parts nurb knows

Every one can be bought in December 2026, needs no soldering, and was read at its maker: what it runs on and draws, how each wire and plug ends, its size and its holes. Its program is tried in the language of the boards. **Choose from here first.** Another part takes looking up, and one without a number ends in a check that fails.

Read the pages you need, several at once: `read_guide(topic="electronics-parts/pico, motion, lights")`. Always the board's, `pico` or `clue`, and `power` when it isn't by a socket.

PAGES

**In the design** take a part by its name, and never copy or rewrite it:

```python
from nurb import *
from nurb.electronics import *

PICO, MOTION, LIGHTS = known("pico"), known("motion"), known("lights")

@assembly
def night_light():
    pico = device(PICO, Pos(0, 0, 4) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    motion = device(MOTION, Pos(0, -30, 20) * Rot(90, 0, 0) * true_shape(MOTION), called="motion", front="-Y")
    lights = device(LIGHTS, Pos(0, 0, 40) * true_shape(LIGHTS), called="lights", front="+Z", top="+Y")
    charger = device(known("charger"), called="charger")
    chain(pico, motion, lights)                     # the cables, and all their wires
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "glow", says={"glowing": "Somebody moved, so the light is on.", "waiting": "It's dark, and nobody has moved.", "daytime": "It's bright enough, so the light stays off.",
                             "check_motion_wire": "The motion sensor doesn't answer. Its plug may be loose."}, numbers={"lux": ("Light", "lux")},
         tries=("Cover the small window with your hand and walk past.", "The front glows.", "glowing"))
    return [use("case"), pico, motion, lights]
```

`true_shape(MOTION)` lies flat, its front up, with its real holes: `Rot(90, 0, 0)` stands it up, facing `-Y`. Each page ends with where its holes, plugs and heights are on that shape, so never build a part only to measure one.

**On the list** for `show_things_needed` a part brings its picture: `{"name": "Motion sensor", "note": "SparkFun SEN-17374", "known": "motion", "where": "get"}`. One cable for each part on the small plug.

**In the program** each part has a ready piece of the same name. Take it with `save_code(name="motion", source="ready")`, before your own program, and `import motion`. Never write another one for it, and don't change it: yours says when and what, and the pieces say how. What they need beside them, `chain` and `words`, comes along by itself. They find the cable by themselves, and a loose plug gives None and never stops the program. Of `button`, `motion` and `beeper` a CLUE's cable takes two and a Pico's all three. Two of the same part never go on one cable.

Sound: a Pico hears with `microphone`, and a CLUE by itself. Nothing here sends anything through the air, see `electronics-start`.

**Another board they own:** `read_guide(topic="electronics-parts/feather rp2040")`, by what they call it.

**A board, sensor, motor or display they own that isn't here:** look it up, and nurb knows it from then on: `read_guide(topic="electronics-new")`.
