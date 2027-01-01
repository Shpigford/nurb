"""Packs a design's GLB into the small file site/motion.js draws, for the moving drawings on nurb.app.

    cd engine && uv run python ../scripts/site_models.py lamp lamp.glb ../site/models/lamp.model
    cd engine && uv run python ../scripts/site_models.py whale whale.glb ../site/models/whale.model
    cd engine && uv run python ../scripts/site_models.py turntable lamp.glb ../site/models/desk-lamp.model
    cd engine && uv run python ../scripts/site_models.py tiles tiles.glb ../site/models/tiles.model

The GLBs are what a build of the two designs exports. The camera, the tones and the strokes are the ones
`nurb.raster` drew their still pictures with, so a drawing can start to move without a jump. The camera
never turns, so a face or an edge that can never be seen is left out. A turntable is the exception: somebody
can turn that design, so all of it goes in. It is framed put together, and `reach` is the box around each piece, to keep it all in view while it turns.

`tiles.glb` is the set of tiles nurb publishes, put together on a desk: a node for each color of each thing, "color-1f8f80-0@120".
A tile is 1000 and up, its column in the hundreds and its row in the tens, and what stands on them is 100 and up in tens, in the
order in which it comes.

The file, gzipped because the host only squeezes text: a uint32 with the length of the JSON that follows, the JSON, then vertices (x, y, z, piece as
int16), triangles (uint16 or uint32) and edges (two ends and the piece as int16, the normals of the two
faces they part as int8). Distances are in steps of `step` millimeters.
"""

import gzip
import json
import pathlib
import re
import struct
import sys

import manifold3d
import numpy as np
import trimesh

from nurb import raster


def look(view):
    """(where the camera is, right, up)."""
    view = np.array(view) / np.linalg.norm(view)
    right = np.cross((0, 0, 1), view)
    right /= np.linalg.norm(right)
    return view, right, np.cross(view, right)


VIEW, RIGHT, UP = look([0.6, -1.0, 0.42])
STEEL = (88, 92, 100)


def lamp_apart(k):
    """How far each piece of the lamp stands from its place when the drawing opens."""
    low, high, side, far = 62, 88, 44, 66
    way = {0: (0, 0, -62), 1: (0, 0, -34), 4: (0, 0, -34), 6: (0, 0, -34), 2: (0, 0, 0), 3: (0, 0, 30), 5: (0, 0, 36), 7: (0, 0, 36),
           14: (0, -side, low), 10: (0, -side + 8, low), 11: (0, -side - 5, low), 13: (0, -side - 42, low), 12: (0, -14, low),
           8: (0, side - 8, low), 9: (0, side + 5, low), **{n: (0, side, low) for n in (15, 16, 17, 18, 19)},
           27: (0, -far, high), 24: (0, -far - 5, high), 23: (0, -far + 8, high), 26: (0, -far - 46, high), 25: (0, -16, high), 20: (0, 0, high),
           21: (0, far - 8, high), 22: (0, far + 5, high), **{n: (0, far, high) for n in (28, 29, 30, 31, 32)},
           35: (0, -far - 22, high), 37: (0, -far - 22, high), 36: (0, far + 12, high), 38: (0, far + 12, high),
           33: (0, 0, high), 39: (0, 0, high + 26), "steel": (0, 0, high - 8), 40: (0, 0, high - 22), 41: (0, 0, high - 84), 34: (0, 0, high - 92)}
    return (0, 0, 0) if k == "cable" else way[k]


# What moves in the whale: a shaft turns (its row, and with or against the crank), a wave rocks, a follower or the whale rises.
WHALE = {**{n: "shaft 0 1" for n in ("steel", 10, 11, 12, 13, 14, 15, 17)}, 16: "knob",
         **{n: "shaft -1 -1" for n in (5, 6, 7, 8, 9)}, **{n: "shaft 1 -1" for n in (18, 19, 20, 21, 22, 23)},
         43: "swim", 45: "swim", 25: "rise 0", 31: "rise 1", 37: "rise 2", 29: "rock 0", 35: "rock 1", 41: "rock 2"}


def tile_comes(k):
    """(how far it is from its place at first, when it sets off): the tiles close up, then each thing drops onto them."""
    if k >= 1000:
        return ((k // 100 % 10 - 2.5) * 8, (k // 10 % 10 - 1.5) * 8, 0), 0
    n = k // 10 % 10
    # The headphone stand is somebody else's in the text beside it, so it comes last, after a moment.
    return (0, 0, 420), 0.2 + 0.085 * n + (0.09 if n == 5 else 0)


def pieces(which, path, cable=False):
    scene = trimesh.load(path, file_type="glb")
    for node in scene.graph.nodes_geometry:
        drawn = cable and node.startswith("context@")
        if node.startswith(("context", "hardware-bulb")) and not drawn:
            continue
        transform, geometry = scene.graph[node]
        mesh = trimesh.Trimesh(scene.geometry[geometry].vertices, scene.geometry[geometry].faces, process=False).apply_transform(transform)
        mesh.merge_vertices()
        if drawn:
            yield "cable", mesh, (0x3A, 0x43, 0x50), (0x76, 0x80, 0x8F)
            continue
        number = re.search(r"@(\d+)$", node)
        k = int(number[1]) if number else "steel"
        light = STEEL if k == "steel" else tuple(int(node[6 + i : 8 + i], 16) for i in (0, 2, 4))
        dark = light
        if which == "tiles":
            yield k, mesh, light, (0x39, 0x43, 0x4F) if k >= 1000 else tuple(int(c) for c in raster._lifted(np.array([light], dtype=float), raster.PAGE[True])[0])
            continue
        if which == "lamp" and k == "steel":
            light, dark = (0x59, 0x61, 0x6D), (0x8B, 0x95, 0xA4)
        elif which == "lamp" and light == (0x20, 0x21, 0x24):
            light, dark = (0x2B, 0x30, 0x38), (0x56, 0x60, 0x6E)
        elif sum(light) / 3 < 48:
            dark = tuple(c + 26 for c in light)
        yield k, mesh, light, dark


def stroke(tone, dark):
    return tuple(int(c * (0.5 if sum(tone) / 3 > 75 or not dark else 1.5)) for c in tone)


def lines_of(which, light, dark, k):
    if which != "tiles":
        return {"edge": stroke(light, False), "darkEdge": stroke(dark, True)}
    # A dark thing on a dark page is lighter there, and its line goes by the color it really has, as in the still picture.
    return {"edge": raster._line_of(np.array(light), raster.PAGE[False]), "darkEdge": raster._line_of(np.array(dark if k >= 1000 else light), raster.PAGE[True])}


def lighter(mesh, error):
    """The same shape in fewer triangles, never further than `error` millimeters off."""
    solid = manifold3d.Manifold(manifold3d.Mesh(mesh.vertices.astype(np.float32), mesh.faces.astype(np.uint32)))
    if solid.status() != manifold3d.Error.NoError:
        return mesh
    less = solid.simplify(error).to_mesh()
    return trimesh.Trimesh(less.vert_properties[:, :3], less.tri_verts, process=True)


def edges(mesh, turns, creases=True):
    """(ends, normals): the edges somebody can see, and the normals that decide it while the piece turns."""
    pairs, ends, angles = mesh.face_adjacency, mesh.face_adjacency_edges, np.degrees(mesh.face_adjacency_angles)
    if not turns:
        a, b = (mesh.face_normals[pairs[:, i]] @ VIEW > 1e-6 for i in (0, 1))
        seen = (a != b) | (creases & a & b & (angles > 25))
        return mesh.vertices[ends[seen]], np.zeros((seen.sum(), 2, 3))
    seen = angles > 6
    return mesh.vertices[ends[seen]], mesh.face_normals[pairs[seen]]


def joined(meshes):
    """The edges of pieces that stand still, for each piece. Where two meet in one plane there is no line, as in the still picture."""
    whole = trimesh.util.concatenate(meshes)
    whole.merge_vertices()
    owner = np.repeat(np.arange(len(meshes)), [len(mesh.faces) for mesh in meshes])
    pairs, ends = whole.face_adjacency, whole.face_adjacency_edges
    a, b = (whole.face_normals[pairs[:, i]] @ VIEW > 1e-6 for i in (0, 1))
    seen = (a != b) | (a & b & (np.degrees(whole.face_adjacency_angles) > 25))
    of = owner[np.where(a, pairs[:, 0], pairs[:, 1])]
    return [whole.vertices[ends[seen & (of == i)]] for i in range(len(meshes))]


def pack(which, source, out):
    global VIEW, RIGHT, UP
    if which == "tiles":
        VIEW, RIGHT, UP = look([0.62, -1.0, 0.62])
    turntable, which = which == "turntable", "lamp" if which == "turntable" else which
    rows, points, faces, lines, normals = [], [], [], [], []
    count = 0
    corners = []
    every = list(pieces(which, source, cable=turntable))
    every_piece = every
    still = [i for i, (k, *_) in enumerate(every) if which == "whale" and k not in WHALE]
    drawn = dict(zip(still, joined([every[i][1] for i in still]))) if still else {}
    for index, (k, mesh, light, dark) in enumerate(every):
        way = lamp_apart(k) if which == "lamp" else (0, 0, 0)
        if which == "tiles":
            way, moves = tile_comes(k)
        if which != "tiles":
            moves = WHALE.get(k, "") if which == "whale" else "cable" if k == "cable" else ""
        turns = turntable or str(moves).startswith(("shaft", "rock"))
        corners.append(mesh.vertices + way)
        less = lighter(mesh, 0.15 if which in ("lamp", "tiles") else 0.8 if k == 45 else 0.4)
        # The whale itself is sculpted, so its creases are no lines.
        ends, sides = (drawn[index], np.zeros((len(drawn[index]), 2, 3))) if index in drawn else edges(less, turns, creases=k != 45)
        shown = less.faces if turns else less.faces[less.face_normals @ VIEW > 1e-6]
        used, shown = np.unique(shown, return_inverse=True)
        points.append(np.column_stack([less.vertices[used], np.full(len(used), index)]))
        faces.append(shown.reshape(-1, 3) + count)
        count += len(used)
        lines.append(np.column_stack([ends.reshape(-1, 6), np.full(len(ends), index)]))
        normals.append(sides.reshape(-1, 6))
        rows.append({"light": light, "dark": dark, **lines_of(which, light, dark, k), "apart": way, "moves": moves})
    apart = np.vstack(corners)
    # The lamp is framed apart. The set of tiles is framed as it stands, and its things come in from outside the frame.
    every = np.vstack([mesh.vertices for _, mesh, *_ in every]) if turntable or which == "tiles" else apart
    x, y, z = every @ RIGHT, every @ UP, apart @ VIEW if which == "tiles" else every @ VIEW
    # The still pictures were 1656 pixels in their longer direction, with a pixel of stroke around them.
    line = max(np.ptp(x), np.ptp(y)) / 1656
    step = 0.05
    head = {"right": RIGHT.tolist(), "up": UP.tolist(), "view": VIEW.tolist(), "step": step, "stroke": 1.5 * line, "pieces": rows,
            "box": [x.min() - line, y.min() - line, x.max() + line, y.max() + line], "deep": [min(z.min(), (every @ VIEW).min()) - 60, max(z.max(), (every @ VIEW).max()) + 60]}
    if turntable:
        # It turns about the middle of its own footprint, so it stays in the frame all the way around.
        middle = (every.min(axis=0) + every.max(axis=0)) / 2
        far = np.linalg.norm(apart - middle, axis=1).max()
        head |= {"middle": middle[:2].tolist(), "deep": [middle @ VIEW - far, middle @ VIEW + far]}
        for row, (_, mesh, *_) in zip(rows, every_piece):
            row["reach"] = np.round(mesh.bounds, 1).tolist()
    points, faces, lines, normals = (np.vstack(one) for one in (points, faces, lines, normals))
    points[:, :3] /= step
    lines[:, :6] /= step
    small = np.uint16 if count < 65536 else np.uint32
    edge = np.zeros(len(lines), dtype=[("ends", "<i2", 7), ("sides", "i1", 6)])
    edge["ends"], edge["sides"] = np.rint(lines), np.rint(normals * 127)
    head |= {"points": len(points), "faces": len(faces), "edges": len(edge), "wide": small == np.uint32}
    text = json.dumps(head, separators=(",", ":"), default=float).encode()
    text += b" " * (-len(text) % 4)
    body = [struct.pack("<I", len(text)), text]
    for part in (np.rint(points).astype("<i2"), faces.astype(small), edge):
        raw = part.tobytes()
        body.append(raw + b"\0" * (-len(raw) % 4))
    pathlib.Path(out).parent.mkdir(exist_ok=True)
    pathlib.Path(out).write_bytes(gzip.compress(b"".join(body), 9, mtime=0))
    print(out, len(points), "points", len(faces), "faces", len(edge), "edges", "aspect", round((head["box"][2] - head["box"][0]) / (head["box"][3] - head["box"][1]), 4))


if __name__ == "__main__":
    pack(*sys.argv[1:])
