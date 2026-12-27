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

A weight and an NFC tag go in the same way an embedded magnet does, and `fasten(kind="nut", embed=True)`
closes a nut in too, so the cavity, its pause height and its wall-check filling here serve
anything a print closes over.
"""

from build123d import Align, Box, Cylinder, Pos, extrude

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
# Plastic over an NFC tag. A phone reads one through a few mm of plastic, so the cover can
# be thicker than a magnet's: a firmer bridge over a wide cavity and a cleaner face.
TAG_COVER = 1.0
# Metal this close to a tag's edge detunes its antenna, and a phone stops reading it.
TAG_CLEARANCE = 10.0
# What counts as metal near a tag. A weight is usually steel, washers or coins.
METAL_KINDS = ("magnet", "weight", "nut", "screw", "insert", "bearing", "pin")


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


def magnet_name(size, kind="magnet"):
    """What a magnet or weight is called in a list, like "6 × 3 mm round magnet"."""
    shape, numbers = parse(size)
    return f"{' × '.join(f'{n:g}' for n in numbers)} mm {shape} {kind}"


def magnet(at, size, method="press", cover=COVER, slack=None):
    """Cut a pocket for a magnet at `at`, and record the magnet that goes in it.

    `at` is the face the magnet pulls through and which way the pocket goes into the
    part, the same as fasten(): `Pos(x, y, top) * Rot(180, 0, 0)` for a top face, a bare
    point for straight up from the bed. `size` is the magnet as sold, "6x3" round or
    "10x5x2" block, the block's length along the pocket's own x. Returns the placed cutter
    to subtract. The magnet is drawn in the viewer and counted in the part's hardware list.

    - "press": an open pocket on the face, `slack` (0.2mm) wider than the magnet so it
      presses in, and 0.2mm deeper so it sits just under the face. Glue holds it if the
      fit is loose. A round one going in sideways past 16mm gets a low roof.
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
        embedded(spec, up, cover, slack, depth, 'Use method="press" for a magnet that goes in sideways.')
        cutter = cavity(spec)
    else:
        if shape == "round" and abs(up[2]) < 0.3:
            cutter = _bore(numbers[0] + slack, depth, up)
        else:
            cutter = Pos(0, 0, -LEAD) * _section(shape, numbers, slack, depth + LEAD)
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * cutter


def weight(at, size, cover=COVER, slack=EMBED_SLACK):
    """Cut a closed cavity for a weight at `at`, and record the weight that goes in it.

    For a base that must not tip or a part that needs heft: a steel slug, a stack of
    washers, coins, or a steel ball. `size` is written like a magnet's, "25x3" round (a
    ball of 12mm is "12x12") or "20x10x5" a block. The print pauses when the cavity is
    open, the weight drops in, and the print closes over it under `cover` (0.6mm). It has
    to face straight up or down; the part's hardware list says at what height to pause,
    and the 3MF carries the pause. Returns the placed cutter to subtract.
    """
    from build123d import Location

    if not isinstance(at, Location):
        at = Pos(*at)
    shape, numbers = parse(size)
    spec = dict(kind="weight", size=normal(size), method="embed")
    embedded(spec, _local_up(at), cover, slack, numbers[-1] + DEPTH_SLACK, "Turn the pocket to face up or down.")
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * cavity(spec)


def nfc_tag(at, size="25x1", cover=TAG_COVER, slack=EMBED_SLACK):
    """Cut a closed cavity for an NFC tag at `at`, and record the tag that goes in it.

    `size` is the tag as sold, "25x1" for the common round coin 25mm across and 1mm thick,
    "30x0.8" for a card-sized disc, or "85x54x0.8" for a card. `at` is the face a phone
    taps, which way the pocket goes in, the same as magnet(). The print pauses when the
    cavity is open, the tag drops in, and the print closes over it under `cover` (1.0mm).
    It has to face straight up or down, and the part's checks warn when a magnet, screw or
    other metal sits within 10mm of it, because metal stops a phone reading it. Returns
    the placed cutter to subtract.
    """
    from build123d import Location

    if not isinstance(at, Location):
        at = Pos(*at)
    _, numbers = parse(size)
    spec = dict(kind="nfc_tag", size=normal(size), method="embed")
    embedded(spec, _local_up(at), cover, slack, numbers[-1] + DEPTH_SLACK, "Turn the pocket to face up or down.")
    placed = HARDWARE.get()
    if placed is not None:
        placed.append((spec, at))
    return at * cavity(spec)


def tag_findings(placed):
    """Each NFC tag with metal close enough to its edge that a phone may not read it."""
    from .checks import WARN, Finding

    found = []
    for spec, at in placed:
        if spec["kind"] != "nfc_tag":
            continue
        middle = (at * Pos(0, 0, spec["cover"] + spec["deep"] / 2)).position
        reach = max(parse(spec["size"])[1][:-1]) / 2 + TAG_CLEARANCE
        near = [s for s, a in placed if s["kind"] in METAL_KINDS and ((a * Pos(0, 0, 0)).position - middle).length < reach]
        if not near:
            continue
        what = sorted({magnet_name(s["size"], s["kind"]) if s["kind"] in ("magnet", "weight") else s["kind"] for s in near})
        name = magnet_name(spec["size"], "NFC tag")
        found.append(Finding(
            "nfc_metal", WARN,
            f"The {name} has metal within {TAG_CLEARANCE:g}mm of its edge ({', '.join(what)}), which detunes its antenna, so a phone may not read it. Move the tag or the metal apart.",
            where=tuple(round(v, 2) for v in middle),
            plain=f"Metal next to the NFC tag ({', '.join(what)}) can stop a phone reading it. Keep them at least {TAG_CLEARANCE:g}mm apart.",
        ))
    return found


def embedded(spec, up, cover, slack, deep, otherwise):
    """Fill in `spec` for a cavity the print closes over, or say why it cannot be one."""
    if abs(up[2]) < 0.99:
        raise ValueError(
            f"an embedded {spec['kind']}'s pocket has to face straight up or down, so the print can "
            f"pause with it open. {otherwise}"
        )
    if cover <= 0:
        raise ValueError(f"cover must be positive, got {cover:g}: with none the pocket is open")
    if slack < 0:
        raise ValueError(f"slack must be zero or more, got {slack:g}")
    spec.update(method="embed", cover=float(cover), slack=float(slack), deep=float(deep))


def cavity(spec):
    """An embedded piece's closed cavity, in the frame of its pocket: `cover` under the face."""
    if spec["kind"] == "nut":
        from .holes import nut_hexagon

        return Pos(0, 0, spec["cover"]) * extrude(nut_hexagon(spec["size"], spec["slack"]), spec["deep"])
    return Pos(0, 0, spec["cover"]) * _section(*parse(spec["size"]), spec["slack"], spec["deep"])


def _plug(spec):
    """The cavity as plastic for the wall check, with an embedded nut's screw hole still through it."""
    if spec["kind"] != "nut":
        return cavity(spec)
    from .holes import FASTENERS

    hole = Cylinder(FASTENERS[spec["size"]]["clearance"] / 2, spec["cover"] + spec["deep"], align=_SEATED)
    return cavity(spec) - hole


def _section(shape, numbers, slack, depth):
    if shape == "round":
        return Cylinder((numbers[0] + slack) / 2, depth, align=_SEATED)
    return Box(numbers[0] + slack, numbers[1] + slack, depth, align=_SEATED)


def magnet_solid(spec):
    """The magnet or weight itself, in the frame of its pocket, centred in it along its depth."""
    shape, numbers = parse(spec["size"])
    thick = numbers[-1]
    start = DEPTH_SLACK / 2 + (spec.get("cover", 0.0) if spec["method"] == "embed" else 0.0)
    body = Cylinder(numbers[0] / 2, thick, align=_SEATED) if shape == "round" else Box(numbers[0], numbers[1], thick, align=_SEATED)
    return Pos(0, 0, start) * body


def filled(shape, placed):
    """`shape` with its embedded hardware's cavities filled, or None when it has none.

    The cover over an embedded magnet, nut or weight is thin on purpose, so the wall check
    measures the part as if the cavity were plastic, the way the living hinge's strip is left out."""
    from .meshpart import Mesh

    cavities = [at * _plug(spec) for spec, at in placed if spec.get("method") == "embed"]
    if not cavities:
        return None
    if not isinstance(shape, Mesh):
        return shape + cavities
    for hollow in cavities:
        shape = shape + hollow
    return shape


def embedded_in(piece, spec, at):
    """True when `piece` holds this embedded piece of hardware's cavity."""
    if spec.get("method") != "embed":
        return False
    middle = (at * Pos(0, 0, spec["cover"] + spec["deep"] / 2)).position
    box = piece.bounding_box()
    return all(lo <= v <= hi for lo, v, hi in zip(box.min, middle, box.max))


def pause_height(spec, at, bed):
    """How high above the bed an embedded piece's cavity closes: pause the print there.

    None when the cavity no longer faces straight up or down, because the part was turned
    after the pocket was cut, and no pause drops a magnet into it."""
    ends = [(at * Pos(0, 0, spec["cover"] + z)).position for z in (0.0, spec["deep"])]
    if abs((ends[1] - ends[0]).normalized().Z) < 0.99:
        return None
    return round(max(e.Z for e in ends) - bed, 2)


def pause_note(heights, count, side=0):
    """The line under a row in a hardware list when some are embedded: where to pause."""
    if None in heights:
        return "Lies on its side as printed, so it cannot be dropped in mid-print. Turn the part or press it in"
    at = sorted(set(heights))
    said = " and ".join(f"{h:g}" for h in at) if len(at) < 3 else ", ".join(f"{h:g}" for h in at[:-1]) + f" and {at[-1]:g}"
    if len(heights) < count:
        note = f"Pause the print at {said} mm and drop {len(heights)} in"
        if side:
            remaining = count - len(heights) - side
            return note + (f". Press {remaining} in from the face after printing" if remaining else "")
        return note + ". Press the rest in after"
    return f"Pause the print at {said} mm and drop {'it' if count == 1 else 'them'} in"


def pauses(shapes):
    """The heights above its own bed at which each shape's embedded hardware closes
    over, for a 3MF to pause at. Every shape prints from the plate, so one list."""
    from .builder import placed_hardware
    from .inplace import pieces_of
    from .printsettings import carried

    out = set()
    each = []
    for shape in shapes:
        bed, held = shape.bounding_box().min.Z, pieces_of(shape)
        # Pieces printed in place share the bed of the lowest one.
        each += [(piece, bed) for _, piece in held.pieces] if held else [(shape, bed)]
    for shape, bed in each:
        if settings := carried(shape):
            out.update(round(h + shape.bounding_box().min.Z - bed, 2) for h in settings.pauses)
        for spec, at in placed_hardware(shape):
            # A whole split part lists every piece's hardware, so each shape pauses only
            # for the cavities it holds.
            if embedded_in(shape, spec, at) and (height := pause_height(spec, at, bed)) is not None:
                out.add(height)
    return sorted(out)
