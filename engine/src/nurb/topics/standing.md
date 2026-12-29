functions:
rules: standing
covers: things that stand by themselves, like a lamp, a bookend, a plant stand or a robot: where the weight goes, an arm or a drawer that moves out, and what to say when it tips over

## Will it stay up

A design that falls over looks fine in every picture. nurb works out where the weight sits and what touches the ground, with every piece at the lightest and the heaviest it can be, and reports `standing` only when the thing tips over with all of them. So take the finding as true. No finding is not a promise: nurb stays quiet when a weight or the way it stands isn't clear.

- **Say what it stands on.** `obstacle(..., "Your table")` right under it, or feet and wheels named as such, and nurb knows how it stands. Return the obstacle with the pieces.
- **Say what moves,** with `hinge()` or `drive()`, a lamp's arm and a drawer too. Each position is checked, and all the way out is usually the worst.
- **Mark bought and ordered pieces with `made()`** and their real name and material. A steel shade and a printed one stand very differently.

What helps, in this order:

1. The heavy parts lower, and over the middle of the foot: batteries, motors, a transformer.
2. A wider foot on the side it goes over, or feet further out. A few centimeters there do more than any weight.
3. A weight in the foot: `weight()` for a print, or a foot cut from something heavier.
4. A stop, so the arm or the drawer comes out less far.
5. A screw to the wall, for tall furniture always.

Fix it when the fix leaves the look alone. Otherwise say it to the person in one sentence and without a number: "With the arm all the way out it tips over, so I'd make the foot wider. Is that all right?"
