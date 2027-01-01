from nurb import *
from robot_shapes import worn, put_on


@assembly
def floor_robot(look: Literal["Cat", "Snail", "Bus"] = "Cat", head_turn=0.0):
    """It naps until a hand comes near, looks for it, wiggles and rolls over. Its look is two pieces that lift off without a tool.
    A fresh agent made it from two sentences of a person, with nurb's tools alone."""
    drive("head_turn", through=(-60, 60), step=10)
    insides = use("robot_insides", head_turn=head_turn)
    front, body = {"Cat": ("cat_head", "cat_body"), "Snail": ("snail_head", "snail_shell"), "Bus": ("bus_front", "bus_body")}[look]
    face = Rot(0, 0, head_turn) * worn(use(front))
    cover = Pos(0, 0, 41.0) * use(body) if look == "Snail" else put_on(use(body))
    floor = obstacle(add_color(Pos(0, 50, -5.0) * Box(260, 300, 10), "#c49a6c"), "Your living room floor")
    return [insides, face, cover, floor]
