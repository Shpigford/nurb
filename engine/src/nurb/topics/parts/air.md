place: 7
covers: temperature and humidity, also in a freezer

## Temperature and humidity

`known("air")`, Adafruit AHT20 (4566), $4.50, on the small plug. Good to about 1 °C, from -40 to 85 °C, so it works in a freezer too.

`save_code(name="air", source="ready")`: `air.read()` gives `(celsius, percent)`, or None when its plug is loose. `air.fahrenheit(celsius)`. Ask every 10 seconds, not more often, or it warms itself. **None is never a temperature:** show a question mark, and after a minute say that the plug is loose.

For its states in `runs()`: `says={"check_air_plug": "The temperature sensor doesn't answer. Its plug may be loose."}, numbers={"temp_c": ("Temperature", "°C"), "damp_percent": ("Humidity", "%")}`

**It has to feel the air:** a grille over it, away from the board, which is warm, and out of the sun. In a fridge or freezer only the sensor goes in, and the board stays outside in the warm: a small cable of 500 mm, SparkFun PRT-17257, $2.75, is thin enough for the door's seal, `chain(pico, button, air, far=[air])`. Damp freezes on it when the door is open often, so put it into a small printed cage with slits.

A freezer is right at -18 °C or below. It warms by a few degrees each time somebody opens it, so warn only when it stays above -12 for half an hour. That tells somebody that a door was left open. It is no safety device for medicine: for that say to buy a tested one.

Board 25.4 x 17.8 mm, four holes of 2.5 mm, 20.3 x 12.7 mm apart.
