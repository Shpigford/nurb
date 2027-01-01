functions: potted_plant, glass_of_water
covers: a plant that waters itself, from the list to the program, all tried together; and the pot, saucer, plant and glass to show beside any design

## A plant that waters itself

These parts, wires and programs were tried together: the wiring has only the note about the moment a pump starts, which is fine as it is, and the soil stays moist in a pretend week. **Take them as they are, and put your work into the box.** Every other choice has to be checked before it is on the list.

**With a Pico,** which is the one to buy. nurb knows all its parts by name, as in the design below. The list for `show_things_needed`, all of it: Raspberry Pi Pico without pins, `pico_bare`; soil sensor, DFRobot SEN0193, with its cable; submersible pump with a meter of tube, DFRobot FIT0800; motor driver, Adafruit MOSFET Driver 5648; cable for the motor driver, Adafruit 3894; solder, 0.8 mm, with a rosin core; micro USB data cable. From the house: a USB charger of 2.4 A or more, a drinking glass, a saucer.

**With a CLUE they own:** `known("clue")`, `"buckaroo"`, `"pump_3v"`, `"soil"` and `"charger"`. The list: Adafruit Bonsai Buckaroo 4534, its five screws are in the package; 3 V submersible pump, Adafruit 4546; soft tube, 6 mm inside, 50 cm; the soil sensor; micro USB data cable.

**What it costs** is under the list, and `show_things_needed` answers with it. Say that number and no other.

**Where it is sold,** looked up on December 27, 2026:
- With a Pico, two shops. DFRobot: sensor, pump. Adafruit: motor driver, its cable, USB cable (592), Pico (4864).
- For a CLUE. Adafruit: Buckaroo, pump, USB cable, tube, which was sold out, and any soft tube with 6 mm inside will do. DFRobot: sensor. The CLUE itself was sold out.

### The program

Never write the watering yourself. `save_code(name="waterer", source="ready")` takes nurb's own for a Pico, with `watering` and `memory` beside it, and `save_code(name="thirsty", source="ready")` the one for a CLUE, which has a face on its screen, learns its sensor with the two buttons and needs `signal="soil"` on the sensor's wire. Its CLUE stands on its head, for a cable that leaves low? Then `UPSIDE_DOWN = True` in it. Both want the pump `called="pump"`. "Less water" is `PULSE` in `watering`, the seconds of one drink.

### The design

```python
from nurb import *
from nurb.electronics import *

PICO, DRIVER_CABLE, SOIL = (known(name, soldered=True) for name in ("pico", "driver_cable", "soil"))
DRIVER, PUMP, CHARGER = known("driver"), known("pump"), known("charger")


def pipe(points, r):
    path = Spline(*points)
    return sweep(Plane(path @ 0, z_dir=path % 0) * Circle(r), path=path)


@assembly
def basil_waterer(pot_height=130.0, glass_height=80.0):
    plant = potted_plant(at=(0, 170), pot_height=pot_height)
    glass = glass_of_water(at=(112, 70), height=glass_height, across=62)
    outlet = plant.soil + 12
    if outlet < glass.rim + 5:  # or water runs on by itself after the pump stops
        reject(f"the tube ends {outlet:.0f} mm up and the glass is {glass.rim:.0f} mm tall. Use a lower glass or a taller pot.", param="glass_height")
    if glass.ml > plant.saucer_ml:
        reject(f"the glass holds {glass.ml:.0f} ml and the saucer {plant.saucer_ml:.0f} ml. Use a smaller glass.", param="glass_height")

    box, lid = use("box"), Pos(0, 0, 44) * use("lid")
    pico = device(PICO, Pos(-14, 0, 7.2) * true_shape(PICO), called="pico", front="+Z", top="+Y")
    driver = device(DRIVER, Pos(18, 0, 7.2) * true_shape(DRIVER), called="driver", front="+Z", top="+Y")
    cable, charger = device(DRIVER_CABLE, called="cable"), device(CHARGER, called="charger")
    soil = device(SOIL, Pos(0, 170 - plant.radius * 0.6, plant.soil - 9) * Rot(90, 0, 0) * true_shape(SOIL), called="soil", front="-Y", top="+Z")
    pump = device(PUMP, Pos(112, 70, glass.floor) * true_shape(PUMP), called="pump")
    # From the pump over the rim of the glass and the pot, and down to the soil. A clip of yours holds this end
    end = (28, 170 - plant.radius * 0.5)
    tube = made(add_color(pipe([(112, 70, 27), (112, 70, glass.rim + 22), (74, 96, plant.rim + 26), (*end, plant.rim + 16), (*end, outlet)], 3.5), "#cfd8e0", clear=True), "bought", "Tube, cut from the meter that comes with the pump")

    plug(cable, driver, {"red plug": "VIN", "black plug": "GND", "white plug": "SIG"})
    wire((cable, "red"), (pico, "VSYS"), "red")
    wire((cable, "black"), (pico, "GND"), "black")
    wire((cable, "white"), (pico, "GP15"), "white")
    wire((soil, "VCC"), (pico, "3V3"), "red")
    wire((soil, "GND"), (pico, "GND"), "black")
    wire((soil, "AOUT"), (pico, "GP26"), "blue", signal="soil")
    wire((pump, "red"), (driver, "OUT+"), "red")
    wire((pump, "black"), (driver, "OUT-"), "black")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    runs(pico, "waterer", most={"pump": (2, 6)}, says={"happy": "The soil is wet enough, so the pump rests.", "thirsty": "The plant would like a drink.", "drinking": "The plant is getting a drink.", "stopped for today": "It has had all the water it may get for today."})
    water(pump, holds=("glass", glass.ml), catches=("saucer", plant.saucer_ml))
    usb = power_cable(charger, pico, away="-X")  # an opening right in front of its port, and no post beside it
    return [box, lid, pico, driver, soil, pump, tube, usb, *plant, *glass]
```

What is left is yours: the box with its lid, held shut without glue, an opening for the USB plug and one for the cables, seats for both boards, and one small clip on the rim of the pot that holds the tube and lets the sensor through. Read `electronics-case`, and give it some charm. **Without solder,** when they asked for that: `known(...)` without `soldered`, a Pico H, and 3 jumper wires, pin to socket, for the soil sensor.

### Beside any other design

`potted_plant` and `glass_of_water` go with every design that has to do with a plant or with water. For anything else, draw what it stands on or hangs from in a few plain shapes, `obstacle(add_color(desk, "#c9b79c"), "Your desk")`.
