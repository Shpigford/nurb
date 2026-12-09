functions: magnet
covers: magnets that hold a lid shut or snap two parts together: sizes, press-fit or embedded, poles

## Magnets

**Hold a lid shut or snap two parts together with `magnet`.** `body - magnet(at, "6x3")` cuts a pocket and records the magnet the way `fasten` records a screw, with `at` the face the magnet pulls through and which way the pocket goes in. A size is written as sold: `"6x3"` is round, 6mm across and 3mm thick, the most common; `"10x5x2"` is a block, its length along the pocket's x. Magnets have no standard sizes, so ask in one line which magnets the person has when get_project lists none, and design for 6x3 round until they say; save what they tell you with `save_hardware`. There are two methods, and you suggest one in a sentence, saying why, because the person may prefer the other:

- `method="press"`, the default: an open pocket on the face, 0.2mm wider than the magnet, pressed in after the print and glued if it ever loosens. Pick it when the pocket opens on a face the person can reach and does not mind seeing, which is most closures. The magnet sits at the face, so it pulls hardest.
- `method="embed"`: a closed cavity 0.6mm under the face. The print pauses, the magnet drops in, and the print closes over it, so there is no glue and nothing shows. Pick it for a face that must stay clean, a magnet too small to glue well, or one its mate would pull out of a press fit. It has to face straight up or down, and the part's hardware list says the height to pause at, which the person sets in the slicer.

Magnets that meet must face each other with opposite poles. When two parts share magnets, tell the person to press one part's magnets in first, stick a loose magnet onto each, and close the other part over them, so every pair goes in the right way round. Make the size and method choices on the part, `magnet_size: Literal["6x3", "8x3", "10x2"] = "6x3"` and `magnet_fit: Literal["Press-fit", "Embedded"] = "Press-fit"`, and leave at least 1.2mm of plastic around a pocket.
