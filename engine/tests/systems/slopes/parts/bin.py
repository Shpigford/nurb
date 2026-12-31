from nurb import *
from nurb.systems import fit_at
from system import DEEP, STEP, foot, square


@part
def bin(across=3, along=3, tall=30.0, feet=99, low=False):
    """One rim runs round all of it. `feet` is how many there are each way, and `low` fills a square that has none."""
    middle = Pos((across - 1) * STEP / 2, (along - 1) * STEP / 2, 0)
    wide, deep = across * STEP - 1, along * STEP - 1
    body = middle * Pos(0, 0, tall / 2) * Box(wide, deep, tall)
    body -= [Pos(i * STEP, j * STEP, tall) * square() for i in range(across) for j in range(along)]
    body -= middle * Pos(0, 0, tall / 2 + 2) * Box(wide - 12, deep - 12, tall)
    count = min(across, feet), min(along, feet)
    body += [Pos(i * STEP, j * STEP, 0) * foot() for i in range(count[0]) for j in range(count[1])]
    if low:
        body += Pos((across - 1) * STEP, 0, -DEEP / 2) * Box(STEP - 1, STEP - 1, DEEP)
    body = fit_at(body, ("square", "stack"), "gives", (0, 0, 0), count=count)
    return fit_at(body, "stack", "takes", (0, 0, tall), count=(across, along))
