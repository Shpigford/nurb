functions:
rules: warp_risk
covers: a big flat part whose corners lift off the bed as it cools: rounded plan corners, ribbed floors, and the materials that warp

## Warping

- **A large first layer peels its corners as it cools.** Each layer shrinks toward the middle, and the pull lands hardest on a sharp plan corner. Past about 20,000mm2 of first layer it beats adhesion, and `warp_risk` names the corners that will lift. The fixes are in the outline: round the vertical corners at 8mm or more, so the peel front is a curve, and give a big plate a ribbed floor rather than a solid slab, stiffer per gram with half as much to contract. A 1mm polish chamfer is not relief. The brim and a clean bed are the slicer's share, and treat only the symptom. Material multiplies the pull: the threshold is calibrated on PLA, and naming what the machine prints in with `set_printer` (`material: "abs"`, or with `part_name` for one part of a mixed set) tightens it fivefold, because ABS contracts 1 to 2% as it cools where PLA holds under half a percent. PETG judges as PLA, ASA as ABS, and PC and PP tighter still. At the far end the rule stops being about corners: a bed-covering part in ABS, ASA or PC is the wrong material, and the fix is PETG or PLA, not a wider brim.
