"""Magnet pockets, and the record of the magnet that goes in each.

Magnets are sold by their numbers, not by a standard: "6x3" is a round magnet 6mm across
and 3mm thick, "10x5x2" a block 10 long, 5 wide and 2 thick. So a size here is that
string, and the bag in the person's drawer is the only table.

There are two ways a magnet goes in, and they cut different pockets:

- press: an open pocket on the face, a snug fit the magnet is pushed into after the
  print, with a drop of glue if it ever pulls out. Nothing to babysit, and the magnet
  sits right at the face, which is where its pull is strongest.
- embed: a closed cavity just under the face. The print pauses when the cavity is
  open, the magnet drops in, and the print closes over it. Nothing to glue and nothing
  to see, at the price of a thin layer of plastic between the magnet and its mate.
"""

from build123d import Align, Box, Cylinder, Pos

from .holes import HARDWARE, LEAD, _bore, _local_up

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

METHODS = ("press", "embed")

# A printed hole comes out a little small, so a press fit pocket is this much wider than
# the magnet. An embedded magnet drops in mid-print with no pushing, so it gets more.
PRESS_SLACK = 0.2
EMBED_SLACK = 0.3
# The pocket is this much deeper than the magnet: a pressed magnet sits just under the
# face so the two faces meet, and an embedded one clears the nozzle that closes over it.
DEPTH_SLACK = 0.2
# Plastic over an embedded magnet: three layers at 0.2mm. Pull falls off fast with distance.
COVER = 0.6


def parse(size):
    """("round", (across, thick)) or ("block", (long, wide, thick)) from "6x3" or "10x5x2"."""
    text = str(size).strip().lower().replace("×", "x").replace("mm", "").replace(",", ".")
    parts = [p.strip() for p in text.split("x")]
    try:
        numbers = [float(p) for p in parts if p]
    except ValueError:
        numbers = []
    if len(parts) not in (2, 3) or len(numbers) != len(parts) or any(not 0 < n < 200 for n in numbers):
        raise ValueError(
            f"no magnet size {size!r}. Write it as sold: \"6x3\" for a round magnet 6mm across and "
            f"3mm thick, or \"10x5x2\" for a block 10 long, 5 wide and 2 thick."
        )
    return ("round" if len(numbers) == 2 else "block"), tuple(numbers)


def normal(size):
    """The size written one way, "6x3" or "10x5x2", so the same magnet always has one name."""
    _, numbers = parse(size)
    return "x".join(f"{n:g}" for n in numbers)


def magnet_name(size):
    """What a magnet is called in a list, like "6 × 3 mm round magnet"."""
    shape, numbers = parse(size)
    return f"{' × '.join(f'{n:g}' for n in numbers)} mm {shape} magnet"


def magnet(at, size, method="press", cover=COVER, slack=None):
    """Cut a pocket for a magnet at `at`, and record the magnet that goes in it.

    `at` is the face the magnet pulls through and which way the pocket goes into the
    part, the same as fasten(): `Pos(x, y, top) * Rot(180, 0, 0)` for a top face, a bare
    point for straight up from the bed. `size` is the magnet as sold, "6x3" round or
    "10x5x2" block, the block's length along the pocket's own x. Returns the placed cutter
    to subtract. The magnet is drawn in the viewer and counted in the part's hardware list.

    - "press": an open pocket on the face, `slack` (0.2mm) wider than the magnet so it
      presses in, and 0.2mm deeper so it sits just under the face. Glue holds it if the
      fit is loose. A round one going in sideways gets a 45 degree roof.
    - "embed": a closed cavity `cover` (0.6mm) under the face, 0.3mm wider than the
      magnet so it drops in. It has to face straight up or down, because the print pauses
      over it; the part's hardware list says at what height.
    """
    from build123d import Location

    if not isinstance(at, Location):
        at = Pos(*at)
    if method not in METHODS:
        raise ValueError(f"magnet() has no method {method!r}. Pick \"press\" or \"embed\".")
    shape, numbers = parse(size)
    if slack is None:
        slack = PRESS_SLACK if method == "press" else EMBED_SLACK
    if slack < 0:
        raise ValueError(f"slack must be zero or more, got {slack:g}")
    thick = numbers[-1]
    depth = thick + DEPTH_SLACK
    up = _local_up(at)
    spec = dict(kind="magnet", size=normal(size), method=method)
    if method == "embed":
        if abs(up[2]) < 0.99:
            raise ValueError(
                "an embedded magnet's pocket has to face straight up or down, so the print can "
                'pause with it open. Use method="press" for a magnet that goes in sideways.'
            )
        if cover <= 0:
            raise ValueError(f"cover must be positive, got {cover:g}: with none the pocket is open, which is a press fit")
        spec["cover"], spec["slack"] = float(cover), float(slack)
        cutter = Pos(0, 0, cover) * _section(shape, numbers, slack, depth)
    else:
        if shape == "round" and abs(up[2]) < 0.3:
            cutter = _bore(numbers[0] + slack, depth, up)
        else:
            cutter = Pos(0, 0, -LEAD) * _section(shape, numbers, slack, depth + LEAD)
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * cutter


def _section(shape, numbers, slack, depth):
    if shape == "round":
        return Cylinder((numbers[0] + slack) / 2, depth, align=_SEATED)
    return Box(numbers[0] + slack, numbers[1] + slack, depth, align=_SEATED)


def magnet_solid(spec):
    """The magnet itself, in the frame of its pocket, centred in it along its depth."""
    shape, numbers = parse(spec["size"])
    thick = numbers[-1]
    start = DEPTH_SLACK / 2 + (spec.get("cover", 0.0) if spec["method"] == "embed" else 0.0)
    body = Cylinder(numbers[0] / 2, thick, align=_SEATED) if shape == "round" else Box(numbers[0], numbers[1], thick, align=_SEATED)
    return Pos(0, 0, start) * body


def filled(shape, placed):
    """`shape` with its embedded magnets' cavities filled, or None when it has none.

    The cover over an embedded magnet is thin on purpose, so the wall check measures the
    part as if the magnet were plastic, the way the living hinge's strip is left out."""
    cavities = [
        at * Pos(0, 0, spec["cover"]) * _section(*parse(spec["size"]), spec["slack"], parse(spec["size"])[1][-1] + DEPTH_SLACK)
        for spec, at in placed
        if spec["kind"] == "magnet" and spec["method"] == "embed"
    ]
    if not cavities:
        return None
    for cavity in cavities:
        shape = shape + cavity
    return shape


def embedded_in(piece, spec, at):
    """True when `piece` holds this embedded magnet's cavity."""
    if spec["kind"] != "magnet" or spec["method"] != "embed":
        return False
    _, numbers = parse(spec["size"])
    middle = (at * Pos(0, 0, spec["cover"] + (numbers[-1] + DEPTH_SLACK) / 2)).position
    box = piece.bounding_box()
    return all(lo <= v <= hi for lo, v, hi in zip(box.min, middle, box.max))


def pause_height(spec, at, bed):
    """How high above the bed an embedded magnet's cavity closes: pause the print there.

    None when the cavity no longer faces straight up or down, because the part was turned
    after the pocket was cut, and no pause drops a magnet into it."""
    _, numbers = parse(spec["size"])
    ends = [(at * Pos(0, 0, spec["cover"] + z)).position for z in (0.0, numbers[-1] + DEPTH_SLACK)]
    if abs((ends[1] - ends[0]).normalized().Z) < 0.99:
        return None
    return round(max(e.Z for e in ends) - bed, 2)


def pause_note(heights, count):
    """The line under a magnet in a hardware list when some are embedded: where to pause."""
    if None in heights:
        return "Lies on its side as printed, so it cannot be dropped in mid-print. Turn the part or press it in"
    at = sorted(set(heights))
    said = " and ".join(f"{h:g}" for h in at) if len(at) < 3 else ", ".join(f"{h:g}" for h in at[:-1]) + f" and {at[-1]:g}"
    if len(heights) < count:
        return f"Pause the print at {said} mm and drop {len(heights)} in. Press the rest in after"
    return f"Pause the print at {said} mm and drop {'it' if count == 1 else 'them'} in"
