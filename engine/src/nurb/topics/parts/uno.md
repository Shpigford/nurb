place: 30
covers: for simple things, when they own one

## An Arduino Uno

`known("uno")`, only when they have one. **Read `electronics-arduino` first: it says what an Uno can't do.** Its pins give 5 V, so nothing on the small plug goes on it.

Every wire goes into a black socket at the edge, so it takes jumper wires with a pin at that end, and no soldering. `D2` to `D12` are free for anything on or off, `A0` to `A5` for what gives a voltage. Leave `D0` and `D1` free, they are the cable, and `D13` too when something moves. `A4` and `A5` are also SDA and SCL, at 5 V. `5V` gives 400 mA for all parts together, `3V3` 50 mA. There are three `GND`.

**There is one `5V` socket, and it takes one wire.** For two parts or more, a small breadboard, which many who own an Uno have: one wire from `5V` to a row, and the parts from there.

```python
BREADBOARD = component("Small breadboard, 170 holes", pins={"row 1": pad(end="socket", count=5), "row 2": pad(end="socket", count=5)}, sources=[("Five holes in a row are one piece of metal", "seen on every breadboard")])
```

It has a big square USB plug and no micro USB, so `known("charger")` doesn't fit. Take this one, and put "USB cable for an Arduino Uno, USB-A to USB-B" on the list, unless they have it:

```python
CHARGER = component("USB charger, 2 A or more, and a USB-B data cable", pins={"USB": supply(5.0, gives=2000, end="usb-b"), "GND": ground(end="usb-b")}, sources=[("5 V, 2 A or more", "printed on the charger")])
```

In the case: 68.6 x 53.3 mm with four holes for M3 screws, and the USB plug stands 6 mm out of the left short side. Leave that side open round the plug, and 25 mm over the board for the jumper wires. Copies can have a flatter chip and another plug: ask them what is printed on it and which plug it has.
