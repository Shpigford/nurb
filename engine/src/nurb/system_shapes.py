"""Small shapes that hold two things together, tried and checked, for whoever invents a system. An agent may use one, change it or
draw its own: nurb's page never lists them, and nothing asks which one a system came from.

Each is drawn in the frame of its fit (see `systems.py`): as it is when everything is in place, with its origin at one place. With a
`gap` it is the hole for the same shape: that much larger all round, and open where the other side comes in. They are words of
`nurb.systems`, like `fit_at`."""

from build123d import Align, Box, Cylinder, Polygon, Pos, Rot, extrude

__all__ = ["bow", "click_foot", "click_rim", "disc", "foot", "prong_slot", "prongs", "rail_clip", "rail_head", "slide", "wedge"]

OVER = 1.0  # mm a hole reaches past the face it opens at
UNDER = 0.3  # mm a hole is deeper than what stands in it, so the two meet at their faces


def _flat(points, low, high):
    return Pos(0, 0, low) * extrude(Polygon(*points, align=None), high - low)


def wedge(neck, head, reach, high, gap=0.0):
    """A tab at an edge, narrow at the edge and wide at its end, so it can't be pulled out sideways. The edge is at x=0, the tab
    reaches to +x and stands on z=0. The hole for it goes through."""
    back, low, top = (0.01, -OVER, high + OVER) if gap else (0.0, 0.0, high)
    n, w, r = neck / 2 + gap, head / 2 + gap, reach + gap
    return _flat([(-back, -n), (0, -n), (r, -w), (r, w), (0, n), (-back, n)], low, top)


def bow(neck, head, reach, deep, gap=0.0):
    """A loose key like a bow tie, half of it in each of two things that meet at x=0. Its top is at z=0. The hole for it is open above."""
    n, w, r = neck / 2 + gap, head / 2 + gap, reach + gap
    return _flat([(-r, -w), (0, -n), (r, -w), (r, w), (0, n), (-r, w)], -deep - (UNDER if gap else 0), OVER if gap else 0)


def foot(wide, long, deep, gap=0.0):
    """A foot or a peg under a thing, from z=0 down. The hole for it is a little deeper, so the thing stands on the rim round it."""
    low, top = -deep - (UNDER if gap else 0), OVER if gap else 0
    return Pos(0, 0, (low + top) / 2) * Box(wide + 2 * gap, long + 2 * gap, top - low)


def _ridges(wide, long, middle, catch):
    """A bump at 45 degrees along both sides, for what clicks."""
    side = _flat([(0, -catch - 0.01), (catch, 0), (0, catch + 0.01), (-0.6, catch + 0.01), (-0.6, -catch - 0.01)], -long / 2, long / 2)
    right = Pos(wide / 2, 0, middle) * Rot(90, 0, 0) * side
    return right + Rot(0, 0, 180) * right


def click_foot(wide, long, deep, catch):
    """A foot with a bump along its left and right side, which clicks under a groove in the rim. A larger `catch` holds harder."""
    return foot(wide, long, deep) + _ridges(wide, long * 0.5, -deep / 2, catch)


def click_rim(wide, long, deep, most, gap=0.2):
    """The hole for `click_foot`. `most` is the largest catch a test print will try, so the groove has room for each of them."""
    return foot(wide, long, deep, gap) + _ridges(wide + 2 * gap, long * 0.5 + 1, -deep / 2, most)


def prongs(wide, reach, low, thick, catch):
    """Two springy arms at an edge, side by side in the layers of the print, with a bump outside at each end. The edge is at x=0, they
    reach to +x, and lie `low` over the bottom, so the slot for them is closed above and below."""
    w = wide / 2
    arm = _flat([(0, w - 2.2), (reach - 0.8, w - 2.2), (reach, w - 1.4), (reach, w - 0.6), (reach - 1.4, w + catch), (reach - 2.4, w + catch), (reach - 2.4 - catch, w), (0, w)], low, low + thick)
    root = _flat([(0, -w), (2.2, -w), (2.2, w), (0, w)], low, low + thick)
    return arm + Rot(180, 0, 0) * Pos(0, 0, -2 * low - thick) * arm + root


def prong_slot(wide, reach, low, thick, most, gap=0.2):
    """The hole for `prongs`, closed above and below. `most` is the largest catch a test print will try."""
    w, r = wide / 2 + gap, reach + gap
    outline = [(-0.01, -w), (r - 2.8 - most, -w), (r - 2.8 - most, -w - most), (r, -w - most), (r, w + most), (r - 2.8 - most, w + most), (r - 2.8 - most, w), (-0.01, w)]
    return _flat(outline, low - gap, low + thick + gap)


def rail_head(long, high, inset=3.0, back=6.0, front=3.0):
    """A rail on a wall, `long` along x: a back that is lower than the head in front of it, so clips reach behind the head."""
    return Pos(0, 0, back / 2) * Box(long, high - 2 * inset, back) + Pos(0, 0, back + front / 2) * Box(long, high, front)


def rail_clip(long, high, catch, gap=0.2, inset=3.0, back=6.0, front=3.0):
    """The hole in a clip for `rail_head`: room for the head, and a mouth in front of the wall that is narrower by `catch` above and
    below. The clip needs jaws round it, from the wall on, that can bend, and has to be printed on its side."""
    return Pos(0, 0, back + front / 2) * Box(long, high + 2 * gap, front + 2 * gap) + Pos(0, 0, back / 2 - 0.05) * Box(long, high - 2 * catch, back + 0.1)


def slide(narrow, wide, thick, long, gap=0.0, below=200.0):
    """A plate on a wall that a thing slides down on: narrow at the wall, wide in front, its middle at the origin. The hole for it is
    open `below`, and its closed top end is the stop that the thing hangs on."""
    n, w = narrow / 2 + gap, wide / 2 + gap
    low, top = (-long / 2 - below, long / 2) if gap else (-long / 2, long / 2)
    back = 0.01 if gap else 0.0
    outline = [(-n, -back), (n, -back), (n, 0), (w, thick + gap), (-w, thick + gap), (-n, 0)]
    return Pos(0, top, 0) * Rot(90, 0, 0) * _flat(outline, 0, top - low)


def disc(across, thick, gap=0.0):
    """A round magnet that lies half in each of two things that meet at x=0. The hole for it is open at that face in both."""
    return Rot(0, 90, 0) * Cylinder(across / 2 + gap, thick + 2 * gap, align=(Align.CENTER, Align.CENTER, Align.CENTER))
