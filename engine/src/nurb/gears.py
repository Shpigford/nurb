"""Gears a printer can make: involute teeth, the right play, and tooth counts that fit.

A gear tooth is the one shape an agent cannot eyeball. Trapezoid teeth look like gears
in a render, mesh in a screenshot, and grind the first time they turn, because only an
involute flank keeps the contact rolling at one ratio. The maths is fixed and short, so
it is generated here instead of re-derived in every part file.

Every gear sits on the bed: its axis is Z, its bottom face at z=0, and tooth 0 points
along +X. A ring gear's tooth *space* is at +X, and a rack's tooth 0 sits on X=0 with
its pitch line on Y=0 and its teeth pointing +Y. Those conventions are what let
`mesh_angle` and `Planetary` pose gears so their teeth interleave.

Play is printed in, never assumed. `backlash` is the total play between two gears
along the pitch circle, and each gear thins its teeth by half of it, so two gears made
with the same value mesh with exactly that much. 0.2 mm suits a 0.4 mm nozzle; less
binds on a printer that lays a flank a tenth fat.
"""

import contextvars
import math
from dataclasses import dataclass

from build123d import (
    Axis,
    Cylinder,
    Edge,
    Face,
    GeomType,
    Polyline,
    Pos,
    Rot,
    Solid,
    Vector,
    Wire,
    extrude,
    loft,
)

# The tooth faces made during a build, which the build carries to the checks. A tooth
# is thin at the tip and tilted at the bed on purpose, and the rules that judge faces
# would otherwise report every gear dozens of times over.
TEETH = contextvars.ContextVar("nurb_teeth", default=None)


class Teeth(frozenset):
    """Tooth faces carried on a built part. Copying a part copies its attributes, and
    OCCT's face handles cannot be copied, so a copy shares the set: it never changes."""

    def __copy__(self):
        return self

    def __deepcopy__(self, memo):
        return self


def _mark(faces):
    seen = TEETH.get()
    if seen is not None:
        seen.update(f.wrapped.TShape() for f in faces)


def _caps(face):
    """True for the flat top and bottom of a gear, which are ordinary faces."""
    return face.geom_type == GeomType.PLANE and abs(face.normal_at().Z) > 0.999


# Points along one involute flank. Eight chords keep the sag under a hundredth of a
# millimetre at the modules a printer can make, which is below what a nozzle draws.
_FLANK = 8


def _inv(a):
    return math.tan(a) - a


def _check(teeth, module, thickness):
    if int(teeth) != teeth or teeth < 6:
        raise ValueError(f"a gear needs a whole number of teeth, 6 or more, not {teeth}")
    if module < 0.8:
        raise ValueError(
            f"module {module} makes teeth a 0.4mm nozzle cannot draw: use 0.8 or more, "
            "and 1.25 or more for anything that carries load"
        )
    if thickness <= 0:
        raise ValueError(f"thickness must be positive, not {thickness}")


def _root(module, backlash):
    """How deep a tooth space runs below the pitch circle.

    A standard root clears the mating tip by a quarter module. A gear made with the play
    of a print-in-place set clears it by as much again as it clears a flank, or a
    module 1 set would print fused at the tips however wide its flanks stood apart.
    """
    return module + max(0.25 * module, 0.4 * backlash)


def pitch_radius(teeth, module):
    """Where two gears roll on each other: module times teeth over two, in mm."""
    return module * teeth / 2


def center_distance(a_teeth, b_teeth, module, inside=False):
    """How far apart two meshing gears' axes sit. `inside` for a gear inside a ring."""
    return module * (abs(b_teeth - a_teeth) if inside else a_teeth + b_teeth) / 2


def _outline(teeth, module, addendum, dedendum, backlash, pressure_angle):
    """The closed outline of an external involute gear, tooth 0 centred on +X."""
    r = module * teeth / 2
    alpha = math.radians(pressure_angle)
    rb = r * math.cos(alpha)
    ra, rf = r + addendum, max(r - dedendum, 0.5)
    # Half the tooth's angular width on the pitch circle, thinned by half the play.
    half = math.pi / (2 * teeth) - backlash / (4 * r)

    def flank_angle(rho):
        rho = max(rho, rb)
        return half + _inv(alpha) - _inv(math.acos(rb / rho))

    # The tip narrows to a point on small gears; stop the flank where it is still a
    # tenth of a module across each side, which is what keeps a tip a nozzle can draw.
    while ra > max(rb, rf) and flank_angle(ra) * ra < 0.1 * module:
        ra -= 0.02 * module
    start = max(rb, rf)
    radii = [start + (ra - start) * i / _FLANK for i in range(_FLANK + 1)]
    flank = [(rho, flank_angle(rho)) for rho in radii]
    foot = flank_angle(rb)  # below the base circle the flank runs radially to the root

    def at(rho, a):
        return Vector(rho * math.cos(a), rho * math.sin(a))

    # One spline per flank and true arcs at the tip and root: a polyline of the same
    # accuracy gives every tooth four times the faces, and faces are what a boolean pays.
    pitch = 2 * math.pi / teeth
    edges = []
    for k in range(teeth):
        c = k * pitch
        if rf < rb:
            edges.append(Edge.make_line(at(rf, c - foot), at(rb, c - foot)))
        edges.append(Edge.make_spline([at(rho, c - a) for rho, a in flank]))
        tip = flank[-1][1]
        edges.append(Edge.make_three_point_arc(at(ra, c - tip), at(ra, c), at(ra, c + tip)))
        edges.append(Edge.make_spline([at(rho, c + a) for rho, a in reversed(flank)]))
        if rf < rb:
            edges.append(Edge.make_line(at(rb, c + foot), at(rf, c + foot)))
        root = foot if rf < rb else flank[0][1]
        edges.append(Edge.make_three_point_arc(at(rf, c + root), at(rf, c + pitch / 2), at(rf, c + pitch - root)))
    return Face(Wire(edges))


def _extrude(face, thickness, helix, r, herringbone):
    """The outline as a prism, twisted for a helix, folded back at mid-height for a herringbone."""
    if not helix:
        return extrude(face, thickness, dir=(0, 0, 1))
    # The degrees a tooth turns per mm of height, at helix angle `helix` on the pitch circle.
    per_mm = math.degrees(math.tan(math.radians(helix)) / r)
    if not herringbone:
        return Solid.extrude_linear_with_rotation(face, (0, 0, 0), (0, 0, thickness), per_mm * thickness)
    # A herringbone is lofted through rotated copies of the outline rather than built as
    # two twisted halves and united: the union at mid-height costs seconds a save. A
    # ruled loft carries each point along a chord instead of an arc, so the sections are
    # spaced to keep that chord within 0.05mm of the arc at the tip, an eighth of a
    # nozzle, and the error only ever takes material off a flank, which adds play and
    # never binds. Fewer sections are fewer faces, and faces are what a check pays for.
    tip = max(Vector(v).length for v in face.vertices())
    step = math.degrees(2 * math.acos(1 - 0.05 / tip))
    half = thickness / 2
    n = max(1, math.ceil(abs(per_mm * half) / step))
    zs = [half * i / n for i in range(n + 1)]
    sections = [Pos(0, 0, z) * face.rotate(Axis.Z, per_mm * z) for z in zs]
    sections += [Pos(0, 0, thickness - z) * face.rotate(Axis.Z, per_mm * z) for z in reversed(zs[:-1])]
    return loft(sections, ruled=True)


def gear(
    teeth,
    module=1.5,
    thickness=8.0,
    helix=0.0,
    herringbone=False,
    bore=0.0,
    backlash=0.2,
    pressure_angle=20.0,
):
    """An involute gear on the bed, axis Z, tooth 0 along +X.

    `helix` is the tooth angle in degrees: two gears meshing outside each other take
    opposite signs, a gear inside a ring takes the ring's sign. `herringbone` turns the
    helix back at mid-height, which cancels the thrust that walks a helical gear off its
    shaft and lets the teeth centre themselves. `bore` is a plain round hole; key it
    yourself (a D-flat) when the gear has to carry torque on its shaft.
    """
    _check(teeth, module, thickness)
    r = pitch_radius(teeth, module)
    root = _root(module, backlash)
    outline = _outline(teeth, module, module, root, backlash, pressure_angle)
    body = _extrude(outline, thickness, helix, r, herringbone)
    _mark(f for f in body.faces() if not _caps(f))
    if bore:
        if bore / 2 > r - root - 1.0:
            raise ValueError(
                f"a {bore}mm bore leaves less than 1mm under the teeth of a {teeth}-tooth "
                f"module {module} gear; use more teeth, a larger module, or a smaller bore"
            )
        body = body - Pos(0, 0, thickness / 2) * Cylinder(bore / 2, thickness * 2)
    return body


def ring_gear(
    teeth,
    module=1.5,
    thickness=8.0,
    rim=3.0,
    helix=0.0,
    herringbone=False,
    backlash=0.2,
    pressure_angle=20.0,
):
    """An internal gear, the ring a planetary set turns inside, axis Z, a tooth space on +X.

    `rim` is the wall outside the tooth roots. Its outside is a plain cylinder, so cut
    it into whatever housing holds it, or join it to one.
    """
    _check(teeth, module, thickness)
    r = pitch_radius(teeth, module)
    # The space between a ring's teeth is an external tooth turned inside out: as deep
    # as the mating gear's root (so its tip clears) and widened, not thinned, by the play.
    root = _root(module, backlash)
    # A ring's teeth stop at its base circle: inward of it a flank has no involute, and
    # on a ring under about 34 teeth that straight stub strikes the planet tips.
    tip = min(module, r * (1 - math.cos(math.radians(pressure_angle))))
    cut = _outline(teeth, module, root, tip, -backlash, pressure_angle)
    outer = r + root + rim
    ring = Pos(0, 0, thickness / 2) * Cylinder(outer, thickness)
    teeth = _extrude(cut, thickness, helix, r, herringbone)
    _mark(f for f in teeth.faces() if not _caps(f))
    return ring - teeth


def rack(teeth, module=1.5, thickness=8.0, height=6.0, backlash=0.2, pressure_angle=20.0):
    """A straight gear: teeth along +X from X=0, pitch line on Y=0, teeth pointing +Y.

    `height` is the solid bar under the tooth roots. A pinion turning by `a` degrees
    moves its rack `math.radians(a) * pitch_radius(pinion_teeth, module)` mm.
    """
    if int(teeth) != teeth or teeth < 1:
        raise ValueError(f"a rack needs a whole number of teeth, not {teeth}")
    _check(6, module, thickness)
    p = math.pi * module
    tan = math.tan(math.radians(pressure_angle))
    top, root = module, -_root(module, backlash)
    half = p / 4 - backlash / 4
    pts = [(-p / 2, root)]
    for k in range(teeth):
        c = k * p
        pts += [(c - half + root * tan, root), (c - half + top * tan, top), (c + half - top * tan, top), (c + half - root * tan, root)]
    pts += [(teeth * p - p / 2, root), (teeth * p - p / 2, root - height), (-p / 2, root - height)]
    bar = extrude(Face(Polyline(*pts, close=True)), thickness, dir=(0, 0, 1))
    _mark(f for f in bar.faces() if not _caps(f) and f.center().Y > root - 1e-6)
    return bar


def mesh_angle(driver_teeth, driven_teeth, turn=0.0, toward=0.0):
    """The angle to rotate a driven gear so its teeth fall between the driver's.

    The driver sits at the origin turned by `turn` degrees; the driven gear sits at
    `center_distance` in the direction `toward` degrees. Rotate the driven gear by the
    answer about its own axis before moving it there. Because the answer follows `turn`
    at the gear ratio, an assembly that turns the driver by a slider and poses the
    driven gear with this turns the whole train in mesh.
    """
    return toward + 180 - 180 / driven_teeth - driver_teeth / driven_teeth * (turn - toward)


@dataclass(frozen=True)
class Planetary:
    """A planetary set with the ring held still, the sun in and the carrier out.

    Made by `planetary()`, which refuses the counts that cannot assemble. `poses(turn)`
    says where everything is when the sun has turned `turn` degrees, so one slider on an
    assembly turns the whole set in mesh.
    """

    sun: int
    planet: int
    ring: int
    count: int
    module: float

    @property
    def orbit(self):
        """The radius the planets' axes ride on, in mm."""
        return self.module * (self.sun + self.planet) / 2

    @property
    def ratio(self):
        """Sun turns per carrier turn."""
        return 1 + self.ring / self.sun

    @property
    def ring_phase(self):
        """The ring's rotation, in degrees, that lets the planets drop into its teeth."""
        # A planet with an even tooth count points a gap at the ring where an odd one
        # points a tooth, and the ring's space has to meet a tooth.
        return 0.0 if self.planet % 2 else 180.0 / self.ring

    def carrier(self, turn=0.0):
        """The carrier's angle in degrees when the sun has turned `turn`."""
        return turn / self.ratio

    def poses(self, turn=0.0):
        """(sun, planets, carrier, ring) placements with the sun turned `turn` degrees.

        Each is a build123d Location to multiply a gear by: `sun * use("sun")`, and one
        per planet. Planets are posed from where they sit on the carrier.
        """
        c = self.carrier(turn)
        planets = []
        for i in range(self.count):
            at = c + 360 * i / self.count
            x, y = self.orbit * math.cos(math.radians(at)), self.orbit * math.sin(math.radians(at))
            spin = mesh_angle(self.sun, self.planet, turn, at)
            planets.append(Pos(x, y, 0) * Rot(0, 0, spin))
        return Rot(0, 0, turn), planets, Rot(0, 0, c), Rot(0, 0, self.ring_phase)


def planetary(sun, planet, count=3, module=1.5, ring=None):
    """A planetary set's tooth counts, checked: the ring, the spacing and the planets' room.

    The ring defaults to `sun + 2 * planet`, the only ring the planets reach. Three
    planets is the usual count: the load shares between them, and three points
    centre the sun without a bearing.
    """
    ring = sun + 2 * planet if ring is None else ring
    for name, n in (("sun", sun), ("planet", planet)):
        _check(n, module, 1)
    if ring != sun + 2 * planet:
        raise ValueError(
            f"a {ring}-tooth ring does not reach planets of {planet} teeth around a "
            f"{sun}-tooth sun: the ring has to be sun + 2 x planet = {sun + 2 * planet}"
        )
    if (sun + ring) % count:
        near = [n for n in range(2, 7) if (sun + ring) % n == 0]
        raise ValueError(
            f"{count} planets cannot be spaced evenly with sun {sun} and ring {ring}: "
            f"sun + ring ({sun + ring}) has to divide by the planet count. "
            + (f"These counts would: {', '.join(map(str, near))}" if near else "Change the sun by one tooth")
        )
    set_ = Planetary(sun, planet, ring, count, module)
    gap = 2 * set_.orbit * math.sin(math.pi / count) - 2 * (pitch_radius(planet, module) + module)
    if gap < 1.0:
        raise ValueError(
            f"{count} planets of {planet} teeth crowd each other on the carrier "
            f"({gap:.1f}mm between tips, 1mm needed): use fewer planets or a larger sun"
        )
    return set_
