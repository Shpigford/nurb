functions:
covers: playing out what a thing does before it is printed: marbles, screws, sweets, a pushed flap

## Play out the job

**When.** All three are true: the thing does something that can go wrong in use, that depends on sizes or a shape still open, and nurb doesn't check it already. Never for something that only lies, stands or hangs there and that nobody presses, pulls, opens, fills or lights, like a lid, a plain box or a key hook.

You write what goes in and what has to happen, at the end of the design's own file. nurb plays it many times, each a little different, tries other sizes when it fails, and tells you which work.

```python
from nurb import *
from nurb.jobs import *


@part
def chute(tilt=15.0, wide=20.0):
    ...


@job(chute, vary=dict(tilt=(8, 40), wide=(18, 30)))
def lands(p):
    """The marble has to roll down and stay in the tray."""
    marble = ball(16)
    return play(
        let_go(marble, at=(-80, 0, top(p.tilt) + 9)),
        must=settles_in(marble, Pos(60, 0, 15) * Box(40, 40, 24)),
    )
```

1. **Save the design without a job first,** so the person sees it at once. Then add the job with one edit.
2. **The docstring is the goal as the person would say it.** They read it beside the run, and it is how they notice that you understood something else.
3. Call `read_findings`. It waits for the answer. Put better sizes in as defaults with `edit_part_source`.
4. When no size works, the answer says what went wrong and where, in mm of the design. Change the shape there, and the job runs again. Two attempts at that are enough; then tell the person what still goes wrong.

**What goes in.** Say each thing once and use that name again: `marble = ball(16)`. There are `ball(diameter)`, `disc(diameter, thick)` for coins, `rod(diameter, length)`, `battery("AA")`, `screw("M3", 8)`, `die()`, `block(x, y, z)`, and `thing(solid, grams=...)` for any other, in several solids when it has a dent. Weight comes from `of="steel"`, glass, plastic, wood and others, or from `grams=`. `let_go(things, at=...)` is a hand that lets go there, with the thing's middle at `at`, which has to be clear of the walls. `turned=(0, 90, 0)` lays it down, `any_way=True` leaves that open, `speed=(mm a second)` is a push, `every=` seconds between several. `pour(things, within=a solid)` is a handful from a jar, any way round.

**What has to happen.** A place is the room where the middle of the thing ends up, a plain solid without hollows, in the design's own coordinates: for a cup the room inside, not the cup. `settles_in(thing, place)` comes to rest there and stays, `passes(thing, place)` only comes through, `stays_out(thing, place)` never gets there. `hands_out(place)` is for a dispenser: a hand takes the lowest one there, and the next has to come until none is left. `swings("flap", least=30)` is a piece on a `hinge()` of the assembly, which moves by itself when something hits it. Several goals go in a list. For a sorter give each kind its own place, and choose things that differ only in what it sorts by. Of ten things and more nurb counts how many get there, "19 of 20 screws" on average, and says what stops the others and where.

**What turns.** A piece on a `hinge()` swings by itself. `hand_turns=("crank", 360, 2)` has a hand turn it, in degrees and seconds, and `motor=turned_by("servo", "arm", 90)` a motor that stops where it can't push on. nurb knows the "servo" and the "gear_motor".

**A lamp** has a job of its own, and nothing goes in: `return hides_bulb(over="table", high=600, people="sitting")`, in the function under `@job(shade, vary=dict(height=(110, 220)))`. nurb looks at the lamp from where the eyes of short and tall people are, all round it, and says whether anybody sees the bulb. `high` is how far the lowest point of the design hangs over the table or the floor, 0 for a lamp that stands there, and `people` is `"sitting"`, `"standing"` or both. The bulb is the one drawn with `lamp_bulb()` or `lamp_socket()`. Say `upside_down=True` when the shade is drawn with its lower edge on top, the way it prints. Not for a shade with holes that are meant to sparkle, or a night light without a bulb. Say who would have seen the bulb and what you changed. How bright the shade glows isn't known.

**What may change.** `vary` is for sizes you chose, never for one that the person gave or that is a fact: the gap they want jumped, the marble they have. One to three sizes, with ranges that still look right. An assembly reaches into its parts with `"ramp.tilt"` and into a shared file with `"system.SLOT"`.

**What nurb owns.** Friction, bounce, how level the table is and how often it tries are not yours to set, and there is no word for them. Without `table=False` the design stands on a table at its lowest point. What an assembly only shows, an `obstacle()`, isn't in the way.

**What you say.** One or two sentences with before and after: "In the first version most marbles flew past the cup. I made its back higher, and now 196 of 200 simulated ones land in it." Say simulated once: that word is all the caution there is, and the message ends after it. Not "a real print still needs a test", not "actual results may vary", not "check the clearance first". When the first version worked already, one short sentence is enough. Never say that the print will work either.

It can't play what bends, clicks, sticks, flows or is thinner than about a millimeter, a thread, or a thing far heavier than the flap it lands on.
