functions:
covers: two or more boards that talk to each other without a cable, over Bluetooth: a tag that has to be found, a button in one room and a light in another, a sensor outside

## Boards that talk to each other

nurb writes the programs for all of them, tries what it can, and the person puts each on its board with a press. No Wi-Fi, no password, no pairing and no phone. It reaches through a room or two. Say that walls and metal shorten it, and never promise a distance.

**Each board is a design of its own in one project:** an `@assembly` with its case, its board and its `runs()`, and a program for each. Two boards in one assembly are refused. A dozen alike tags are one design with `set_plate` and `count` 12, and the same program goes on each: in Assemble they plug in one after the other and press. Give the boards names of their own, `called="tag"` and `called="box"`.

### Which boards

- **A Pico can't,** also not a Pico W or 2 W: nurb's language has no Bluetooth on them. A CLUE can, and so can an ESP32, C3, C6 or S3 and an nRF52840. An S2 can't.
- **To buy, with power from a USB charger:** a Seeed Studio XIAO ESP32C3, 21 x 17.8 mm, `known("seeed_xiao_esp32c3")`, or an Adafruit QT Py ESP32C3, which takes the small plug too, `known("adafruit_qtpy_esp32c3")`. Read its page first. nurb hasn't tried these itself: say so once. The XIAO ESP32C3 needs the small antenna from its package on, and room for it in the case.
- **Never a bare radio module,** or any board whose page doesn't say that nurb puts CircuitPython on it. It needs a loading tool and a circuit board of its own, and nurb can do neither for it yet. When nothing else meets the wish, say what it costs in size or battery life to take one that nurb can program, and let them choose.

### A battery: say this before anybody buys

**Of the boards that have Bluetooth, a CLUE runs on AA batteries, and a Feather nRF52840, ESP32 V2 or ESP32-S3 on the lithium battery that its USB charges:** `electronics-parts/lithium`. Never the other way round, and no battery on any other, like a XIAO or a QT Py: the USB cable can charge what is connected, and a coin cell or an AA battery that is charged can leak, burst or burn. nurb refuses the wire. Those get a USB charger, or a power bank that stays on with little current.

These programs keep the radio awake, so a part that has to hear something at any moment draws a lot, all the time:

- A CLUE lasts a few days on three AA, with its screen dark. Nobody has measured it, so say "a few days" and no more.
- A coin cell would be empty after about a day, and an ESP32 draws more than one can give.

**So a tiny tag on a coin cell that waits for months can't be done in nurb yet.** Say that in one sentence, in days and not in milliamperes, and offer what can, for them to choose: tags that hang on a USB cable, or lights on a thin cable along the shelf, with no battery at all. Never tell them to have the code written somewhere else, and never say that nurb can't program this: it can, and only the battery is the matter.

### The ready piece

`save_code(name="nearby", source="ready")`, then your own program. Take nothing else for it.

```python
import time

import nearby

nearby.join("toms-shed", "box")                      # the same word in all programs of this project, then this one's name, up to 8 letters
while True:
    nearby.step()                                    # at least ten times a second. It never waits
    nearby.say("go")                                 # what this one says from now on, up to 13 letters
    door = nearby.heard("door")                      # what that one says, or None when nothing came from it for 5 seconds
    print("nurb state=" + ("alone" if door is None else "together"))
    time.sleep(0.05)
```

- **It says how things are, again and again,** and never that something happened once: "open", not "was opened". So nothing gets lost for good. A word takes a second or two to arrive.
- `nearby.others()` are the names of all it hears. `nearby.own_name()` is a name made of the chip's number, so one program does for many boards.
- **None is no answer,** like an empty battery. Give that a state and a sentence.
- **Choose a group word of their own** for each project, or the neighbor's box lights these tags too.
- **Anybody close by can hear it and could say the same.** Nothing private goes in there, and nothing that moves or gets hot may listen: nurb refuses that. It can say something.

### Ready programs: a box that finds tags

`save_code(name="tag", source="ready")` and `save_code(name="finder", source="ready")` are tried against each other, also with 30 tags, lost words and an empty battery. Put your own word for GROUP in both with `edit_code`.

- **The tag** blinks when it is called: a light with its resistor on a pin, `signal="light"`. `runs(board, "tag", says={"waiting": "It waits for the box.", "called": "The box calls it, so it blinks.", "no_box": "It doesn't hear the box."}, tries=("Turn the knob to its number and press it.", "The tag blinks.", "called"))`
- **The box** has `known("knob")` and `known("screen")`: `chain(box, knob, screen)`. They turn the knob to a number and press, and that tag blinks for half a minute. It numbers the tags as it first hears them, up to 60, and keeps that without power. So nobody sets a number: choose 1, see which blinks, and write 1 on it. `runs(board, "finder", says={"no_tags": "It hasn't heard a tag yet.", "ready": "Turn the knob to a number and press it.", "calls": "It calls the tag.", "blinks": "The tag blinks.", "no_answer": "That tag doesn't answer. It may be too far away or have no power.", "check_knob_plug": "The knob doesn't answer. Its plug may be loose.", "check_screen_plug": "The screen doesn't answer. Its plug may be loose."}, numbers={"tags": "Tags", "chosen": "Number"}, tries=("Turn the knob to a number and press it.", "That tag blinks.", "blinks"))`

nurb tried these programs on pretend boards, and not on real ones.
