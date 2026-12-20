"""A captured M3 nut fed from the edge after printing. Local +Z is the screw axis."""

import math

from build123d import Box, Cylinder, Polygon, Pos, extrude

from .holes import DEPTH_SLACK, FASTENERS, LEAD, NUT_SLACK, _SEATED, _local_up, _stepped, nut_hexagon

FLOOR = 2.0
NUT = FASTENERS["M3"]
HEIGHT = NUT["nut_height"] + DEPTH_SLACK
WIDTH = NUT["nut_flats"] + NUT_SLACK
MID = FLOOR + HEIGHT / 2


def cutter(spec, depth, reach, up):
    if spec["size"] != "M3" or up[2] < 0.99999:
        raise ValueError("Use a side entry for an M3 nut with the screw pointing straight up from the bed.")
    if not math.isfinite(reach) or reach < 4 or not math.isfinite(depth) or depth < 8:
        raise ValueError("An M3 side entry needs at least 4mm to the edge and 8mm of depth for the floor, nut and roof.")
    spec.update(method="side", reach=reach, cover=FLOOR)
    # Run the flats to the edges of the first bridge. Clipping that bridge
    # to a regular M3 hex leaves two 0.1 mm slivers beside the screw.
    x, y, tip = WIDTH / 2, NUT["clearance"] / 2, WIDTH / math.sqrt(3)
    section = Polygon((-x, -y), (0, -tip), (x, -y), (x, y), (0, tip), (-x, y), align=None)
    stepped = _stepped(section, NUT["clearance"], HEIGHT, depth - FLOOR, 1.0)
    # Trim the normal mouth overrun so it does not cut into the floor.
    lip = Pos(0, 0, -LEAD) * extrude(section, LEAD)
    slot = Pos(0, -(reach + LEAD) / 2, MID) * Box(WIDTH, reach + LEAD, HEIGHT)
    bore = Pos(0, 0, -LEAD) * Cylinder(NUT["clearance"] / 2, FLOOR + LEAD, align=_SEATED)
    return Pos(0, 0, FLOOR) * (stepped - lip) + slot + bore


def findings(shape, placed):
    from .checks import FAIL, Finding, inside

    for spec, at in placed:
        if spec.get("method") != "side" or spec["kind"] != "nut":
            continue
        # Test the final body, including obstructions added after the pocket was cut.
        center = at * Pos(0, 0, MID)
        reach = shape.bounding_box().size.length
        path = center * Pos(0, -reach / 2, 0) * Box(NUT["nut_flats"], reach, NUT["nut_height"])
        stop = center * Pos(0, 0, -NUT["nut_height"] / 2) * extrude(nut_hexagon("M3", 0), NUT["nut_height"])
        # Leave room for a socket head and a straight approach from below.
        access = at * Pos(0, 0, -reach / 2) * Cylinder(NUT["head_dia"] / 2, reach)
        shaft = at * Pos(0, 0, FLOOR / 2) * Cylinder(1.5, FLOOR)
        if _local_up(at)[2] < 0.99999:
            message = "Print the side-loading nut pocket with the screw pointing up from the bed."
        elif (shape & (path + stop)).volume > 1e-6:
            message = "The nut cannot slide in. Extend the slot to an open edge or clear the path in front of it."
        elif (shape & (access + shaft)).volume > 1e-6:
            message = "The screw head cannot reach the nut. Clear a straight approach from below."
        elif not all(inside(at * Pos(*point) * Box(1, 1, 1), shape) > .99 for point in (
            (-WIDTH / 2 - .5, 0, MID), (WIDTH / 2 + .5, 0, MID), (0, WIDTH / math.sqrt(3) + .5, MID),
            (2.3, 0, FLOOR - .5), (2.3, 0, FLOOR + HEIGHT + 2.5),
        )):
            message = "The M3 nut needs more plastic around it. Move it inward or thicken the part around the slot."
        else:
            continue
        yield Finding("nut_slot", FAIL, message, where=tuple(center.position))
