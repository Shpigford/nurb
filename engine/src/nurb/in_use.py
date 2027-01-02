"""A design the way it is used: the holder on a bit of wall with its tool in it, and not on its back as it prints.

A part is drawn on the side it prints on, so its file says which way is up in use, `IN_USE = {"up": "+Y", "on": "wall"}`. It is a
plain constant, so a nurb from before builds the same design and shows it as it always did. Prints, checks and sizes to make
never read it. Without that line, or when it doesn't say which side is against the wall, the shape does (`back.py`): nobody wants
a picture of the slots a holder hangs by.

What the design only shows is gray and never leads: it is whole, so that people know it, unless the made thing would be a speck
beside it, and what covers the made thing is see-through. A stand-in with a color of its own belongs to the thing, as it always did. Everything
is worked out here once and written into the GLB (`asset.extras.in_use`), for the pictures of `raster.py`, the page of a published
project (view/model.js of the site) and the app."""

import ast
import copy
import io
import json
import struct

import numpy as np

from . import facing
from .back import SIDES, back_of, way as _way

WAYS = {f"{sign}{axis}": np.eye(3)[n] * (1 if sign == "+" else -1) for n, axis in enumerate("XYZ") for sign in "+-"}
PLACES = ("wall", "desk")
EYE = np.array((0.7, -0.75, 0.6))  # raster.VIEWS["iso"]
GRAY = "#a8b2c0"
PATCH = "#64748b"
PATCH_SHARE, CLEAR_SHARE = 0.2, 0.42
ROOM = 4.0  # how much further than the made thing a picture may reach, as a share of its longer side there: a drill is in it whole, and a long pole isn't
COVERED = 0.5  # less of the made thing than this shows: what covers it is see-through
FLAT = 0.25  # a wall or a desk is thin: at most this share of its next side


def said(source, strict=False):
    """{"up": a direction, "on": "wall", "desk" or None} from the design's own line, with "back" when it says that too, or None
    without one. One that can't be read counts as none, or is refused in words for the agent who writes it."""
    if "IN_USE" not in (source or ""):
        return None
    try:
        lines = ast.parse(source).body
    except SyntaxError:
        return None
    for node in lines:
        if isinstance(node, ast.Assign) and any(isinstance(one, ast.Name) and one.id == "IN_USE" for one in node.targets):
            try:
                line = ast.literal_eval(node.value)
                up, on, back = line.get("up", "+Z"), line.get("on"), line.get("back")
                if set(line) <= {"up", "on", "back"} and up in WAYS and on in (None, *PLACES) and (back is None or back in WAYS and back[1] != up[1]):
                    return {"up": up, "on": on, **({"back": back} if back else {})}
            except (ValueError, AttributeError, TypeError):
                pass
            if not strict:
                return None
            raise ValueError('IN_USE is a plain line like IN_USE = {"up": "+Y", "on": "wall"}: "up" is the direction of the design that points up in use, one of +X, -X, +Y, -Y, +Z and -Z, "on" is "wall", "desk" or left out, and "back" is only for a design whose picture shows its back: the direction that points at the wall')
    return None


def turn(up):
    """The rotation that stands a design up. The side it prints on, which is what lies against a wall, goes to the back."""
    z = WAYS[up]
    back = WAYS["-Z"] if up[1] != "Z" else WAYS["+Y"]
    return np.stack([np.cross(back, z), back, z])


def size(bbox, source, glb=None):
    """The three sizes the way it is used: across, away from whoever stands in front of it, and up. `glb` is the build, whose shape can say
    which side is against the wall."""
    line = said(source)
    if not bbox:
        return bbox
    wide, deep, tall = [float(v) for v in np.abs(turn(line["up"])) @ np.asarray(bbox, dtype=float)] if line else bbox
    use = of(glb, source)
    return [deep, wide, tall] if use is not None and use.back is not None and use.back[0] == 0 else [wide, deep, tall]


def told(glb):
    """What `scene` wrote into a GLB, or what `framed` said of a picture's meshes, or None."""
    if (said := getattr(glb, "used", None)) is not None:
        return said
    if not isinstance(glb, (bytes, bytearray)) or glb[:4] != b"glTF" or b'"in_use"' not in (head := _head(glb)):
        return None
    return (json.loads(head).get("asset") or {}).get("extras", {}).get("in_use")


def _head(glb):
    """The JSON in front of a GLB."""
    return glb[20 : 20 + struct.unpack("<I", glb[12:16])[0]]


def _pieces(mesh):
    """[(what a stand-in is, its mesh)]: things that were merged into one node come apart again."""
    rows, at, out = mesh.metadata.get("placed") or [{"faces": len(mesh.faces)}], 0, []
    for row in rows:
        faces = mesh.faces[at : at + row["faces"]]
        at += row["faces"]
        used = np.zeros(len(mesh.vertices), dtype=bool)
        used[faces] = True
        out.append((row, np.asarray(mesh.vertices, dtype=np.float64)[used], (np.cumsum(used) - 1)[faces]))
    return out


def _is_place(name, points, middle):
    """(axis, sign) of the side of the thing round `middle` that a wall, a desk or a floor lies on, or None for anything else."""
    from .instructions import PLACES as named

    if not named.search((name or "").lower()):
        return None
    low, high = facing.ends_of(points)
    thin = int(np.argmin(high - low))
    if (high - low)[thin] > FLAT * np.sort(high - low)[1]:
        return False  # a post or a stud: it is where the thing goes, and no flat place
    return thin, 1 if ((low + high) / 2)[thin] > middle[thin] else -1


def _patch(own, axis, sign):
    """A bit of wall behind the thing or of a desk under it: as big as the thing needs, flat, with round corners, and with one side."""
    low, high = facing.ends_of(own)
    a, b = [n for n in range(3) if n != axis]
    middle, half = (low + high) / 2, (high - low) / 2
    reach = np.array([half[a] * 1.3, half[b] * 1.3]) + 0.12 * max(half[a], half[b])
    r = min(0.13 * max(half[a], half[b]) * 2, *reach)
    points = [middle.copy()]
    for sa, sb, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for step in np.radians(start + np.arange(0, 91, 6)):
            point = middle.copy()
            point[a] += sa * (reach[0] - r) + r * np.cos(step)
            point[b] += sb * (reach[1] - r) + r * np.sin(step)
            points.append(point)
    points = np.array(points)
    points[:, axis] = (high if sign > 0 else low)[axis] + sign * 0.02
    n = len(points) - 1
    faces = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)])
    across = np.cross(points[faces[0][1]] - points[0], points[faces[0][2]] - points[0])
    return points, faces if across[axis] * sign < 0 else faces[:, ::-1]


def _flat(points, eye):
    """Points as somebody sees them from there: across and up."""
    eye = eye / np.linalg.norm(eye)
    right = np.cross((0.0, 0.0, 1.0), eye)
    right /= np.linalg.norm(right)
    return points @ np.stack([right, np.cross(eye, right)], axis=1)


def _window(own, beside, eye):
    """(the corners of the picture across and up, the sides where something is cut off). The made thing is always whole."""
    low, high = facing.ends_of(_flat(own, eye))
    if not len(beside):
        return [*low, *high], []
    out_low, out_high = (lambda ends: (np.minimum(ends[0], low), np.maximum(ends[1], high)))(facing.ends_of(_flat(beside, eye)))
    room, ends, cut = ROOM * max(high - low), [0.0] * 4, []
    for k in range(2):
        before, after = low[k] - out_low[k], out_high[k] - high[k]
        first = min(before, max(room / 2, room - after))
        last = min(after, room - first)
        ends[k], ends[k + 2] = low[k] - first, high[k] + last
        cut += [n for n, (has, wants) in ((k, (first, before)), (k + 2, (last, after))) if wants > has + 0.02 * max(high - low)]
    return ends, cut


class Use:
    """How one build is used. `turn` is a rotation or None. `solids` are the gray stand-ins, [(row, points, faces)], and `colored` the triangles of
    those with a color of their own."""

    def __init__(self, turned, own, colored, solids, patch, back=None):
        self.turn, self.patch, self.back = turned, patch, back
        self.solids = solids
        middle = own.reshape(-1, 3)
        eye = EYE
        if back is not None:  # a wall and what hangs on it are seen from the front
            eye = next(way for way in facing.sides(EYE) if way @ _way(back) < 0)
        others = [points[faces] for _, points, faces in solids]
        self.clear = bool(others) and facing.shown(own, np.concatenate(others), eye) < COVERED
        if len(colored) and patch is None:
            eye, _ = facing.seen(own, colored, eye)
        self.eye = eye
        whole = np.concatenate([middle, colored.reshape(-1, 3)])
        beside = [points for _, points, _ in solids] + ([patch[0]] if patch is not None else [])
        self.window, self.cut = _window(whole, np.concatenate(beside) if beside else np.empty((0, 3)), eye)

    def told(self):
        return {"from": [round(float(v), 4) for v in self.eye], "window": [round(float(v), 3) for v in self.window], "cut": self.cut, "placed": self.patch is not None}


def beside(part, whole=True, loaded=None):
    """What a part of a system is shown with, [(color, mesh)] in the design's own frame: the hammer in its holder, and no wall or desk. What
    would make its holder a speck stays out, unless somebody only asks whether there is anything (`whole` is False). `part` has "glb", "source" and, for somebody else's eyes, "public", which leaves scans out. `loaded` is
    that GLB when somebody has it open."""
    import trimesh

    if b'"context' not in _head(part["glb"]):
        return []
    turned, own, _, _, solids, worn = _stood(loaded or _open(part["glb"]), said(part.get("source")), part.get("public", False))
    if own is None:
        return []
    (low, high), out = facing.ends_of(own.reshape(-1, 3)), []
    for color, row, points, faces in [*((GRAY, *one) for one in solids), *worn]:
        ends = facing.ends_of(points)
        reach = np.maximum(ends[1], high) - np.minimum(ends[0], low)
        if not whole or max(reach) <= (1 + ROOM) * max(high - low):
            mesh = trimesh.Trimesh(points @ turned, faces, process=False)
            if row.get("scan"):
                mesh.metadata["sculpted"] = True
            out.append((color.lstrip("#"), mesh))
    return out


def _open(glb):
    import trimesh

    return trimesh.load(io.BytesIO(glb), file_type="glb", process=False)


def placed(geom, transform):
    """(points, faces) of a node where it stands."""
    import trimesh

    points, faces = np.asarray(geom.vertices), np.asarray(geom.faces)
    if np.array_equal(transform, np.eye(4)):
        return points, faces
    return trimesh.transform_points(points, transform), faces[:, ::-1] if np.linalg.det(transform[:3, :3]) < 0 else faces


def _triangles(loaded, node, paint=True):
    """The mesh of a node where it stands. Without `paint` for whoever writes no file of it: only its triangles and what is said of them,
    because trimesh takes longest over the rest."""
    import trimesh

    transform, name = loaded.graph[node]
    mesh = loaded.geometry[name]
    if paint:
        return mesh.copy().apply_transform(transform)
    return trimesh.Trimesh(*placed(mesh, transform), process=False, metadata=copy.deepcopy(mesh.metadata))


def _stood(loaded, line, public):
    """A build stood up: (its turn, the triangles of what is made or None, the ways its wall screws go in, the side a drawn wall or desk is on
    or None, the gray stand-ins, those with a color of their own), the last two as `Use` has them."""
    turned = turn(line["up"]) if line else np.eye(3)
    own, metal, places, screws, solids, worn, side = [], [], [], [], [], [], None
    for node in loaded.graph.nodes_geometry:
        mesh = _triangles(loaded, node, paint=False)
        paint = loaded.graph[node][1].split("@")[0]
        screws += [turned @ row["way"] for row in mesh.metadata.get("placed") or () if row.get("kind") == "wall_screw"]
        if paint != "context":
            (metal if paint.startswith("hardware-") else own).append(np.asarray(mesh.vertices)[np.asarray(mesh.faces)] @ turned.T)
        else:
            places += [(row, points @ turned.T, faces, mesh.metadata.get("look")) for row, points, faces in _pieces(mesh)]
    if not (own := own or metal):
        return turned, None, screws, None, solids, worn
    own = np.concatenate(own)
    middle = facing.ends_of(own.reshape(-1, 3)).mean(0)
    for row, points, faces, look in places:
        place = _is_place(row.get("name"), points, middle)
        if place:
            side = side or place
        elif place is None and not (public and row.get("scan")):
            worn.append((look.get("color") or GRAY, row, points, faces)) if look else solids.append((row, points, faces))
    return turned, own, screws, side, solids, worn


def of(glb, source, public=False):
    """`Use` of a finished build, or None for one that nurb shows as it is drawn. `public` leaves scans out."""
    if not glb:
        return None
    line = said(source)
    turned, own, screws, side, solids, worn = _stood(_open(glb), line, public)
    if own is None:
        return None
    back = side if side and side[0] != 2 else None
    if line and "back" in line:
        back = next(one for one in SIDES if np.allclose(turned @ WAYS[line["back"]], _way(one)))
    elif back is None and line and line["on"] == "wall" and line["up"][1] != "Z":
        back = (1, 1)  # the side it prints on
    elif back is None:
        back = back_of(own, screws) or ((1, 1) if line and line["on"] == "wall" else None)
    if line and line["on"]:
        side = back if line["on"] == "wall" else (2, -1)
    still = np.array_equal(turned, np.eye(3))
    # The usual side already looks at most fronts.
    if still and side is None and not solids and (back is None or EYE @ _way(back) < 0):
        return None
    colored = np.concatenate([points[faces] for _, _, points, faces in worn]) if worn else np.empty((0, 3, 3))
    return Use(None if still else turned, own, colored, solids, _patch(own.reshape(-1, 3), *side) if side else None, back)


def scene(glb, source, public=False):
    """The GLB of a build the way the design is used, with only what is shown of it, or the same one when that changes nothing."""
    import trimesh

    use = of(glb, source, public)
    if use is None:
        return glb
    if use.turn is None and use.patch is None and b'"context' not in _head(glb):  # only seen from another side
        return _signed(glb, use.told())
    loaded, out = _open(glb), trimesh.Scene()

    def add(name, mesh):
        out.add_geometry(mesh, node_name=name, geom_name=name)

    for node in loaded.graph.nodes_geometry:
        name = loaded.graph[node][1]
        mesh = _triangles(loaded, node)
        if name.split("@")[0] == "context":
            from .instructions import PLACES as named

            if not mesh.metadata.get("look") or any(named.search((row.get("name") or "").lower()) for row in mesh.metadata.get("placed") or ()):
                continue
        if use.turn is not None:
            whole = np.eye(4)
            whole[:3, :3] = use.turn
            mesh.apply_transform(whole)
        add(name, mesh)
    for n, (row, points, faces) in enumerate(use.solids):
        mesh = trimesh.Trimesh(points, faces, process=False)
        mesh.metadata.update(look={"color": GRAY, **({"clear": True, "share": CLEAR_SHARE} if use.clear else {})}, beside="thing", **({"sculpted": True} if row.get("scan") else {}))
        add(f"context@@{1000 + n}", mesh)
    if use.patch is not None:
        mesh = trimesh.Trimesh(*use.patch, process=False)
        mesh.metadata.update(look={"color": PATCH, "clear": True, "share": PATCH_SHARE}, beside="place")
        add("context@@999", mesh)
    return _signed(out.export(file_type="glb"), use.told())


def upright(glb, source):
    """The build stood up for its steps, with where its screws go. An assembly is drawn upright already, and stays as it is."""
    import trimesh

    line = said(source)
    if not line or line["up"] == "+Z":
        return glb
    loaded, out, turned = _open(glb), trimesh.Scene(), turn(line["up"])
    if any(row.get("kind") == "part" for mesh in loaded.geometry.values() for row in mesh.metadata.get("placed") or ()):
        return glb
    whole = np.eye(4)
    whole[:3, :3] = turned
    for node in loaded.graph.nodes_geometry:
        name, mesh = loaded.graph[node][1], _triangles(loaded, node).apply_transform(whole)
        for row in mesh.metadata.get("placed") or ():
            row |= {key: (turned @ np.asarray(row[key], dtype=float)).round(5).tolist() for key in ("mouth", "way") if key in row}
        out.add_geometry(mesh, node_name=name, geom_name=name)
    return out.export(file_type="glb")


def around(use, meshes, beside, eye):
    """What `raster` needs to frame a picture of these the way the page's is: on the made thing, `meshes`, with `beside` cut off where it is larger."""
    # A wire is laid only once somebody draws it, which takes seconds, and it doesn't reach past what it's in.
    own = np.concatenate([np.asarray(mesh.vertices, dtype=float) for _, mesh in meshes if not mesh.metadata.get("wire")])
    window, cut = _window(own, np.concatenate([np.asarray(mesh.vertices, dtype=float) for _, mesh in beside]), np.asarray(eye, dtype=float))
    return {"from": [float(v) for v in eye], "window": [float(v) for v in window], "cut": cut, "placed": bool(use and use.patch is not None)}


def patch_of(use):
    """The bit of wall or desk as a mesh for pictures and the film, or None."""
    import trimesh

    if use is None or use.patch is None:
        return None
    mesh = trimesh.Trimesh(*use.patch, process=False)
    mesh.metadata.update(beside="place", share=PATCH_SHARE)
    return mesh


def for_app(glb, source):
    """The GLB as it was built, saying besides how the app stands it up: its coordinates are the design's own, for whoever measures and picks."""
    use = of(glb, source)
    if use is None:
        return glb
    turned = np.eye(3) if use.turn is None else use.turn
    said = {"turn": turned.round(6).ravel().tolist(), "clear": use.clear, "from": use.eye.tolist()}
    if use.patch is not None:
        said["patch"] = {"points": (use.patch[0] @ turned).round(3).tolist(), "faces": use.patch[1].tolist(), "on": "desk" if np.ptp(use.patch[0][:, 2]) < 1e-6 else "wall", "color": PATCH, "share": PATCH_SHARE}
    return _signed(glb, said, "stands")


def _signed(glb, what, name="in_use"):
    long = struct.unpack("<I", glb[12:16])[0]
    head, rest = json.loads(glb[20 : 20 + long]), glb[20 + long :]
    head["asset"]["extras"] = {name: what}
    head = json.dumps(head, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    return b"glTF" + struct.pack("<III", 2, 20 + len(head) + len(rest), len(head)) + b"JSON" + head + rest
