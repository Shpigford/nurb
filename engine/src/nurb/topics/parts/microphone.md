place: 11
covers: how loud it is: a dog that barks, a doorbell, a baby, a noisy room

## How loud it is

`known("microphone")`, Adafruit PDM Mic with the small plug (4346), $4.95, for a Pico. A CLUE has one of its own, `clue_own.loud()`.

**It has the small plug, and never goes into a `chain()`:** it needs two pins of its own. So take `known("cable_to_pins")`, SparkFun PRT-17912, $1.95, whose four pins are soldered into the Pico's holes. With other parts on `3V3` it takes the screw board, page `no_solder`:

```python
ears = device(known("cable_to_pins"), called="ears_cable")
plug(ears, microphone, {"black plug": "GND", "red plug": "VDD", "blue plug": "DAT", "yellow plug": "CLK"})
wire((ears, "red"), (pico, "3V3"), "red")
wire((ears, "black"), (pico, "GND"), "black")
wire((ears, "blue"), (pico, "GP20"), "blue", signal="mic_data")
wire((ears, "yellow"), (pico, "GP21"), "yellow", signal="mic_clock")
```

`save_code(name="microphone", source="ready")`: `microphone.loud()`, rough decibels over 20 ms, takes 30. A quiet room is about 40, talking beside it 60, a dog in the same room 80 to 100. These are worked out from its data sheet, so let the program show what it hears, or learn the usual noise, before a number decides. None is a loose wire: never show it as silence.

For its states in `runs()`: `says={"check_microphone_wire": "The microphone doesn't answer. A wire may be loose."}, numbers={"loud": ("Loudness, roughly", "dB")}`

**It hears how loud and how long, never what:** a slammed door is as loud as a bark. Count a sound of 0.1 to 1 second as a bark, more than one in a minute as barking, and say what else can slip in. It records nothing, so say that too when others live there.

The sound goes in at its front: a hole of 3 mm right in front of the small metal box, in the middle of the board and 1.3 mm above it, or a few slits. Keep a beeper as far away as the case allows, and don't listen while it beeps.

Board 14 x 14 mm and 4.5 mm thick, two holes of 2.5 mm at its upper corners, 8.9 mm apart, its plug at the lower edge. The cable is 150 mm long.
