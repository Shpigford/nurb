from nurb import *
from nurb.systems import fit_at
from system import bracket_plate, hook


@part
def bracket(lift=0.0):
    body = bracket_plate() + Pos(0, lift, 0.01) * hook()
    body = fit_at(body, "slot", "gives", (0, 0, 0))
    return fit_at(body, "slide", "gives", (0, 0, 0))
