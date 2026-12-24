functions: interlock
rules: laser_flat
covers: flat pieces cut or engraved on the person's own laser, like a Glowforge or an xTool: boxes with finger joints, tabs and slots, signs

## Pieces for a laser

Use `made(piece, "laser", name, material=...)` only when a laser is on their list and flat pieces suit the job: thin sheet, a flat pattern, lettering. With a printer, small, thick or curved parts still print better, and a printed part can hold a laser-cut one.

- **The material decides first.** nurb makes no file for PVC, vinyl, ABS, polycarbonate, fiberglass, carbon fiber and other things that give off toxic gas or burn. Refuse those before you design, say why, and offer another way. When they say only "plastic" or "leather", ask what it is. Never guess, never rename a material to get a file, and never call one safe.
- A piece is flat, one thickness, cut straight through. Most home lasers cut up to about 1/4 in (6 mm). The thickness is one parameter, from their list or measured.
- Draw pieces at their real size, touching with no gap. The file allows for the width of the cut, so add no clearance and no offset. For a bought or printed thing that goes in a hole, leave the room it needs.
- Keep 2 mm or more between cuts. A cut-out O needs a bridge to its middle.
- Engraving is a recess up to 0.5 mm deep in one face: `panel -= extrude(Plane(...) * Text("Tea", 20), -0.4)`. Letters cut that way are burned in, not cut out.
- No living hinges or other bent sheet: nurb can't check them. Make a round shape from flat sides or ribs.

`interlock(a, b, fingers=None)` makes the joints. Draw both pieces at full size, so they overlap where they meet at a right angle, and it deals the overlap out between them.

```python
@assembly
def box(width=120.0, depth=80.0, height=60.0, sheet=3.0):
    front = Pos(0, (sheet - depth) / 2, height / 2) * Box(width, sheet, height)
    side = Pos((sheet - width) / 2, 0, height / 2) * Box(sheet, depth, height)
    bottom = Pos(0, 0, sheet / 2) * Box(width, depth, sheet)
    front, side = interlock(front, side)      # finger joint down the corner
    front, bottom = interlock(front, bottom)  # one call for every pair that meets
    side, bottom = interlock(side, bottom)
    ...
    return [made(front, "laser", "Front", material="1/8 in birch plywood"), ...]
```

- `interlock(wall, shelf, 3)`, with the shelf's end drawn through the wall: one tab in a slot.
- `interlock(across, along, 2)` for dividers that cross: a slot halfway down each.
- Cut holes and engraving after the joints, `made()` last.

A build answers with `laser`: the checked files, or why there are none. Joints fit once they cut the fit test in Make and type in its number, so say that. Joints that need glue go in `glued()`.
