functions: load_mesh, import_stl, import_step, Mesh
covers: a model (STEP, STL, 3MF, OBJ) attached in chat: changing a downloaded part as it is, or turning it into a solid

## Starting from a STEP file

A STEP file holds the exact shape, so a part made from one starts from the file: `import_step("meshes/bracket.step")`. "Recreate this", "copy this", "import this" and "change this" all mean that line, and never a drawing made from its measurements, its picture or its triangles, however close it comes. A file sent without a word, or with "here's my part", means the same: make it, unchanged, before asking anything. The shape keeps the place and the turn the file gives it, in mm whatever unit the file declares.

```python
from nurb import *

@part
def bracket(cable_hole=6.0):
    body = import_step("meshes/bracket.step")
    return body - Pos(20, 0, 5) * Cylinder(cable_hole / 2, 20)
```

It is a solid like any other: cut and join it, chamfer and fillet its edges, export it as STEP. What is added gets keyword defaults, and the shape itself has none, because a STEP file doesn't say how it was drawn. Say that to the person instead of approximating the part. Each body shows the color the file gives it, if it gives any. That is for looks and asks for no filament. For another color use `add_color(piece, "#1f2328")` on the pieces the person names, which counts for printing like any other. Don't polish, round or simplify an imported shape unless asked. A finding about the shape itself is the maker's design: say it and leave it.

A file with several bodies returns all of them. `import_step(path, body=2)` or `body="knob"` picks one, by the numbers and names in the attachment's text, and a part is one body. For all of them in their places, write a part for each body and an `@assembly` that returns `use()` of each, without a move: every body is in its place already, and only what `use()` places can be printed. For more than a dozen bodies, `return import_step(path).children` from the `@assembly` instead.

When the part is made for the thing in the file, a holder, a case or a clamp, the file is the object: `scanned("name")`, see `read_guide(topic="scanned-objects")`. For a simple flat plate, still start from the exact shape, and offer a version with sizes to change. When the person wants one, call `recover_part`, below. It makes it and holds it against the file. When it refuses, keep the exact shape, say why, and offer to draw a new version that will differ from the file. Draw one only after a yes.

## Starting from a mesh

A mesh attached in chat is kept with the project under `meshes/`, and `get_project` lists what is kept. There are four ways to use one, and the request picks between them, not the file. When the part is made for the thing in the file, a holder, mount, case or clamp, the file is the object and never the part: read it with `scanned("name")` and build around it (see `read_guide(topic="scanned-objects")`). When a downloaded part should be changed as it is (cut a pocket, graft, trim, scale), open it with `load_mesh("meshes/holster.stl")`: it stays triangles, combines with `+`, `-` and `&` against a mesh or solid, moves with `Pos` and `Rot`, and rebuilds in under a second at a hundred thousand triangles. When the file is small and flat-faced and the part needs chamfers or face selectors, `import_stl` makes it a real solid and refuses with the reason when it cannot.

For a downloaded STL plate, offer editable dimensions when the person wants to change the plate itself. For a STEP plate, start from the exact shape and offer them as a second version. When the person wants sizes to change, call `recover_part` with the project and the exact kept `mesh` path. STEP uses its declared units. For a unitless STL ask for the units unless already known. Never promote the attachment size guess to a measurement. Skip recovery for objects the part must fit.

For a replacement of a scanned rectangular plate with one off-center round hole, call `recover_part` with `scan=true` and the original kept mesh path. Use the corrected capture if the phone sent two. No units for a phone scan or GLB. For a unitless STL, OBJ or PLY use known units only. If the tool returns `ask_measurement`, pass those fields and the project ID to that tool and end the turn. Retry the same call once the longest edge is confirmed. If the person already told you the length, use `record_measurement` with that name and the confirmed value instead of asking again. Never use a skipped, guessed or camera answer as scale.

Explain that all recovered sizes are estimates. The long edge runs along X. A blind hole opens upward. Check existing measurements before using the returned `record_measurement` fields and project ID for the provisional bore. Never overwrite a correction. Use the returned source with `write_part_source`. The hole adjustment adds to the recorded diameter. Ask for any other fit-critical size with calipers and use `measured()` for it. Follow the ordinary fit-tests guide only when asked. If recovery refuses, explain what needs another view or measurement. Keep the capture out of part code, exports and public links.

Recovery checks a single rectangular plate lying flat, optionally with matching rounded corners and round through holes. A regular grid shares a diameter and spacing controls. The first row and column stay put as spacing changes. STEP checks missing and extra volume. STL checks the top outline and openings in both directions at vertices and chord midpoints within 0.05 mm, with a separate chord check on each bore. These are fitted dimensions. A good fit can still miss a drawing, so check those sizes too. Tell the person which sizes they can change. Pass the returned source to `write_part_source` and use normal part edits for the requested changes. Keep the original. On refusal explain the reason, resolve unknown units first, or use the returned fallback, `import_step` for a STEP file and `load_mesh` for a mesh.

A mesh part is a part like any other: keyword defaults are its parameters, and they are where things sit and how big the cuts are (`pocket_width`, `holster_x`, `sink`), never the mesh's own dimensions. A mesh keeps the coordinates its file was drawn in, so read where it sits before placing anything against it: the attachment text gives its span on each axis, and the inspect report of a build gives the result's. A solid starts a mesh expression as `Mesh(Box(...))`, because build123d's operators raise on a mesh to their right.

Two meshes joined must overlap: sink one into the other by a millimetre or two. Meshes that meet only along an edge or at a point, or sit a hair apart, come out as two pieces, and the build says so. Cut with boxes and cylinders sized from the spans, and check the picture after each cut, because a box placed from a guessed coordinate removes the wrong thing silently. A mesh has no edges to chamfer or faces to select, so polish does not apply, and its check pass covers being one closed piece that fits and its overhangs only. It exports as STL or 3MF, not STEP, and it cannot go in an assembly, which places solids; join meshes inside one part instead. A 3MF holding several objects opens one at a time, with `load_mesh(path, object=1)` by number or by name.
