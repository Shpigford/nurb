functions:
covers: an Arduino Uno or Nano they have: what it can't do, before you design anything, and how its program is written

## What an Uno and a Nano can't do

Hold the wish against this list before you answer:

- **No Wi-Fi, no Bluetooth, no internet:** no weather, no message on a phone, no time from the net.
- **2 KB of memory and 32 KB for the program.** No pictures, no sound files, no long texts, no color screen.
- **Its pins give 5 V.** The parts nurb knows on the small plug, `air`, `motion`, `lights`, `screen` and so on, take 3.3 V, so none of them goes on it. nurb refuses the wire.
- **No drivers from nurb.** It has only Arduino's own `EEPROM`, `SPI`, `SoftwareSerial` and `Wire`. No library for a servo, for strips of colored lights, for screens or for most sensors.
- **It forgets the time** when the power is off, and drifts by minutes in a week. It can't be a keyboard.

[closed]**When the wish needs one of these, say so in one sentence and name what would do it:** "An Uno has no Wi-Fi, so it can't fetch the weather: a Pico W has it, and nurb can't put that online yet." or "An Uno can't show pictures. A Pico with a small screen does." Then ask whether they want that, or what the Uno can do instead, which you name. **Never design something smaller without a word.**
[open]**When the wish needs one of these, say so in one sentence and name what would do it:** "An Uno has no Wi-Fi, so it can't fetch the weather. A Pico W does." or "An Uno can't show pictures. A Pico with a small screen does." Then ask whether they want that, or what the Uno can do instead, which you name. **Never design something smaller without a word.**

**With a motor or a pump only what nurb can pretend:** buttons, and a soil sensor that gives a voltage, with `feels=("water", volts in dry air, volts in water)` on its `component()`. Nothing on this chip stops a pump that a mistake left on, so nurb runs the code through a pretend week and puts it on the board only after one without a mistake. With any other sensor beside the pump say that, and offer a Pico.

It is good at: a button, a knob, a light sensor or a soil sensor that gives a voltage, an LED with its resistor, a small buzzer, a relay board, a pump or motor behind a driver, counting, waiting, remembering a few numbers.

To buy a board, take a Pico. This is for somebody who has one of these.

## Onto the board

As with the others: the person presses "Put it on the board" at the step for the code in Assemble. Before that nurb asks which cable it is, because a 3D printer can look just the same, and they pull it out and push it in. The first time nurb fetches what it needs, which takes a minute. After that `load_board` works for you too. There are no tests for single wires, so `check_wire` has none.

**A day is any 24 hours,** and not from midnight to midnight: six drinks before a new count and six after it are twelve. Leave enough time between two runs, or remember when each was.

## In the design

`known("uno")` and `known("nano")`: `read_guide(topic="electronics-parts/uno")`. It is soldered like everything else, also for somebody who says that they never did much of it, and `uno` says what that means for its sockets. A signal of 3.3 V counts as on. What it sends to a part for 3.3 V breaks that part.

`runs(uno, "watering", most={"pump": (3, 6)})` as on any board, with `says=`, `numbers=` and `tries=`.

## The program

Arduino's language, one file, with `save_code`. nurb's ready programs are for the other boards, so write it yourself. For `signal="soil"` the pin is `SOIL_PIN`, and for a pump behind a driver, called "pump", `PUMP_PIN`: nurb writes `wiring.h` from the wires.

```cpp
#include "wiring.h"

const unsigned long DRINK = 3000;         // ms, never more than most= allows
unsigned long since = 0, said = 0;
bool drinking = false;

void setup() {
  digitalWrite(PUMP_PIN, LOW);            // off before anything else, and before it is an output
  pinMode(PUMP_PIN, OUTPUT);
  Serial.begin(115200);                   // nurb listens at this speed only
}

void loop() {
  unsigned long now = millis();
  int soil = analogRead(SOIL_PIN);        // 0 to 1023
  if (drinking && now - since >= DRINK) {
    digitalWrite(PUMP_PIN, LOW);
    drinking = false;
  }
  // when to start, how often in a day and what a button does go here
  if (now - said >= 10000) {
    said = now;
    Serial.print(F("nurb soil="));
    Serial.print(soil);
    Serial.println(drinking ? F(" state=drinking") : F(" state=waiting"));
  }
}
```

- **Never `delay()` while a motor is on.** No button and no limit stops it then, and nurb refuses more than a second. Remember when it started and compare in `loop()`.
- Compare times as `now - since >= LONG`, with `unsigned long`. That stays right when `millis()` starts again at 0, after 49 days.
- **Print one line every 10 seconds,** `nurb soil=512 state=happy`, with names in lowercase, and give each state a sentence in `says=`.
- Text for `Serial.print` goes into `F("...")`, or it fills the memory. No `String`: it breaks the memory into pieces over days. Fixed arrays, small numbers.
- What has to survive a power cut goes into `EEPROM`, with `EEPROM.update()` and only when it changes: each place takes 100,000 writes. Keep how often a pump ran today there, or a power cut gives it a new day.
- A button goes between its pin and GND, with `INPUT_PULLUP`: pressed is `LOW`.
- `analogWrite` works on 3, 5, 6, 9, 10 and 11. Pins 0 and 1 are the cable, and the light on the board blinks on 13 as it starts: hang nothing there that must not move.
- A watchdog, `wdt_enable(WDTO_8S)` from `avr/wdt.h`, only on an Uno. Many Nanos never come out of its restart.
- A name that two things could have, like `HIGH` or `B1`, is Arduino's own. Give yours lowercase names.

**A part from the kit with metal pins on it,** like the distance sensor HC-SR04, has `end="pin"`, never `end="bare"`: it has no wires, and a jumper wire with a socket at one end goes straight onto it, without solder.

**An LED from the kit** has two bare legs, and its resistor goes on the long one. With its ohms in the name like here, nurb has a step with a picture for that and a row for the resistor on the list. With several, each gets the name of its color, or the steps say "the LED" for all of them:

```python
LED = component("Red LED, 5 mm, with a 330 ohm resistor", pins={"long leg": need(5.0, low=4.5, high=5.5, takes=10, end="bare"), "short leg": back(end="bare")}, sources=[("5 V less 2 V over 330 ohms is 9 mA", "Ohm's law")],
    face={"name": "Red LED", "size": [8, 8], "color": "red", "corner": 4, "thick": 8, "pieces": [{"piece": "lead", "names": ["long leg", "short leg"], "at": [0, 4], "side": "left", "around": "none"}]})
wire((lamp, "long leg"), (uno, "D7"), "red", signal="lamp")
wire((lamp, "short leg"), (uno, "GND"), "black")
```
