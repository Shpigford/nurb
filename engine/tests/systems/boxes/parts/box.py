from nurb import *
from nurb.systems import fit_at
from system import DEEP, HIGH, INSIDE, UNIT, foot


@part
def box(units=2, extra=0.0, wide=0.0):
    """The whole foot stands below z = 0. `extra` and `wide` are mistakes for the tests."""
    tall = units * HIGH + extra
    body = Pos(0, 0, tall / 2) * Box(UNIT - 1 + wide, UNIT - 1 + wide, tall) + foot()
    body -= Pos(0, 0, tall / 2 + 2) * Box(INSIDE, INSIDE, tall)
    body = fit_at(body, "stack", "gives", (0, 0, 0))
    return fit_at(body, "stack", "takes", (0, 0, tall))
