"""A desk tray that stays put: rubber feet at its corners."""

from nurb import *


@part
def desk_tray(
    width=120.0,
    depth=80.0,
    height=25.0,
    wall=2.4,
    feet: Literal["Stick-on bumpers", "Printed TPU", "None"] = "Stick-on bumpers",
    bumper: Literal["12.7x3.6", "8x2.8", "7.9x2.2"] = "12.7x3.6",
    foot_color: FilamentColor = "#2b2b2b",
    draft=False,
):
    """An open tray for pens and keys, on four rubber feet.

    feet: stick-on bumpers lift it onto rubber; printed TPU pads grip, printed in a second filament
    bumper: the bumper as sold, diameter by height
    foot_color: the filament the TPU pads print in
    """
    floor = 3.0
    tray = Box(width, depth, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    tray -= Pos(0, 0, floor) * Box(width - 2 * wall, depth - 2 * wall, height, align=(Align.CENTER, Align.CENTER, Align.MIN))
    if not draft:
        top = tray.edges().filter_by(lambda e: e.bounding_box().min.Z > height - 0.01)
        tray = polish(tray, top, 0.6)
    if feet == "None":
        return tray
    return rubber_feet(tray, bumper, kind="bumper" if feet == "Stick-on bumpers" else "tpu", color=foot_color)
