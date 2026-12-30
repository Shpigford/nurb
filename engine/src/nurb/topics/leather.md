functions: leather, leather_back, leather_bend, leather_fold, leather_length, leather_loop, leather_pocket, leather_mold, leather_gusset, leather_edge, leather_stitch, leather_rivet, leather_snap
rules: leather_edge, leather_holes, leather_fold, leather_hardware, leather_forming, leather_plain
covers: anything made of leather: belts and straps, wallets, sheaths, key fobs, tool rolls, bags

## Leather

Draw each piece as it is in the finished thing: folded, formed, in its place. nurb works out the flat piece, so never work out a flat length, a pocket's extra width or a hole's place yourself, and never cut stitch holes. All in an `@assembly`, sizes in mm.

- **Leather only,** sewn by hand or on a machine that sews it. No clothes and no embroidery: say so and stop there.
- **Ask one size at most,** with `ask_measurement`, and only when the design turns on it: how long a knife or a tool is, or a belt that fits, from its buckle's bar to the hole they use. Take the usual size for the rest, name what you took, and build it in the same turn, so they have something to look at. Cards, phones with a name, rings and buckles have known sizes: ask nothing. Never ask about leather, thread, color or how they cut it.
- **Material:** `material="vegetable-tanned leather"` for belts, sheaths and anything formed, tooled or lasered. Chrome-tanned is soft, for bags and pouches, can't be formed and never goes in a laser: its smoke is toxic. When they only say "leather", take vegetable-tanned and say so.
- **Thickness,** one parameter for each leather: card pocket 0.8 to 1.2, wallet outside 1.2 to 1.6, bag or tool roll 1.6 to 2.4, key fob 2 to 2.4, sheath 2.5 to 3.5, belt 3.2 to 3.6. They measure theirs, and you change the number. Say it in ounces to somebody who writes in inches, 0.4 mm each, never as 0.079 in.

```python
@assembly
def key_fob(strap=25.0, thick=2.0, long=75.0, ring_bar=3.0):
    path = leather_loop(ring_bar, 12, long - 12, thick=thick)
    body = leather_fold(path, strap, thick)
    across = [(long - 14, -strap / 2 + 4, 0), (long - 14, strap / 2 - 4, 0)]
    body, thread = leather_stitch(body, along=across, spacing=4, thread=0.8)
    ring = Pos(long + 14, 0, 0) * Torus(14, ring_bar / 2)
    return [made(body, "leather", "Strap", material="vegetable-tanned leather"), thread, made(ring, "bought", "Split ring, 25 mm inside")]
```

**The calls**

- `leather(sketch, thick)`: a flat piece on z = 0, grain up. Cut-outs belong in the sketch.
- `leather_fold(path, width, thick, ...)`: bends along straight lines. The path is the face on the inside of the bends: numbers are straight, `(degrees, inside radius)` turns up. `skive={place: mm}` thins a part of it, `cut=[(place, sketch)]` cuts something out, x from the start of that straight leg, or from the middle of that bend, `outline=` gives shaped ends. A wallet is `[95, (180, 3), 95]`: its inside radius is half of what lies in it.
- `leather_loop(bar, seam, below, above, thick=)`: the path round a ring or a buckle's bar. A belt runs from its tip at x = 0 to the buckle, and its size is from the buckle's bar to the middle hole:
  ```python
  below = 100 + size - 18  # the bar is at x = below + 18
  path = leather_loop(4, 18, below, 50, thick=3.4)
  holes = [(0, Pos(100 + n * 25, 0) * Circle(2)) for n in range(-2, 3)]
  body = leather_fold(path, 35, 3.4, skive={3: 2.2}, cut=[*holes, (3, SlotOverall(25, 6))])
  ```
- `leather_pocket(width, depth, side, thick=)`: the path across a pocket that stands off to hold something, laid over it with `grain="in"`. For loops and pockets in a tool roll or a bag.
- `leather_mold(sketch, depth, thick, rim)`: a pocket formed wet over a phone, a knife or pliers, from their real outline as seen from the front, the way in at +y. What goes in stands on z = 0. It has one depth, so it suits pliers, a phone or a multitool, and not a knife whose handle is much thicker than its blade. `leather_back(front, thick)` is the flat piece behind it with the same edge, and `leather_edge(back, 5, open="top")` the line to sew.
- `leather_gusset(panel, depth, thick, flange)`: the strip that gives a bag its depth, bent round a panel's edge. Round the panel's corners 35 mm or more. The second panel is `Pos(0, 0, depth + thickness) * panel`.
- `leather_stitch(*pieces, along=, spacing=, thread=)`: the same holes in every piece and the thread. `along` is `leather_edge(piece, inset, open="top")`, or points. Every piece has to lie on the next one there. Holes 3 mm apart with 0.6 thread for a wallet, 4 with 0.8 for most, 5 with 1.0 for belts and sheaths. The inset is the thickness of one layer, and 3 mm at least.
- `leather_rivet(...)` and `leather_snap(cap, stud, at=)`: with their holes, checked against the layers. Draw a flap closed for its snap.
- `made(piece, "leather", name, material=)` last, on every piece these calls return. Threads, rivets and snaps are marked already: only return them.

Show what goes in: `phone = obstacle(..., "Phone")`, returned with the rest, so nurb can check that it fits.

**How they cut it** is theirs to say, and Make has a file for each way: a paper pattern at real size for a knife and an awl, a file for the laser or the cutting machine on their list, and clean outlines for a die maker. Never ask which one. Don't call `ask_tools` for leather: a sharp knife, an awl or a round punch, a hammer and two needles do all of it. Name in one sentence what the job takes, like "You also need a stitching awl and two needles." The paper pattern has every hole on it, so an awl does what a chisel does.

**When a fold came out too long or too short,** they say by how much, and you work out how their leather bends: `BEND = leather_bend(3.0, [60, (180, 1.5), 60], 2.0)`, 3 mm longer than drawn, with the path, thickness and skive of the piece they folded, as numbers. Keep it once in a shared file of the project and give `bend=BEND` to every `leather_fold`, `leather_mold` and `leather_gusset` in that leather. Say what changed in one sentence.

**A knife** gets a sheath folded round its back: `leather_fold([across, (180, half the gap), across])`, and along its sharp edge a welt, a strip from `leather()` as thick as the gap, sewn in between the two layers, so the edge can't cut the thread. Never call a sheath or a strap safe.
