"""What an agent points at on the person's stage while it checks a part.

The agent sends a sentence and a place: a spot, a piece, a cut, a position of something
that moves, or a camera view. It is held against the build on screen first, so a pointer
is never off the part and a hinge is only shown where its swing was checked. Nothing is
stored: it goes to the pages that are open, and they put the view back when the turn ends.
"""

import collections
import io
import json
import math

import numpy as np

from . import db, labels
from .motion import _turned

# A spot this far off the surface is a wrong coordinate and not a rounded one.
OFF = 3.0
AXES = "xyz"
# From the front right, above: how a part is looked at when nothing says better.
DEFAULT = (0.6, -1.0, 0.7)
FROM = {"x": (1.0, -0.35, 0.45), "y": (0.35, -1.0, 0.45), "z": (0.2, -0.6, 1.0)}

# {id: what to show}, for the change bus to pick up. The newest few.
SENT = collections.OrderedDict()


class Refused(ValueError):
    """Something that cannot be shown, in words the agent can act on."""


def _meshes(run, track=None, frame=0):
    """[(node name, triangles, whether it moves)] of everything the build draws, where the track puts it."""
    import trimesh

    scene = trimesh.load(io.BytesIO(run["glb"]), file_type="glb", force="scene")
    out = []
    for node in scene.graph.nodes_geometry:
        matrix, name = scene.graph[node]
        mesh = scene.geometry[name].copy()
        mesh.apply_transform(matrix)
        triangles = np.asarray(mesh.triangles, dtype=float)
        at = _moving(track, node, mesh.metadata) if track and len(triangles) else None
        if at is not None:
            triangles = _posed(track, frame, at, triangles.reshape(-1, 3)).reshape(-1, 3, 3)
        out.append((node, triangles, at is not None))
    return out


def _moving(track, node, told):
    """Which of the things the track moves this mesh is, or None when it stands still."""
    if track.get("bodies"):
        body = told.get("body", node.split("-")[1] if node.startswith("body-") else None)
        own, moved = (int(body) if body is not None else None), track["bodies"]
    else:
        own, moved = (int(node.rsplit("@", 1)[1]) if node.count("@") >= 2 else None), track["pieces"]
    return moved.index(own) if own in moved else None


def _track(tracks, asked):
    if not tracks:
        raise Refused("Nothing on this part was checked while moving, so there is no position to show. Leave motion out.")
    names = [track["name"] for track in tracks]
    if "name" not in asked and len(tracks) > 1:
        raise Refused(f"Say which one moves with motion.name: {', '.join(names)}.")
    if asked.get("name", names[0]) not in names:
        raise Refused(f"Nothing called {asked['name']} moves here. What moves: {', '.join(names)}.")
    index = names.index(asked.get("name", names[0]))
    positions = tracks[index]["positions"]
    lo, hi = positions[0], positions[-1]
    if not lo - 0.5 <= asked["position"] <= hi + 0.5:
        ends = " It stops there because the pieces run into each other." if "overlap" in (tracks[index]["states"][0], tracks[index]["states"][-1]) else ""
        raise Refused(f"{names[index]} was checked from {lo:g} to {hi:g}, so {asked['position']:g} cannot be shown.{ends}")
    return index, min(range(len(positions)), key=lambda i: abs(positions[i] - asked["position"]))


def _posed(track, frame, index, points):
    if "axis" in track:
        return _turned(points, track["origin"], track["axis"], track["positions"][frame] - track["at"])
    matrix = np.reshape(track["matrices"][index][frame], (3, 4))
    return points @ matrix[:, :3].T + matrix[:, 3]


def _said(track, frame):
    """What the check found at this position."""
    state, at = track["states"][frame], track["positions"][frame]
    kind = {"overlap": "jam", "catch": "catch"}.get(state)
    marks = [m for m in track.get("marks") or [] if m["kind"] == kind]
    mark = min(marks, key=lambda m: abs(m["at"] - at)) if marks else None
    words = {
        "overlap": "the pieces run into each other",
        "catch": f"the pieces push past each other{f' by {mark['depth']:g} mm' if mark and mark.get('depth') else ''}",
        "contact": "the pieces rest on each other", "touch": "the pieces touch", "near": "the pieces are close enough to rub",
        "joint": "moves freely", "clear": "clear",
    }[state]
    return f"{track['name']} at {at:g}: {words}", mark


def resolve(run, asked):
    """(what the page draws, what the build found there), or Refused."""
    if not any(key in asked for key in ("at", "piece", "cut", "motion", "from")):
        raise Refused("Say where to look: at, piece, cut, motion or from.")
    # JSON readers let infinity in, and a camera there shows nothing.
    given = [*asked.get("at", []), *asked.get("from", []), asked.get("across", 1), (asked.get("cut") or {}).get("position", 0), (asked.get("motion") or {}).get("position", 0)]
    if not all(abs(v) < 1e6 for v in given):
        raise Refused("Every number has to be a real size or place, in millimeters.")
    tracks = json.loads(run["stats"] or "{}").get("_motion") or []
    measured = []

    motion = mark = track = None
    frame = 0
    if "motion" in asked:
        index, frame = _track(tracks, asked["motion"])
        track = tracks[index]
        said, mark = _said(track, frame)
        measured.append(said)
        motion = {"track": index, "frame": frame}

    # All of it where it stands in what is shown, a lid swung over included.
    meshes = _meshes(run, track, frame)
    corners = np.concatenate([t.reshape(-1, 3) for name, t, _ in meshes if name.split("@")[0] != "context"])
    low, high = corners.min(0), corners.max(0)
    close = max(25.0, 0.75 * float((high - low).max()))

    piece = across = at = None
    if "piece" in asked:
        pieces = {}
        for name, triangles, _ in meshes:
            if name.count("@") >= 2:
                _, part, i = name.rsplit("@", 2)
                pieces.setdefault((part, int(i)), []).append(triangles.reshape(-1, 3))
        names = sorted({part for part, _ in pieces if part})
        found = [(i, np.concatenate(points)) for (part, i), points in sorted(pieces.items(), key=lambda p: p[0][1]) if part == asked["piece"]]
        if not found:
            raise Refused(f"No piece here is called {asked['piece']}. " + (f"The pieces are: {', '.join(names)}." if names else "This part is not an assembly, so point with at."))
        middles = [(p.min(0) + p.max(0)) / 2 for _, p in found]
        # Of several copies, the one the spot is on.
        n = min(range(len(found)), key=lambda k: np.linalg.norm(middles[k] - asked["at"])) if "at" in asked else 0
        piece, at = found[n][0], middles[n]
        across = 1.6 * float(np.linalg.norm(np.ptp(found[n][1], axis=0)))

    way = None
    if "at" in asked:
        at = np.asarray(asked["at"], dtype=float)
        across = close
        if "cut" in asked:
            if ((at < low - OFF) | (at > high + OFF)).any():
                raise Refused(f"{_place(at)} is outside the part, which runs from {_place(low)} to {_place(high)}.")
        else:
            nearest, normal, off = labels._nearest(np.concatenate([t for _, t, _ in meshes]), at)
            if off > OFF:
                raise Refused(f"There is nothing at {_place(at)}. The nearest surface is {off:.1f} mm away, at {_place(nearest)}.")
            at, way = nearest, normal + 0.5 * np.array(DEFAULT) * (1, 1, -1 if normal[2] < -0.5 else 1)
    elif mark:
        at, across = np.asarray(mark["where"], dtype=float), close
    if at is None:
        # The middle of what moved, or of all of it, with the whole part in the picture.
        moved = [t.reshape(-1, 3) for _, t, moves in meshes if moves]
        points = np.concatenate(moved) if moved else corners
        at, across = (points.min(0) + points.max(0)) / 2, 1.15 * float(np.linalg.norm(high - low))

    cut = None
    if "cut" in asked:
        axis = asked["cut"]["axis"]
        k = AXES.index(axis)
        place = float(asked["cut"].get("position", at[k]))
        if not low[k] < place < high[k]:
            raise Refused(f"A cut across {axis} at {place:g} misses the part, which runs from {low[k]:.1f} to {high[k]:.1f} there.")
        way = np.array(asked.get("from", FROM[axis]), dtype=float)
        # Seen from the side a cut is a line, so the camera leans round to face it.
        if abs(way[k]) < 0.35 * np.linalg.norm(way):
            way[k] = math.copysign(0.6 * np.linalg.norm(way) or 1, way[k] or FROM[axis][k])
        away = 1 if way[k] > 0 else -1
        # A spot nobody named goes on the cut, where it can be seen.
        if "at" not in asked and not (mark and (at[k] - place) * away <= 0.5):
            at = np.array(at)
            at[k] = place
        if (at[k] - place) * away > 0.5:
            raise Refused(f"{_place(at)} is in the half this cut takes away. Look from the other side, or leave out cut.position to cut through the spot.")
        cut = {"axis": axis, "mm": round(place, 3), "up": round(place - float(low[k]), 1), "away": away}
        measured.append(f"cut across {axis} at {place:g}")
    elif "from" in asked:
        way = np.array(asked["from"], dtype=float)
    if way is None or np.linalg.norm(way) < 1e-6:
        if "from" in asked and cut is None:
            raise Refused("from is the way from the spot to the camera, so it cannot be zero.")
        way = np.array(DEFAULT)
    return {
        "at": [round(float(v), 3) for v in at],
        "from": [round(float(v), 4) for v in way],
        "across": round(float(asked.get("across", across)), 1),
        "piece": piece,
        "cut": cut,
        "motion": motion,
    }, measured


def _place(point):
    return f"({', '.join(f'{float(v):.1f}' for v in point)})"


def send(part_id, project_id, run_id, turn, say, view):
    """Put it on every open page."""
    show_id = db.new_id()
    SENT[show_id] = {"id": show_id, "part_id": part_id, "run_id": run_id, "turn": turn, "say": say, **view}
    while len(SENT) > 50:
        SENT.popitem(last=False)
    db.changed("show", show_id, project_id)
