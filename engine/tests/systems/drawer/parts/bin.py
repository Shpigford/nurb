from nurb import *
from nurb.systems import fit_at
from system import STEP, stud_hole


@part
def bin(across=3, along=3, tall=30.0, gap=0.8, holes=99, overhangs=False):
    """`holes` is how many are cut each way, which a test sets too low."""
    wide, deep = across * STEP - gap, along * STEP - gap
    body = Pos(across * STEP / 2, along * STEP / 2, tall / 2) * Box(wide, deep, tall)
    body -= Pos(across * STEP / 2, along * STEP / 2, tall / 2 + 5) * Box(wide - 4, deep - 4, tall)
    body -= [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, 0) * stud_hole() for i in range(min(across, holes)) for j in range(min(along, holes))]
    return fit_at(body, "stud", "takes", (STEP / 2, STEP / 2, 0), count=(min(across, holes), min(along, holes)), overhangs=overhangs)
