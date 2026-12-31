from nurb import *
from nurb.systems import fit_at
from system import DEEP, STEP, square


@part
def plate(across=3, along=2, deeper=0.0):
    """`deeper` is how far a foot would stick in the plate, which only a test wants."""
    middle = Pos((across - 1) * STEP / 2, (along - 1) * STEP / 2, 0)
    body = middle * Pos(0, 0, -DEEP / 2 - 1) * Box(across * STEP, along * STEP, DEEP + 2)
    body -= [Pos(i * STEP, j * STEP, deeper) * square() for i in range(across) for j in range(along)]
    return fit_at(body, "square", "takes", (0, 0, 0), count=(across, along))
