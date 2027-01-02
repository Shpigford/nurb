"""Printed threads: a matched outside and inside pair, for M8 and up and for containers.

A thread printed with the axis upright has two surfaces that hang over air: the underside
of each ridge on the outside piece, and the roof of each groove on the inside one. The
ISO 60 degree form puts both at 60 degrees from upright, which sags. This one has 45
degree flanks and flat crests and roots, a trapezoid, so every surface prints without
support and every crest is wider than a smear.

The two pieces share one profile. The inside is the outside moved out radially by half
the clearance, so the gap is the same all the way round the helix, crests and roots
included, and no ridge on either piece is thinner than the other's.

The ends are where a thread fails first. A ridge cut off by an end face, or by a chamfer
across it, thins over most of a turn to a knife edge that prints as a sliver and
catches. So each ridge stops short of the ends with a square face at its full profile,
the blunt start a bottle cap has, and the outside's chamfer is on its core alone, above
where the ridge ends. Nothing here is a cone through a ridge, which is also what keeps
clear of the kernel rule about a runout cone fusing with a tip cone.
"""

import contextvars
import copy
import functools
import math

from build123d import Align, Axis, Cylinder, Face, Helix, Polyline, Pos, SweepFrame, Wire, revolve, sweep

from .holes import LEAD
from .registry import reject

_SEATED = (Align.CENTER, Align.CENTER, Align.MIN)

# Below this a printed thread is the doctrine's "slivers arranged in a helix".
SMALLEST = 8.0
# Crest and root flats are each a fifth of the pitch, so under 1.5 they print under 0.3mm.
FINEST = 1.5
# A thread is a moving pair, and the doctrine's floor for one is 0.3 on the opening.
TIGHTEST = 0.3
CLEARANCE = 0.4
# How far each ridge sinks into its core, so the two never share a cylinder (the kernel
# rule about two faces on one surface).
SINK = 0.1

# Every thread() a build called, as (diameter, pitch), so instructions can say what screws onto what.
THREADS = contextvars.ContextVar("nurb_threads", default=None)


def thread_pitch(diameter):
    """A coarse pitch for a printed pair: 2mm up to M20, then a tenth of the diameter, to 4mm."""
    return max(2.0, min(4.0, round(diameter / 10 * 2) / 2))


def thread_depth(pitch):
    """How far a ridge stands off its core: 0.3 of the pitch, which leaves a fifth of the
    pitch for each flat once both 45 degree flanks are in."""
    return 0.3 * pitch


def thread(diameter, length, pitch=None, clearance=CLEARANCE):
    """A matched outside and inside thread, upright on z, as `(outside, inside)`.

    `outside` is a threaded rod from z=0 to z=`length`, `diameter` across its crests and
    chamfered at the top. Union it onto a part: a bolt's head, a jar's shoulder, a knob's
    hub. For a jar's neck, cut the bore out of it.

    `inside` is a cutter: subtract it to make the threaded hole the outside screws into.
    Its mouth is at z=0 and it runs 1mm past both ends, so it cuts through a nut `length`
    thick; in a lid, leave 1mm more above the thread. Turn it to face where the hole
    opens, `Pos(0, 0, top) * Rot(180, 0, 0) * inside` for a lid's open side on top.

    Each ridge starts and stops square at full height, a pitch or less in from each end,
    so neither piece has a feathered first turn. That costs about two pitches of
    engagement, so `length` is at least three pitches and a little more.

    `pitch` is the rise per turn: 2mm up to 20mm across, a tenth of the diameter above,
    and 4mm from 40mm, a jar's. `clearance` is the extra across the inside over the
    outside, 0.4mm by default; a print says whether it runs smooth, and `fit_steps`
    makes that print. The outside does not depend on it, so one plug tries every step.
    Make both pieces in one call and take the half each part needs: `rod, _ = thread(...)`.
    """
    pitch = thread_pitch(diameter) if pitch is None else float(pitch)
    if diameter < SMALLEST:
        reject(
            f"a printed thread under M8 strips: its crests print as smears. Under {SMALLEST:g}mm, "
            'cut a hole for a nut or a heat-set insert instead, hole(size, depth, kind="nut")',
            param="diameter",
        )
    if pitch < FINEST:
        reject(f"a {pitch:g}mm pitch leaves crests under 0.3mm, which print as smears: use {FINEST:g}mm or more", param="pitch")
    h = thread_depth(pitch)
    if diameter / 2 - 2 * h < 1:
        coarsest = math.floor((diameter / 2 - 1) / 0.6 * 2) / 2
        reject(f"a {pitch:g}mm pitch leaves no core in a {diameter:g}mm thread: use {coarsest:g}mm or less", param="pitch")
    if clearance < TIGHTEST:
        reject(
            f"a thread is a moving fit, and under {TIGHTEST:g}mm it binds on the next printer: "
            f"use {TIGHTEST:g} or more",
            param="clearance",
        )
    if clearance > h:
        reject(
            f"{clearance:g}mm of clearance leaves the {pitch:g}mm pitch's ridges overlapping by "
            f"{h - clearance / 2:.2f}mm, which slips: raise the pitch to {math.ceil(clearance / 0.3 * 2) / 2:g} or lower the clearance",
            param="clearance",
        )
    if length < 3 * pitch + 0.4:
        least = 3 * pitch + 0.4
        reject(f"{length:g}mm leaves under a turn of a {pitch:g}mm pitch once both ends start square: make it {least:g} or more", param="length")
    # Copies down to the surfaces, so moving one in place cannot move the one the next call gets, and a jar drawn beside
    # its lid is not taken for the lid (see changed.py).
    outside = copy.deepcopy(_outside(float(diameter), float(length), pitch))
    inside = copy.deepcopy(_inside(float(diameter), float(length), pitch, float(clearance)))
    _mark(outside, inside)
    held = THREADS.get()
    if held is not None:
        held.add((float(diameter), float(pitch)))
    return outside, inside


@functools.lru_cache(maxsize=16)
def _outside(diameter, length, pitch):
    h = thread_depth(pitch)
    r1 = diameter / 2 - h
    core = revolve(_section([(0, 0), (r1, 0), (r1, length - h), (r1 - h, length), (0, length)]), Axis.Z)
    # The ridge starts a pitch up and stops short of the chamfer, square at both ends.
    return core + _ridge(r1, h, pitch, pitch, length - h - _reach(pitch), 1)


@functools.lru_cache(maxsize=16)
def _inside(diameter, length, pitch, clearance):
    h = thread_depth(pitch)
    wall = diameter / 2 + clearance / 2
    # Half a pitch round from the outside's ridge, hanging from the bore wall, and as far
    # in from each end as leaves 0.3mm of plain bore at the mouth.
    first = pitch / 2
    while first - _reach(pitch) < 0.3 - 1e-9:
        first += pitch
    bore = Pos(0, 0, -LEAD) * Cylinder(wall, length + 2 * LEAD, align=_SEATED)
    return bore - _ridge(wall, h, pitch, first, length - 0.3 - _reach(pitch), -1)


def _reach(pitch):
    """How far a ridge spreads along the axis from its centre line, where it meets its wall."""
    return 0.4 * pitch + SINK


def _section(corners):
    return Face(Wire(Polyline(*[(x, 0, z) for x, z in corners], close=True).edges()))


def _ridge(base, h, pitch, z0, z1, out):
    """The trapezoid swept up a helix from z0 to z1, standing `out` (+1 outward, -1 inward)
    off a wall at radius `base` and sunk SINK into it. Its ends are the profile itself, cut
    square, so the first turn starts at full height."""
    half = 0.1 * pitch  # the crest is a fifth of the pitch, and so is the root
    corners = [(-SINK, -(half + h + SINK)), (h, -half), (h, half), (-SINK, half + h + SINK)]
    section = _section([(base + out * x, z) for x, z in corners])
    return Pos(0, 0, z0) * sweep(section, path=Helix(pitch, z1 - z0, base), frame=SweepFrame.FRENET)


def _mark(*shapes):
    """A ridge is a tooth wound round a helix, thin at its crest on purpose, so its faces
    are carried to the checks the way a gear's are."""
    from .gears import _mark as mark

    for shape in shapes:
        mark(shape.faces())
