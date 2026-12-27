functions: room
rules: plug_blocked
covers: a case around boards: which way they look, room for plugs and cables, and the see-through look inside

## A case around electronics

- **Say which way each board looks,** `device(CLUE, at * board, called="clue", front="-Y")`: `"-Y"` with its printed side towards the person, `"+Z"` when it lies flat, and then `top` when its upper edge isn't at the back. Give it to every device in the case.
- **Leave room for what sticks out, and say so:** a plug and its bend, a stack of wires behind a board, a finger at a button. `room(board, side, mm, why)` has nurb measure what there really is after every build, and warn with `no_room` when it is less. A straight USB plug with its bend takes about 30 mm, an angled one 15. One or two are enough: the ones that decide the size of the case.
- **Can somebody still reach the USB port once it is closed?** Leave an opening right in front of it, 11.5 x 7 mm or more and through every wall up to the port, because a common plug is 10.8 x 6.4 mm. nurb measures its way after every build and says `plug_blocked` when something is in it. For that the board needs its `front`. When the port ends up inside, lead the cable out: `plug(charger, board, {...}, through=back)`. It is then plugged in before the case closes, so that hole has to let its whole plug through: 12 x 9 mm for micro USB.

### The look inside

`show_inside` makes the case see-through on their screen, with the faces, the cables and the measured distances in it. Call it when they ask whether it all fits, and once when the case is done. It needs `front` on each device in the case, and the shape as big as the `size` of its face: a plain box that size will do. Something drawn on the screen of a board, eyes or a word in another color, shows there too. What the case is wired to is only seen when it is drawn, so draw the USB plug with its bend, `obstacle(add_color(plug, "#15181c"), "The USB cable")`, or leave it out.

Answer from what it measured, in a sentence or two: "Yes. The boards, the plug and all five wires have room." Never say that something fits which nobody measured.
