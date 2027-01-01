"""What stands round a thing with electronics, ready to put beside it: a plant in its pot, a glass of water.

It is only shown. Each piece has its own color and the name that Assemble uses for it, "Stand your pot on your saucer",
so a design says where its parts go by where they are in this scene.
"""

from math import pi


from .assembly import obstacle
from .color import add_color

CLAY, EARTH, LEAF, GLASS, WATER = "#a9b7a2", "#6d6558", "#5fa35a", "#9cc3dc", "#58b4f0"
FLOOR = 6.0  # how thick the saucer is where the pot stands
WALL = 4.0


class Scene(list):
    """The pieces, to return with the design, and where things go in them, in mm."""


def _sizes(what, **sizes):
    for name, (value, least, most) in sizes.items():
        if not least <= value <= most:
            raise ValueError(f"{what}: {name} is between {least:g} and {most:g} mm, not {value:g}")


def potted_plant(at=(0, 0), pot_height=130.0, across=None):
    """A plant in a pot on a saucer, standing on the ground at `at`. Return its pieces with the design: [case, *plant].

    pot_height: from the table to the rim, without the saucer.
    across: how wide the pot is at its rim. As wide as it is tall when left out.

    `.rim` and `.soil` are how high the rim and the soil are, `.radius` is the rim's, and `.saucer_ml` what the saucer
    holds round the pot, for `water(pump, holds=("glass", glass.ml), catches=("saucer", plant.saucer_ml))`.
    """
    from build123d import Align, Cone, Cylinder, Pos, Rot, ThreePointArc, extrude, make_face

    SEAT = (Align.CENTER, Align.CENTER, Align.MIN)

    across = float(across or pot_height)
    _sizes("potted_plant()", pot_height=(pot_height, 50, 500), across=(across, 50, 500))
    r, collar, place = across / 2, pot_height * 0.28, Pos(*at, 0)
    foot, neck = r * 0.74, r * 0.92
    rim, soil = FLOOR + pot_height, FLOOR + pot_height - collar * 0.9
    dish, deep = r + 25, 22.0
    pot = Cone(foot, neck, pot_height - collar, align=SEAT) + Pos(0, 0, pot_height - collar) * Cylinder(r, collar, align=SEAT)
    pot -= Pos(0, 0, 6) * Cone(foot - WALL, neck - WALL, pot_height - collar - 6, align=SEAT) + Pos(0, 0, pot_height - collar) * Cylinder(neck - WALL, collar, align=SEAT)
    pot -= Pos(0, 0, pot_height - collar * 0.9 - 14) * Cylinder(neck - WALL, collar, align=SEAT)
    earth = Pos(0, 0, 13) * Cone(foot - WALL - 0.3, neck - WALL - 0.3, pot_height - collar * 0.9 - 13, align=SEAT)
    saucer = Cylinder(dish, deep, align=SEAT) - Pos(0, 0, FLOOR) * Cylinder(dish - 3, deep, align=SEAT)
    leaves, long = None, max(60.0, across * 0.75)
    for turn, lean, much in ((0, 25, 0.95), (75, 35, 0.8), (150, 22, 1.05), (220, 38, 0.78), (290, 28, 0.92)):
        tall, wide = long * much, long * 0.18
        blade = extrude(make_face(ThreePointArc((0, 0), (wide, tall * 0.6), (0, tall)) + ThreePointArc((0, tall), (-wide, tall * 0.6), (0, 0))), 1.4)
        blade = Pos(0, 0, soil - 2) * Rot(0, 0, turn) * Rot(90 - lean, 0, 0) * blade
        leaves = blade if leaves is None else leaves + blade
    out = Scene([
        obstacle(add_color(place * Pos(0, 0, FLOOR) * pot, CLAY), "Your pot"), obstacle(add_color(place * earth, EARTH), "Soil"),
        obstacle(add_color(place * saucer, CLAY), "Your saucer"), obstacle(add_color(place * leaves, LEAF), "Your plant"),
    ])
    out.rim, out.soil, out.radius = rim, soil, r
    out.saucer_ml = pi * ((dish - 3) ** 2 - (foot + (neck - foot) * (deep - FLOOR) / (pot_height - collar)) ** 2) * (deep - FLOOR) / 1000
    return out


def glass_of_water(at=(0, 0), height=90.0, across=70.0):
    """A clear glass with water in it, standing on the ground at `at`. Return its pieces with the design: [case, *glass].

    `.floor` is how high its bottom is inside, where a pump lies, `.rim` its rim, `.inside` how wide it is inside, and `.ml` what it holds.
    """
    from build123d import Align, Cylinder, Pos

    SEAT = (Align.CENTER, Align.CENTER, Align.MIN)

    _sizes("glass_of_water()", height=(height, 30, 400), across=(across, 30, 300))
    r, place = across / 2, Pos(*at, 0)
    inside = r - 3
    glass = Cylinder(r, height, align=SEAT) - Pos(0, 0, 4) * Cylinder(inside, height, align=SEAT)
    drink = Pos(0, 0, 4) * Cylinder(inside - 0.2, (height - 4) * 0.8, align=SEAT)
    out = Scene([obstacle(add_color(place * glass, GLASS, clear=True), "A drinking glass"), obstacle(add_color(place * drink, WATER, clear=True), "Water")])
    out.floor, out.rim, out.inside, out.ml = 4.0, height, 2 * inside, pi * inside**2 * (height - 4) / 1000
    return out
