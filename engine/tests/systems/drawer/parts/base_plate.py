from nurb import *
from nurb.systems import fit_at
from system import STEP, stud


@part
def base_plate(across=8, along=6):
    body = Pos(across * STEP / 2, along * STEP / 2, -1.5) * Box(across * STEP, along * STEP, 3)
    body += [Pos((i + 0.5) * STEP, (j + 0.5) * STEP, 0) * stud() for i in range(across) for j in range(along)]
    return fit_at(body, "stud", "gives", (STEP / 2, STEP / 2, 0), count=(across, along))
