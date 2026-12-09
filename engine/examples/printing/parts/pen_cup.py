from nurb import *


@part
def pen_cup(bottom=60.0, top=75.0, height=100.0, sides=8):
    """A cup that prints as one spiraling wall: solid here, hollow on the printer."""
    print_settings(vase=True)
    base = RegularPolygon(bottom / 2, sides)
    rim = Pos(0, 0, height) * RegularPolygon(top / 2, sides, rotation=180 / sides)
    return loft([base, rim])
