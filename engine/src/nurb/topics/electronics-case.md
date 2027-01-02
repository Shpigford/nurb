functions: room, left_out, servo_arm, power_cable
rules: plug_blocked, cable_blocked
covers: a case around boards: which way they look, room for plugs and cables, and the see-through look inside

## A case around electronics

- **Ask nurb for the board before you look anywhere else:** `read_guide(topic="electronics-parts/yellow esp32 with a screen")`, by what they call it. For the common ones it has the size, the holes and the plugs from their makers, so `true_shape(known("..."))` is all a case needs, and nobody has to measure or look it up.
- **A part nurb knows is always `true_shape()`,** in the assembly as in `show_with()` of a piece, and never a block you draw: its names, buttons, plugs and gold edge then show in every view. Only what nurb doesn't know is drawn by hand.
- **Say which way each board looks,** `device(CLUE, at * board, called="clue", front="-Y")`: `"-Y"` with its printed side towards the person, `"+Z"` when it lies flat, and then `top` when its upper edge isn't at the back. Give it to every device in the case.
- **Leave room for what sticks out, and say so:** a plug and its bend, a stack of wires behind a board, a finger at a button. `room(board, side, mm, why)` has nurb measure what there really is after every build, and warn with `no_room` when it is less. A straight USB plug with its bend takes about 30 mm, but `power_cable()` checks its own way, so it needs no `room()`. One or two are enough: the ones that decide the size of the case.
- **Can somebody still reach the USB port once it is closed?** Leave an opening right in front of it, 11.5 x 7 mm or more and through every wall up to the port, because a common plug is 10.8 x 6.4 mm. nurb measures its way after every build and says `plug_blocked` when something is in it. For that the board needs its `front`. When the port ends up inside, lead the cable out: `plug(charger, board, {...}, through=back)`. It is then plugged in before the case closes, so that hole has to let its whole plug through: 12 x 9 mm for micro USB.

### Where its power comes from

**Decide it first, together with where the cable leaves,** because it sets the size of the case. The cable is part of the design, and without it, or its batteries in their place, the design isn't finished.

- **A cable:** `cable = power_cable(charger, clue, via=[(0, 24, 40)])`, returned with the pieces. nurb draws the plug in the board's port and the cable over the places you name, down to the table and along it, `away="+Y"` to the back. Name in `via` the middle of the opening it leaves by and of each clip or channel that holds it. It bends no tighter than 22 mm, and nurb says where there is less room. `cable_blocked` means that it runs through a wall: cut an opening there, 5 mm wide or more, or lead it round. The same rule says when a bend has less room than that, with the numbers: give it the room, also in a design that you only change for something else. Then `plug(charger, clue, {...})` as before. Never draw one yourself.
- **Low and at the back, by itself:** a cable out of the top pulls a small thing over. Turn the board so that its port looks down, or lead the cable down inside, and hold it with a clip near the table, its place in `via`. nurb counts the pull of the cable after every build and says `standing` when it tips the thing over: `read_guide(topic="standing")`.
- **Batteries:** their holder with `true_shape()`, in a place of its own that holds it, its switch within reach and a lid or an opening to change them: `electronics-parts/power` says where the switch of each is.

### Something they want to have

They look at it before they read a word, and it will stand in their room for years.

- **Show it where it stands.** Beside a plant, `*potted_plant(...)` and `*glass_of_water(...)`. Anywhere else the desk, the shelf, the door or the hand it is for, in a few plain shapes with a color, `obstacle(add_color(desk, "#c9b79c"), "Your desk")`. Name them as the person would: Assemble says "Stand your pot on your saucer". What they own is shown and never bought: `obstacle(add_color(bowl, "#b8c3cb"), "Your cat's bowl")`. Everything touches something, and nothing floats. **What hangs on a wall hangs there in the design too:** the wall stands upright behind it, `Pos(0, 3, 150) * Box(300, 6, 300)`, and it looks at `-Y`, never up from a wall that lies like a table.
- **Rounded, and in one or two colors of its own:** `extrude(RectangleRounded(w, d, 14), h)`, and `add_color(body, "#f2b632")` on each printed piece in its own file.
- **A board with a screen looks out of a window in the front, at the person.** Never lay it flat on top of something. What the program shows when all is well is on the glass in the model too, two eyes or a big number: `true_shape(CLUE, screen=[(Pos(-6, 2) * Circle(4), "#ffffff"), (Pos(6, 2) * Circle(4), "#ffffff"), (Pos(0, -7) * Text("21°", 6), "#8fd0ff")])`. Flat shapes, in mm from the middle of the screen. Never draw a board for that.
- **What holds it is part of the design:** the tape behind the box, the glue, each screw. `made(Pos(...) * Box(40, 20, 1), "bought", "Double-sided tape")` between the two it joins gives it a step and keeps it on the list. The name is of one piece, "AA battery", because nurb counts them. Something of the first list that really isn't needed after all: `left_out("Round magnets", "The box is heavy enough to stay where it is.")` in the assembly. nurb tells the person, and until then it counts as open.
- **The case closes without screws:** `snap_opening()` and `snap_cover()`, topic `holding`. From behind when it stands somewhere, and from the front when it hangs on a wall: then the whole front is the cover, with the window in it, and it comes off for new batteries: `snap_cover(..., often=True)`. Screws only hold boards inside, or close what carries weight, at the back.
- **Every screw that is left is one a small Phillips screwdriver turns,** and its name says so: `"M2.5 × 8 mm Phillips pan-head self-tapping screw"`, M2 to M3. A socket-head screw needs a hex key, and somebody stopped there because they had none. nurb names the tool of each step from the screws' names and puts it on the lists. One size of screw for the whole case is best.
- **A screwdriver has to get to each screw as the box goes together:** its head on the side that is still open. nurb looks after every build and says `screw_shut` with what is in the way.
- **Ask of every board, sensor, battery and pump: what holds it?** In front, behind, on both sides, below and above, and at its top as well as its foot. Room for it is no seat. `read_guide(topic="holding")` before you draw the case: a frame that snaps in, a slot with a stopper, or a cover from behind, ready-made for the boards nurb knows. No screws and no brackets on its face. nurb pushes and tips each one after every build and says `held` with all sides that are open. Fix them all in one change, before you say that it's done. No loose boards on tape. A sensor that watches something looks out of a hole of its own.
- One small thing that makes them smile, when it costs nothing: feet, an ear, a cheek beside the button.

### The look inside

`show_inside` makes the case see-through on their screen, with the faces, the cables and the measured distances in it. Call it when they ask whether it all fits, and once when the case is done. It needs `front` on each device in the case, and `true_shape()`. A part nurb doesn't know needs a shape as big as the `size` of its face. What `screen=` draws shows there too. The cable of `power_cable()` is seen there too.

Answer from what it measured, in a sentence or two: "Yes. The boards, the plug and all five wires have room." Never say that something fits which nobody measured.
