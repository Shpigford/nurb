place: 31
covers: the same, smaller

## An Arduino Nano

`known("nano")`, only when they have one, with its pins already on. **Read `electronics-arduino` first: it says what it can't do.** The same chip as the Uno, so the same limits and the same 5 V on every pin.

Its pins point down, so each takes a jumper wire with a socket. `D2` to `D12` are free for anything on or off, `A0` to `A5` for what gives a voltage. `A6` and `A7` read volts and can do nothing else, not even a button. Leave `D0` and `D1` free, they are the cable, and `D13` too when something moves. `5V` gives 400 mA for all parts together, `3V3` 50 mA. There are two `GND`, and one `5V` that takes one wire: the small breadboard on the page `uno` gives it to more.

The real one has a mini USB plug, and copies often have USB-C or micro USB. Ask which, and write the charger with that plug:

```python
CHARGER = component("USB charger, 2 A or more, and a mini USB data cable", pins={"USB": supply(5.0, gives=2000, end="usb-mini"), "GND": ground(end="usb-mini")}, sources=[("5 V, 2 A or more", "printed on the charger")])
```

In the case: 17.8 x 43.2 mm, the USB plug at one short end. Its four holes are 1.65 mm across, too small for a screw, so hold it in slots at its long edges, with 25 mm under it for the sockets.
