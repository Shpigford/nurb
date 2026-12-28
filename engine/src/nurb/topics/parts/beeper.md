place: 15
covers: a loud beep or a short tune

## A beep

`known("beeper")`, SparkFun Qwiic Buzzer (BOB-24474), $10.50, on the small plug. Loud enough for the next room. For the same room the CLUE's own speaker does it.

`save_code(name="beeper", source="ready")`: `beeper.beep()` is one loud tone, `beeper.beep(880, 0.3, loud=2)` a softer one, `beeper.tune((880, 0.15), (660, 0.4))` a doorbell. False means that its plug is loose. The program waits while it sounds.

For its states in `runs()`: `says={"check_beeper_plug": "The beeper doesn't answer, so it can't warn anybody. Its plug may be loose."}`

**It plays tones, no voices and no music.** Give it 6 holes of 2 mm over the round can. And don't let it nag: three beeps, a pause of ten minutes, then once more, and a way to stop it with a hand.

Board 25.4 x 25.4 mm, four holes of 3.3 mm, 20.3 mm apart.
