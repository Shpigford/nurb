place: 4
covers: the time of day, for anything that happens at a certain hour, also after a power cut

## What time it is

`known("clock")`, Adafruit PCF8523 (5189), $4.95, on the small plug. **A board alone forgets the time each time it loses power.** So everything that goes by the clock takes this: a light at 7, a bell at noon, and always an animal's food. On the list also a coin battery CR1220, about $1. It doesn't come with it, and lasts for years.

**nurb sets it as it puts the code on the board.** Nobody has to set anything. Tell the person in your answer: "It has a clock with a small battery, so it knows the time after a power cut too." When the clocks change in spring and fall, they put the code on again. It may be off by 2 seconds a day, a minute a month.

`save_code(name="clock", source="ready")`:

- `clock.due(12, 0)`: True once a day at noon. After a power cut also up to 12 hours late, `late=` says how many minutes, and never twice on one day. For a second time of the day `clock.due(18, 30, which=1)`.
- `clock.now()`: `(year, month, day, hour, minute, second)`. **None means it doesn't know the time:** its plug is loose, or the battery was out. Then show it or beep, and say in the live line `state=time_lost`: putting the code on again sets it. Never act on a guess.
- `clock.weekday()`: 0 on Monday to 6 on Sunday, for the trash or for weekdays only.
- `clock.battery()`: False when the coin battery is missing or empty. Say so before somebody leaves for a week.

**With it goes something to press,** `known("button")` or the press of `known("knob")`: a press does now what happens at that hour, and the next one puts it back, like the lid after they filled the bowl. That is also how they try it, `tries=("Press the button and keep your hands clear.", "The lid swings open. Press again and it closes.", "open")`. A trial by hand never uses up the day's turn: `clock.due` still comes at its hour. Only what shows the time and moves nothing does without.

Without this part, for something that only counts hours from a press of a button, say plainly what a power cut does.

**A coin battery is dangerous for small children who swallow it.** It sits in a case that is closed with screws. Say so when children live there.

In the case: the battery sits on its back, so its posts are at least 5 mm high. Board 25.4 x 17.8 mm, four holes of 2.5 mm, 20.3 x 12.7 mm apart.
