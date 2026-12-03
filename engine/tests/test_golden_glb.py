"""The iOS app has its own small GLB reader, written against exactly what `to_glb` writes.
`golden/part.glb` is the file both sides test: this keeps the engine writing it, and
`ios/nurbTests/PartTests.swift` keeps the app reading it.

When a change to the writer is meant, write the file again and run the iOS tests:

    uv run python tests/test_golden_glb.py
"""

import io
import json
import pathlib
import struct

import numpy as np
import trimesh
from build123d import Box, Plane, Pos, Rectangle

from nurb import add_color, add_text, builder, show_with

GOLDEN = pathlib.Path(__file__).parent / "golden" / "part.glb"


def part():
    """One of everything a node can be: the part with a bridge, its lettering, a body in
    its own color, and scenery beside it."""
    table = Pos(0, 0, 6) * (Box(40, 20, 12) - Pos(0, 0, -3) * Box(24, 20, 6))
    blue = add_color(table, "#2f6fed", Pos(14, 0, 14) * Box(6, 6, 4))
    area = (Plane.XY.offset(12) * Pos(-6, 0) * Rectangle(20, 12)).face()
    return show_with(add_text(blue, "AB", area), Pos(60, 0, 5) * Box(10, 10, 10))


def layout(glb):
    """What a reader has to know: every node and the shape of its buffers, and no count
    that another kernel version could change."""
    size = struct.unpack_from("<I", glb, 12)[0]
    doc = json.loads(glb[20 : 20 + size])
    nodes = {}
    for node in doc["nodes"]:
        if "mesh" not in node:
            continue
        (mesh,) = doc["meshes"][node["mesh"]]["primitives"]
        kinds = {
            name: (doc["accessors"][at]["type"], doc["accessors"][at]["componentType"])
            for name, at in {**mesh["attributes"], "indices": mesh["indices"]}.items()
        }
        nodes[node["name"]] = {
            "kinds": kinds,
            "mode": mesh.get("mode", 4),
            "matrix": node.get("matrix"),
            "stride": any("byteStride" in view for view in doc["bufferViews"]),
        }
    return nodes


def test_the_writer_still_writes_what_the_phone_reads():
    made, kept = builder.to_glb(part()), GOLDEN.read_bytes()
    assert layout(made) == layout(kept)
    new, old = (trimesh.load(io.BytesIO(glb), file_type="glb") for glb in (made, kept))
    assert list(new.geometry) == list(old.geometry)
    for name in old.geometry:
        np.testing.assert_allclose(new.geometry[name].bounds, old.geometry[name].bounds, atol=0.01)


if __name__ == "__main__":
    GOLDEN.write_bytes(builder.to_glb(part()))
    print(json.dumps(layout(GOLDEN.read_bytes()), indent=2))
