functions:
covers: what a board's program prints so the person sees it live (state, a curve, drinks), what to do when it doesn't work on their desk, and changing a program that is on a board already

## A program that is seen live

- **For something that waters, say more in the line nurb reads,** and nurb draws the soil, counts the drinks and leads to a loose wire: `state` is `happy`, `thirsty`, `drinking`, or a question with the word wire, soil or glass in it; `air`, `wet` and `thirsty` are the sensor's volts; `each` is the seconds of one drink, `wait` the seconds between two, `most` how many a day; `drinks` counts every drink ever, kept in `microcontroller.nvm`, and `drank` is the seconds of the last one. Print it at once when a drink starts. Leave out what the program doesn't know.
- **A change they will notice, like less water:** pass `was` to `edit_code`, in their words, and say what it does from now on. The board still has the version before until somebody puts the new one on it, so say that too.

### When it doesn't work

"No water comes" is about the real thing on their desk, so look before you change code. `look_at_board` says what the board is doing, its last error and the number of every wire. Test the wire that fits with `try_on_board`, since most faults are a loose one. Change the program only when the wires passed. `load_board` puts it on, once a person has pressed the button for this board. "starting" isn't running yet.
