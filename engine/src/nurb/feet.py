"""Rubber feet: recesses for stick-on bumpers, or TPU pads printed into the bottom.

Stick-on bumpers are sold by their numbers, diameter by height: 3M's Bumpon SJ5302 is
"7.9x2.2", SJ5076 "8x2.8", SJ5312 "12.7x3.6" and SJ5303 "11.2x5.1". So a size here is that
string, the way a magnet's is.

- bumper: a shallow round recess in the bottom face that the bumper's adhesive sits in.
  The recess keeps it from being knocked off sideways, and the rest of it stands proud
  of the bottom, so the part sits on rubber. Counted in the part's hardware list.
- tpu: a pad of the same diameter filled into the bottom face, level with it, in its own
  filament. A multi-material printer prints it in TPU. It grips but does not lift the
  part, because nothing can print below the bed.
"""

from build123d import Align, Cylinder, Pos

from .holes import HARDWARE

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

KINDS = ("bumper", "tpu")
# The 3M sheet gives every size as ±0.5mm, so the recess is this much wider.
SLACK = 0.5
# A recess holds this share of the bumper's height; the rest stands below the part.
SEATED = 0.4
# A TPU pad is this deep: six layers at 0.2mm, enough to stay put and to grip.
PAD = 1.2
# Plastic left over a recess or a pad, so the foot cannot print through into the part.
FLOOR = 1.0
# Black, like most rubber feet. A part declares its own as a FilamentColor.
TPU_COLOR = "#2b2b2b"


def parse(size):
    """(diameter, height) from "12.7x3.6", or a refusal that says how to write it."""
    text = str(size).strip().lower().replace("×", "x").replace("mm", "").replace(",", ".")
    parts = [p.strip() for p in text.split("x")]
    try:
        numbers = tuple(float(p) for p in parts)
    except ValueError:
        numbers = ()
    if len(numbers) != 2 or any(not 0 < n < 100 for n in numbers):
        raise ValueError(
            f"no bumper size {size!r}. Write it as sold, diameter by height: \"12.7x3.6\" "
            f"for a 3M SJ5312, \"7.9x2.2\" for an SJ5302."
        )
    return numbers


def normal(size):
    """The size written one way, "12.7x3.6", so the same bumper always has one name."""
    return "x".join(f"{n:g}" for n in parse(size))


def bumper_name(size):
    """What a bumper is called in a list, like "12.7 × 3.6 mm rubber bumper"."""
    return f"{' × '.join(f'{n:g}' for n in parse(size))} mm rubber bumper"


def recess_depth(height):
    return round(height * SEATED, 1)


def corners(part, dia, margin):
    """Foot centers at the four corners of the part's footprint, `margin` in from its edge."""
    box = part.bounding_box()
    off = margin + dia / 2
    xs, ys = (box.min.X + off, box.max.X - off), (box.min.Y + off, box.max.Y - off)
    if xs[0] >= xs[1] or ys[0] >= ys[1]:
        raise ValueError(
            f"the part is too small for four {dia:g}mm feet {margin:g}mm from its edges. "
            "Use a smaller size, a smaller margin, or place them with at=."
        )
    return [(x, y) for y in ys for x in xs]


def rubber_feet(part, size="12.7x3.6", kind="bumper", at=None, margin=2.0, color=TPU_COLOR):
    """Put rubber feet on the bottom of `part`, at its corners unless `at` says where.

    `size` is the bumper as sold, diameter by height: "12.7x3.6" (3M SJ5312), "8x2.8"
    (SJ5076), "7.9x2.2" (SJ5302) or "11.2x5.1" (SJ5303). `at` is a list of (x, y) foot
    centers on the bottom face; by default the four corners of the footprint, each foot
    `margin` (2mm) in from the edge. Returns the part with its feet.

    - "bumper": a recess 0.5mm wider than the bumper, holding 40% of its height, for a
      stick-on bumper pressed in after the print. Counted in the part's hardware list.
    - "tpu": a 1.2mm pad level with the bottom in its own filament, `color` ("#rrggbb"),
      to print in TPU. Call it after the polish pass and before add_text, like add_color.

    Refuses a foot that does not land wholly on the bottom face or leaves under 1mm of
    floor over it, and feet the part
    would tip off: its center of mass has to sit inside them.
    """
    if kind not in KINDS:
        raise ValueError(f'rubber_feet() has no kind {kind!r}. Pick "bumper" or "tpu".')
    dia, height = parse(size)
    if margin < 0:
        raise ValueError(f"margin must be zero or more, got {margin:g}")
    spots = [tuple(float(v) for v in p[:2]) for p in at] if at is not None else corners(part, dia, margin)
    if len(spots) < 3:
        raise ValueError(f"{len(spots)} feet cannot hold a part level. Give it three or more.")
    bottom = part.bounding_box().min.Z
    deep = recess_depth(height) if kind == "bumper" else PAD
    wide = dia + SLACK if kind == "bumper" else dia
    cutters = [Pos(x, y, bottom) * Cylinder(wide / 2, deep, align=_SEATED) for x, y in spots]
    for x, y in spots:
        face = Pos(x, y, bottom) * Cylinder(wide / 2, 0.2, align=_SEATED)
        if (part & face).volume < face.volume * 0.999:
            raise ValueError(
                f"the foot at ({x:g}, {y:g}) does not sit wholly on the bottom face. "
                "Move it with at=, or use a smaller size."
            )
        column = Pos(x, y, bottom) * Cylinder(wide / 2, deep + FLOOR, align=_SEATED)
        if (part & column).volume < column.volume * 0.999:
            raise ValueError(
                f"the foot at ({x:g}, {y:g}) is {deep:g}mm deep and leaves under {FLOOR:g}mm of floor over it. "
                "Use a shorter bumper, or make the part thicker there."
            )
    center = part.center()
    if not _inside((center.X, center.Y), spots):
        raise ValueError(
            f"the part would tip off these feet: its center of mass ({center.X:.1f}, {center.Y:.1f}) "
            "is outside them. Spread them so they surround it."
        )
    if kind == "tpu":
        from .color import add_color

        pads = cutters[0]
        for cutter in cutters[1:]:
            pads = pads + cutter
        return add_color(part, color, pads)
    placed = HARDWARE.get()
    if placed is not None:
        placed.extend((dict(kind="bumper", size=normal(size)), Pos(x, y, bottom)) for x, y in spots)
    from .color import carry

    out = part
    for cutter in cutters:
        out = out - cutter
    # A cut makes a new shape, so the part's colors come along with the recesses taken out.
    recesses = cutters[0]
    for cutter in cutters[1:]:
        recesses = recesses + cutter
    carry(part, out, recesses)
    return out


def _inside(point, spots):
    """True when `point` lies inside the convex hull of `spots` (edges count as inside)."""
    hull = _hull(spots)
    px, py = point
    for (ax, ay), (bx, by) in zip(hull, hull[1:] + hull[:1]):
        if (bx - ax) * (py - ay) - (by - ay) * (px - ax) < -1e-6:
            return False
    return len(hull) >= 3


def _hull(points):
    """The convex hull, counter-clockwise (Andrew's monotone chain)."""
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def bumper_solid(spec):
    """The bumper in the frame of its recess: its top in the recess, the rest below."""
    dia, height = parse(spec["size"])
    return Pos(0, 0, recess_depth(height) - height) * Cylinder(dia / 2, height, align=_SEATED)
