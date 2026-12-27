# Clicking an edge to type its size: measured and dropped

Measured on 2026-12-26, before anything was built. Decision: don't build it. Every size is one click away in the size line over the print button, with Tab from there, or in the chat's list of sizes. Pointing at a spot to talk about it in the chat, and Measure, stay as they are.

**The idea.** Build the part once more for each of its sizes, a little bigger, and compare the faces. A face whose distance to the one across from it follows the size exactly belongs to that size. Pointing at it would then offer the number to type.

**The test.** 33 real designs: 21 starters and 12 examples, with 163 sizes and 6,986 flat and round faces. Every match was tried at up to five other values, 4 to 20 percent away. A match only counts as right when that same face has the typed distance there.

| | One nudge | Four nudges that must agree (up, down, 8 percent each way) |
|---|---|---|
| Faces with the right size | 785 | 750 |
| Faces with a wrong size | 5, in 2 designs | 0 |
| Faces that could not be tried | 8 | 0 |
| Faces that several sizes move, so none is offered | 273 | 81 |
| Faces with no size | 5,915 | 6,155 |
| Sizes that can be reached from a face | 80 of 163 | 70 of 163 |
| Seconds for all sizes of a design | median 0.9, worst 7.4 | median 2.2, worst 19.3 |

**Why it was dropped.** One nudge is sometimes wrong, and a wrong match changes the wrong size. Four are never wrong here, but nine faces of ten have no answer and fewer than half of the sizes can be reached, for up to 19 seconds of work after a build. Pointing at a part would mostly do nothing.

**What it could not do.** Counts change the number of faces, so nothing can be matched. Angles, drops and clearances move faces without being a distance on them. Four designs had no match at all: the bearing block, the bracket, the grip lid and the Gridfinity bin. Parts that are meshes were left out.
