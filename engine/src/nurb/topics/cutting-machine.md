functions: score, letters
rules: cutter_flat
covers: flat pieces cut on the person's own cutting machine, like a Cricut: vinyl labels and stickers, iron-on for shirts, card and boxes to fold, stencils, felt and craft foam

## Pieces for a cutting machine

Use `made(piece, "cutter", name, material=...)` only when a cutting machine such as a Cricut is on their list and the job is thin and flat: a label, a decal, iron-on, folded card, a stencil, felt. It doesn't cut boards, so shelves and boxes that carry weight are another way. A printed or wooden thing can carry a vinyl label.

- Name the material the way they do, with its color and kind: "red iron-on vinyl", "white permanent vinyl", "65 lb cardstock". "Vinyl" for a shirt is iron-on. Draw everything the way it should read. nurb's file isn't mirrored either: iron-on is mirrored in the machine's own program, and Make tells the person to check it. Never mirror the design yourself, or it comes out backward.
- A piece is flat, one thickness, cut straight through. Draw vinyl, iron-on and paper 0.2 mm thick, on the face it sticks to, with that thing drawn too (`obstacle()` for a shirt), or flat and facing up, and thicker sheet at its real thickness.
- One color is one piece. Several colors are several pieces drawn where they go, each with its own `made()`. Put the biggest one at the bottom and let the next one lie on top of it. Glitter, foil and holographic iron-on only go on top.
- Words are `letters(text, size, font)`, in any font nurb has. In vinyl or iron-on they are one piece: `made(extrude(plane * letters("FLOUR", 32, "Pacifico"), 0.2), "cutter", ...)`. In card, felt or a stencil sheet, everything has to hang together, or the middle of an O falls out: cut stencils with a stencil font, like "Saira Stencil One" or "Allerta Stencil".
- Letters 12 mm high or more peel well. Keep strokes over 1 mm. A bold or script face looks better than a plain one.
- Thick chipboard, basswood and balsa need a Cricut Maker with a Knife Blade, and shapes and holes over 19 mm.
- Folded card is drawn flat, as its net, with glue tabs. `glued(net)` says that the tabs are glued. `score(net, ((x1, y1), (x2, y2)), ...)` marks the folds, on the net lying on the ground. Work out every panel from the finished size, and say how it folds up. Show the finished one beside the nets with `obstacle(shape, "Folded box")`: a name that starts with "Folded" is what Assemble ends with, in place of the flat pieces.
- No stencils for food: Cricut says its machines aren't food safe. Never call vinyl safe for food. Keep it off the inside of cups, off rims and off anything food touches, and say so once when the thing is for food or drink.

```python
@part
def sleeve(length=90.0, width=60.0):
    net = extrude(Rectangle(2 * width + 12, length), 0.3)
    net = score(net, ((-6, -length / 2), (-6, length / 2)), ((width - 6, -length / 2), (width - 6, length / 2)))
    return made(net, "cutter", "Sleeve", material="65 lb cardstock")
```

A build answers with `cutting_machine`: the checked files, or why there are none.
