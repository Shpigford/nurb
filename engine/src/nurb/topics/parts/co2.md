place: 9
covers: how used the air in a room is, CO2 in ppm

## How used the air is

`known("co2")`, Adafruit SCD-41 (5190), $49.95, on the small plug. A real CO2 sensor, and by far the most expensive part here, so say the total early. There is no cheap one that really measures it: those for 10 dollars guess from other gases.

`save_code(name="co2", source="ready")`: `co2.read()` gives `(ppm, celsius, percent)`, new every 5 seconds, and None in its first seconds or when its plug is loose. Fresh air outside is about 420 ppm. From 1000 on people get tired, and it is time to open a window. Let it change its mind slowly: warn above 1000, and stop below 800.

**It sets itself right with fresh air:** the room has to be aired well about once a week, or its numbers drift. In its first week they may be off.

**It is no safety device.** It doesn't see carbon monoxide or smoke, and it doesn't explain a headache. Say that in one sentence.

It has to feel the room: a grille of slits over it, away from the board and from anybody's breath. Board 25.5 x 22.8 mm and 7.7 mm high with the metal box in its middle, four holes of 2.5 mm, 20.4 x 17.7 mm apart.
