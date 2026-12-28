place: 43
covers: batteries for what drives

## Four AA batteries

`known("batteries_4")`, a box with a lid and a switch and two bare wires (Pololu 1159), $4.34. For what drives, with `known("robot_board")`.

**Rechargeable ones, and say why:** motors take a lot at once, and with ordinary ones the voltage sinks so far that the board restarts as they start. Put them on the list as "4 rechargeable AA batteries (NiMH)", with the charger they come with if the person has none. Nothing in the design ever charges them. Never loose lithium cells and no homemade pack.

71 x 65 x 20 mm. Its switch stops everything, so it stays where a hand finds it at once.

**nurb counts on 2000 mA from it,** though its cells and its wires carry more than twice that, because no maker says what the contacts and the switch of such a holder do. Two motors and a servo need 1650 when all are stuck at once.
