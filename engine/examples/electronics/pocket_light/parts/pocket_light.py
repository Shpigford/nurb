from nurb import *
from system import *


@assembly
def pocket_light():
    feather = device(FEATHER, FEATHER_AT * true_shape(FEATHER), called="feather", front="+Z", top="+Y")
    cell = device(CELL, CELL_AT * true_shape(CELL), called="battery", front="+Z", top="-X")
    plug(cell, feather, {"red": "BAT", "black": "BAT GND"})
    runs(feather, "glow", says={"glowing": "It glows. At dusk it looks like a candle."}, tries=("Look at the lid.", "It glows softly.", "glowing"))
    table = obstacle(add_color(Pos(0, 0, -3) * Box(200, 160, 6), "#c9b79c"), "Your table")
    return [use("tray"), feather, cell, LID_AT * Rot(180, 0, 0) * use("glow_lid"), table]
