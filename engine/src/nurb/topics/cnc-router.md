functions:
rules: cnc_flat
covers: flat pieces cut on the person's own CNC router, like an X-Carve or a Shapeoko: plywood furniture with slots and tabs, tool holders, signs, drawer boxes

## Pieces for a CNC router

Use `made(piece, "cnc", name, material=...)` only when a CNC router is on their list and flat pieces from thick sheet suit the job. With a printer, a small part still prints better, thin card or vinyl isn't for a router, and straight boards alone are quicker on a saw.

- A piece is flat, one thickness, with square edges, cut from above. The thickness is one parameter, from their list or measured.
- Pockets go into one face, all to one depth: `panel -= Pos(0, 0, sheet) * Box(80, 40, 2 * 6.0)`. That covers grooves and recesses. No bevels, countersinks or 3D carving.
- Every slot, hole and pocket is at least 1.1 times as wide as the bit, 1/4 in (6.35 mm) unless their list says another. So with a 1/4 in bit, a groove for 1/4 in plywood is 7 mm wide and a little loose. Say so, and that a 1/8 in bit cuts it snug.
- Draw pieces at their real size, touching with no gap, and inside corners square. nurb clears the corners something fits into and leaves the joints a little room. Never draw dogbones or move a line for the bit.
- Keep 5 mm or more between cuts. A cut-out O needs a bridge to its middle.
- Screw holes narrower than the bit are fine: the page says to drill them.

`interlock(a, b, fingers=None)` cuts the joints. Draw both pieces at full size, so they overlap where they meet at a right angle.

```python
@assembly
def bench(width=360.0, depth=240.0, height=260.0, ply=18.0):
    top = Pos(0, 0, height - ply / 2) * Box(width, depth, ply)
    leg = Pos(50 - width / 2, 0, height / 2) * Box(ply, depth - 40, height)
    top, leg = interlock(top, leg, 5)  # two tabs through two slots
    ...
    return [made(top, "cnc", "Top", material="3/4 in plywood"), ...]
```

`interlock(wall, rail, 3)`: one tab in a slot. `interlock(across, along, 2)`: two that cross, a slot halfway down each. Cut holes and pockets after the joints, `made()` last.

A build answers with `cnc`: the checked files, or why there are none. Their own program makes the toolpaths, so never write G-code, feeds, speeds or depths per pass, even when asked.
