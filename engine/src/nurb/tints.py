"""The colors the pieces of a design wear when nobody chose any: the biggest is slate, the other big ones are light gray and the
small ones are nurb's orange. A chosen color changes its own piece and no other, and what is bought has no say.

A build doesn't write them down: its nodes say `part@bowl@0` and `part@sieve@1`, and whoever shows them works the colors out
from the shape, so a design that an older nurb built has them too. The 3D views do it in packages/ui/src/viewer/tints.ts, and
everything else asks here: the pictures, the steps, the plates and the phones. `tests/tints.json` holds what all of them have
to answer.

They are for the eye only. A print file names no color that nobody chose, because each one would ask for a spool of its own.
Nothing in here imports `nurb`, for the same reason as in raster.py.
"""

import io
import json
import re
import struct

import numpy as np

# As in tints.ts. Orange is a print's own, and a piece that wears it keeps its name.
ORANGE, SLATE, LIGHT = "ff5230", "6f7b8b", "d5dae0"
ALTERNATE = "b93a1e"  # every other piece of a part that is cut to fit the bed
BIG = 0.3  # from this much of the biggest piece's surface on, a piece is a big one
SAME = 0.01  # two surfaces this close are the same size: a turned copy gets other triangles, and JavaScript rounds in other places


def surface(mesh):
    """The surface of a mesh in mm², without what is bought in it: that comes in colors of its own."""
    a, b, c = np.asarray(mesh.vertices, dtype=float)[np.asarray(mesh.faces)].transpose(1, 0, 2)
    each, start, out = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2, 0, 0.0
    for row in mesh.metadata.get("placed") or [{"faces": len(each)}]:
        if row.get("how") != "bought":
            out += float(each[start : start + row["faces"]].sum())
        start += row["faces"]
    return out


def surfaces(loaded):
    """{node name: surface} for a GLB as trimesh loaded it, which is what `worn` asks for."""
    held = {loaded.graph[node][1] for node in loaded.graph.nodes_geometry}
    return {name: surface(loaded.geometry[name]) for name in held if hasattr(loaded.geometry[name], "faces")}


def _by_size(pieces):
    """{place: color} for {place: (part, surface)}."""
    # Copies have one name. Without a name, those of one size are copies.
    kinds = []
    for place, (part, size) in sorted(pieces.items()):
        kind = next((one for one in kinds if one["part"] == part and (part or abs(one["size"] - size) <= SAME * max(one["size"], size))), None)
        if kind is None:
            kinds.append({"part": part, "size": size, "places": [place]})
        else:
            kind["size"] = max(kind["size"], size)
            kind["places"].append(place)
    if len(kinds) < 2:
        return {place: LIGHT if n % 2 else ORANGE for kind in kinds for n, place in enumerate(kind["places"])}
    most = max(kind["size"] for kind in kinds)
    biggest = next(kind for kind in kinds if kind["size"] >= most * (1 - SAME))
    rest = [kind for kind in kinds if kind is not biggest]
    least = min(kind["size"] for kind in rest)
    # Where nothing is small, the smallest is what stands out.
    small = [kind for kind in rest if kind["size"] < most * BIG] or [kind for kind in rest if kind["size"] <= least * (1 + SAME)][-1:]
    return {place: SLATE if kind is biggest else ORANGE if any(kind is one for one in small) else LIGHT for kind in kinds for place in kind["places"]}


def worn(sizes):
    """{node name: the name that says its automatic color}, for those of these nodes that have one other than a print's own.
    `sizes` is {node name: its surface in mm², 0 for what is bought}."""
    parts, pieces = [], {}
    for name, size in sizes.items():
        paint, part, at = (name.split("@") + ["", ""])[:3]
        body = re.match(r"body-(\d+)-", paint)
        place = int(at) if at else int(body[1]) if body else None
        parts.append((name, paint, place))
        if place is not None and size and paint != "context" and not paint.startswith("hardware-") and not paint.endswith("-paint"):
            pieces[place] = part, pieces.get(place, (part, 0))[1] + size
    colors, out = _by_size(pieces), {}
    for name, paint, place in parts:
        if paint == "part" or paint.startswith("body-"):
            color = colors.get(place, ORANGE)
        elif cut := re.fullmatch(r"piece-(\d+)-1", paint):
            color, place = ALTERNATE, cut[1]
        else:
            continue
        if color != ORANGE:
            out[name] = f"color-{color}-{place}{name[len(paint):]}"
    return out


def colored(glb):
    """The GLB with those names in it, for a phone, which only knows the colors that a name says."""
    import trimesh

    length = struct.unpack_from("<I", glb, 12)[0]
    said = json.loads(glb[20 : 20 + length])
    if sum("mesh" in node for node in said.get("nodes", ())) < 2:
        return glb
    names = worn(surfaces(trimesh.load(io.BytesIO(glb), file_type="glb", process=False)))
    if not names:
        return glb
    for one in [*said["nodes"], *said["meshes"]]:
        one["name"] = names.get(one.get("name"), one.get("name"))
    text = json.dumps(said, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    rest = glb[20 + length :]
    return glb[:8] + struct.pack("<II", 20 + len(text) + len(rest), len(text)) + glb[16:20] + text + rest
