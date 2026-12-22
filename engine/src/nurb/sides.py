"""Which way is up when a part prints, as plain vectors.

The card says it (`up` in its settings), the checks judge along it and `orient.laid` turns
the part to it. The arithmetic is here, without the kernel, because the serve needs it
while it holds the store.
"""

import math

Z_UP = (0.0, 0.0, 1.0)


def turn(up):
    """The turn that points `up` at the ceiling, as (axis, degrees): the smallest one, and
    over the X axis for a part laid upside down, where every horizontal axis is as short."""
    x, y, z = unit(up)
    if math.hypot(x, y) < 1e-9:
        return (1.0, 0.0, 0.0), 0.0 if z > 0 else 180.0
    return (y, -x, 0.0), math.degrees(math.acos(max(-1.0, min(1.0, z))))


def unit(v):
    length = math.hypot(*v)
    return tuple(c / length for c in v)


def side_down(up, normal):
    """The build direction that puts the face with this `normal` on the bed, for a part
    standing with `up` as its build direction now. `normal` is read off that standing part."""
    axis, angle = turn(up)
    axis, (x, y, z) = unit(axis), unit(normal)
    # Turned back into the part's own axes, by Rodrigues' formula.
    cos, sin = math.cos(math.radians(-angle)), math.sin(math.radians(-angle))
    along = sum(a * b for a, b in zip(axis, (x, y, z)))
    cross = (axis[1] * z - axis[2] * y, axis[2] * x - axis[0] * z, axis[0] * y - axis[1] * x)
    down = (c * cos + k * sin + a * along * (1 - cos) for c, k, a in zip((x, y, z), cross, axis))
    # A face square to the part comes back a hair off square, and people read the card.
    return tuple(round(-v, 6) + 0.0 for v in down)
