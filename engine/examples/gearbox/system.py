"""A one-stage planetary gearbox: the numbers every gear in it has to agree on.

Gears that mesh share a module, and the tooth counts set where every shaft goes, so
these are chosen before the first gear exists rather than extracted afterwards.
"""

MODULE = 1.5  # tooth size in mm; 1.25 is the least for a gear that carries load
SUN_TEETH = 12  # the input gear in the middle
PLANET_TEETH = 15  # the gears that orbit the sun
PLANETS = 3  # how many planets share the load
THICKNESS = 6.0  # gear face width, mm
HELIX = 25.0  # herringbone tooth angle, degrees
PIN = 5.0  # carrier pin diameter, mm: a loaded printed pin is 5mm or more
MOVING = 0.3  # the moving fit, extra on a bore over its pin
