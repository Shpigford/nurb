"""What every look shares. The robot looks along -Y, stands on z 0, and its head turns about the z axis at x 0, y 0."""
from build123d import *

# the body that lifts off: outer half width, front, back and the plate it stands on
_HALF = 36.0
_FRONT, _BACK = 33.6, 116.2
_SEAT = 41.0
_WALL = 2.6

# the head
_EYES_X, _EYES_Z = 12.05, 51.2
_HEAD_HALF, _HEAD_FRONT, _HEAD_BACK, _HEAD_LOW = 28.0, -24.0, 14.0, 31.4


def side_prism(face_yz, x0, x1):
    """A shape drawn in (y, z), from x0 to x1."""
    return extrude(Plane.YZ.offset(x0) * face_yz, x1 - x0)


def front_prism(face_xz, y0, y1):
    """A shape drawn in (x, z), from y0 to y1."""
    return extrude(Plane.XZ.offset(-y1) * face_xz, y1 - y0)


def head_cover(outline, inside):
    """A hollow head, open below and behind, that slides down over the face holder. `outline` and `inside` are drawn in (x, z)."""
    cover = front_prism(outline, _HEAD_FRONT, _HEAD_BACK)
    cover -= front_prism(inside, _HEAD_FRONT + 2.4, _HEAD_BACK + 1)
    for s in (-1, 1):
        # it stands on the two posts beside the eyes, and a rib behind them keeps it from sliding forward
        cover += Pos(s * 23.6, -12.0, 62.15) * Box(4.2, 20.0, 3.1)
        rib = extrude(Plane.XY.offset(36.5) * make_face(Polyline(
            (s * 26.2, -3.6), (s * 24.0, -1.4), (s * 24.0, 1.6), (s * 26.2, 1.6), (s * 26.2, -3.6))), 27.2)
        cover += rib
        x = s * _EYES_X
        cover -= Pos(x, _HEAD_FRONT + 1.2, _EYES_Z) * Rot(90, 0, 0) * Cylinder(8.6, 6)
    return cover


def lying_on_its_face(shape):
    """Turn a head from how it is worn to how it prints: face down."""
    return Pos(0, 0, -_HEAD_FRONT) * Rot(90, 0, 0) * shape


def worn(shape):
    """The way back, for the assembly."""
    return Rot(-90, 0, 0) * Pos(0, 0, _HEAD_FRONT) * shape


def lying_on_its_back(shape):
    """Turn a body from how it is worn to how it prints: back wall down."""
    return Pos(0, 0, _BACK) * Rot(-90, 0, 0) * shape


def put_on(shape):
    """The way back, for the assembly."""
    return Rot(90, 0, 0) * Pos(0, 0, -_BACK) * shape


def body_cover(outline, inside):
    """A hollow body, open below and in front, with a narrow rim in front that hooks over the plate's lip."""
    cover = front_prism(outline, _FRONT, _BACK)
    cover -= front_prism(inside, _FRONT + 2.4, _BACK - 2.4)
    cover -= front_prism(inside, _FRONT - 1, _FRONT + 3)
    return cover


def round_top(half, low, high, radius):
    """A flat shape in (x, z) with two round upper corners."""
    k = radius * 0.29289
    return make_face([
        Line((-half, low), (half, low)), Line((half, low), (half, high - radius)),
        ThreePointArc((half, high - radius), (half - k, high - k), (half - radius, high)),
        Line((half - radius, high), (radius - half, high)),
        ThreePointArc((radius - half, high), (k - half, high - k), (-half, high - radius)),
        Line((-half, high - radius), (-half, low))])


def plan(y0, y1, z0, z1, half=_HALF, corner=6.0):
    """A plate as wide as the robot, with round corners."""
    return extrude(Plane.XY.offset(z0) * Pos(0, (y0 + y1) / 2) * RectangleRounded(2 * half, y1 - y0, corner), z1 - z0)


def block(x0, x1, y0, y1, z0, z1):
    return Pos((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) * Box(x1 - x0, y1 - y0, z1 - z0)


def rod(x, y, z0, z1, radius):
    return Pos(x, y, (z0 + z1) / 2) * Cylinder(radius, z1 - z0)


# where the screws go: base to deck, deck to battery plate, board to base
_DECK_SCREWS = [(-30.2, -6.0), (30.2, -6.0), (-30.2, 117.4), (30.2, 117.4)]
_PLATE_SCREWS = [(-28.8, 37.2), (28.8, 37.2), (-16.0, 119.3), (16.0, 119.3)]
_BOARD_SCREWS = [(-24.0, 26.6), (24.0, 26.6), (-24.0, 98.6), (24.0, 98.6)]
_AXLE_Y = 88.0
