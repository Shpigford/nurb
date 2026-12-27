from nurb import *
from nurb.electronics import *
from bought import *


@assembly
def leg():
    return [device(SERVO, Pos(0, 0, 40 * n) * Box(12.2, 23, 22), called=name) for n, name in enumerate(("hip", "knee", "ankle"))]
