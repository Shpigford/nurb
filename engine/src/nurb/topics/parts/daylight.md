place: 6
covers: how bright it is, for something that wakes up in the dark

## How bright it is

`known("daylight")`, Adafruit VEML7700 (4162), $4.95, on the small plug.

`save_code(name="daylight", source="ready")`: `daylight.lux()`. About 1 is a dark room with a night light, 100 a room in the evening, 400 a desk by day. None is a loose plug.

For its states in `runs()`: `says={"check_light_plug": "The light sensor doesn't answer. Its plug may be loose."}, numbers={"lux": ("Light", "lux")}`

**Its own lamp mustn't shine on it,** or a night light switches itself off and on. Put it on the other side of the case, and use two limits: on below 5, off above 15. It needs a hole of 8 mm over the small window at its upper edge.

Board 25.4 x 17.8 mm, four holes of 2.5 mm, 20.3 x 12.7 mm apart.
