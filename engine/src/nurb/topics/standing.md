functions:
rules: standing
covers: things that stand by themselves, like a lamp, a bookend, a plant stand or a robot: where the weight goes, an arm or a drawer that moves out, and what to say when it tips over

## Will it stay up

A design that falls over looks fine in every picture. nurb works out where the weight sits and what touches the ground, with every piece at the lightest and the heaviest it can be, and reports `standing` only when the thing tips over with all of them. So take the finding as true. No finding is not a promise: nurb stays quiet when a weight or the way it stands isn't clear.

- **Say what it stands on.** `IN_USE = {"on": "desk"}` draws a bit of desk. For the check, `obstacle(..., "Your table")` right under it, or feet and wheels named as such, and nurb knows how it stands. Return the obstacle with the pieces.
- **Say what moves,** with `hinge()` or `drive()`, a lamp's arm and a drawer too. Each position is checked, and all the way out is usually the worst.
- **Mark bought and ordered pieces with `made()`** and their real name and material. A steel shade and a printed one stand very differently.

### With its cable plugged in

A small print weighs 50 to 150 g, and a USB cable pushes like a spring. nurb counts what the cable weighs and 0.5 N where it leaves, in the worst direction, and says so when that tips the thing over: "With the cable plugged in, it tips over backward. The cable leaves 78 mm up, and the foot is only 32 mm deep." (The 0.5 N is nurb's estimate: no maker says how stiff a USB cable is. It is a stiff one, or a light tug.)

**Decide where the cable leaves before you draw the body.** Low and at the back. In this order:

1. Turn the board so that its port looks down, and turn its picture in the program: the CLUE's page says how.
2. Lead the cable down inside, or in a channel at the back, and out near the foot.
3. A plug with an angle, where a straight one doesn't fit.
4. A wider foot, and last a weight.

**Somebody will pull it.** Where the cable leaves, near the foot, it goes through a clip or an anchor with a zip tie, `cable_clip` or `zip_tie_anchor`, so that the pull ends in the print and not in the board's port. It still has to go in and out when all is together. The same goes for a sensor on a wire and for a tube, only smaller, and for what hangs: its cable leaves at the bottom.

What helps otherwise, in this order:

1. The heavy parts lower, and over the middle of the foot: batteries, motors, a transformer.
2. A wider foot on the side it goes over, or feet further out. A few centimeters there do more than any weight.
3. A weight in the foot: `weight()` for a print, or a foot cut from something heavier.
4. A stop, so the arm or the drawer comes out less far.
5. A screw to the wall, for tall furniture always.

Fix it when the fix leaves the look alone. Otherwise say it to the person in one sentence and without a number: "With the arm all the way out it tips over, so I'd make the foot wider. Is that all right?"
