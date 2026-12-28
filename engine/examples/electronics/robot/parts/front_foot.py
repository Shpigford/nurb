from nurb import *


@part
def front_foot(height=10.0, base_color: FilamentColor = "#1a1a1a"):
    """Slides over the wood in front, pressed into the base from below."""
    foot = Pos(0, 0, 2.5) * Cone(5.5, 10.5, 5.0)
    foot += Pos(0, 0, height / 2) * Cylinder(3.5, height)
    return add_color(foot, base_color)
