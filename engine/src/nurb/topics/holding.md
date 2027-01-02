functions: rests, hold_board, snap_frame, slide_in, snap_opening, snap_cover
rules: held, dead_space
covers: what holds a board, a battery or a phone in its place: ready-made holders that don't show

## What holds it?

**First hold it, then leave clearance where it's needed.** A pocket with 0.2 mm on each side is room, not a seat. For every bought thing, answer before you draw: what is in front of it, behind it, on both sides, below and above? Somebody will press its buttons, plug its cable in and pick the whole thing up. The sizes of a product you can look up come from `ask_found`.

**Held** is half a millimeter of play at most in every direction, and it can't tip: a tall board in a short slot has centimeters at its top. The side it goes in by gets closed. Free space is right where a plug, a button, a screen or a sensor needs it, and nowhere else.

nurb pushes and tips each thing after every build and says `held` with every side at once. **Fix all of them in one change.** A rail behind a board that could fall forward only turns the problem round. Say that something fits, sits snugly or was checked only when the reply has `stays_put`.

**"It wiggles" is never solved with less clearance.** Under 0.2 mm on each side a printed pocket doesn't take the board any more. Ask what is missing on the side it moves to, and leave the clearance of the ready-made holders alone.

### Which holder

**Nothing of it shows on a face.** No screws, brackets, clamps or bars on the front of something: screws go to the back or underneath, where it's opened often or carries weight, or where the person asked for them. One idea that holds every side beats four that hold one each. **If it looks like a repair, it's wrong.** Take the first that fits:

1. **The body is hollow: a cover from behind.** `hold_board(..., wall="front")` puts the board against the inside of the face, `snap_opening()` makes the opening in the back, and `snap_cover()` is what snaps into it, with posts that press the board there. The cable leaves under it, low. **On a wall it is the front that snaps off:** the tray hangs there, open to the room, and `snap_cover()` is its face, with the window and the opening for a switch cut into it, and `often=True` when the batteries are behind it.
2. **The body is solid, with a face: `snap_frame()`.** The board goes in from the front, and a flush frame with openings for its screen and buttons snaps over it.
3. **The face has to stay whole: `slide_in()`.** The board slides in from above, below or a side, and a stopper clicks in after it, flush.
4. **It has holes for screws and lies inside:** `hold_board()` alone, posts and small screws nobody sees.
5. Anything nurb doesn't know: a pocket as deep as the thing, and posts on the cover that end 0.3 mm before it. A magnet or a bearing is pressed in, with at most 0.1 mm on each side. Foam or tape, drawn, only when nothing else fits.

Everything of a holder lies where `true_shape(kind)` lies, so the board's own place, `AT`, places it all. All of them come apart again with a fingernail or a coin, and print without supports. Their springs are ready: don't change or redraw them.

### A CLUE in a figure: a frame in its face, the cable low at the back

```python
CLUE = known("clue")
AT = Pos(0, -12, 74) * Rot(90, 0, 0) * Rot(0, 0, 180)      # stands, looks at -Y, on its head: the USB port is at the bottom

@part
def figure():                                              # its own file. The face is at Y = -12 - 4.2, and the body 103 high, 32 deep
    block, pocket, _ = snap_frame(CLUE)
    body = Pos(0, 0, 51.5) * Box(72, 32.4, 103)           # draw the figure here. Ears, paws and a nose stay out of the pocket
    return Rot(-90, 0, 0) * (body + AT * block - AT * pocket)      # on its back, the face up

@part
def frame():                                               # its own file, printed face down
    return Rot(180, 0, 0) * snap_frame(CLUE)[2]

# In the assembly:
figure = Rot(90, 0, 0) * use("figure")
clue = device(CLUE, AT * true_shape(CLUE), called="clue", front="-Y", top="-Z")
frame = AT * Rot(180, 0, 0) * use("frame")
cable = power_cable(charger, clue, away="+Y")               # down inside, and out low at the back
```

The body's face lies 4.2 mm before the board's back, and the pocket needs 10 mm behind that and 52 mm below the board for the plug and the bend of its cable, open at the back. What the program shows is turned with `clue_own.upside_down()`. Its A and B change sides, so say "the left button".

### A hollow case with a cover at its back

```python
AT = Pos(0, 9, 75) * Rot(90, 0, 0) * Rot(0, 0, 180)        # the board, behind the front, on its head
BACK = Pos(0, 40, 56) * Rot(-90, 0, 0) * Rot(0, 0, 180)    # the middle of the back: +Z out of it, +Y up

# in the case's file, a hollow body from Y 0 to 40, printed with its front down
body = hold_board(body, CLUE, AT, wall="front")
body = snap_opening(body, 56, 92, BACK, cable=(CLUE, AT))  # its frame finds the walls, and the cable gets a way under the cover

# in the cover's file, printed outside down: Rot(180, 0, 0) * cover
cover = snap_cover(56, 92, cable=(CLUE, AT), at=BACK)
cover = hold_board(cover, CLUE, BACK.inverse() * AT, wall="behind", closes=True)
```

In the assembly `BACK * Rot(180, 0, 0) * use("cover")`, and `power_cable(charger, clue, away="+Y", via=[(0, 64, 4.4)])`: the cable lies on the floor of the case, 2 mm over it, until it is 24 mm behind it. The opening can be 11 mm narrower and lower than the case, no more. An opening in a front that prints face down takes `down=True`. Without a cable, leave `cable=` out. **A second board behind the first:** `hold_board(..., clear=[AT_2 * true_shape(PUMP_BOARD)])`, and the posts and the rim keep away from it.

A Pico lies in a box the same way: `hold_board(box, PICO, Pos(0, 0, 8), wall="behind")`, and `hold_board(lid, PICO, ..., wall="front", closes=True)`. Leave 6 mm under a board for solder and screws. **When its socket looks through a side wall under a lid that snaps in, `snap_opening()` comes first and `hold_board()` after it,** or the lid's ledge prints in mid-air.

### A battery holder

A pocket as deep as the holder, 0.3 mm of room round it, low in the body because it is the heaviest thing. The pocket is open where the switch and the wire are, and `snap_cover()` closes the side with the holder's lid: with `often=True` its springs take being opened again and again, and it comes off with a fingernail to change the batteries. Topic `electronics-parts/power` says which side is which.

### What only stands there

A phone in its stand is lifted out all day. nurb knows that of phones and tablets, and only looks whether they slide off or tip over. For anything else say it with the reason: `rests(tray, "You lift it out to empty it.")`. Never for a board or a battery in a case.

### `dead_space`

The case is much larger than what is in it. Move the things together and the walls in. Leave it when the size has a reason, like a face, a grip or weight, and don't mention it then.
