"""The 3D view of a published project: what its page draws and nothing else, small enough for a phone. A mesh of a million
triangles takes 35 MB there, and nobody sees more than a fraction of them: its points are merged on a grid until all of it fits."""

import json
import struct

import numpy as np

KINDS = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def drawn(glb):
    """The same GLB with only what the page of a project draws: what is only shown has a color of its own there, and a wall
    or a desk is never on it. The same rule as `share.cutout`, and as view/model.js of the site."""
    from .instructions import PLACES

    told, data = _open(glb)
    out = set()
    for n, mesh in enumerate(told["meshes"]):
        said = mesh.get("extras") or {}
        if mesh["name"].split("@")[0] == "context" and (not said.get("look") or any(PLACES.search(row.get("name") or "") for row in said.get("placed") or ())):
            out.add(n)
    if not out:
        return glb
    gone = {n for n, node in enumerate(told["nodes"]) if node.get("mesh") in out}
    nodes, meshes = ({n: at for at, n in enumerate(n for n in range(len(told[kind])) if n not in left)} for kind, left in (("nodes", gone), ("meshes", out)))
    told["meshes"] = [told["meshes"][n] for n in meshes]
    told["nodes"] = [told["nodes"][n] for n in nodes]
    for node in told["nodes"]:
        if "mesh" in node:
            node["mesh"] = meshes[node["mesh"]]
    for one, key in [*((node, "children") for node in told["nodes"] if "children" in node), *((scene, "nodes") for scene in told["scenes"])]:
        one[key] = [nodes[n] for n in one[key] if n in nodes]
    return _written(told, data)


def lighter(glb, most):
    """The same GLB with at most about `most` bytes, or as it is when it is no larger."""
    if len(glb) <= most:
        return glb
    told, data = _open(glb)
    for cells in (2048, 1024, 512, 256, 128, 64):
        out = _written(told, data, cells)
        if len(out) <= most:
            break
    return out


def _read(told, data, n):
    one = told["accessors"][n]
    view, kind, wide = told["bufferViews"][one["bufferView"]], np.dtype(KINDS[one["componentType"]]), WIDE[one["type"]]
    at, step = view.get("byteOffset", 0) + one.get("byteOffset", 0), view.get("byteStride", kind.itemsize * wide)
    return np.ndarray((one["count"], wide), kind, data, at, (step, kind.itemsize)).copy()


def _open(glb):
    long = struct.unpack("<I", glb[12:16])[0]
    return json.loads(glb[20 : 20 + long]), glb[28 + long :]


def _written(told, data, cells=None):
    """The GLB anew, with the numbers its meshes still use. With `cells`, points are merged on a grid of so many."""
    told, views, accessors, body, kept = json.loads(json.dumps(told)), [], [], bytearray(), {}

    def put(rows, was, bounds=False):
        """The rows as an accessor of the new file, which is otherwise like the one it was."""
        views.append({"buffer": 0, "byteOffset": len(body), "byteLength": rows.nbytes, **({"target": told["bufferViews"][was["bufferView"]]["target"]} if "target" in told["bufferViews"][was["bufferView"]] else {})})
        body.extend(rows.tobytes())
        body.extend(bytes(-len(body) % 4))
        same = {key: value for key, value in was.items() if key not in ("byteOffset", "min", "max")}
        accessors.append(same | {"bufferView": len(views) - 1, "count": len(rows)} | ({"min": rows.min(0).tolist(), "max": rows.max(0).tolist()} if bounds else {}))
        return len(accessors) - 1

    for mesh in told["meshes"]:
        if "extras" in mesh:
            mesh["extras"].pop("original_components", None)  # a list of every triangle, for nobody
        for one in mesh["primitives"]:
            first = keep = None
            old = lambda n: told["accessors"][n]  # noqa: E731
            if cells and one.get("mode", 4) == 4 and "indices" in one:
                points = _read(told, data, one["attributes"]["POSITION"])
                low, size = points.min(0), float(np.ptp(points, axis=0).max()) or 1.0
                _, first, inverse = np.unique(np.floor((points - low) / size * cells).astype(np.int32), axis=0, return_index=True, return_inverse=True)
                corners = inverse.reshape(-1)[_read(told, data, one["indices"]).reshape(-1, 3)]
                keep = corners[(corners[:, 0] != corners[:, 1]) & (corners[:, 1] != corners[:, 2]) & (corners[:, 0] != corners[:, 2])]
                if len(points) < 20_000 or not len(keep):
                    first = keep = None  # small enough, or too thin for the grid
            if first is not None:  # each point where the ones it stands for were, on average
                inverse, many = inverse.reshape(-1), np.bincount(inverse.reshape(-1))
                points = np.stack([np.bincount(inverse, points[:, axis]) / many for axis in range(3)], axis=1).astype("<f4")
            for name, n in one["attributes"].items():
                key = n, None if first is None else id(one)
                if key not in kept:
                    rows = points if first is not None and name == "POSITION" else _read(told, data, n)
                    kept[key] = put(rows if first is None or name == "POSITION" else rows[first], old(n), name == "POSITION")
                one["attributes"][name] = kept[key]
            if "indices" in one:
                one["indices"] = put(_read(told, data, one["indices"]) if keep is None else keep.astype(KINDS[old(one["indices"])["componentType"]]).reshape(-1, 1), old(one["indices"]))
    images = [(image, told["bufferViews"][image["bufferView"]]) for image in told.get("images", ()) if "bufferView" in image]
    for image, view in images:
        start = view.get("byteOffset", 0)
        views.append({"buffer": 0, "byteOffset": len(body), "byteLength": view["byteLength"]})
        body.extend(data[start : start + view["byteLength"]] + bytes(-view["byteLength"] % 4))
        image["bufferView"] = len(views) - 1
    told |= {"accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(body)}]}
    head = json.dumps(told, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    return b"glTF" + struct.pack("<II", 2, 28 + len(head) + len(body)) + struct.pack("<I", len(head)) + b"JSON" + head + struct.pack("<I", len(body)) + b"BIN\0" + bytes(body)
