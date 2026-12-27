functions: sdf
covers: organic and sculpted shapes as distance fields: blobs blended together, stone, bark and lumpy textures, wavy vases, gyroid lattices, tentacles, figurines

## Organic shapes

**Reach for `sdf` when the shape is sculpted rather than drawn.** Blobs that melt into each other, a pebble or a rock, a vase that wanders, bark, scales, cracked stone, a tentacle, a creature. In build123d each of those is a fillet that fails or a loft that twists. As a distance field it is a few lines, and it cannot fail to close. Anything that has to fit something (a bore, a magnet pocket, a screw hole, the flat it stands on, the rim of a pot) stays an exact solid, joined to the meshed field: `Mesh(plate) + arm.mesh()`, `knob.mesh() - Cylinder(3, 30)`.

A field is negative inside and positive outside, in mm. Everything is under `sdf.`, so it never collides with build123d's `Sphere` and `Box`:

- Shapes, centred on the origin: `sdf.sphere(r)`, `sdf.box(x, y, z, radius=0)`, `sdf.cylinder(r, height, round=0)` (on the Z axis), `sdf.ellipsoid(rx, ry, rz)`, `sdf.torus(radius, thickness)` (flat in XY), `sdf.capsule(start, end, r)`, `sdf.tube(points, radius)` (a smooth rod through points, `radius` one number or one per point so it tapers), `sdf.gyroid(cell, thickness)` (endless, intersect it with a shape).
- Joining: `sdf.union(a, b, c, blend=5)`, `sdf.subtract(a, b, blend=2)` and `sdf.intersect(a, b, blend=1)` round the seam by `blend` mm. `a | b`, `a - b`, `a & b` are the same with no blend.
- Placing: `.move(x, y, z)`, `.rotate(x=, y=, z=)` in degrees, `.scale(f)`, `.mirror_x()`, `.repeat_around(n)` (n copies about Z; shape the one on +X).
- Shaping: `.grow(mm)`, `.hollow(wall)` (only a skin inside the surface, closed all round), `.twist(degrees_per_mm)` about Z, `.warp(size, amount)` (bent about by smooth noise, the hand-made look).
- Surface: `.displace(pattern, depth)` pushes the surface out by `depth` mm where the pattern is positive and in where it is negative. Patterns run from -1 to 1: `sdf.noise(size, octaves=3, seed=0)` lumps, `sdf.cells(size)` plates at their own heights (stones, scales), `sdf.cracks(size, width)` rounded grooves between cells (use a positive depth), `sdf.ripples(spacing, axis="z")` rings. Stack them, the coarse one first: `body.displace(sdf.cells(14), 0.6).displace(sdf.cracks(14, 3), 0.8)`.
- Your own: `sdf.field(lambda x, y, z: ..., bounds=((x0, y0, z0), (x1, y1, z1)))`. `x`, `y`, `z` are numpy arrays, so `import numpy as np` and write `np.sin`, `np.maximum`, `np.hypot`, never `math.` or an `if`.
- Printing: `.mesh(detail=0.4)` turns it into a `Mesh`, its triangles `detail` mm apart, with crumbs under a cubic millimetre dropped. A part may also return the field itself, which is meshed at 0.4. After that it is an ordinary mesh part: cut and join with `-`, `+`, `&` against solids, colors with `add_color`, and the mesh check pass.

```python
from nurb import *

@part
def stone_pot(width=80.0, height=60.0, wall=3.0, crack_size=16.0, roughness=1.0, draft=False):
    stone = sdf.ellipsoid(width / 2, width * 0.42, height * 0.7).move(z=height * 0.45).warp(40, 2)
    outside = stone.displace(sdf.cells(crack_size), 0.5 * roughness).displace(sdf.cracks(crack_size, 3), 0.7 * roughness)
    inside = stone.grow(-wall - 1.5 * roughness)
    keep = Box(width * 2, width * 2, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    # Stop the cavity above the floor, and let only the drain reach the bed.
    pot = (outside.mesh() & keep) - (inside.mesh() & (Pos(0, 0, wall) * keep))
    return pot - Cylinder(4, wall * 3)
```

**Round every edge the field makes, cut every sharp one with a solid.** The mesher samples the field on a grid, and a grid cuts across a sharp edge in a jagged band of folded triangles: it draws as scratches and stair steps. A blend rounds an edge by only about a third of its size, so a blend under 2mm still meshes as a sharp edge at the usual detail: every `union`, `subtract` and `intersect` between field shapes gets a `blend` of 2 or more, and `sdf.box` and `sdf.cylinder` a `radius` or `round` of 1 or more where their edges show. Every flat face (the bottom it stands on, the rim of a pot, the floor inside it, a cut-off back) and every bore: `&` or `-` with a `Box`, `Cylinder` or `Sphere` after meshing, never `& sdf.box(...)`.

**A lattice is cut to its shell in the field, with a blend as thick as its struts.** `sdf.intersect(sdf.sphere(r).hollow(shell), sdf.gyroid(cell, strut), blend=strut)`: less leaves the struts' cut ends too sharp to mesh cleanly, much more eats the struts. A curved cut like this stays in the field, because a solid sphere's facets show where it meets the struts; flats and bores are still cut with solids.

**Sit it on the bed.** A field is centred on the origin. Move it so its widest part is above z=0 and cut it flat with `& Box(..., align=(Align.CENTER, Align.CENTER, Align.MIN))`, wide enough for a few square centimetres of contact. A round body with no flat touches the bed at a point and falls over or peels.

**A sculpted underside may print on supports.** A chin, a mushroom cap, a curled tentacle, the lower half of a ball: these hang over air by nature, and flattening them to dodge supports spoils the shape. Try the free fixes first (a flat cut, standing it another way, a 45 degree slope), and when the shape is what it is, call `print_settings(supports=True)`: the slicer gets tree supports standing on the bed only, the slice panel says so, and the overhang check stops counting what those supports reach. The scar is hidden by the texture and nothing mates there. Never for a surface that has to fit (a bore, a pocket, a magnet seat, a thread, a snap): those are exact solids, they print support-free, and a flat ceiling still counts as an overhang. Nor under something that hangs over the part itself, like a ledge inside a pot: a support from the bed cannot stand there, and the check still says so.

**A thing the shape holds should look held.** A pen socket stuck to a creature's side reads as two objects. Make the holder part of the sculpture: a `tube` of tentacle wrapped round the socket, or the socket grown out of a blended limb, then cut the bore with a solid. The same for a phone slot in a hand or a key ring through a tail.

**Texture must print.** A bump or a crack narrower than four nozzle widths (1.6mm on a 0.4 nozzle) prints as nothing, and one under 0.3mm deep vanishes under the layer lines: noise for texture starts around `size=3`, `depth=0.3`, and a crack around `width=2.5`. Mesh at `detail` no coarser than a third of the finest feature you want to see, and no finer than 0.3: below that the file grows and nothing prints differently. A big part at fine detail is slow: a 100mm vase at 0.4 is a few seconds, the same at 0.2 is eight times that. `draft` meshes at double the detail on its own.

**Distances are only exact for the plain shapes.** After a blend, a twist, a warp or a displacement the field is still right about inside and outside, but its numbers are no longer true millimetres. `hollow`'s wall and `grow`'s offset are then approximately what was asked, so measure the built mesh (inspect's wall reading) when a wall thickness matters. A texture is carved into the wall, so hollow by the wall plus the texture's depth.

**Keep as values what the person would ask for next.** Overall size, wall, how lumpy (`roughness` as a 0 to 2 multiplier on every displacement depth), how many lobes or petals, a `seed` for a different random stone. A field rebuilds in seconds, so every size can still be changed.
