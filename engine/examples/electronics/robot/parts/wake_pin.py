from nurb import *


@part
def wake_pin(height=9.3, base_color: FilamentColor = "#1a1a1a"):
    """Pressed into the wake tab from below. It reaches down to the button on the board."""
    pin = Pos(0, 0, (height - 2.4) / 2) * Cylinder(3.0, height - 2.4)
    pin += Pos(0, 0, height / 2) * Cylinder(2.0, height)
    return add_color(pin, base_color)
