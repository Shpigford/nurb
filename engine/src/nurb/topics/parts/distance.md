place: 5
covers: how far away the next thing is, 2 cm to 4 m, so also whether somebody sits there

## How far away

`known("distance")`, SparkFun Ultrasonic Distance Sensor TCT40 Qwiic (SEN-24805), $11.50, on the small plug. The one for "is somebody sitting there", "is the bin full", "is the car in".

It works by sound, so its two round eyes, 16 mm across, look out of two holes of 17 mm whose centers are 24 mm apart, with nothing in front. Soft clothes and slanted things give little back: for a person sit it opposite the chest or the back of the chair, 30 to 120 cm away, and let several readings decide, never one.

**Tell somebody from the empty place by how far it is, never by small movements:** a person who reads sits still for minutes. So aim it where the empty chair is at least 20 cm farther than a person in it, from the side or past the back. When that can't be, let the program learn the empty place once, with a button or in its first minute, and count anything 10 cm nearer as somebody.

`save_code(name="distance", source="ready")`: `distance.cm()`, the middle one of three readings. 400 means nothing in reach, None a loose plug.

For its states in `runs()`: `says={"check_distance_plug": "The distance sensor doesn't answer. Its plug may be loose."}, numbers={"cm": ("Distance", "cm")}`

Board 44.5 x 21.5 mm, two holes of 3 mm at its lower corners, 39.4 mm apart. Its two plugs are on its back, at the lower edge.
