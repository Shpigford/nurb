"""Printability rules, run against the solid rather than against an export.

Checking the B-rep instead of an STL means real faces with exact areas and normals
instead of triangles, which is what makes most of these rules cheap and exact.

A rule takes the shape and a Context and yields Findings. Rules compose: they never
see each other, and `run` gathers them.
"""

import atexit
import contextlib
import contextvars
import hashlib
import os
import pathlib
from dataclasses import dataclass, field, replace
from math import asin, atan2, cos, degrees, pi, sin, sqrt


from . import making, progress
from .platform_support import patiently

FAIL = "fail"  # this will not print, or will not work
WARN = "warn"  # this needs attention, most often support

# What each rule is called to somebody who owns a printer rather than to whoever wrote
# the rule. A rule's name is an identifier: it is stable, it is what the CLI prints, and
# it is what an agent matches on, so it never changes. But the person reading the viewer
# came here to get a part printed, and `concave_cosmetic` tells them nothing they can
# act on. Both are true at once, which is why this is a translation and not a rename.
# Kept short because the panel gives them a fixed column: a label that wraps puts two
# ragged lines next to a message that is already wrapping. LABEL_WIDTH is what fits.
LABEL_WIDTH = 14
LABELS = {
    # Covers both of this rule's states, which is why it is not "loose pieces": the
    # same rule fires on a part that came apart and on one that built nothing at all.
    "solids": "not one piece",
    "mesh": "mesh has holes",
    "overhang": "steep slope",
    "floating": "starts on air",
    "hole_ceiling": "hole on air",
    "min_wall": "thin wall",
    "sliver": "tiny detail",
    "concave_cosmetic": "inside corner",
    "bed_bevel": "poor bed grip",
    "warp_risk": "corners lift",
    "pin": "skinny pin",
    "stability": "tips over",
    "projection_ratio": "long reach",
    "build_volume": "too big",
    # Covers both states of the rule: letters too small, and raised letters on the bed face.
    "text": "lettering",
    "words_turned": "words turned",
    "hardware_shown": "no step for it",
    "object": "cuts into it",
    "opening": "pocket fit",
    "in_place": "pieces fuse",
    "living_hinge": "hinge cracks",
    # Covers both of the sweep's findings: a pose where the motion stops, and a pass
    # with less than the moving gap to spare.
    "motion": "jams or rubs",
    "pieces_overlap": "pieces collide",
    "plug_blocked": "plug blocked",
    "cable_blocked": "cable blocked",
    "not_printed": "won't print",
    "not_shown": "isn't shown",
    "how_made": "how it is made",
    "no_way_in": "no way in",
    "hangs_in_air": "hangs in air",
    "glue": "glue misses",
    "panel_flat": "can't be cut",
    "cnc_flat": "no router file",
    "laser_flat": "no laser file",
    "cutter_flat": "no cut file",
    "leather_edge": "hole near edge",
    "leather_holes": "stitch holes",
    "leather_fold": "tight fold",
    "leather_hardware": "wrong length",
    "leather_forming": "puckers",
    "leather_plain": "not leather",
    "panel_overlap": "panels overlap",
    "panels_meet": "panels apart",
    "panel_loose": "nothing holds",
    "panel_thickness": "thickness off",
    "screw_hole": "no screw hole",
    "screw_hold": "screw misses",
    "screw_through": "screw too long",
    "screw_bite": "short screw",
    "screw_side": "splits a side",
    "screw_split": "wood may split",
    "screw_hidden": "screw covered",
    "screw_reach": "screw blocked",
    "screw_size": "screw size",
    "screws_meet": "screws collide",
    "hole_edge": "hole near edge",
    "tipping": "may tip over",
    "standing": "tips over",
    "held": "not held",
    "dead_space": "empty space",
    "screw_fit": "screw length",
    "insert_wall": "insert wall",
    "hole_moved": "screw is off",
    "nut_slot": "nut access",
    "zip_tie_wall": "tie tears out",
    # Covers both of the rule's states: a board the part runs into, and a port facing wall.
    "board": "board fit",
    "keyhole": "keyhole shows",
    "strip_tab": "strip tab",
    "oring": "o-ring seal",
    "snap_strain": "snap strain",
    "snap_layers": "snap on layers",
    "spring_strain": "spring strain",
    "spring_layers": "spring layers",
    "skadis_print": "pegboard hooks",
    "skadis_seat": "pegboard clips",
    "bearing_wall": "bearing wall",
    "nfc_metal": "tag near metal",
    "bulb_clearance": "bulb too close",
    "vase": "vase outline",
    "sealed_cavity": "sealed pocket",
    "orientation": "turn it over",
    "near_color": "same color",
    "fit_blocked": "doesn't go on",
    "fit_off_step": "off its step",
    "fit_loose": "sits loose",
    "fit_height": "uneven height",
    "fit_crowds": "too wide",
    "fit_unclear": "fit not clear",
}


def label(rule):
    """What to call a rule on screen. Falls back to the identifier, which is honest:
    a rule with no label is a gap to fill, not a reason to show nothing."""
    return LABELS.get(rule, rule)


@dataclass(frozen=True)
class Finding:
    """What a rule found, said twice.

    `message` is written for whoever is going to fix it: exact, dense, and in the
    vocabulary of the doctrine, because an agent reads it and then edits geometry.
    `plain` is the same fact for whoever is looking at the part, who came here to print
    something and has never needed the word "facet".

    Two strings rather than one because the audiences want opposite things. "1.4mm strip
    sitting in a concave junction over 42.4mm2" is the right sentence for the reader who
    is about to move that face, and the wrong one for the reader deciding whether to
    press print. Where a message is already plain, `plain` stays None and both get it.
    """

    rule: str
    severity: str
    message: str
    value: float | None = None
    where: tuple | None = None
    plain: str | None = None
    for_person: bool = False  # an agent isn't told: another finding says it to them already
    pieces: tuple = ()  # ((a place in the assembly, ...), ...) for each time it is found. What lies on a screw is (the screw, that piece)

    @property
    def label(self):
        return label(self.rule)

    @property
    def said(self):
        """The sentence to show a person."""
        return self.plain or self.message

    def __str__(self):
        spot = f"  at ({self.where[0]:.1f}, {self.where[1]:.1f}, {self.where[2]:.1f})" if self.where else ""
        return f"{self.severity:4}  {self.rule:20} {self.message}{spot}"


@dataclass
class Context:
    """What a rule needs to know beyond the geometry itself.

    `up` is the build direction, which is the model's z only when a part is printed
    the way it is modelled. Notch parts are, so +z is right for them. Nothing
    guarantees that in general, and getting it wrong does not error: it reports
    confident nonsense about every face in the part.
    """

    bed: tuple = (256.0, 256.0, 256.0)
    up: tuple = (0.0, 0.0, 1.0)
    overhang_limit: float = 45.0  # degrees away from the build direction
    bridge_limit: float = 30.0  # how far this printer will span unsupported
    overhang_reach: float = 1.0  # a ledge shorter than this cannot droop enough to matter
    forward: tuple | None = None  # which way a wall-mounted part cantilevers, if it does
    projection_limit: float = 2.5  # reach over height, past which height is the fix
    cosmetic_chamfer: float = 1.0  # the size the polish pass uses
    min_wall: float = 1.0  # what this printer lays down reliably: WALL_LINES nozzle widths unless set
    sliver_area: float = 1.0
    warp_area: float = 20000.0  # first-layer mm2 past which contraction peels sharp corners
    warp_radius: float = 8.0  # a plan corner rounded under this is still a peel point
    material: str | None = None  # what this prints in; scales warp_area, see SHRINK
    in_place: bool | None = None  # whether an assembly prints together as it stands; None is what its source says
    accepted: dict = field(default_factory=dict)  # rule -> how many are already known
    # Faces gear(), ring_gear() and rack() made, which the face rules leave alone: a tooth is
    # thin at its tip, small in its facets and tilted where it meets the bed by design,
    # and the generator already holds it to the nozzle.
    teeth: frozenset = frozenset()


RULES = {}

# Judged across several solids rather than per part, so they are not in RULES: how an
# assembly moves, how a print-in-place set holds apart, what the material makes of a
# living hinge, the screws and inserts `fasten` placed, metal beside an NFC tag, plastic near a bulb, the zip-tie slots, a mounted board, keyholes and strips, how an O-ring groove prints, the snaps, the springs, how pegboard hooks print, bearing pockets, and a vase part's outline. Each still has a label.
WOOD = ("panel_flat", "cnc_flat", "laser_flat", "cutter_flat", "panel_thickness", "panel_overlap", "panels_meet", "panel_loose", "screw_hole", "screw_hold", "screw_through", "screw_bite", "screw_side", "screw_split", "screw_hidden", "screw_reach", "screw_size", "screws_meet", "hole_edge", "tipping")
LEATHER = ("leather_edge", "leather_holes", "leather_fold", "leather_hardware", "leather_forming", "leather_plain")
ACROSS = (
    "opening",  # A pocket and the real sizes that pass through it.
    "motion",
    "words_turned",  # Words that stand on their head or are mirrored in the finished thing: `reading`.
    "pieces_overlap",  # Two pieces of an assembly that stand in one place.
    "plug_blocked",  # A USB plug that can't get to its board once the case is closed: `inside.ports`.
    "cable_blocked",  # The cable of a gadget that runs through a wall of its case: `cords.blocked`.
    "not_printed",  # A printed part that an assembly changed past recognition: `changed`.
    "not_shown",  # What show_with() asked for in an assembly that only a part can do: `assembly._returned`.
    "no_way_in",  # Pieces that can't be put together in any order: `buildable`.
    "hangs_in_air",  # A piece of an assembly that touches nothing.
    "how_made",  # A piece of a mixed assembly nobody will print, cut or buy.
    "glue",  # A piece somebody is told to glue on that touches nothing it is glued to.
    *WOOD,
    *LEATHER,
    "in_place",
    "living_hinge",
    "screw_fit",
    "insert_wall",
    "hole_moved",
    "nut_slot",
    "zip_tie_wall",
    "board",
    "keyhole",
    "strip_tab",
    "oring",
    "snap_strain",
    "snap_layers",
    "spring_strain",
    "spring_layers",
    "skadis_print",
    "skadis_seat",
    "bearing_wall",
    "nfc_metal",
    "bulb_clearance",
    "vase",
    "standing",  # Whether the finished thing stays up where it stands: `standing`.
    "held",  # Whether a board, a battery or a phone stays in its place: `held`.
    "dead_space",  # A case much larger than what is in it: `held.roomy`.
    "fit_blocked",  # Whether a part of a system goes on where it says, all of them in `goes_on`.
    "fit_off_step",
    "fit_loose",
    "fit_height",
    "fit_crowds",
    "fit_unclear",
    "near_color",  # A color against the ones the project's other parts use.
)


# Judged from what the rules found rather than from the part alone: another side down
# that needs less support. Run by `_run` once the pose as modelled has been judged.
ADVICE = ("orientation",)


def rule(name):
    def register(fn):
        RULES[name] = fn
        return fn

    return register


# The rules that read the part with its text on; every other rule reads `judged`.
WHOLE = ("solids", "mesh", "text", "build_volume", "object", "hardware_shown", "sealed_cavity")


# What holds for a piece that is not printed.
NOT_PRINTED = ("solids", "mesh", "object")


def beyond_print(shape):
    """The rules a cut, bought or ordered piece is held to, or None for a print. A caster is one
    thing to buy however many solids draw it."""
    from .meshpart import Mesh

    mark = making.of(shape)
    if mark is not None and mark.how == "cutter":
        return ("object",)  # a label's letters are one piece on its backing, and cutter.py has its own words for the rest
    return None if mark is None else ("object",) if mark.how == "bought" or isinstance(shape, Mesh) else NOT_PRINTED


def judged(shape, *, cosmetic=False):
    """What the geometry rules read: the part without added lettering, but with cuts."""
    from .text import lettering

    lettered = lettering(shape)
    if lettered is None:
        return shape
    return lettered.blank if cosmetic else lettered.structure


def run(shape, ctx=None, only=None, stop=None, *, triangles=None):
    with shared_spans():
        found = _run(shape, ctx, only, stop, triangles=triangles)
        return _with_fits(shape, found, only)


def _run(shape, ctx=None, only=None, stop=None, *, triangles=None):
    from . import inplace, meshpart

    if inplace.pieces_of(shape) is not None:
        return inplace.judge(shape, ctx or Context(), only)
    if (rules := beyond_print(shape)) is not None:
        found = [f for name in rules if not only or name in only for f in RULES[name](shape, ctx or Context())]
        return found + _wood(shape, only) + _leather(shape, only)
    if isinstance(shape, meshpart.Mesh):
        solid = None
        if getattr(shape, "_nurb_hardware", None) is not None:
            from .builder import placed_hardware
            from .magnets import filled

            solid = filled(shape, placed_hardware(shape))
        found = meshpart.check(shape, ctx or Context(), only, solid)
        if any(f.rule == "solids" for f in found):
            return found
        if getattr(shape, "_nurb_fit", None) and (not only or "object" in only):
            found.extend(object_(shape, ctx))
        return sorted([*found, *_hardware(shape, only)], key=lambda f: (f.severity != FAIL, f.rule))
    # An assembly's compound carries its recorded joints, and motion is the only
    # thing worth judging about it: overhang and min_wall on an assembled scene
    # would report confident nonsense about parts that each checked clean alone.
    scene = getattr(shape, "_nurb_scene", None)
    if scene is not None:
        from .assembly import sweep

        found = sweep(scene, stop)
        if not only or "pieces_overlap" in only:
            from .clashes import findings as clashes

            found.extend(clashes(shape, (ctx or Context()).accepted.get("pieces_overlap", 0), stop))
        if not only or "screw_fit" in only:
            from .builder import placed_hardware
            from .holes import screw_findings

            found = [*found, *screw_findings(placed_hardware(shape))]
        if not only or "hardware_shown" in only:
            from .holes import shown_findings

            placed = [one for one in (*(h.solid for h in scene.hinges), *scene.statics) if getattr(making.of(one), "how", None) != "bought"]
            found.extend(shown_findings(placed, scene.obstacles, (ctx or Context()).accepted.get("hardware_shown", 0)))
        if not only or "not_shown" in only:
            found.extend(Finding("not_shown", WARN, said, plain=plain) for said, plain in scene.unshown)
        found.extend(_pieces_print(scene, only))
        if not only or "text" in only:
            found.extend(_small_letters(scene))
        if not only or "words_turned" in only:
            from .reading import findings as words_turned

            found.extend(words_turned(scene, (ctx or Context()).accepted.get("words_turned", 0)))
        if not only or {"not_printed", "how_made", "glue"} & set(only):
            found.extend(f for f in making.findings(shape) if not only or f.rule in only)
        found.extend(_wood(shape, only))
        found.extend(_leather(shape, only))
        if not only or {"no_way_in", "hangs_in_air"} & set(only):
            from .buildable import findings as buildable

            found.extend(f for f in buildable(shape, stop) if not only or f.rule in only)
        # Sorted like every other part's findings: a jam reads before a pass that rubs.
        return sorted(found, key=lambda f: (f.severity != FAIL, f.rule))
    ctx = ctx or Context()
    teeth = getattr(shape, "_nurb_teeth", None)
    if teeth:
        ctx = replace(ctx, teeth=ctx.teeth | teeth)
    if getattr(shape, "_nurb_in_place", None):
        # Bodies printed together on purpose: each is judged as its own print, and the
        # set on the gap between them and their footing on the bed.
        from .inplace import checked_bodies
        from .inplace import findings as in_place

        from .assembly import _Meshes

        meshes = _Meshes()  # one set for both checks, because a dense body takes seconds to mesh
        found = in_place(shape, ctx, meshes) if not only or "in_place" in only else []
        if not only or "motion" in only:
            from .motion import swing

            shape._nurb_tracks = swing(shape, stop, meshes)
            found.extend(jams(shape._nurb_tracks))
        # All bodies share the bed and the same pause schedule.
        whole = ("build_volume", "object", "sealed_cavity")
        for name in whole:
            if not only or name in only:
                found.extend(RULES[name](shape, ctx))
        per_body = [r for r in (only or RULES) if r not in whole and r not in ("in_place", "motion") and not (r in TCLIP and _tclip(shape))]
        if per_body:
            for i, f in checked_bodies(shape, lambda body: run(body, ctx, per_body, stop)):
                found.append(replace(f, message=f"body {i}: {f.message}", plain=f"piece {i}: {f.said}"))
        return sorted(found, key=lambda f: (f.severity != FAIL, f.rule))
    split = getattr(shape, "_nurb_pieces", None)
    if split:
        # A part cut for the bed prints as its pieces, so each is judged as its own
        # print, and the whole once against what it is made for.
        found = []
        per_piece = [r for r in (only or [*RULES, *ADVICE]) if r != "object"]
        for i, piece in enumerate(split if per_piece else [], 1):
            for f in _run(piece, ctx, per_piece, stop):
                found.append(replace(f, message=f"piece {i}: {f.message}", plain=f"piece {i}: {f.said}"))
        shown = getattr(shape, "_nurb_shown", None)
        if shown and (not only or "object" in only):
            from .objects import interference

            found.extend(interference(shape, shown))
        found.extend(_snaps(shape, ctx, only))
        found.extend(_springs(shape, ctx, only))
        return sorted(found, key=lambda f: (f.severity != FAIL, f.rule))
    # Added lettering has its own rule; engraving still changes structural geometry.
    # Piece count, mesh integrity and printer fit all need the finished part.
    blank = judged(shape)
    cosmetic = judged(shape, cosmetic=True)
    found = []
    for name, fn in RULES.items():
        if (only and name not in only) or name in ("min_wall", "hole_ceiling"):
            continue
        geometry = shape if name in WHOLE else cosmetic if name in ("sliver", "concave_cosmetic") else blank
        if name == "mesh" and triangles is not None:
            found.extend(fn(geometry, ctx, triangles=triangles))
        else:
            found.extend(fn(geometry, ctx))
    # A part in pieces gets judged on whichever piece the kernel listed first, so the
    # rest of the report is true of a fragment and misleading about the part. The
    # `solids` docstring has the whole argument; this is where it takes effect.
    apart = [f for f in found if f.rule == "solids"]
    if apart:
        return apart
    found.extend(_hardware(shape, only))
    found.extend(_snaps(shape, ctx, only))
    found.extend(_springs(shape, ctx, only))
    found.extend(pegboard_findings(shape, only))
    hinge = getattr(shape, "_nurb_living_hinge", None)
    if hinge is not None and (not only or "living_hinge" in only):
        from .hinges import findings as living

        found.extend(living(shape, ctx))
    if getattr(getattr(shape, "_nurb_print", None), "vase", False) and (not only or "vase" in only):
        from .printsettings import vase_findings

        found.extend(vase_findings(shape))
    found.extend(_wall_checks(shape, ctx, only, blank, cosmetic))
    if not only or "orientation" in only:
        found.extend(orientation(shape, blank, ctx, found))
    zones = getattr(shape, "_nurb_grid", None)
    if zones:
        from .gridfinity import inside

        # A gridfinity foot, lip and socket are the published profile, 45 degree bands on
        # the bed and knife edges included, and changing them breaks the fit with every
        # bin and baseplate already printed. So the rules judge the rest of the part.
        found = [f for f in found if f.rule != "bed_bevel" or not inside(f.where, zones)]
        if any(f.rule == "sliver" for f in found):
            spec = sum(1 for f in cosmetic.faces() if f.area < ctx.sliver_area and inside(f.center(), zones))
            accepted = {**ctx.accepted, "sliver": ctx.accepted.get("sliver", 0) + spec}
            found = [f for f in found if f.rule != "sliver"] + sliver(cosmetic, replace(ctx, accepted=accepted))
    if _tclip(shape):
        found = [f for f in found if f.rule not in TCLIP]
    if any(f.rule == "bed_bevel" for f in found) and getattr(shape, "_nurb_hardware", None) is not None:
        from .builder import placed_hardware
        from .holes import at_insert_mouth

        # fasten() countersinks an insert's mouth for the plastic it pushes up, on the bed too.
        placed = placed_hardware(shape)
        found = [f for f in found if f.rule != "bed_bevel" or not at_insert_mouth(f.where, placed)]
    return sorted(found, key=lambda f: (f.severity != FAIL, f.rule))


def _leather(shape, only):
    """What goes wrong in leather, in a design that has some."""
    if only and not set(only) & set(LEATHER):
        return []
    from . import hides

    return hides.findings(shape, only)


def _wood(shape, only):
    """What is wrong for a saw and a drill, in a design with a piece cut from sheet."""
    from . import cutter_read, wood

    return [f for f in (*cutter_read.findings(shape), *wood.findings(shape)) if not only or f.rule in only] if not only or set(only) & set(WOOD) else []


# What an assembly repeats about each part it prints: whether it fits the bed, because one that
# doesn't keeps the whole set off the plate, and whether it needs support where it lies. Each part's own build has
# the rest of its findings.
PRINTS = ("build_volume", "overhang", "floating", "stability", "orientation")


def jams(tracks):
    """A hinge that cannot get through the travel it was drawn for. A warning, because nobody
    has said yet that the part needs all of it."""
    return [
        Finding(
            "motion",
            WARN,
            f"the {t['name'].replace('_', ' ')} was drawn to turn through ({t['through'][0]:g}, {t['through'][1]:g}) degrees and the "
            f"bodies run into each other at {m['at']:g}. Cut the body back there, or give add_hinge the travel the part really has",
            plain=f"the hinge stops at {m['at']:g} degrees, where the pieces run into each other",
            value=m["at"],
            where=tuple(m["where"]),
        )
        for t in tracks for m in t["marks"] if m["kind"] == "jam"
    ]


def propped(found, ctx):
    """A part somebody laid on another side prints on supports there, which its print file
    turns on (`orient.laid`). What they hold up is then something to know, not to fix."""
    if tuple(ctx.up) == (0.0, 0.0, 1.0):
        return found
    return [replace(f, severity=WARN) if f.rule in ("overhang", "floating") else f for f in found]


def _small_letters(scene):
    """The pieces whose letters are too small for the nozzle, each part once at its smallest, whether
    they print by themselves or as assembled: the file is for the same nozzle."""
    from .builder import lies

    found = {}
    for instance in scene.instances:
        if making.of(instance.solid) is not None:
            continue
        ctx, name = lies(instance), pathlib.Path(instance.path).stem
        for f in once(instance.solid, (repr(ctx), "text"), lambda: text(instance.solid, ctx)):
            # Only the size has a value. The rest is about the side it lies on, and its own page says it.
            if f.value is not None and (name not in found or f.value < found[name].value):
                found[name] = replace(f, message=f"{name}: {f.message}", plain=f"{name}: {f.said}", where=None)
    return list(found.values())


def _pieces_print(scene, only):
    """How each part an assembly prints will print, in the pose it was modelled in.

    An assembly is judged on its motion, and that alone let a caster whose wheel and
    fork both needed support say it was ready to print: the person looks at the
    assembly, and the file they download is its parts. So it repeats the print
    findings of each part once, with that part's own settings. No spot is attached,
    because it would be in the part's frame and not where the part sits here.
    """
    rules = [r for r in PRINTS if not only or r in only]
    found = []
    from .builder import called, lies, printing
    from .inplace import JUDGED

    prints = [i for i, _ in printing(scene)]
    for whole in {id(i.solid): i for i in prints if i.ctx is not None}.values():
        progress.say("checking", pathlib.Path(whole.path).stem)
        asked = [r for r in JUDGED if not only or r in only]
        first = {}
        for f in propped(once(whole.solid, (repr(whole.ctx), *asked), lambda whole=whole: _run(whole.solid, whole.ctx, asked)) if asked else [], whole.ctx):
            # One of each kind for each piece, which the words start with.
            first.setdefault((f.rule, f.said if f.rule == "in_place" else f.said.partition(":")[0]), f)
        # A smaller assembly's own page has the spots, where its pieces stand as they do there.
        found.extend(f if whole is scene.whole else replace(f, where=None) for f in first.values())
    if not rules:
        return found
    kinds = {(i.path, i.overrides, i.changed, i.piece): i for i in reversed(prints) if i.ctx is None}
    for n, instance in enumerate(reversed(kinds.values()), 1):
        name = called(instance)
        progress.say("checking", name, n, len(kinds))
        ctx = lies(instance)
        first = {}
        for f in propped(once(instance.solid, (repr(ctx), *rules), lambda: _run(instance.solid, ctx, rules)), ctx):
            first.setdefault(f.rule, f)
        found.extend(
            replace(f, message=f"{name}: {f.message}", plain=f"{name}: {f.said}", where=None)
            for f in first.values()
        )
    return found


# The other sides a part can print on: the side that goes down, what to call it to the
# agent and to the person, and the rotation that puts it there, which the agent writes.
SIDES = (
    ((0.0, 0.0, 1.0), "upside down", "upside down", "Axis.X, 180"),
    ((1.0, 0.0, 0.0), "on its +X side", "on its side", "Axis.Y, 90"),
    ((-1.0, 0.0, 0.0), "on its -X side", "on its side", "Axis.Y, -90"),
    ((0.0, 1.0, 0.0), "on its +Y side", "on its side", "Axis.X, -90"),
    ((0.0, -1.0, 0.0), "on its -Y side", "on its side", "Axis.X, 90"),
)


def _needs_support(shape, ctx):
    """The spots that cannot print unaided with `ctx.up` as the build direction."""
    return [f for f in (*overhang(shape, ctx), *floating(shape, ctx)) if f.severity == FAIL]


def orientation(shape, blank, ctx, found):
    """Another side down that prints with fewer support spots than the part as modelled.

    The rules judge the pose the part was modelled in, and a part modelled standing up
    is often one turn away from printing clean: a wheel on its rim needs support all
    round, and the same wheel on its side needs none. Only axis turns are tried,
    because those are what a person can picture and an agent can write exactly. Snaps
    and springs settle their own orientation, so a part carrying them is left alone.
    """
    from build123d import Vector

    if tuple(ctx.up) != (0.0, 0.0, 1.0) or getattr(shape, "_nurb_snaps", None) or getattr(shape, "_nurb_springs", None):
        return []
    now = sum(1 for f in found if f.rule in ("overhang", "floating") and f.severity == FAIL)
    if not now:
        return []
    best = None
    for down, side, said, turn in SIDES:
        turned = replace(ctx, up=tuple(-c for c in down))
        if any(f.severity == FAIL for f in stability(blank, turned)):
            continue
        left = len(_needs_support(blank, turned))
        low, high = _span(blank, Vector(*turned.up))
        score = (left, high - low)
        if left < now and (best is None or score < best[0]):
            best = (score, side, said, turn)
    if best is None:
        return []
    (left, _), side, said, turn = best
    message = f"{now} support findings as modelled, {left} printed {side}"
    plain = f"needs support standing like this. Printed {said}, it needs {'less' if left else 'none'}"
    message += (
        f". Model it in that pose, `part.rotate({turn})`, before the polish pass so the "
        "edges that land on the bed stay sharp, then build again"
    )
    return [Finding("orientation", WARN, message, value=float(left), plain=plain)]


def _wall_checks(shape, ctx, only, blank, cosmetic):
    """Measure once, after accounting for the features that are thin on purpose."""
    from .builder import placed_hardware
    from .gridfinity import covers, inside, without
    from .magnets import filled

    walls = not only or "min_wall" in only
    ceilings = not only or "hole_ceiling" in only
    if not (walls or ceilings):
        return []

    # The hinge rule judges its own strip. Embedded hardware supports its
    # cover, including the rim of the screw hole through an embedded nut.
    hinge = getattr(shape, "_nurb_living_hinge", None)
    placed = placed_hardware(shape)
    solid = None
    if placed:
        solid = filled(blank if hinge is None else blank - hinge, placed)
    body = solid if solid is not None else blank
    found = RULES["hole_ceiling"](body, ctx) if ceilings else []
    if not walls:
        return found

    # An engraving changes wall thickness but not where the probes start.
    probes = cosmetic
    if solid is not None:
        probes = solid if cosmetic is blank and hinge is None else filled(cosmetic, placed)
    elif hinge is not None:
        body = probes = shape - hinge

    zones = getattr(shape, "_nurb_grid", None)
    # An open baseplate lies entirely in its socket region. A plate with
    # a floor, or a bin with dividers, still needs the regular wall check.
    if zones and body is blank is probes and covers(_box(body), zones):
        return found
    thin = RULES["min_wall"](body, ctx, probe_shape=probes)
    if zones and thin and thin[0].where is not None and inside(thin[0].where, zones):
        # The rule reports one minimum. Check again outside the published
        # profile so a thin lip cannot hide a thinner-than-allowed divider.
        grid = solid if hinge is None else filled(blank, placed)
        if grid is None:
            grid = blank
        rest = without(grid, zones)
        thin = RULES["min_wall"](rest, ctx) if rest is not None else []
    return found + thin


def inside(piece, shape):
    """How much of `piece` the part fills, 0 to 1, for a solid part or a Mesh one."""
    from .meshpart import Mesh

    if isinstance(shape, Mesh):
        piece = Mesh(piece)
    return (piece & shape).volume / piece.volume


def _hardware(shape, only):
    """The rules about bought hardware, which read only the part's volume and so judge
    a Mesh part as well as a solid one."""
    if getattr(shape, "_nurb_hardware", None) is None:
        return []
    from .bearings import wall_findings
    from .boards import findings as board_findings
    from .builder import placed_hardware
    from .holes import insert_findings, place_findings
    from .lamps import bulb_findings
    from .magnets import tag_findings
    from .mounts import findings as mounts
    from .orings import findings as seals
    from .ties import tie_findings

    placed = placed_hardware(shape)
    found = []
    if not only or "nut_slot" in only:
        from .side_nut import findings as nut_slots

        found.extend(nut_slots(shape, placed))
    if not only or "insert_wall" in only:
        found.extend(insert_findings(shape, placed))
    if not only or "hole_moved" in only:
        found.extend(place_findings(shape, placed))
    if not only or "zip_tie_wall" in only:
        found.extend(tie_findings(shape, placed))
    if not only or "board" in only:
        found.extend(board_findings(shape, placed))
    if not only or {"keyhole", "strip_tab"} & set(only):
        found.extend(f for f in mounts(shape, placed) if not only or f.rule in only)
    if not only or "nfc_metal" in only:
        found.extend(tag_findings(placed))
    if not only or "bulb_clearance" in only:
        found.extend(bulb_findings(shape, placed))
    if not only or "oring" in only:
        found.extend(seals(placed))
    if not only or "bearing_wall" in only:
        found.extend(wall_findings(shape, placed))
    return found


def _snaps(shape, ctx, only):
    """The snaps' own findings, judged on the part they ride on, whole or cut for the bed."""
    if not getattr(shape, "_nurb_snaps", None):
        return []
    from .snaps import findings

    return [f for f in findings(shape, ctx) if not only or f.rule in only]


# What a T-clip is excused from: it is a published shape that many people print on its side, with the round ends of its bar
# and its small ramps, and any change would stop it fitting the board.
TCLIP = ("bed_bevel", "overhang", "sliver")


def _tclip(shape):
    """Is a T-clip in this?"""
    return any(spec["kind"] == "clip" for spec in getattr(shape, "_nurb_pegboards", None) or ())


def pegboard_findings(shape, only=None):
    """How the pegboard hooks print and whether the clips hold, on a solid or a mesh."""
    from .pegboards import findings, placed

    if not placed(shape):
        return []

    return [f for f in findings(shape) if not only or f.rule in only]


def _with_fits(shape, found, only):
    """And whether it goes on where it says, for a part of a system."""
    from . import systems

    records, test = systems.OPEN and systems.placed(shape), (getattr(shape, "_nurb_rooms", None) or ({}, ()))[1]
    if not systems.OPEN or not (records or test) or any(f.rule in ("solids", "mesh") and f.severity == FAIL for f in found):
        return found
    from . import fit_rooms, goes_on

    if only and not set(only) & set(goes_on.RULES):
        return found
    try:
        more, shape._nurb_fit_rows = (fit_rooms.check if test else goes_on.check)(shape, records)
    except systems.Unreadable as exc:
        more = [Finding("fit_unclear", FAIL, str(exc), plain="nurb can't tell yet whether this goes on.")]
    except Exception as exc:  # never keeps anybody from the rest, and never says it fits
        from . import reports

        reports.report("helper_failed", helper="nurb.goes_on", error=type(exc).__name__)
        more = [Finding("fit_unclear", WARN, f"the check whether it goes on failed: {type(exc).__name__}: {exc}", plain="nurb couldn't check whether this goes on.")]
    return sorted([*found, *(f for f in more if not only or f.rule in only)], key=lambda f: (f.severity != FAIL, f.rule))


def _springs(shape, ctx, only):
    """The springs' own findings, judged on the part they ride on, whole or cut for the bed."""
    if not getattr(shape, "_nurb_springs", None):
        return []
    from .springs import findings

    return [f for f in findings(shape, ctx) if not only or f.rule in only]


# --- geometry helpers --------------------------------------------------------


def _tooth(face, ctx):
    return bool(ctx.teeth) and face.wrapped.TShape() in ctx.teeth


def edge_faces(shape):
    """Every edge mapped to the faces sharing it."""
    key = ("edge_faces", shape.wrapped.Orientation())
    return _remembered(shape, key, lambda: _edge_faces(shape))


def _edge_faces(shape):
    out = {}
    for face in shape.faces():
        for edge in face.edges():
            out.setdefault(edge, []).append(face)
    return out


PROBE = 1e-3


def _into_face(face, point, tangent):
    """The direction leaving `point` across the face, perpendicular to the edge.

    Which of the two candidates is the right one gets settled by stepping and asking
    the face, rather than by trusting a winding convention. Aiming at the centroid
    instead is tempting and wrong: a face that is L-shaped or has the rest of the part
    merged into it puts its centroid somewhere that has nothing to do with which side
    of this edge the material is on. That mistake showed up as convex slab edges
    reported concave.
    """
    across = tangent.cross(face.normal_at(point)).normalized()
    forward = face.distance_to(point + across * PROBE)
    backward = face.distance_to(point - across * PROBE)
    return across if forward <= backward else -across


def is_convex(edge, f1, f2):
    """True if the material folds away from itself across this edge.

    The test is `n1 . u2`: does the second face extend in the direction the first
    face's outward normal points? If it does, the solid is folding back on itself and
    the edge is concave.

    The obvious alternative, offsetting the edge along the averaged face normals and
    asking whether that point is inside the solid, is recorded in the Fusion notes as
    failing. It cannot work: at a concave edge the averaged normal points into open
    space just as it does at a convex one, so both answer the same. What separates
    them is where the faces go, not where they face, which is why this uses a
    direction along the face and not the normal.
    """
    from build123d import GeomType
    from nanocct.BRepTools import BRepTools
    from nanocct.TopAbs import TopAbs

    tangent = edge.tangent_at(0.5)
    if f1.geom_type == GeomType.PLANE and f2.geom_type == GeomType.PLANE:
        # In the face's traversal direction, material lies to the left even
        # around holes. A distance probe at every rim scans every other hole
        # and can pick the wrong side on a densely perforated face.
        relative = BRepTools.OriEdgeInFace_s(edge.wrapped, f1.wrapped)
        if TopAbs.Compose_s(f1.wrapped.Orientation(), relative) != edge.wrapped.Orientation():
            tangent = -tangent
        across = _sample_normals(f1)[0].cross(tangent)
        return _sample_normals(f2)[0].dot(across) < 0
    point = edge.center()
    return f1.normal_at(point).dot(_into_face(f2, point, tangent)) < 0


def concave_edges(shape):
    """Every concave edge, which is where polish is forbidden and stress collects."""
    out = []
    for edge, faces in edge_faces(shape).items():
        if len(faces) != 2:
            continue  # seam or free edge, nothing to be convex about
        if not is_convex(edge, faces[0], faces[1]):
            out.append(edge)
    return out


# --- rules -------------------------------------------------------------------


@rule("sealed_cavity")
def sealed_cavity(shape, ctx):
    """Each inner shell bounds a sealed void. Open pockets share the outside shell."""
    from nanocct.BRepClass3d import BRepClass3d

    from .magnets import pauses

    pockets = []
    for solid in shape.solids():
        shells = solid.shells()
        if len(shells) > 1:
            outer = BRepClass3d.OuterShell_s(solid.wrapped)
            pockets.extend(shell for shell in shells if not shell.wrapped.IsSame(outer))
    if not pockets:
        return []

    scheduled = set(pauses([shape]))
    bed = shape.bounding_box().min.Z
    found = []
    for shell in pockets:
        box = shell.bounding_box()
        height = round(box.max.Z - bed, 2)
        if height in scheduled:
            continue
        found.append(Finding(
            "sealed_cavity", WARN,
            f"Enclosed cavity closes at {height:g} mm above the bed without a pause. For embedded hardware, call pause_at({height:g}) or add a pause in the slicer.",
            where=tuple(box.center()),
            plain=f"This pocket seals at {height:g} mm without a pause. To put something inside, add a pause in your slicer before it closes.",
        ))
    return found


@rule("solids")
def solids(shape, ctx):
    """A part that came apart, or never came together.

    The doctrine's first line about printability is to return one solid, and until now
    nothing enforced it: two loose bodies report a plausible bounding box, export
    happily, and reach the plate as two pieces nobody asked for. The near miss is worse
    than the obvious one. A shelf that only touches its post along a tangent line reads
    as joined in the viewer from every angle, and the kernel quietly keeps it as two.

    What makes this the one rule that silences the others is that every rule after it
    reads `shape.solids()[0]`. On a part in pieces they all describe whichever fragment
    the kernel happened to list first, so the report fills with overhangs and floating
    tips that are true of that fragment and beside the point. One finding that names the
    real fault beats five that describe its symptoms.

    The strays are reported smallest last and located, because the gap is at the join
    and the join is what has to move.
    """
    bodies = shape.solids()
    if len(bodies) == 1:
        return []
    if not bodies:
        return [Finding("solids", FAIL, "builds no solid at all, so there is nothing to print", value=0)]
    ordered = sorted(bodies, key=lambda s: -s.volume)
    main, stray = ordered[0], ordered[-1]
    return [
        Finding(
            "solids",
            FAIL,
            f"{len(bodies)} separate pieces, not one part: {main.volume:.0f}mm3 "
            f"and {len(ordered) - 1} more down to {stray.volume:.0f}mm3. Join them, or when they are meant to be loose, "
            "like a test print and the piece to try in it, return print_in_place(one, other)",
            plain=f"this came out as {len(bodies)} separate pieces instead of one. "
            "Whatever should join them is touching at a point, or missing",
            value=len(bodies),
            where=tuple(round(v, 2) for v in stray.center()),
        )
    ]


@rule("object")
def object_(shape, ctx):
    """A part that cuts into what it is made for.

    What show_with() puts beside the part is never judged as print, but the part is
    judged against it: a holder that cuts into the drill it holds does not hold it.
    """
    shown = getattr(shape, "_nurb_shown", None)
    if not shown:
        return []
    from .objects import interference

    return interference(shape, shown)


@rule("hardware_shown")
def hardware_shown(shape, ctx):
    """A bolt that holds the part together, drawn beside it like the phone on a stand: no step puts it in."""
    from .holes import shown_findings

    return shown_findings([shape], getattr(shape, "_nurb_shown", None) or [], ctx.accepted.get("hardware_shown", 0))


@rule("text")
def text(shape, ctx):
    """Letters too small to print.

    A letter fails at its narrowest stroke, which is a fixed fraction of the font size,
    so the size is the whole answer: the stroke has to be two nozzle widths, or the
    slicer drops it or prints it as one line that does not hold. The fix is a size, so
    the finding says which, and names the font, since a script's hairlines need far
    larger letters than a block face's.
    """
    from build123d import Vector

    from .text import lettering

    lettered = lettering(shape)
    if lettered is None:
        return []
    found = []
    # Raised letters below the rest of the part are on the face that prints against the
    # bed, so the part would stand on its letters. The style stays on offer as a choice;
    # this is how picking it says the part has to turn over first.
    up = Vector(*ctx.up).normalized()
    if lettered.letters is not None and _span(lettered.letters, up)[0] < _span(lettered.blank, up)[0] - 1e-3:
        found.append(
            Finding(
                "text",
                FAIL,
                "raised letters are on the bed face, so the part stands on them; "
                "turn the part so the text faces up, or use flush or engraved",
                plain="raised letters are on the side that sits on the bed, so the part would stand on them. "
                "Ask for flush or engraved letters, or for the part to be turned over so the text faces up",
            )
        )
    # A font's stroke is its narrowest, a crossbar or a script's hairline, which holds at
    # TEXT_LINES nozzle widths where a wall needs WALL_LINES. Artwork keeps the wall's.
    if lettered.missing:
        found.append(
            Finding(
                "text",
                WARN,
                f"{lettered.missing!r} is not a font nurb ships or one installed on this computer, so the letters are drawn in Standard",
                plain=f"{lettered.missing} isn't installed on this computer, so the letters are drawn in Standard. "
                "Install it to see them as they were designed, or ask for another font",
            )
        )
    # Always this printer's own nozzle: a part's Print makes a file for that one, also when the project's
    # plate has small letters on a finer nozzle (see `fine`).
    floor = ctx.min_wall * TEXT_LINES / WALL_LINES if lettered.typed else ctx.min_wall
    if lettered.stroke >= floor:
        return found

    need = floor * lettered.smallest / lettered.stroke
    if lettered.typed:
        plain = (
            f"the {lettered.font} letters are too small to print cleanly. Make them at least {need:.1f}mm, "
            "shorten the text so it has room to grow, or use a font with thicker strokes"
        )
    elif lettered.font == "the QR code":
        plain = f"the QR code's squares are too small to print cleanly. Make it at least {need:.0f}mm across, or shorten what it says"
    else:
        plain = f"the artwork's thinnest lines are too thin to print cleanly. Make it at least {need:.0f}mm across"
    return found + [
        Finding(
            "text",
            WARN,
            f"{lettered.font} at {lettered.smallest:.1f}mm draws {lettered.stroke:.2f}mm strokes, under the "
            f"{floor:.2f}mm this printer lays down reliably; size {need:.1f}mm or more",
            plain=plain,
            value=round(lettered.smallest, 2),
        )
    ]


MESH_TOLERANCE = 0.1


@rule("mesh")
def mesh(shape, ctx, *, triangles=None):
    """A valid solid whose triangles do not close, which is what the slicer receives.

    Every other rule reads the B-rep, and a B-rep can be valid while its tessellation
    is not. The case that found this: a thread's runout cone and the shaft's tip cone
    were the same 45 degree surface, so the boolean fused them into one face with a
    slit in it, an edge running through the face twice. OCCT cannot mesh that face, so
    the STL and the 3MF carried 68 edges shared by three or more triangles. The checks
    passed, and the slicer's repair on load printed the slit as loose junk.

    The test is the one a slicer makes: weld the mesh and count edges not shared by
    exactly two triangles. The STL and 3MF are meshed finer than this, but a slit or a
    fold is topology, and it breaks the mesh at any tolerance.
    """
    import numpy as np
    import trimesh

    from .builder import to_mesh

    if triangles is None:
        triangles = to_mesh(shape, MESH_TOLERANCE)
    if not len(triangles.faces):
        return []  # nothing meshed is the `solids` rule's to report
    welded = trimesh.Trimesh(vertices=triangles.vertices, faces=triangles.faces, process=True)
    edges = np.sort(welded.faces[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), axis=1)
    # One integer per undirected edge keeps the same order as sorting
    # vertex pairs, without a structured-array sort of every triangle.
    n = len(welded.vertices)
    unique, counts = np.unique(edges[:, 0] * n + edges[:, 1], return_counts=True)
    bad = np.column_stack(divmod(unique[counts != 2], n))
    if not len(bad):
        return []
    # The broken edges cluster at the fault, so point at the one nearest their median
    # rather than at their mean, which lands in empty air when there are two faults.
    middles = welded.vertices[bad].mean(axis=1)
    centre = np.median(middles, axis=0)
    spot = middles[np.argmin(np.linalg.norm(middles - centre, axis=1))]
    return [
        Finding(
            "mesh",
            FAIL,
            f"{len(bad)} mesh edges are not shared by exactly two triangles, so the STL and "
            "3MF do not close and the slicer's repair adds junk here. Most often two faces "
            "lie on one surface or just touch (two half shells at one radius, a bore that "
            "grazes a flat face) and the boolean fused them into a face with a slit. Change "
            "one so they no longer coincide",
            plain="the file a slicer gets has a flaw here, and the slicer's repair will "
            "leave stray bits on the print",
            value=len(bad),
            where=tuple(round(float(v), 2) for v in spot),
        )
    ]


@rule("sliver")
def sliver(shape, ctx):
    """Faces too small to print as anything but a smear.

    Chamfers meeting at a corner legitimately make a few, so a part declares how many
    it has earned. A count above the baseline is a regression; at or below it is
    silence. The count is the assertion, not the individual faces, because which face
    is which shifts as soon as anything upstream of the polish pass moves.
    """
    small = [f for f in shape.faces() if not _tooth(f, ctx) and _area(f) < ctx.sliver_area]
    allowed = ctx.accepted.get("sliver", 0)
    if len(small) <= allowed:
        return []
    worst = min(small, key=_area)
    from .orient import finished

    plain = (f"{len(small) - allowed} detail{'' if len(small) - allowed == 1 else 's'} "
             "too small to print cleanly, coming out as smears rather than shapes")
    cleaned = finished(shape)
    if cleaned is not shape and not any(_area(f) < ctx.sliver_area for f in cleaned.faces()):
        plain = "Check the thin fin contacts in the slicer. Break off the fins and pads after printing."
    return [
        Finding(
            "sliver",
            WARN,
            f"{len(small)} faces under {ctx.sliver_area}mm2, {allowed} accounted for",
            plain=plain,
            value=round(_area(worst), 3),
            where=tuple(round(v, 2) for v in worst.center()),
        )
    ]


@rule("build_volume")
def build_volume(shape, ctx):
    """Does it fit on the printer at all."""
    from build123d import Vector

    size = _box(shape).size
    up = Vector(*ctx.up).normalized()
    if _standing(shape, up) is None:
        got = sorted([size.X, size.Y, size.Z], reverse=True)
        fits = all(g <= b for g, b in zip(got, sorted(ctx.bed, reverse=True)))
        if not fits:
            # The box is the wrong question for a part that fits turned on the
            # plate: issue #55's 364mm tray sits on a 350mm bed at 36 degrees.
            fits = _fits_rotated(shape, ctx.bed)
        orientation = "in any orientation"
    else:
        # A stance facet fixes the build direction. The part may turn on the plate,
        # but rolling it onto another axis would put the facet in the air again.
        bed, top = _span(shape, up)
        height = top - bed
        footprint = sorted(
            _span(shape, axis)[1] - _span(shape, axis)[0]
            for axis in _bed_axes(up)
        )
        plate = sorted(ctx.bed[:2])
        got = [height, *footprint]
        fits = height <= ctx.bed[2] and (
            all(got <= available for got, available in zip(footprint, plate))
            or _fits_rotated(shape, ctx.bed, up)
        )
        orientation = "in its fixed build orientation"
    if fits:
        return []
    return [
        Finding(
            "build_volume",
            FAIL,
            f"{size.X:.0f} x {size.Y:.0f} x {size.Z:.0f}mm does not fit "
            f"{ctx.bed[0]:.0f} x {ctx.bed[1]:.0f} x {ctx.bed[2]:.0f}mm {orientation}",
            value=round(max(got), 1),
        )
    ]


def _sample_normals(face, grid=5):
    # IsSame ignores orientation. Opposite sides of a shared face point apart.
    key = ("normals", face.wrapped.Orientation(), grid)
    return _remembered(face, key, lambda: _normals(face, grid))


def _unit_normal(face, point, normal):
    from build123d import Face, Vector

    # At a cone's tip the direction is ambiguous. Keep the kernel's
    # choice of normal at that point.
    if normal.SquareMagnitude() < 1e-20:
        return Face(face).normal_at(Vector(point))
    return Vector(normal).normalized()


def _normals(face, grid):
    """Outward normals across a face.

    A planar face has one and it is exact. A curved face does not, and the sampling
    has to reach the ends of its parameter range: sampling cell midpoints instead
    walks a cylinder round at 45, 135, 225 and 315 degrees and never once looks
    straight down, which is the only normal an overhang check cares about. Endpoints
    included, the same grid hits 270 exactly.

    Still an approximation on a curved face, bounded by the grid spacing. Planar
    faces, which is nearly all of this library, are exact.
    """
    from build123d import GeomType
    from nanocct.BRepGProp import BRepGProp_Face
    from nanocct.BRepTools import BRepTools
    from nanocct.gp import gp_Pnt, gp_Vec

    if face.geom_type == GeomType.PLANE:
        return [face.normal_at()]
    if grid < 2:
        return [face.normal_at(face.center())]
    # The grid already supplies the surface parameters. Asking for a point
    # and projecting it back onto a loft can cost more than making the loft.
    surface = BRepGProp_Face(face.wrapped)
    left, right, bottom, top = BRepTools.UVBounds_s(face.wrapped)
    point, normal = gp_Pnt(), gp_Vec()
    out = []
    for i in range(grid):
        u = left + i / (grid - 1) * (right - left)
        for j in range(grid):
            try:
                v = bottom + j / (grid - 1) * (top - bottom)
                surface.Normal(u, v, point, normal)
                out.append(_unit_normal(face.wrapped, point, normal))
            except Exception:
                continue
    return out or [face.normal_at(face.center())]


# Spans already measured while a check pass runs, keyed by the shape and the direction.
# An exact bounding box costs OCCT a sampling of every curved face (a third of a second
# for a filleted name tag), and the rules ask the same question of the same shape and the
# same faces again and again: the whole part's bed about ten times a pass, each face about
# five. None outside `shared_spans`, so nothing is remembered between builds.
_SPANS = contextvars.ContextVar("nurb_spans", default=None)


@contextlib.contextmanager
def shared_spans():
    """Remember `_span` answers until the block ends. Nested blocks share the outer one.

    Only for a stretch where the geometry does not change; the shapes are held, so a
    key cannot be reused by a freed shape inside the block.
    """
    if _SPANS.get() is not None:
        yield
        return
    token = _SPANS.set({})
    try:
        yield
    finally:
        _SPANS.reset(token)


def _remembered(shape, key, measure):
    known = _SPANS.get()
    if known is None:
        return measure()
    key = (hash(shape), *key)
    for held, value in known.get(key, ()):
        if held.wrapped.IsSame(shape.wrapped):
            return value
    value = measure()
    known.setdefault(key, []).append((shape, value))
    return value


# What a check works out about a shape by itself, wherever it stands: OCCT makes a new shape
# for every change, so an answer holds as long as the shape does. The pieces of an assembly
# that a change did not touch keep theirs from build to build.
_KEPT = {}
KEPT_ANSWERS = 2048
atexit.register(_KEPT.clear)


def kept(shape, what, work):
    """`work()`, once per OCCT shape. Only for what neither its place nor what the build
    recorded on it can change; `once` is for the rest."""
    key = (shape.wrapped.TShape(), shape.wrapped.Orientation(), what)
    value = _KEPT.pop(key) if key in _KEPT else work()
    _KEPT[key] = value  # the last one used is the last one dropped
    while len(_KEPT) > KEPT_ANSWERS:
        del _KEPT[next(iter(_KEPT))]
    return value


def once(shape, what, work):
    """`work()`, once per built part as an assembly keeps it, with everything recorded on it.
    A copy that somebody moved or added to is asked again."""
    held = vars(shape).get("_nurb_asked")
    if held is None or held[0] is not shape:
        held = shape._nurb_asked = (shape, {})
    if what not in held[1]:
        held[1][what] = work()
    return held[1][what]


def _area(face):
    # Integrating a curved face can cost milliseconds per tooth. The rules
    # and the inspector see the same faces within one build.
    return _remembered(face, ("area",), lambda: face.area)


def _box(shape):
    """The shape's exact bounding box, measured once per `shared_spans` block."""
    return _remembered(shape, ("box",), shape.bounding_box)


def _span(shape, up):
    return _remembered(shape, (up.X, up.Y, up.Z), lambda: _measure_span(shape, up))


def _measure_span(shape, up):
    """How far a shape reaches along the build direction, as (lowest, highest).

    Off the bounding box, not off the vertices. A curved face has vertices only where
    its seam is, so a cylinder's lowest vertex sits at its middle: measuring from
    vertices put the bed 8mm above the actual bottom of a cylinder, marked every face
    grounded, and turned the overhang rule off without any sign that it had happened.

    A bounding box only answers exactly along its own axes. For any other build
    direction, first put the shape into a coordinate system whose Z is `up`; its local
    Z bounds are then the exact projection rather than the conservative projection of
    the world-axis box.
    """
    from build123d import Plane, Vector

    if max(abs(up.X), abs(up.Y), abs(up.Z)) < 1.0 - 1e-9:
        local = Plane(origin=(0, 0, 0), z_dir=up).to_local_coords(shape)
        box = local.bounding_box()
        return box.min.Z, box.max.Z
    box = _box(shape)
    if up.X == up.Y == 0 and up.Z == 1:
        return box.min.Z, box.max.Z
    corners = [
        Vector(x, y, z)
        for x in (box.min.X, box.max.X)
        for y in (box.min.Y, box.max.Y)
        for z in (box.min.Z, box.max.Z)
    ]
    reach = [c.dot(up) for c in corners]
    return min(reach), max(reach)


def _bed_axes(up):
    """Two perpendicular directions across the build plate."""
    from build123d import Vector

    guide = Vector(1, 0, 0) if abs(up.X) < 0.9 else Vector(0, 1, 0)
    first = up.cross(guide).normalized()
    return first, up.cross(first).normalized()


def _hull(points):
    """Convex hull of 2d points, by monotone chain."""
    pts = sorted({(round(float(x), 2), round(float(y), 2)) for x, y in points})
    if len(pts) <= 2:
        return pts

    def turn(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    out = []
    for chain in (pts, reversed(pts)):
        base = len(out)
        for p in chain:
            while len(out) - base >= 2 and turn(out[-2], out[-1], p) <= 0:
                out.pop()
            out.append(p)
        out.pop()
    return out


def _rotated_spans(points, angle):
    c, s = cos(angle), sin(angle)
    xs = [x * c - y * s for x, y in points]
    ys = [x * s + y * c for x, y in points]
    return max(xs) - min(xs), max(ys) - min(ys)


def _footprint_fits(points, plate):
    """Whether a 2d footprint fits a rectangular plate at some rotation.

    Between orientations parallel to hull edges, the vertices supporting each side
    of the bounding box stay fixed. The worst normalized span can reach its minimum
    only at one of those boundaries or where the two normalized spans cross, so those
    finite candidates give the exact answer without an angle grid.
    """
    hull = _hull(points)
    if not hull:
        return False

    quarter = pi / 2
    cuts = {0.0, quarter}
    if len(hull) > 1:
        for p, q in zip(hull, hull[1:] + hull[:1]):
            edge = atan2(q[1] - p[1], q[0] - p[0])
            cuts.add((-edge) % quarter)
    cuts = sorted(cuts)
    candidates = list(cuts)
    orientations = (plate, plate[::-1])

    for low, high in zip(cuts, cuts[1:]):
        if high - low <= 1e-12:
            continue
        mid = (low + high) / 2
        c, s = cos(mid), sin(mid)

        def x_at(p):
            return p[0] * c - p[1] * s

        def y_at(p):
            return p[0] * s + p[1] * c

        x_high, x_low = max(hull, key=x_at), min(hull, key=x_at)
        y_high, y_low = max(hull, key=y_at), min(hull, key=y_at)
        dx, dy = x_high[0] - x_low[0], x_high[1] - x_low[1]
        ex, ey = y_high[0] - y_low[0], y_high[1] - y_low[1]

        for across, deep in orientations:
            cos_term = deep * dx - across * ey
            sin_term = -deep * dy - across * ex
            if abs(cos_term) + abs(sin_term) <= 1e-12:
                continue
            crossing = atan2(-cos_term, sin_term) % pi
            if low < crossing < high:
                candidates.append(crossing)

    for angle in candidates:
        width, depth = _rotated_spans(hull, angle)
        if any(
            width <= across + 1e-6 and depth <= deep + 1e-6
            for across, deep in orientations
        ):
            return True
    return False


def _fits_rotated(shape, bed, up=None):
    """Whether the part fits the plate turned about some build axis.

    The slow path, reached only after the bounding box has already failed. The
    footprint is the hull of a tessellation rather than of the B-rep's own
    vertices, because a curved outline has vertices only at its seams.
    """
    from build123d import Vector

    from . import builder

    verts = builder.to_mesh(shape, 0.1).vertices
    if up is not None:
        first, second = _bed_axes(up)

        def projected(point):
            point = Vector(*point)
            return point.dot(first), point.dot(second)

        footprint = [projected(point) for point in verts]
        return _footprint_fits(footprint, bed[:2])

    for axis in range(3):
        if verts[:, axis].max() - verts[:, axis].min() > bed[2] + 1e-6:
            continue
        flat = [c for c in range(3) if c != axis]
        if _footprint_fits(verts[:, flat], bed[:2]):
            return True
    return False


def _reach(face, up):
    """How far a face protrudes: the smallest of its horizontal extents, or its width
    as a strip if that is smaller.

    What makes an unsupported ledge droop is how far out it goes, not how much of it
    there is. A 0.5mm ledge prints cleanly at any length, which is why raised lettering
    is not a hundred overhang failures. The extents alone miss a ledge that turns a
    corner: a lip wrapped round a block is 20mm across both ways and 0.5mm wide (issue
    #295). A strip of width w and length L has area wL and perimeter 2(L + w), which
    solves for w, exactly for a rectangle and for a strip bent any way.
    """
    from build123d import Vector

    across = [
        _span(face, axis)[1] - _span(face, axis)[0]
        for axis in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1))
        if abs(axis.dot(up)) < 0.9
    ]
    half = sum(e.length for e in face.edges()) / 2
    strip = (half - sqrt(max(0.0, half * half - 4 * face.area))) / 2
    return min(across + [strip]) if across else 0.0


# Height over stance width past which first-layer adhesion is holding a lever and a
# part needs fins. Provisional, sitting between a 30mm bracket on a 2mm facet that
# prints clean and a 60mm bar that does not survive without one. `stand()` grows its
# fins at the same number, so the rule and the remedy cannot drift apart.
LEVERAGE = 20


def _standing(shape, up):
    """The supported footprint width when a part stands rather than sits.

    A part printed diagonally does not have a bottom face: it stands on a deliberate
    narrow flat, the facet `stand()` cuts across its down corner, plus the pads of
    any fins it grew. Several rules were calibrated on parts that sit, and a stance
    is the case that breaks them: there is no bottom whose rim a bed bevel could
    dress, and the centre of mass is always outside a 2mm strip.

    Aspect ratio alone cannot identify it: a normally seated 4mm wall also has a long,
    narrow bottom. The cut facet has two long edges against sloped body faces which
    continue into other nonvertical faces; a bottom bevel instead ends at the vertical
    wall it dresses. Once found, all real bed faces count toward support, so generated
    fin pads widen the returned footprint. Returns None for a sitting part.
    """
    FACET = 5.0
    bed, _ = _span(shape, up)
    footing = [
        f for f in shape.faces() if _span(f, up)[1] <= bed + 1e-4 and f.area >= 4.0
    ]
    if not footing:
        return None
    neighbours = None
    facet = None
    long_edge = None
    for face in footing:
        edges = list(face.edges())
        if not edges:
            continue
        longest = max(edges, key=lambda edge: edge.length)
        length = longest.length
        if length <= 0:
            continue
        width = face.area / length
        if width > FACET or length < 3 * width:
            continue
        if neighbours is None:
            neighbours = edge_faces(shape)
        stance_edges = 0
        for edge in edges:
            if edge.length < max(2 * width, 0.8 * length):
                continue
            pair = neighbours.get(edge, [])
            if len(pair) != 2:
                continue
            other = pair[1] if pair[0] == face else pair[0]
            tilt = abs(other.normal_at(edge.center()).dot(up))
            if not 1e-4 < tilt < 0.9999:
                continue
            continues = False
            for far_edge in other.edges():
                if far_edge == edge or far_edge.length < 0.8 * edge.length:
                    continue
                far_pair = neighbours.get(far_edge, [])
                if len(far_pair) != 2:
                    continue
                beyond = far_pair[1] if far_pair[0] == other else far_pair[0]
                if beyond == face:
                    continue
                beyond_tilt = abs(beyond.normal_at(far_edge.center()).dot(up))
                if 1e-4 < beyond_tilt < 0.9999:
                    continues = True
                    break
            if continues:
                stance_edges += 1
        if stance_edges >= 2:
            facet, long_edge = face, longest
            break
    if facet is None:
        return None

    along = long_edge.tangent_at(0)
    along = (along - up * along.dot(up)).normalized()
    across = up.cross(along).normalized()

    def footprint(axis):
        spans = [_span(face, axis) for face in footing]
        return max(high for _, high in spans) - min(low for low, _ in spans)

    # Leverage acts across the facet, in the direction of the lean. Its length along
    # the corner already carries the first layer; fins extend support across it.
    return footprint(across)


def _inside(solid, point):
    from nanocct.BRepClass3d import BRepClass3d_SolidClassifier
    from nanocct.TopAbs import TopAbs_IN

    # is_inside loads every face for each point. Keep one classifier per oriented
    # solid for the duration of this check pass, including the probes on its skin.
    key = ("classifier", solid.wrapped.Orientation())
    classifier = _remembered(solid, key, lambda: BRepClass3d_SolidClassifier(solid.wrapped))
    classifier.Perform(point.to_pnt(), 1e-6)
    return classifier.State() == TopAbs_IN or classifier.IsOnAFace()


def _bridged(solid, face, up, ctx):
    """The shortest span this face is supported across, or None if it is cantilevered.

    A downward face with material on both sides of it is a bridge, and a printer walks
    across a short one without help. A face with material on one side only is a
    cantilever and needs support. Both are 90 degrees to the build direction and
    nothing about the normal tells them apart, which is why the overhang angle alone
    reports a channel roof and a shelf underside as the same problem.

    Both sides get probed just outside the face and just below it, which is the same
    containment test the convexity work was checked against. A side also holds when
    material sits just above the face's top there: a rounded slot's roof runs on into
    its arches, so past the roof's end is air below and the arch above (issue #295).
    """
    from build123d import Vector

    below = face.center() - up * PROBE
    over = up * (_span(face, up)[1] + PROBE - below.dot(up))
    best = None
    for axis in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1)):
        if abs(axis.dot(up)) > 0.9:
            continue
        low, high = _span(face, axis)
        here = below.dot(axis)
        ends = [
            below + axis * (low - here - PROBE),
            below + axis * (high - here + PROBE),
        ]
        held = [
            _inside(solid, p) or _inside(solid, q)
            for p in ends
            for q in [p + over]
        ]
        if all(held):
            reach = high - low
            best = reach if best is None else min(best, reach)
    return best


@rule("overhang")
def overhang(shape, ctx, bed=None, carried=None):
    """Downward faces the printer cannot lay down unaided.

    Angle is measured from the build direction, so a vertical wall is 0 and a flat
    ceiling is 90. Two things are deliberately not findings: a face on the bed, which
    is the first layer, and a short bridge, which a printer spans on its own. Warning
    about either is how a checker gets switched off.

    A piece that prints among others stands on their `bed`, and `carried` says whether what
    is below a face holds it up.
    """
    from build123d import Vector

    up = Vector(*ctx.up).normalized()
    bed = _span(shape, up)[0] if bed is None else bed
    solid = shape.solids()[0] if shape.solids() else None
    found = []
    for face in shape.faces():
        if _span(face, up)[1] <= bed + 1e-4:
            continue  # grounded, so it is the first layer rather than an overhang
        worst = max(
            degrees(asin(max(-1.0, min(1.0, -n.dot(up))))) for n in _sample_normals(face)
        )
        if worst <= ctx.overhang_limit + 1e-6:
            continue
        crossing = _bridged(solid, face, up, ctx) if solid else None
        if crossing is not None and crossing <= ctx.bridge_limit:
            continue  # a bridge this printer walks across
        # A polish chamfer that a diagonal stand turns to face the bed is a strip
        # `size * 1.42` wide, the same figure concave_cosmetic uses, and it prints:
        # the flanks close over it at 45 degrees. Measured at 1.32mm on a stood
        # bracket whose flat print is clean.
        droop = max(ctx.overhang_reach, 1.42 * 1.15 * ctx.cosmetic_chamfer)
        if crossing is None and _reach(face, up) <= droop:
            continue  # a ledge too shallow to droop, whatever its angle or length
        if carried is not None and carried(face):
            continue
        if crossing is not None:
            found.append(
                Finding(
                    "overhang",
                    WARN,
                    f"{crossing:.0f}mm bridge over {face.area:.1f}mm2, "
                    f"past the {ctx.bridge_limit:.0f}mm this printer spans",
                    plain=f"a {crossing:.0f}mm gap to cross in mid-air; this printer "
                    f"holds a span up to {ctx.bridge_limit:.0f}mm",
                    value=round(crossing, 1),
                    where=tuple(round(v, 2) for v in face.center()),
                )
            )
        else:
            found.append(
                Finding(
                    "overhang",
                    FAIL,
                    f"{worst:.0f}deg unsupported over {face.area:.1f}mm2, "
                    f"limit {ctx.overhang_limit:.0f}deg",
                    plain=f"an underside leaning {worst:.0f} degrees out. Past "
                    f"{ctx.overhang_limit:.0f} it droops as it prints",
                    value=round(worst, 1),
                    where=tuple(round(v, 2) for v in face.center()),
                )
            )
    return found


@rule("floating")
def floating(shape, ctx, bed=None, carried=None):
    """A region whose first layer would be laid on air.

    The overhang rule judges faces one at a time by angle, and a floating region can
    present nothing steeper than the limit: stand an L on the end of one leg and the
    other leg's tip hangs in space with every face at exactly 45 degrees. What gives
    it away is the shape of the low point: a vertex above the bed with every edge
    rising away from it. Somewhere to sit is what a first layer needs, and angle
    cannot measure it.

    Supported means one of two things, and both are needed. An edge running further
    down: the second-lowest corner of a stood slab has air straight below it, but its
    silhouette descends to the facet and every layer rests on the one before. Or
    material straight below: the calipers holder's corbel corner has every edge
    rising away from it and sits directly on the body underneath, which is what
    flagged the edge test as insufficient when this rule first ran on the catalog.
    The face gate mirrors the overhang rule's: a low point whose downward faces are
    all chamfer-band strips is a polish artifact, not a region. `bed` and `carried` are as
    for the overhang rule, `carried` for a point.
    """
    from build123d import Vector

    up = Vector(*ctx.up).normalized()
    bed = _span(shape, up)[0] if bed is None else bed
    droop = max(ctx.overhang_reach, 1.42 * 1.15 * ctx.cosmetic_chamfer)

    def key(p):
        return (round(p.X, 4), round(p.Y, 4), round(p.Z, 4))

    # Directions leaving each vertex, off the edge tangents rather than the chords,
    # keyed by position: the kernel hands back fresh objects on every call, so
    # identity would never match anything.
    leaving = {}
    for edge in shape.edges():
        try:
            ends = (edge.position_at(0), edge.position_at(1))
            tangents = (edge.tangent_at(0), -edge.tangent_at(1))
        except Exception:
            continue
        for point, tangent in zip(ends, tangents):
            leaving.setdefault(key(point), []).append(tangent)
    faces_at = {}
    for face in shape.faces():
        for v in face.vertices():
            faces_at.setdefault(key(Vector(v.X, v.Y, v.Z)), []).append(face)
    solid = shape.solids()[0] if shape.solids() else None
    found = []
    for spot, directions in leaving.items():
        here = Vector(*spot)
        rise = here.dot(up) - bed
        if rise <= 1e-4:
            continue  # on the bed, which is the one place a low point belongs
        if any(d.dot(up) < -1e-6 for d in directions):
            continue  # material runs further down, so this is not the low point
        wide = [
            f
            for f in faces_at.get(spot, [])
            if min(n.dot(up) for n in _sample_normals(f)) < -0.03 and _reach(f, up) > droop
        ]
        if not wide or (carried is not None and carried(here)):
            continue
        below = here - up * 0.5
        # Probed a hair to each side as well: a vertex on a vertical face of the part
        # puts the point straight under it on that face, where `is_inside` can answer
        # either way. A hinge knuckle's end, flush with a notch in its wall, sits there.
        across = [d for d in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1)) if abs(d.dot(up)) < 0.9]
        nudges = [Vector(0, 0, 0)] + [d * s for d in across for s in (0.05, -0.05)]
        if solid and any(_inside(solid, below + n) for n in nudges):
            continue  # sitting on material, which is support however the edges run
        # A bead anchored on both sides at its own layer is a bridge, and a fin's
        # tine is exactly one: it starts in air and prints anyway, walked across
        # from the part to the fin. Probed a bead out each way, just above the low
        # point, so a floating tip, anchored on one side at best, stays a finding.
        level = here + up * 0.15
        horiz = [a for a in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1)) if abs(a.dot(up)) < 0.9]
        def held(p):
            return _inside(solid, p)

        if solid and any(held(level + d * 1.2) and held(level - d * 1.2) for d in horiz):
            continue
        found.append(
            Finding(
                "floating",
                FAIL,
                f"a region's first layer sits on air, {rise:.1f}mm up with nothing below",
                value=round(rise, 1),
                where=tuple(round(v, 2) for v in here),
            )
        )
    return found


@rule("hole_ceiling")
def hole_ceiling(shape, ctx):
    """A blind hole's flat ceiling with a smaller hole continuing through it.

    The counterbore case: a screw pocket printed mouth-down floats the shelf its head
    bears on, and the through hole's first rim is a circle drawn on air. The overhang
    rule cannot see it, deliberately: a ceiling with material all around reads as a
    bridge, and a bridge the printer walks across is not a finding. What a bridge
    cannot carry cleanly is a hole rim inside it, laid on sagging lines with nothing
    under the perimeter, which is why this looks for the piercing rather than the span.

    Found on the B-rep directly: a horizontal downward face with an inner wire is a
    pierced ceiling. The one thing the wire alone cannot tell is what pierced it, so
    the probe above settles it: void continuing up is a hole and a finding; material
    is a boss hanging through, which carries its own rim. The remedy is `counterbore()`,
    which steps the transition so each layer bridges only what the one before it laid,
    and whose own stepped stack leaves no pierced ceiling for this rule to find.
    """
    from build123d import GeomType, Vector

    up = Vector(*ctx.up).normalized()
    bed, _ = _span(shape, up)
    solid = shape.solids()[0] if shape.solids() else None
    found = []
    for face in shape.faces():
        if face.geom_type != GeomType.PLANE:
            continue
        if face.normal_at(face.center()).dot(up) > -0.97:
            continue  # not a flat ceiling
        if _span(face, up)[0] <= bed + 1e-4:
            continue  # the first layer, where every mouth belongs
        for wire in face.inner_wires():
            # The box centre, not wire.center(): a curve's own centre is its centre
            # of mass, which for a circle is a point on the rim, not the middle.
            centre = wire.bounding_box().center()
            width = min(
                _span(wire, axis)[1] - _span(wire, axis)[0]
                for axis in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1))
                if abs(axis.dot(up)) < 0.9
            )
            # Probe just inside the wire rather than at its box centre. A hollow boss
            # carries the rim as surely as a solid one, but its centre is still void
            # and looks exactly like a hole. `_into_face` finds the material side of
            # the boundary, so its opposite is the region the wire encloses.
            carried = []
            if solid:
                step = min(0.05, width / 4)
                for edge in wire.edges():
                    try:
                        point = edge.position_at(0.5)
                        inward = -_into_face(face, point, edge.tangent_at(0.5))
                        above = point + inward * step + up * 0.02
                        carried.append(_inside(solid, above))
                    except Exception:
                        continue
            if carried and all(carried):
                continue  # a solid or hollow boss through the ceiling, not a hole
            found.append(
                Finding(
                    "hole_ceiling",
                    WARN,
                    f"a {width:.1f}mm hole rim would print on air over the opening "
                    f"below; stepped bridging layers are the fix",
                    plain=f"the top of a {width:.1f}mm hole starts in mid-air, with the "
                    "pocket open underneath it",
                    value=round(width, 1),
                    where=tuple(round(v, 2) for v in centre),
                )
            )
    return found


@rule("stability")
def stability(shape, ctx):
    """Will it stand on the bed, or tip while printing."""
    from build123d import CenterOf, Vector

    up = Vector(*ctx.up).normalized()
    bed, top = _span(shape, up)
    footing = [f for f in shape.faces() if _span(f, up)[1] <= bed + 1e-4]
    if not footing:
        return [Finding("stability", FAIL, "nothing flat to stand on")]
    stance = _standing(shape, up)
    if stance is not None:
        # Standing on a facet, the centre of mass is always outside it and the part
        # is held by first-layer adhesion, not balance. What adhesion cannot hold is
        # leverage; fins widen the stance, which is how growing them clears this.
        if top - bed > LEVERAGE * stance:
            return [
                Finding(
                    "stability",
                    WARN,
                    f"stands {top - bed:.0f}mm tall on a {stance:.1f}mm facet, "
                    "more than adhesion holds; a support fin is the fix",
                    plain=f"{top - bed:.0f}mm tall balanced on a {stance:.1f}mm strip. "
                    "It will come off the plate mid-print",
                    value=round((top - bed) / stance, 1),
                )
            ]
        return []
    com = shape.center(CenterOf.MASS)
    axes = [a for a in (Vector(1, 0, 0), Vector(0, 1, 0), Vector(0, 0, 1)) if abs(a.dot(up)) < 0.9]
    for axis in axes:
        reach = [end for f in footing for end in _span(f, axis)]
        here = com.dot(axis)
        if not min(reach) <= here <= max(reach):
            return [
                Finding(
                    "stability",
                    WARN,
                    "center of mass falls outside the footprint, it will tip",
                    plain="top-heavy: its weight sits outside what it stands on, "
                    "so it tips over",
                    where=tuple(round(v, 2) for v in com),
                )
            ]
    return []


def _sharp_plan_corners(face, up, radius):
    """Where a face's outline turns a corner's worth too fast for a `radius` round.

    Sharpness here is turn per length of perimeter, not vertex angle, because a 1mm
    polish chamfer is still the corner it dresses: the outline turns its full 90
    degrees within a couple of millimetres either way. Sampled as a polyline so a
    true vertex, a chamfered corner and an undersized fillet all answer the same
    question. The window is the perimeter a `radius` round spends turning 60
    degrees, so anything rounded at least that generously stays under the bar
    exactly. Concave corners turn against the outline's orientation and are
    skipped: an inside corner has material outboard of it holding it down.
    """
    first, second = _bed_axes(up)
    wire = face.outer_wire()
    n = max(int(wire.length), 24)
    pts = [wire.position_at(i / n) for i in range(n)]
    flat = [(p.dot(first), p.dot(second)) for p in pts]
    spacing = wire.length / n
    turns = []
    for i in range(n):
        ax, ay = flat[i]
        bx, by = flat[(i + 1) % n]
        cx, cy = flat[(i + 2) % n]
        ux, uy = bx - ax, by - ay
        vx, vy = cx - bx, cy - by
        turns.append(atan2(ux * vy - uy * vx, ux * vx + uy * vy))
    orient = 1.0 if sum(turns) >= 0 else -1.0
    corner = pi / 3
    window = max(1, round(radius * corner / spacing))
    hits = [
        i
        for i in range(n)
        if orient * sum(turns[(i + j) % n] for j in range(window)) >= corner - 1e-9
    ]
    if not hits:
        return []
    # Consecutive windows over one corner are one corner. Clusters are gaps wider
    # than the window itself, and the last cluster can wrap into the first.
    clusters = [[hits[0]]]
    for i in hits[1:]:
        if i - clusters[-1][-1] <= window:
            clusters[-1].append(i)
        else:
            clusters.append([i])
    if len(clusters) > 1 and (hits[0] + n) - clusters[-1][-1] <= window:
        clusters[0] = clusters.pop() + clusters[0]
    out = []
    for cluster in clusters:
        peak = max(
            (j % n for i in cluster for j in range(i, i + window)),
            key=lambda j: orient * turns[j],
        )
        out.append(pts[(peak + 1) % n])
    return out


# Cooling contraction by material, in percent. `warp_area` was calibrated on a PLA
# plate, so PLA is the unit: a plastic that contracts five times as much peels the same
# corners off a fifth of the area. The figures are the guides' (Prusa's material pages
# put ABS at 1-2% shrink and flatly refuse bed-covering ABS, ASA or PC parts; Hubs
# gives 0.2-1% across materials), rounded to one calibration point per family.
SHRINK = {
    "pla": 0.3,
    "petg": 0.3,
    "tpu": 0.5,  # 3DJake TPU A95 technical data sheet, ISO 294-4
    "abs": 1.5,
    "asa": 1.5,
    "pc": 2.0,
    "pp": 2.0,
}


@rule("warp_risk")
def warp_risk(shape, ctx):
    """A first layer big enough for cooling contraction to peel its corners.

    Every layer shrinks as it cools and pulls toward the middle of the part. On a
    small part first-layer adhesion wins. On a big flat plate the accumulated pull
    beats it, and it lets go where the pull concentrates: a sharp plan corner,
    farthest from the middle and holding on at a point. The design-side fixes are in
    the outline, which is why this is a CAD finding and elephant's foot is not:
    round the vertical corners past `warp_radius` so the peel front is a curve, and
    prefer a ribbed floor to a solid slab, which halves what contracts. The brim is
    the slicer's share and the message says so, but a brim on sharp corners is
    treating the symptom.

    Only faces that are themselves plate-sized get their corners read: the ribs
    under a properly ribbed floor are skinny rectangles full of sharp corners, and
    each pulls far too little to peel.
    """
    from build123d import Vector

    up = Vector(*ctx.up).normalized()
    bed, _ = _span(shape, up)
    footing = [f for f in shape.faces() if _span(f, up)[1] <= bed + 1e-4]
    area = sum(f.area for f in footing)
    pull = SHRINK[(ctx.material or "pla").lower()] / SHRINK["pla"]
    if area * pull <= ctx.warp_area:
        return []
    sharp = [
        point
        for face in footing
        if face.area * pull >= ctx.warp_area / 2
        for point in _sharp_plan_corners(face, up, ctx.warp_radius)
    ]
    if not sharp:
        return []
    centre = sum((f.center() * f.area for f in footing), Vector(0, 0, 0)) / area
    worst = max(sharp, key=lambda point: (point - centre).length)
    count = len(sharp)
    made_of = f" in {ctx.material.upper()}, which contracts {pull:.0f}x what PLA does" if pull > 1 else ""
    plastic = ctx.material.upper() if pull > 1 else "The plastic"
    return [
        Finding(
            "warp_risk",
            WARN,
            f"{count} sharp corner{'' if count == 1 else 's'} on a {area:.0f}mm2 "
            f"first layer{made_of}; contraction peels them as the print cools. Round "
            f"plan corners past {ctx.warp_radius:.0f}mm, rib the floor instead of a "
            f"solid slab, and print with a brim",
            plain=f"a big flat base with sharp corners. {plastic} shrinks as it "
            "cools and curls them off the bed; rounded corners and a brim keep it down",
            value=count,
            where=tuple(round(v, 2) for v in worst),
        )
    ]


def _pins(shape, up):
    """Slender free-standing vertical cylinders, as (diameter, height, top_centre) each.

    Faces are grouped by axis and radius because a boolean routinely splits one
    cylinder into two half faces, and only a group whose faces close the full circle
    is a pin: anything merged into a wall loses part of its wrap to the join, and a
    fillet or a rounded corner never had it. A hole is the same surface with its
    normal pointing inward, so a group with any inward face is not a pin either.
    """
    from build123d import GeomType, Vector
    from nanocct.BRepAdaptor import BRepAdaptor_Surface

    groups = {}
    for face in shape.faces():
        if face.geom_type != GeomType.CYLINDER:
            continue
        surf = BRepAdaptor_Surface(face.wrapped)
        cyl = surf.Cylinder()
        axis = Vector(cyl.Axis().Direction().X(), cyl.Axis().Direction().Y(), cyl.Axis().Direction().Z())
        if abs(axis.dot(up)) < 0.99:
            continue  # lying down, printed as solid strands rather than stacked rings
        spot = cyl.Location()
        point = Vector(spot.X(), spot.Y(), spot.Z())
        foot = point - up * point.dot(up)
        key = (round(foot.X, 2), round(foot.Y, 2), round(foot.Z, 2), round(cyl.Radius(), 3))
        sample = face.position_at(0.5, 0.5)
        radial = sample - foot - up * sample.dot(up)
        low, high = _span(face, up)
        wrap = abs(surf.LastUParameter() - surf.FirstUParameter())
        entry = groups.setdefault(
            key,
            {
                "wrap": 0.0,
                "low": low,
                "high": high,
                "out": True,
                "foot": foot,
                "radius": cyl.Radius(),
            },
        )
        entry["wrap"] += wrap
        entry["low"] = min(entry["low"], low)
        entry["high"] = max(entry["high"], high)
        entry["out"] &= face.normal_at(sample).dot(radial) > 0
    first, second = _bed_axes(up)
    out = []
    for entry in groups.values():
        if not entry["out"] or entry["wrap"] < 2 * pi - 0.05:
            continue
        radius = entry["radius"]
        height = entry["high"] - entry["low"]
        diameter = 2 * radius
        if diameter >= 5.0 or height < 2 * diameter:
            continue  # too wide or too short to warn, whatever is above it
        top = entry["foot"] + up * entry["high"]
        # A standoff between two bodies has the same full cylindrical wrap as a pin,
        # but opens into material beyond its radius instead of ending in a free tip.
        above = top + up * PROBE
        if any(
            shape.is_inside(above + across * (radius + PROBE))
            for across in (first, -first, second, -second)
        ):
            continue
        out.append((diameter, height, top))
    return out


@rule("pin")
def pin(shape, ctx):
    """A free-standing pin too thin to be more than perimeters.

    Under 5mm across there is no room inside the perimeters for infill, so a pin is
    walls with nothing between them, loaded in bending at the one place FDM is
    weakest, its base weld. Under 3mm the nozzle is re-melting what it laid one ring
    ago and the pin may not survive its own printing. Only slender pins are the
    problem: a stub no taller than twice its diameter has nothing to lever with,
    which is why a chamfered boss or a locating nub never fires this.
    """
    from build123d import Vector

    up = Vector(*ctx.up).normalized()
    found = []
    for dia, height, top in _pins(shape, up):
        if dia < 3.0:
            severity, because = FAIL, "under 3mm it may not print at all"
        else:
            severity, because = WARN, "perimeter-only, weakest at its base weld"
        found.append(
            Finding(
                "pin",
                severity,
                f"a {dia:.1f}mm pin standing {height:.0f}mm, {because}. Thicken it "
                f"past 5mm, or cut its hole with pin(at, {max(2, round(dia)):g}, length) and press in a steel dowel pin",
                plain=f"a printed peg only {dia:.1f}mm across. It prints as a thin "
                "tube and snaps off at the base",
                value=round(dia, 1),
                where=tuple(round(v, 2) for v in top),
            )
        )
    return found


# --- printer profiles --------------------------------------------------------

PRINTERS = pathlib.Path(__file__).parent / "printers.toml"
PRINTER_FILE = "printer.toml"  # optional, at the project root, like measurements.toml


def global_file():
    """The machine's standing answers, shared by all its projects."""
    from .platform_support import user_config_dir

    return user_config_dir() / "config.toml"


# The printers' access codes. The build worker's walls refuse this file, even a look at its size.
LOGINS = "printer-connections.toml"


def settings_digest():
    """What the person's saved settings say, for a key that has to change when they do.

    No shape depends on a printer's login, so that file is left out by name. Any other file
    that can't be read makes the answer match nothing: the part builds again, and no kept
    shape stands in for settings nobody could see.
    """
    out = hashlib.blake2b(digest_size=16)
    for file in sorted(global_file().parent.glob("*.toml")):
        if file.name == LOGINS:
            continue
        try:
            out.update(file.name.encode() + b"\0" + file.read_bytes() + b"\0")
        except OSError:
            out.update(os.urandom(16))
    return out.hexdigest()


def _read_toml(file, label):
    import tomllib

    if not file.is_file():
        return {}
    try:
        text = file.read_text(encoding="utf-8")
        if label == PRINTER_FILE:
            from . import machines

            return machines.project_settings(text)
        return tomllib.loads(text)
    except tomllib.TOMLDecodeError as exc:
        raise ValueError(f"{label}: not valid TOML ({exc})") from exc


def profile_choice(root):
    """The profile a project resolves to and where it was named: the project's
    printer.toml, then the global config. (None, None) when neither says."""
    block = _read_toml(pathlib.Path(root) / PRINTER_FILE, PRINTER_FILE)
    if block.get("profile"):
        return block["profile"], PRINTER_FILE
    home = _read_toml(global_file(), str(global_file()))
    from . import machines

    profile = machines.resolve(block)["profile"] or home.get("profile")
    if profile:
        return profile, "global"
    return None, None


def shipped_profiles():
    """The shipped printer profiles: machine facts, keyed by name."""
    import tomllib

    return tomllib.loads(PRINTERS.read_text(encoding="utf-8"))


def user_printers_file():
    """~/.config/nurb/printers.toml, custom printers and build-plate overrides."""
    return global_file().parent / "printers.toml"


def user_printers():
    """Custom printers and per-printer overrides saved beside config.toml."""
    file = user_printers_file()
    if not file.is_file():
        return {}
    try:
        raw = _read_toml(file, str(file))
    except ValueError:
        return {}
    return {k: v for k, v in raw.items() if isinstance(v, dict)}


def _valid_bed(bed):
    if not isinstance(bed, (list, tuple)) or len(bed) != 3:
        return None
    try:
        nums = [float(v) for v in bed]
    except (TypeError, ValueError):
        return None
    if not all(0 < v <= 5000 for v in nums):
        return None
    return nums


def profiles():
    """Every printer profile: shipped profiles merged with the user's custom ones."""
    merged = {k: dict(v) for k, v in shipped_profiles().items()}
    for key, raw in user_printers().items():
        bed = _valid_bed(raw.get("bed"))
        if key in merged:
            entry = merged[key]
            if bed is not None:
                entry["bed"] = bed
            if isinstance(raw.get("label"), str) and raw["label"].strip():
                entry["label"] = raw["label"].strip()
            if isinstance(raw.get("brand"), str) and raw["brand"].strip():
                entry["brand"] = raw["brand"].strip()
            if "slicer" in raw and isinstance(raw["slicer"], str):
                if raw["slicer"].strip():
                    entry["slicer"] = raw["slicer"].strip()
                else:
                    entry.pop("slicer", None)
            if "slicer_app" in raw and isinstance(raw["slicer_app"], str):
                if raw["slicer_app"].strip():
                    entry["slicer_app"] = raw["slicer_app"].strip()
                else:
                    entry.pop("slicer_app", None)
        elif bed is not None:
            entry = {
                "bed": bed,
                "label": str(raw.get("label") or key).strip() or key,
                "brand": str(raw.get("brand") or "Custom").strip() or "Custom",
            }
            if isinstance(raw.get("slicer"), str) and raw["slicer"].strip():
                entry["slicer"] = raw["slicer"].strip()
            if isinstance(raw.get("slicer_app"), str) and raw["slicer_app"].strip():
                entry["slicer_app"] = raw["slicer_app"].strip()
            merged[key] = entry
    return merged


def _value_end(text, at):
    """Where the value starting at `at` ends, counting an array across its lines.

    A hand-written `printers = [` spans lines, and that whole array is one value: a
    replace that ate only the first line would leave the entries behind as orphans
    and the file would stop parsing. Printer keys are bare words, so a bracket inside
    a quoted string cannot happen and counting brackets is enough.
    """
    depth = 0
    for i in range(at, len(text)):
        ch = text[i]
        if ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
        elif ch == "\n" and depth <= 0:
            return i
    return len(text)


def write_top_line(target, key, line):
    """Insert, replace or remove a top-level `key = ...` line, never inside a table.

    A printer.toml or config.toml is often hand-written with comments or an
    `[export]` table. Appending would put the key inside whatever table happens
    to be last, which parses as export.profile and leaves the machine unnamed.
    Passing None for `line` removes the key. The write is atomic so an interrupted
    save cannot leave the workshop's standing answers truncated.
    """
    import os
    import re
    import tempfile

    target.parent.mkdir(parents=True, exist_ok=True)
    text = target.read_text(encoding="utf-8") if target.is_file() else ""
    found = re.search(rf"(?m)^[ \t]*{re.escape(key)}[ \t]*=", text)
    stop = _value_end(text, found.end()) if found else 0
    if found and line is None:
        text = text[: found.start()] + text[stop:].lstrip("\n")
    elif found:
        text = text[: found.start()] + line + text[stop:]
    elif line is None:
        return target
    elif not text.strip():
        text = line + "\n"
    else:
        table = re.search(r"(?m)^[ \t]*\[", text)
        at = table.start() if table else len(text)
        head, tail = text[:at].rstrip("\n"), text[at:]
        text = f"{head}\n\n{line}\n" + (f"\n{tail}" if tail else "")
    handle, scratch = tempfile.mkstemp(dir=target.parent, prefix=target.name, suffix=".tmp")
    try:
        with os.fdopen(handle, "w", encoding="utf-8", newline="\n") as sink:
            sink.write(text)
        patiently(lambda: os.replace(scratch, target))
    except BaseException:
        pathlib.Path(scratch).unlink(missing_ok=True)
        raise
    return target


def _write_profile_line(target, name):
    return write_top_line(target, "profile", f'profile = "{name}"')


def choose_profile(root, name):
    """Name the machine, and say which file landed the `profile` line.

    The first pick writes the workshop's config.toml. A project that already named a machine in printer.toml stays an exception. A later pick that disagrees with the workshop writes printer.toml for this project only. In either file, insert above any existing tables so they cannot swallow `profile`.
    """
    have = profiles()
    if name not in have:
        raise ValueError(f"no printer profile called {name!r}. have: {', '.join(sorted(have))}")
    project = pathlib.Path(root) / PRINTER_FILE
    if _read_toml(project, PRINTER_FILE).get("profile"):
        return _write_profile_line(project, name)
    home = global_file()
    workshop = _read_toml(home, str(home)).get("profile")
    if not workshop:
        return _write_profile_line(home, name)
    if workshop == name:
        return home
    return _write_profile_line(project, name)


def _bed_mm(bed):
    return f"{bed[0]:.0f} x {bed[1]:.0f} x {bed[2]:.0f} mm"


_UNNAMED = (
    "Ask once which machine they print on and set the workshop profile in config.toml "
    "so every project uses that bed. printer.toml is the exception for a different machine."
)


def printer_line(root, name=None):
    """One line an agent sees before designing: the machine and the bed.

    Bed millimetres come from `printer()`, the same Context the viewer plate uses.
    Broken TOML must not abort the rules report: return the unnamed stock default.
    """
    try:
        ctx = printer(root, name)
        if name:
            return f"printer: {name} (--printer)  {_bed_mm(ctx.bed)}"
        profile, source = profile_choice(root)
        if profile:
            return f"printer: {profile} ({source})  {_bed_mm(ctx.bed)}"
        return f"printer: unnamed (default)  {_bed_mm(ctx.bed)}. {_UNNAMED}"
    except (ValueError, OSError):
        return f"printer: unnamed (default)  {_bed_mm(Context().bed)}. {_UNNAMED}"


# Keys a shipped profile carries that are facts about the machine rather than settings
# a rule reads. Named once because `_apply` deliberately refuses a key the Context does
# not have, which is what catches a typo, and an exclusion spelled in two places is how
# that protection quietly stops covering one of them.
NOT_SETTINGS = ("slicer", "prusaslicer", "label", "brand", "slicer_app")


def machine_only(block):
    """A profile with the non-setting facts removed, ready for `_apply`."""
    return {k: v for k, v in block.items() if k not in NOT_SETTINGS}


# The nozzle sizes a slicer ships machine presets for: Bambu's four and Prusa's three
# more. The picker offers only the ones the installed slicer has for the machine.
NOZZLES = ("0.2", "0.25", "0.3", "0.4", "0.5", "0.6", "0.8")


# A wall this many nozzle widths wide prints reliably: the 1.0mm a 0.4 nozzle has always
# been held to, half that on a 0.2, and more on a 0.6 that cannot lay down 1.0 as walls.
WALL_LINES = 2.5
# A letter's narrowest stroke, a crossbar or a hairline, holds at a little under two
# lines, which puts Standard at 7.2mm, where measuring its stem put it at 7.3mm.
TEXT_LINES = 1.8


def nozzle(root):
    """The nozzle this project prints with, from printer.toml or the machine. It picks the
    slicer's machine preset, never a check setting."""
    return nozzle_of(_read_toml(pathlib.Path(root) / PRINTER_FILE, PRINTER_FILE))


def nozzle_of(block):
    """`nozzle` for an already-read printer.toml."""
    from . import machines

    size = machines.resolve(block)["nozzle"]
    if size not in NOZZLES:
        raise ValueError(f"{PRINTER_FILE}: no {size}mm nozzle. have: {', '.join(NOZZLES)}")
    return size


def presets(root):
    """(process, filament): the names of the person's own slicer presets this project
    prints with, from printer.toml, each None for the stock pick."""
    block = _read_toml(pathlib.Path(root) / PRINTER_FILE, PRINTER_FILE)
    return block.get("process") or None, block.get("filament") or None


def slicer_name(root, name=None):
    """What a slicer calls this project's machine, and the nurb profile it came from.

    Separate from `printer` because a Context is check settings and this is neither a
    setting nor a check; it is the one fact about the machine that only `nurb slice`
    needs. (None, None) when no profile is chosen, which is a question to ask rather
    than a default to invent: slicing the wrong machine's bed is worse than not slicing.
    """
    name = name or profile_choice(root)[0]
    if not name:
        return None, None
    have = profiles()
    if name not in have:
        raise ValueError(f"no printer profile called {name!r}. have: {', '.join(sorted(have))}")
    return have[name].get("slicer"), name


def slicer_app(root, name=None):
    """The preferred slicer id configured for this machine, or None for automatic."""
    name = name or profile_choice(root)[0]
    if not name:
        return None
    return profiles().get(name, {}).get("slicer_app") or None


def _project_root(part_path):
    """The project a part belongs to, by the same rule the builder uses."""
    path = pathlib.Path(part_path).resolve()
    return path.parent.parent if path.parent.name == "parts" else path.parent


def printer(root, name=None, *, block=None):
    """The machine's Context: a shipped profile, then the global config, then the
    project's printer.toml.

    A bed size belongs to the machine, not to a part, so it is picked once here
    rather than written onto every card. Either file names a shipped profile and can
    override any check setting machine-wide; the project's wins over the global's,
    and a card still wins for what its part has justified, because `_apply` runs the
    card on top of this.
    """
    ctx = Context()
    home = _read_toml(global_file(), str(global_file()))
    if block is None:
        block = _read_toml(pathlib.Path(root) / PRINTER_FILE, PRINTER_FILE)
    # Not nozzle_of: a size the list lacks still prints, and the slicer is what refuses it.
    from . import machines

    machine = machines.resolve(block)
    ctx.min_wall = round(WALL_LINES * float(machine["nozzle"]), 3)
    name = name or machine["profile"] or home.get("profile")
    if name:
        have = profiles()
        if name not in have:
            raise ValueError(
                f"no printer profile called {name!r}. have: {', '.join(sorted(have))}"
            )
        _apply(ctx, {"printer": machine_only(have[name])}, f"profile {name!r}")
    # profile is resolved above; export is a workflow preference cmd_export reads
    for settings_block, where in ((home, str(global_file())), (block, PRINTER_FILE)):
        facts = {k: v for k, v in settings_block.items() if k not in ("profile", "machine_id", "printers", "export", "nozzle", "process", "filament")}
        _apply(ctx, {"printer": facts}, where)
    return ctx


# --- per part settings -------------------------------------------------------

CARD_SETTINGS = "toml"  # the fence a card uses to carry them


def settings(part_path):
    """The card's settings block, parsed. An empty dict when there is none."""
    card = pathlib.Path(part_path).with_suffix(".md")
    if not card.is_file():
        return {}
    # Cards say mm², so never the locale default.
    return settings_of(card.read_text(encoding="utf-8"), card.name)


def settings_of(text, where="the card"):
    """A card's settings block parsed from its text. An empty dict when there is none."""
    import tomllib

    opening = f"```{CARD_SETTINGS}"
    if not text or opening not in text:
        return {}
    block = text.split(opening, 1)[1].split("```", 1)[0]
    try:
        return tomllib.loads(block)
    except tomllib.TOMLDecodeError as exc:
        raise ValueError(f"{where}: settings block is not valid TOML ({exc})") from exc


def is_direction(up):
    return isinstance(up, (list, tuple)) and len(up) == 3 and any(up) and all(
        isinstance(v, (int, float)) and not isinstance(v, bool) and abs(v) < 1e9 for v in up
    )


def _apply(ctx, block, where):
    ctx.accepted = {**ctx.accepted, **block.get("accepted", {})}
    tunables = {**block.get("printer", {}), **block.get("part", {})}
    for field_name, value in tunables.items():
        if not hasattr(ctx, field_name):
            raise ValueError(
                f"{where}: no printer setting called {field_name!r}. "
                f"have: {', '.join(sorted(vars(Context())))}"
            )
        setattr(ctx, field_name, tuple(value) if isinstance(value, list) else value)
    if "up" in tunables and not is_direction(ctx.up):
        raise ValueError(f"{where}: up must be three numbers, the direction that points up when it prints, not {ctx.up!r}")
    if ctx.in_place is not None and not isinstance(ctx.in_place, bool):
        raise ValueError(f"{where}: in_place must be true or false, not {ctx.in_place!r}")
    if ctx.material is not None:
        ctx.material = str(ctx.material).lower()
        if ctx.material not in SHRINK:
            raise ValueError(
                f"{where}: no material called {ctx.material!r}. "
                f"have: {', '.join(sorted(SHRINK))}"
            )
    return ctx


def part_material(part_path=None, block=None):
    """The material a part's card names for that part alone, or None when it prints in
    its project's. Mixed sets are why: the bracket in ASA, the knob in PETG."""
    block = settings(part_path) if block is None else block
    named = {**block.get("printer", {}), **block.get("part", {})}.get("material")
    return str(named).lower() if named else None


def from_card(part_path, base=None):
    """Read a part's check settings out of its card.

    The card is where a part records what it has already justified, so a known
    finding stays silent and a new one is a regression. It lives with the design
    notes rather than in a file of its own, because the number is only meaningful
    next to the sentence explaining why it is allowed.

    A card with no settings block is normal and means no findings are excused.
    """
    card = pathlib.Path(part_path).with_suffix(".md")
    base = base or printer(_project_root(part_path))
    return _apply(base, settings(part_path), card.name)


def card_or_default(part_path):
    """`from_card`, for a piece of an assembly: a card that does not parse is that part's
    own build to report."""
    try:
        return from_card(part_path)
    except ValueError:
        return Context()


def configurations(part_path, base=None):
    """Every configuration a part ships, as (name, overrides, ctx).

    The first is always the part itself at its declared defaults. The rest come from
    `[variants.<name>]` blocks in the card, each carrying the overrides that make it
    and whatever it has justified on its own.

    Variants exist because four Notch catalog entries are one part flexed, not new
    geometry: the utility hooks are the scissors hook with a wider cradle, and two of
    the three gridfinity shelves are the archetype at another grid size. Copying the
    function into a file per catalog entry would put the same geometry in four places
    and let them drift. A variant is a name, some overrides, and its own baselines,
    which is all a catalog entry ever was.
    """
    stem = pathlib.Path(part_path).stem
    card = pathlib.Path(part_path).with_suffix(".md")
    block = settings(part_path)
    base = base or printer(_project_root(part_path))

    def fresh():
        return _apply(replace(base), block, card.name)

    out = [(stem, {}, fresh())]
    for name, variant in block.get("variants", {}).items():
        extra = set(variant) - {"params", "accepted", "part", "printer", "note"}
        if extra:
            raise ValueError(
                f"{card.name}: variant {name} has {', '.join(sorted(extra))} at the top "
                f"level. Parameter overrides go under [variants.{name}.params]."
            )
        out.append((name, dict(variant.get("params", {})), _apply(fresh(), variant, card.name)))
    return out


def projection(shape, ctx):
    """How far a part reaches out, how much back it hangs on, and the ratio. None if it
    is not cantilevered off a wall, which a part declares by naming which way it reaches.

    Public because the card prints this number and the rule judges it. Computing it twice
    would leave a card and a check that agree today and drift later.
    """
    from build123d import Vector

    if ctx.forward is None:
        return None
    low, high = _span(shape, Vector(*ctx.forward).normalized())
    floor, ceiling = _span(shape, Vector(*ctx.up).normalized())
    reach, height = high - low, ceiling - floor
    if height <= 0:
        return None
    return reach, height, reach / height


@rule("projection_ratio")
def projection_ratio(shape, ctx):
    """How far a wall-mounted part reaches out against how much wall it hangs on.

    Past a point the fix is a taller back, not a bigger gusset: the load is levering
    against the mount and no amount of bracing under the shelf changes that. Only
    meaningful for something cantilevered off a wall, so a part opts in by saying
    which way it reaches.
    """
    reaching = projection(shape, ctx)
    if reaching is None:
        return []
    reach, height, ratio = reaching
    if ratio <= ctx.projection_limit:
        return []
    return [
        Finding(
            "projection_ratio",
            WARN,
            f"reaches {reach:.0f}mm on a {height:.0f}mm back, ratio {ratio:.2f}. "
            f"past {ctx.projection_limit:.1f} the fix is a taller back, not more gusset",
            plain=f"sticks out {reach:.0f}mm from a mount only {height:.0f}mm tall. "
            "That leverage sags under load, or snaps",
            value=round(ratio, 2),
        )
    ]


@rule("bed_bevel")
def bed_bevel(shape, ctx):
    """Polish laid on the edges that meet the build plate.

    A chamfer down there buys nothing and costs a mess: it turns the first layer into
    a knife edge that squashes, and on a mount-facing part it stops the thing sitting
    flat.

    A tilted face touching the bed is not always a bevel, which this rule assumed and
    the calipers holder disproved. The doctrine's corbel is a 45 degree underside, and
    where it lands on the plate rather than dying into the body it is exactly such a
    face: structure, prescribed, and 46mm2 of it.

    What separates them is how far the face rises off the bed, and a bottom chamfer's
    rise is its size exactly. Measured: 1.00, 2.00 and 3.00mm for chamfers of those
    sizes, against 4.29mm for the corbel. Rise is independent of the edge's path: a 1mm
    chamfer around a 20mm cylinder is still 1mm high even though its plan-view bounding
    box is 20mm in both directions. The limit is three times the polish size because the
    largest chamfer this doctrine puts anywhere is the 3mm structural relief, and the
    smallest corbel starts with a 4 to 6mm vertical tip.
    """
    from build123d import Vector

    up = Vector(*ctx.up).normalized()
    bed, _ = _span(shape, up)
    if _standing(shape, up) is not None:
        # Standing on a facet, so every face at the plate is deliberately tilted and
        # there is no bottom whose rim a bevel could dress. A 4mm wall stood at 45
        # rises 2.83mm, square in the chamfer band, and prints fine: rise cannot tell
        # it from a bevel, but the stance can.
        return []
    found = []
    for face in shape.faces():
        if _tooth(face, ctx):
            continue  # a helical flank leans where it meets the bed, and it is not polish
        low, high = _span(face, up)
        if low > bed + 1e-4:
            continue  # does not reach the plate
        if high - low > 3 * ctx.cosmetic_chamfer:
            continue  # rises too far to be a chamfer band, so it is structure
        for normal in _sample_normals(face):
            tilt = abs(normal.dot(up))
            if 0.03 < tilt < 0.97:  # neither lying on the plate nor standing on it
                found.append(
                    Finding(
                        "bed_bevel",
                        WARN,
                        f"{degrees(asin(min(1.0, tilt))):.0f}deg face meets the build "
                        f"plate over {face.area:.1f}mm2, which is polish on the first layer",
                        plain=f"a chamfer along {face.area:.0f}mm2 of the bottom edge, "
                        "where it costs the first layer its grip on the plate",
                        value=round(face.area, 2),
                        where=tuple(round(v, 2) for v in face.center()),
                    )
                )
                break
    return found


@rule("concave_cosmetic")
def concave_cosmetic(shape, ctx):
    """Polish laid into an inside corner instead of across an outside one.

    A cosmetic chamfer belongs on a convex edge, where it takes a sharp corner off. Run
    over a concave one it does the opposite: it adds a thin wedge into the corner,
    which prints as a feather edge and collects stress where the part is already
    weakest. A concave junction that needs relieving wants a deliberate structural
    chamfer sized for the load, not the polish pass.

    Found by shape rather than by trying to identify chamfers: a strip about as wide as
    the polish pass makes, whose long edges are all concave, is one. Width comes from
    area over perimeter, which is the honest measure for a strip and does not care how
    the strip is oriented.

    **About as wide as the polish pass makes, not merely narrow.** A chamfer of length s
    across a right-angled corner leaves a strip s * sqrt(2) wide, so the window is that
    figure with a little headroom, and the limit was twice it until two parts showed
    what twice costs. A 2mm structural chamfer, which is what the doctrine prescribes
    for a concave junction in thin material, leaves a 2.6mm strip; the 2mm of wall left
    standing between two of them measures 1.9mm. Both sat under a 2.8mm limit, so the
    rule fired six times at `mount_tape_measure` and again at `mount_akrobin_rail`, at
    the exact geometry its own message tells you to use. A deliberate relief is bigger
    than polish, and being bigger is the only thing that distinguishes it.

    The cost is a polish chamfer in a shallow concave junction, past about 105 degrees,
    where the strip a 1mm chamfer leaves is wide enough to read as deliberate. That is
    the right way round to be wrong: `polish_edges` vetoes concave edges outright, so
    this rule is the backstop for a part that rolls its own selector, and a backstop
    that cries wolf at correct geometry gets switched off.
    """
    from build123d import GeomType

    neighbours = edge_faces(shape)
    limit = ctx.cosmetic_chamfer * 1.42 * 1.15
    found = []
    for face in shape.faces():
        if face.geom_type != GeomType.PLANE or _tooth(face, ctx):
            continue  # the land between a rack's teeth is a tooth space, not a polish strip
        edges = [(edge, edge.length) for edge in face.edges()]
        perimeter = sum(length for _, length in edges)
        if perimeter <= 0:
            continue
        width = 2 * _area(face) / perimeter
        if width > limit:
            continue
        long_edges = [edge for edge, length in edges if length > width * 1.5]
        if len(long_edges) < 2:
            continue
        here = face.normal_at(face.center())
        tested = False
        for edge in long_edges:
            pair = neighbours.get(edge, [])
            if len(pair) != 2:
                continue
            # Compared by topology, not by `is`: shape.faces() hands back fresh
            # objects each call, so identity would always pick this face itself and
            # every junction would look oblique.
            other = pair[1] if pair[0] == face else pair[0]
            # A bevel leans against what it joins. A pocket floor is square to its
            # walls, and a pocket is not polish however narrow it is.
            if abs(here.dot(other.normal_at(edge.center()))) <= 0.3 or is_convex(edge, *pair):
                break
            tested = True
        else:
            if not tested:
                continue
            found.append(
                Finding(
                    "concave_cosmetic",
                    WARN,
                    f"{width:.1f}mm strip sitting in a concave junction over "
                    f"{face.area:.1f}mm2, which is polish where a structural chamfer belongs",
                    plain=f"a {width:.1f}mm cosmetic chamfer tucked into an inside "
                    "corner, where it thins the joint instead of tidying an edge",
                    value=round(width, 2),
                    where=tuple(round(v, 2) for v in face.center()),
                )
            )
    return found


def _probes(face, grid=2):
    """Points across a face with the outward normal at each."""
    from build123d import GeomType, Vector
    from nanocct.BRepClass3d import BRepClass3d_SolidClassifier
    from nanocct.BRepGProp import BRepGProp_Face
    from nanocct.BRepTools import BRepTools
    from nanocct.gp import gp_Pnt, gp_Vec

    # The centre of a ring, or a grid point inside its hole, is not on the face.
    classifier = BRepClass3d_SolidClassifier(face.wrapped)
    out = []
    center = face.center()
    try:
        classifier.Perform(center.to_pnt(), 1e-6)
        if classifier.IsOnAFace():
            out.append((center, face.normal_at(center)))
    except Exception:
        pass
    if face.geom_type == GeomType.PLANE and _area(face) <= 25:
        return out

    # Stay off the edges, where a probe measures whatever is around the corner.
    # Read the point and normal together, without projecting back onto the face.
    surface = BRepGProp_Face(face.wrapped)
    left, right, bottom, top = BRepTools.UVBounds_s(face.wrapped)
    point, normal = gp_Pnt(), gp_Vec()
    for i in range(grid):
        u = left + (i + 1) / (grid + 1) * (right - left)
        for j in range(grid):
            try:
                v = bottom + (j + 1) / (grid + 1) * (top - bottom)
                surface.Normal(u, v, point, normal)
                classifier.Perform(point, 1e-6)
                if classifier.IsOnAFace():
                    out.append((Vector(point), _unit_normal(face.wrapped, point, normal)))
            except Exception:
                continue
    return out


WALL_EXIT_COSINE = 0.3


def _wall_query(shape):
    """Nearest boundary point inside a probe sphere, or None if it fits."""
    from build123d import Compound, GeomType, Vector
    from nanocct.BRepBuilderAPI import BRepBuilderAPI_MakeVertex
    from nanocct.BRepExtrema import BRepExtrema_DistShapeShape
    import numpy as np
    from nanocct.Bnd import Bnd_Box
    from nanocct.BRepAdaptor import BRepAdaptor_Surface
    from nanocct.BRepBndLib import BRepBndLib
    from nanocct.TopAbs import TopAbs_COMPOUND, TopAbs_EDGE, TopAbs_FACE, TopAbs_SOLID, TopAbs_VERTEX
    from nanocct.TopExp import TopExp_Explorer

    # A cut can return a bare solid. OCCT gives every interior point distance
    # zero to a solid, so measure its boundary just as we do for a Part.
    if shape.wrapped.ShapeType() == TopAbs_SOLID:
        shape = Compound([shape])
    distance = BRepExtrema_DistShapeShape()
    distance.LoadS1(shape.wrapped)
    # A face cannot cut the sphere if its box misses, or if even its infinite
    # plane misses. On a grille this settles most probes without walking all
    # the holes.
    bounds = []
    if (
        shape.wrapped.ShapeType() == TopAbs_COMPOUND
        and not TopExp_Explorer(shape.wrapped, TopAbs_EDGE, TopAbs_FACE).More()
        and not TopExp_Explorer(shape.wrapped, TopAbs_VERTEX, TopAbs_EDGE).More()
    ):
        for face in shape.faces():
            box = Bnd_Box()
            BRepBndLib.Add_s(face.wrapped, box, False)
            plane = (0, 0, 0, 0)
            if face.geom_type == GeomType.PLANE:
                plane = BRepAdaptor_Surface(face.wrapped).Plane().Coefficients()
            low, high = box.CornerMin(), box.CornerMax()
            bounds.append((low.X(), low.Y(), low.Z(), high.X(), high.Y(), high.Z(), *plane))
    if bounds:
        low, high, planes = np.split(np.array(bounds).T.copy(), [3, 6])

    def nearest(center, radius):
        if bounds:
            xyz = np.array(tuple(center))[:, None]
            gap = np.maximum(low - xyz, xyz - high)
            possible = (gap < radius).all(axis=0) & (abs((*center, 1) @ planes) < radius)
            if not possible.any():
                return None
        distance.LoadS2(BRepBuilderAPI_MakeVertex(center.to_pnt()).Vertex())
        distance.Perform()
        if distance.Value() >= radius:
            return None
        return Vector(distance.PointOnShape1(1))

    return nearest


def _sphere_at(nearest, point, outward, chord):
    """The largest sphere tangent to the solid at `point`, as a diameter, or None.

    The shrinking ball: start at half the ray's chord, ask the kernel for the nearest
    boundary point to the center, and where something is nearer than the radius, shrink
    to the sphere through it. Distances are exact B-rep queries, so this stays a check
    on the solid rather than on a mesh, and it converges in a handful of steps because
    the tangency update jumps straight to the answer rather than bisecting toward it.

    None means the far contact was a graze rather than a wall. The contact normal comes
    free, as (q - c) / r, and it gets the same 0.3 floor the ray's exit filter uses,
    with the same meaning: a measurement has to leave through a surface facing back at
    it. Without this, a shallow depression reads as a thin section of whatever it is
    pressed into: the scraper's detent dimple measured 1.07mm sitting in a 2.3mm web,
    between two surfaces bounding the same air.
    """
    inward = -outward
    r = chord / 2
    w = None
    for _ in range(12):
        center = point + inward * r
        q = nearest(center, r - 1e-5)
        if q is None:
            break
        w = point - q
        if w.length < 1e-6:
            return None  # pinned at the tangent point, which is curvature, not a wall
        denom = 2 * w.dot(outward)
        if denom <= 1e-9:
            return None  # the contact is behind the tangent plane, nothing to measure
        grown = w.dot(w) / denom
        if grown >= r - 1e-6:
            break
        r = grown
    if w is not None and w.dot(w) / (2 * r * r) - 1 <= WALL_EXIT_COSINE:
        return None
    return 2 * r


def _wall_hits(intersector, axis, reach):
    from build123d import Vector
    from nanocct.BRepGProp import BRepGProp_Face
    from nanocct.Geom import Geom_Line
    from nanocct.GeomAdaptor import GeomAdaptor_Curve
    from nanocct.gp import gp_Pnt, gp_Vec

    # The same OCCT query as find_intersection_points, with one shape load per
    # part. Both consumers take a minimum, so no plane transform or sort per hit.
    line = Geom_Line(axis.wrapped)
    intersector.Init(GeomAdaptor_Curve(line, -PROBE, reach))
    hits = []
    spot, normal = gp_Pnt(), gp_Vec()
    while intersector.More():
        point = intersector.Pnt()
        face = intersector.Face()
        BRepGProp_Face(face).Normal(intersector.U(), intersector.V(), spot, normal)
        hits.append((Vector(point), _unit_normal(face, point, normal)))
        intersector.Next()
    return hits


@rule("min_wall")
def min_wall(shape, ctx, probe_shape=None):
    """The thinnest section in the solid: a ray cast, corrected by an inscribed sphere
    wherever the correction could change the verdict.

    The ray is exact on the flat parallel walls that make up most of a printed part,
    and an overestimate everywhere else: through a skewed wall it measures the slant,
    up to 1/0.3 of the true section at its own exit filter's floor. So any chord thin
    enough that the true section might still be under `min_wall` gets refined by
    `_sphere_at`, which measures the way a wall is actually thin, perpendicular to
    nothing in particular. The gate follows from the filter rather than being tuned: an
    accepted chord leaves within the 0.3 cosine floor, so a chord past `min_wall / 0.3`
    cannot be hiding a failing section, and the sphere is only paid for where it could
    matter. That also prices `min_wall = 0`, the card's way of saying "this rule cannot
    measure this part", at nothing.

    Two caveats survive the correction, and live on cards rather than in code:

    - A taper reads as a wall. Near the tip of a designed knife edge every section is
      short, sphere and chord alike. The gridfinity shelves' sockets measure 0.84mm
      where their 45 degree walls meet, and their cards allow 0.7 next to the sentence
      saying why.
    - A relief reads as a wall. Lettered parts use the original surfaces as probe
      origins and the engraved structure for intersections, so glyph flanks do not
      hide a thin floor or read as walls themselves.

    Probes sample faces, so a pinch nothing lands near is still missed. Treat a clean
    result as "no thin walls found", not as "no thin walls".
    """
    from build123d import Axis, TOLERANCE
    from nanocct.BRepIntCurveSurface import BRepIntCurveSurface_Inter
    from nanocct.Standard import Standard_ConstructionError

    if ctx.min_wall <= 0:
        return []
    thinnest, spot = None, None
    floor = ctx.min_wall * 0.01
    # Longer chords cannot trigger a warning or a sphere correction.
    reach_limit = ctx.min_wall / WALL_EXIT_COSINE
    nearest = None
    intersector = BRepIntCurveSurface_Inter()
    intersector.Load(shape.wrapped, TOLERANCE)
    for face in (probe_shape if probe_shape is not None else shape).faces():
        if _tooth(face, ctx) or _area(face) < ctx.sliver_area:
            continue  # a face this small has no wall to speak of, and a tooth's is gear()'s
        for point, normal in _probes(face):
            inward = -normal
            try:
                hits = _wall_hits(intersector, Axis(point + inward * PROBE, inward), reach_limit)
            except Standard_ConstructionError:
                continue  # the ray struck a cone's tip, which has no normal to judge it by
            # Only count a surface the ray leaves through: its outward normal points
            # along the way the ray is going. A hit facing back at the ray means the
            # ray had already left the material and struck something across a gap,
            # which is how a chamfer two corners away reads as a thin wall.
            reach = [
                (hit - point).length
                for hit, hit_normal in hits
                if (hit - point).dot(inward) > floor
                and hit_normal.dot(inward) > WALL_EXIT_COSINE
            ]
            if not reach:
                continue
            near = min(reach)
            if near * WALL_EXIT_COSINE < ctx.min_wall:
                # The sphere starts from the first boundary crossing rather than from
                # the accepted chord, because half of that is guaranteed to sit inside
                # the material, and the shrink only ever moves down from there.
                first = min(
                    ahead
                    for hit, _ in hits
                    if (ahead := (hit - point).dot(inward)) > floor
                )
                if nearest is None:
                    nearest = _wall_query(shape)
                section = _sphere_at(nearest, point, normal, first)
                if section is not None and floor < section < near:
                    near = section
            if thinnest is None or near < thinnest:
                thinnest, spot = near, point
    # Slack, because a card declaring the value it measured should not then fail on the
    # last bit of a float. One percent rather than a micron: the same solid measures
    # 0.500 against one OCCT build and 0.498 against another, and a threshold tight
    # enough to see that turns a card into a claim about which machine wrote it. A card
    # can also set `min_wall = 0` to say the rule cannot measure this part at all, which
    # is honest for anything whose thinnest apparent section is not a wall.
    if thinnest is None or thinnest >= ctx.min_wall * 0.99 - 1e-3:
        return []
    return [
        Finding(
            "min_wall",
            WARN,
            f"{thinnest:.2f}mm section, under the {ctx.min_wall:.2f}mm this printer "
            f"lays down reliably",
            value=round(thinnest, 3),
            where=tuple(round(v, 2) for v in spot),
        )
    ]
