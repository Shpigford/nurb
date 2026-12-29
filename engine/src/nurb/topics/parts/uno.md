place: 30
covers: for simple things, when they own one

## An Arduino Uno

`known("uno")`, only when they have one. **Read `electronics-arduino` first: it says what an Uno can't do.** Its pins give 5 V, so nothing on the small plug goes on it.

**Its own end of a wire is a metal pin that is pushed into one of its black sockets, and everything else is soldered, as in every design.** Never plan it "without soldering", and never take a breadboard, unless they ask for that. A bare wire would fall out of the socket, so each one gets the pin of a jumper wire, which they have from the kit: one end is cut off and soldered to the part's wire. Just write the wire. nurb puts the step, the tube, the solder and the jumper wires in:

```python
UNO, SOIL = known("uno"), known("soil", soldered=True)
wire((soil, "VCC"), (uno, "5V"), "red")
wire((soil, "GND"), (uno, "GND"), "black")
wire((soil, "AOUT"), (uno, "A0"), "blue", signal="soil")
```

`D2` to `D12` are free for anything on or off, `A0` to `A5` for what gives a voltage. Leave `D0` and `D1` free, they are the cable, and `D13` too when something moves. `A4` and `A5` are also SDA and SCL, at 5 V. `5V` gives 400 mA for all parts together, `3V3` 50 mA. There are three `GND` and one `5V`. **When several parts need `5V`,** write each wire to it all the same: nurb joins up to four to one pin.

**An LED from the kit** has two bare legs, and its resistor goes on the long one:

```python
LED = component("Red LED, 5 mm, with a 330 ohm resistor", pins={"long leg": need(5.0, low=4.5, high=5.5, takes=10, end="bare"), "short leg": back(end="bare")}, sources=[("5 V less 2 V over 330 ohms is 9 mA", "Ohm's law")],
    face={"name": "LED", "size": [8, 8], "color": "red", "corner": 4, "thick": 8, "pieces": [{"piece": "lead", "names": ["long leg", "short leg"], "at": [0, 4], "side": "left", "around": "none"}]})
wire((lamp, "long leg"), (uno, "D7"), "red", signal="lamp", how="Solder the resistor with the stripes orange, orange, brown, gold to the long leg first")
wire((lamp, "short leg"), (uno, "GND"), "black")
```

**Only when they ask for a breadboard or no soldering:** `known("breadboard_alone")` ($4.95), whose half rows are `"1 left"` to `"30 left"` (holes a to e) and `"1 right"` to `"30 right"` (f to j), and parts without `soldered=True`. Never describe a breadboard yourself: its holes would have no names in the pictures.

**On the first list:** "Jumper wires, pin to pin", one for each wire, `have` when they have the kit, "Solder, 0.8 mm, with a rosin core" and "Heat-shrink tube, 3 mm".

It has a big square USB plug and no micro USB, so `known("charger")` doesn't fit. Take this one, and put "USB cable for an Arduino Uno, USB-A to USB-B" on the list, unless they have it:

```python
CHARGER = component("USB charger, 2 A or more, and a USB-B data cable", pins={"USB": supply(5.0, gives=2000, end="usb-b"), "GND": ground(end="usb-b")}, sources=[("5 V, 2 A or more", "printed on the charger")])
```

In the case: 68.6 x 53.3 mm with four holes for M3 screws, and the USB plug stands 6 mm out of the left short side. Leave that side open round the plug, and 25 mm over the board for the pins and the bend of their wires. Copies can have a flatter chip and another plug: ask them what is printed on it and which plug it has.
