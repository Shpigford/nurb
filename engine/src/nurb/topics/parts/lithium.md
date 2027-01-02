place: 4
covers: a small battery that is charged by USB inside the gadget, for what goes along or stands where no cable is

## A lithium battery with a plug

`known("lithium", mah=500)`, from Adafruit, with its protection built in. Thin, light, and charged through the board's own USB socket while it stays in. **First choice for a small thing that is carried or worn, or used some hours a day.**

| mah | mm | Price |
|---|---|---|
| 150 | 20.3 x 26.1 x 4.3 | $5.95 |
| 500 | 30.1 x 36 x 5.1 | $7.95 |
| 1200 | 35.3 x 62.3 x 5.3 | $9.95 |
| 2500 | 50.5 x 62.5 x 8.1 | $14.95 |

**Only on a board that charges it:** `known("adafruit_feather_rp2040")`, $11.95, `known("adafruit_feather_esp32_v2")` with Wi-Fi and Bluetooth, $19.95, `adafruit_feather_esp32s3_nopsram`, `feather_nrf52840_express` with Bluetooth, `feather_m4_express`. 150 mAh fits only the last one: the others charge too fast for it. A Pico, a CLUE and an Uno take AA batteries.

`plug(cell, feather, {"red": "BAT", "black": "BAT GND"})`. No charger and no cable in the design: nurb lists the cable, and has the steps for the plug, last of all, and for charging.

**Its place:**

- A bay of its own: 0.3 mm round its narrow sides, and **15 % of its thickness free over it,** because it grows. Nothing presses on it. Soft edges, and a wall between it and everything else.
- No screw over or beside it, no board on it: `battery_room`, `battery_screw`, `battery_sharp`. Move the thing, and never draw the battery smaller.
- Its wires are 100 mm long, out of one narrow side. Leave them 5 mm, and 15 mm over the plug.
- **The USB socket stays open from outside,** and the lid comes off, so the battery can come out.

**It is charged indoors.** These boards don't feel how warm it is, and it may be charged from 0 to 45 °C. Used outside and charged at home is fine, like a bike light. What stays outside, in a car or in the sun takes AA batteries, and never a solar cell on this one. So does a small child's toy, behind a screwed lid.

**Say how long it lasts before anybody orders, as a sum:** mAh times 0.8, divided by what it all draws on average. A Feather RP2040 has a Pico's chip, roughly 25 mA all the time: "By our sum it runs about 16 hours."
