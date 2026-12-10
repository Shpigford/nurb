"""A table lamp's base: a hollow cone that holds a bought socket on its pipe and lets the cord out."""

from nurb import *


@part
def table_lamp_base(
    bulb: Literal["A19", "A60", "G25", "G95", "B10", "C35", "MR16"] = "A19",
    diameter=120.0,
    top=70.0,
    height=90.0,
    wall=3.0,
):
    """A base for a socket and cord set bought listed, wired, with its threaded pipe.

    bulb: the bulb's shape and size, printed on its box; it picks the socket and its pipe
    diameter: across the bottom, mm
    top: across the top, mm
    height: how tall, mm
    wall: thickness of the side, mm
    """
    cap = 8.0
    # Wide enough for the washer and nut, and short enough to print as one bridge.
    landing = 26.0
    seated = (Align.CENTER, Align.CENTER, Align.MIN)
    body = Cone(diameter / 2, top / 2, height, align=seated)
    # Hollow from below, so a hand and a wrench reach the nut that clamps the pipe. Its
    # ceiling is a steep cone up to a flat landing the washer and nut sit flat on.
    ceiling = height - cap
    hollow = Pos(0, 0, -1) * Cone(diameter / 2 - wall, landing / 2, ceiling + 1, align=seated)
    # The cord leaves under a pointed arch at the bottom edge, which prints without a bridge.
    arch = Polyline((-4.5, 0), (4.5, 0), (4.5, 5), (0, 9.5), (-4.5, 5), close=True)
    cord = Pos(diameter / 4, 0, 0) * Rot(0, 0, 90) * Rot(90, 0, 0) * extrude(make_face(arch), diameter / 2)
    # The pipe hole starts over the landing as stepped bridges, a slot and then a square
    # 0.4mm each, so every layer of its rim lands on the layer below.
    # Sized for the wider of the two pipes, 1/8 IPS, so they suit either.
    pipe = 10.29 + measured("pipe_clearance")
    # The slot's corners sit on the landing's edge, so it leaves no sliver in the cone.
    slot = 2 * ((landing / 2) ** 2 - (pipe / 2) ** 2) ** 0.5
    steps = Pos(0, 0, ceiling) * Box(slot, pipe, 0.4, align=seated)
    steps += Pos(0, 0, ceiling + 0.4) * Box(pipe, pipe, 0.4, align=seated)
    socket = lamp_socket(Pos(0, 0, height), bulb, depth=cap - 0.8, clearance=measured("pipe_clearance"))
    return body - hollow - cord - steps - socket
