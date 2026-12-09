functions: dovetail, puzzle, sliding_lid
covers: two printed pieces that lock by shape: dovetails, puzzle tabs and a sliding pencil-box lid

## Dovetails and sliding joints

Two printed pieces that lock by shape get their joint from `dovetail`, `puzzle` or `sliding_lid`, never drawn by hand, where the socket comes out the tongue's own size and never goes together. Each returns the tongue and a socket larger by the fits table's number, and refuses a clearance under its floor.

- **`dovetail(width, depth, height, clearance)` and `puzzle(...)` return `(tongue, socket)`.** The neck sits on the Y axis and the tongue grows along +X, standing from Z = 0 to `height`. Place both the same way, add the tongue to one piece and cut the socket from the other: `a += Pos(x, y, 0) * tail`, `b -= Pos(x, y, 0) * socket`. They slide together from above, so both print flat. A dovetail suits a thick joint, a puzzle tab a thin plate.
- **Glued is snug, 0.2; sliding in use is moving, 0.3.** Pass it from a provisional measurement, `clearance=measured("dovetail_fit")`, so the app offers a fit test that steps it with `fit_steps`.
- **`sliding_lid(box, wall, thickness, clearance)` is the pencil-box lid.** Pass the open box as it prints, walls `wall` thick on all four sides; it returns `(box, lid)`, the track cut along the top of the walls and the front wall cut down for the lid to pass. The lid sits flush with the rim on 45 degree edges, so nothing overhangs, and slides along +Y, so turn the box first to open another way. Lay the lid beside the box and return both through `print_in_place`. It refuses a clearance under 0.3 and walls too thin for the track.
