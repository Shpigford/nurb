place: 43
covers: batteries for what drives

## Four AA batteries

`known("batteries_4")`, a box with a lid and a switch and two bare wires (Pololu 1159), $4.34. For what drives, with `known("robot_board")`.

**Rechargeable ones, and say why:** motors take a lot at once, and with ordinary ones the voltage sinks so far that the board restarts as they start. Put them on the list as "4 rechargeable AA batteries (NiMH)", with the charger they come with if the person has none. Nothing in the design ever charges them. Never loose lithium cells and no homemade pack.

71 x 65 x 20 mm. Its switch is on the side with the name, near its wires, and stops everything, so it stays where a hand finds it at once. Its lid slides off at the back.

**nurb lists the four cells by itself,** and has the steps for putting them in and changing them, so never draw them.

**nurb counts on 1000 mA from it,** though its cells and its wires carry four times that, because its maker doesn't say what its contacts and its switch do. Two stuck motors and the board need 950. A head comes on top of that only when something else than the ready piece `look` turns it: that one never moves while the wheels do.
