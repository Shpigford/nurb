place: 14
covers: a small screen for a few words or one big number

## A small screen

`known("screen")`, Adafruit 0.96" OLED 128x64 (326), $17.50, on the small plug. White letters on black, good to read in the dark and from a meter away. A CLUE has a bigger one on board: `clue_own.show`.

`save_code(name="screen", source="ready")`: `screen.show("21.5 C")` or `screen.show("Freezer", "-18 C")`, one to four lines, as big as they fit. Up to 7 letters in a line are big, 21 are the most. Plain letters only: no accents and no degree sign. False means that its plug is loose. Call it as often as you like: it draws only when something changed.

For its states in `runs()`: `says={"check_screen_plug": "The screen doesn't answer. Its plug may be loose."}`

Behind a window of 24 x 13 mm. The glass itself is 26.6 x 19 mm. It wears out where the same dots shine for months, so let it go dark when nobody needs it: `screen.show()`.

Board 29.2 x 31.8 mm, four holes of 2.5 mm, 24.1 x 26.7 mm apart.
