from nurb import *


@part
def wake_pin(height=9.3, base_color: FilamentColor = "#1a1a1a"):
    """Pressed into the wake tab from below. It reaches down to the button on the board."""
    pin = Pos(0, 0, (height - 2.4) / 2) * Cylinder(3.0, height - 2.4)
    # A little wider than its hole of 4.1 mm at the shoulder, so that it stays when the deck is turned over for the motors.
    pin += Pos(0, 0, height - 1.2) * Cone(2.12, 1.95, 2.4)
    return add_color(pin, base_color)
