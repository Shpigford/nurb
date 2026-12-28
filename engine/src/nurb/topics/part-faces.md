functions:
covers: the picture of each bought part in the wiring steps: a short recipe of its size, pins and larger shapes

## A face for a bought part

A face is a drawing of a part seen from the front, so that somebody who holds it recognizes it and finds each pin. You write a recipe, and nurb draws it: `component(..., face={...})`. Without one a part is a plain board with the right names, which works. Write one for every part that a wire goes to, once its sizes are known.

**The person looks for a printed name and a place among neighbors.** So the pins come first: right names, right order, right places. Then two to six larger shapes that make the part easy to recognize. Leave the rest out.

- **A cable with a plug needs no face.** nurb draws the plug, its wires and its loose ends from the pins: all `pad()`, `end="ph4"` or the plug's kind at one end, `end="socket"` at the other, and `same` for each wire. The socket it goes into needs a `plug` piece with its pins in their real order, because that says which way round.
- **Only what you know from a source or from the person.** Never invent a chip, a hole or a name. A size a shape needs and nobody gave: take the usual one and name it in `"guessed": ["hole size"]`.
- Millimeters. 0, 0 is the left top corner of the board, x goes right and **y goes down**. That is not how `at` of a pin counts, which is from the lower left. Turn the part so that the side with the printed names faces you.
- No logos and no artwork. A plain word is fine when it helps to find a pin or to tell the part from another.
- Names exactly as printed. When they are printed on the other side only, add `"printed": False`: they then stand beside the board.
- Shapes never cover pins, holes or names, and not each other.
- **Every pin a wire goes to has to be on the face, under the name it has in `pins`.** When that isn't what is printed, say both: `"names": ["NO", "COM"], "pins": ["RELAY_A", "RELAY_B"]`, and give the pin `label="NO"`. That word is then used everywhere.

```python
SCREEN = component("Small screen, 0.96 in", pins={...}, sources=[...], face={
    "name": "Small screen", "size": [27, 27], "color": "blue", "corner": 1.5, "pieces": [
        {"piece": "pins", "names": ["GND", "VCC", "SCL", "SDA"], "from": [9.69, 1.6], "to": [17.31, 1.6]},
        {"piece": "hole", "at": [[2.2, 2.2], [24.8, 2.2], [2.2, 24.8], [24.8, 24.8]], "across": 2},
        {"piece": "screen", "at": [0.6, 5.6], "size": [25.8, 16]}]})
```

`color` is black, blue, navy, green, red, purple, white, yellow, cream, sky, gray, silver, or plain when you don't know. `corner` is its radius. `outline` is a list of points, only when it isn't a rectangle. `thick` is for a body that is no board, like a pump: 23. `name` is what people call it: "Pump".

`at` is the **left top corner** of a shape with a `size`, and the **center** of a round one, a hole or a button.

| piece | needs | may have |
|---|---|---|
| `pins` | `names`, `from`, `to`: the centers of the first and last pin, the others evenly between | `header`: True for a black strip with metal pins. `names_go`: above, below, left, right. `printed`, `high` |
| `hole` | `at`: a list of centers, `across` | `ring`: False without metal round it |
| `edge` | `names`, `x`: centers, `y`, `across`, `deep` | A gold edge with big holes, for a screw or a clip |
| `posts`, `clips` | `names`, `x`, and `y` for posts | |
| `screen` | `at`, `size` | `ribbon`: left, right, bottom. `says` |
| `button` | `at`, `size`: one number | `name`, `color`: white, black |
| `chip` | `at`, `size` | `name`, only when it is printed and big. `legs`: False |
| `shield` | `at`, `size` | A flat metal cover, `name` |
| `round` | `at`, `across` | `kind`: can, mesh, lens, plain. `color` |
| `usb` | `at`, `size`, `side`: top, bottom, left, right | May reach over the edge |
| `plug` | `at`, `size`, `names` | A white socket with its cable. May reach over the edge. `"printed": False` when no names stand beside it |
| `terminal` | `at`, `size`, `names`, `wires_from`: a side | `kind`: screw or spring. `color`: green, orange, black, blue, white. `names_on`: True writes them beside the screws |
| `box` | `at`, `size` | Any other body: `color`, `name`, `corner`, `high`. Under 0.5 high it is an area printed on the board, and a word can lie on it |
| `light`, `small` | `at`: a list of centers | Tiny parts, two or three. A light has a `color` |
| `antenna` · `line` · `word` | `at` · `from`, `to` · `at`, `says`, `high` | `turned`: True for a word that reads downward |
| `lead` | `names`, `at`, `side` | Loose wires out of one cable, like a pump's. `around`: the color of that cable, black, white or gray, or none when the wires come out one by one. `housing`: the color of the plug at their end, black, white or red |
| `cable` | `names`, `colors`, `at`, `side` | One flat cable with a plug, like a servo's |
| `which` | `at`, `high` | Where nurb writes which one of several it is: "knee" |

What you find in how a wire is held comes from the piece: under a screw on an `edge` that is screwed onto `posts`, into a `terminal`, onto the pin of a `header`, into a plain `pins` hole.

After a build, `circuit.faces` says what nurb sees wrong with a face, such as `"SDA" lies on the screen at 0.6, 5.6.` Change the recipe until it is gone.

**When something differs on the person's table, change the source and the picture follows.** "My third wire is blue" is the `color` of that `wire()`: nothing else changes, because only the place counts. "Mine has SDA before SCL" is the order of `names`.
