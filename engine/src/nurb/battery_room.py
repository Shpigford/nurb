"""The place a battery has in a case, measured on the real shapes: room to swell, no screw that could reach it, and nothing
sharp of a board against it. That something holds it on every side is `held`'s to say, and that it comes out again `buildable`'s.

Only what sits in a soft bag needs this: a lithium battery that is flat. Cells in a metal can and holders don't grow.
"""

import numpy as np

SWELLS = 0.2  # of its thickness, from new to old. No maker's number yet, so the larger of two that were proposed: docs/electronics/BATTERIES.md
SCREW = 3.0  # mm that the next screw in the box may be longer
SHARP = 1.0  # mm to a board, whose solder points and cut wires stand out
OVER = 1.0  # mm3 that two of them share and that still is only rounding
SOFT = ("foam", "felt", "tape")


def findings(shape, pieces=None):
    from . import held
    from .checks import FAIL, Finding

    record = getattr(getattr(shape, "_nurb_scene", None), "circuit", None)
    packs = {device["piece"]: device for device in record["devices"].values() if device.get("battery", {}).get("kind") == "lithium" and "piece" in device} if record else {}
    if not packs:
        return []
    boards = {device["piece"] for device in record["devices"].values() if "piece" in device and device["piece"] not in packs}
    out = []
    pieces = held._pieces(shape) if pieces is None else pieces
    if lost := packs.keys() - {piece.place for piece in pieces if not piece.solid.is_empty()}:
        plain = f"nurb couldn't measure the place of the {packs[min(lost)]['name']}"
        out.append(Finding("battery_room", FAIL, f"{plain}. Give it its true_shape(), and build again", plain=plain))
    for pack in (piece for piece in pieces if piece.place in packs and not piece.solid.is_empty()):
        around = [piece for piece in pieces if piece is not pack and not piece.place.startswith("shown") and not any(word in piece.name.lower() for word in SOFT)]
        where = tuple(round(float(v), 1) for v in pack.box.mean(axis=0))
        thin, thick, least = _thin(pack)
        if (room := _room(pack, thin, least / thick, around)) is not None:
            plain = f"The battery has no room to swell. It gets a little thicker with the years, and then it is pressed against the {room}"
            out.append(Finding("battery_room", FAIL, f"{plain}. Leave {least:.1f} mm free across its {thick:.1f} mm, beside what it has now, and let only its narrow sides be held tight", where=where, plain=plain))
        for piece in around:
            if piece.kind == "holds" and "screw" in piece.name.lower() and _reaches(piece, pack):
                plain = "A screw comes too close to the battery, and a slightly longer one could go into it"
                out.append(Finding("battery_screw", FAIL, f"{plain}. Move the screw or the battery, so that it stays {SHARP:g} mm away from it even when it is {SCREW:g} mm longer", where=where, plain=plain))
                break
        for piece in around:
            if piece.place in boards and held._gap(pack, piece, SHARP) < SHARP:
                plain = f"The {held._short(piece.name)} touches the battery, and its solder points are sharp"
                out.append(Finding("battery_sharp", FAIL, f"{plain}. Put a printed wall between the two, or leave {SHARP:g} mm", where=where, plain=plain))
                break
    return out


def _thin(pack):
    """(the way it is flat, how thick it is there, how much room that takes)."""
    points = np.asarray(pack.solid.to_mesh().vert_properties, dtype=float)[:, :3]
    _, _, ways = np.linalg.svd(points - points.mean(axis=0), full_matrices=False)
    way = min(ways, key=lambda v: np.ptp(points @ v))
    thick = float(np.ptp(points @ way))
    return way, thick, max(thick * SWELLS, 0.3)


def _room(pack, way, grown, around):
    """What it is pressed against once it has grown, wherever it lies in its place, or None when it still fits."""
    middle = pack.box.mean(axis=0)
    wider = np.eye(3) + grown * np.outer(way, way)
    thick, tight = float(np.ptp(pack.solid.to_mesh().vert_properties[:, :3] @ way)), []
    for off in np.linspace(-0.5, 0.5, 5):
        at = np.column_stack([wider, middle - wider @ middle + way * off * grown * thick])
        big = pack.solid.transform(at)
        now = [((big ^ piece.solid).volume() - (pack.solid ^ piece.solid).volume(), piece) for piece in around if piece.kind != "holds"]
        much, piece = max(now, key=lambda row: row[0], default=(0, None))
        if much <= OVER:
            return None
        tight.append((much, piece.name or "case"))
    return min(tight)[1].replace("_", " ").lower()


def _reaches(screw, pack):
    """Would it come closer than SHARP to the battery if it were SCREW mm longer?"""
    import manifold3d

    points = np.asarray(screw.solid.to_mesh().vert_properties, dtype=float)[:, :3]
    middle = points.mean(axis=0)
    _, _, ways = np.linalg.svd(points - middle, full_matrices=False)
    line = ways[0] * SCREW
    longer = manifold3d.Manifold.batch_hull([screw.solid, screw.solid.translate(line), screw.solid.translate(-line)])
    return longer.min_gap(pack.solid, SHARP) < SHARP
