"""The colors the pieces of a design wear when nobody chose any, so one can be told from the next.

A build doesn't write them down: its nodes say `part@bowl@0` and `part@sieve@1`, and whoever shows them gives the colors. The
3D views do it in `bodyTints` of packages/ui/src/viewer/scene.ts and in packages/ui/share/view.js, and everything else asks
here: the pictures, the steps, the plates and the phones. `tests/tints.json` holds what all of them have to answer.

They are for the eye only. A print file names no color that nobody chose, because each one would ask for a spool of its own.
Nothing in here imports `nurb`, for the same reason as in raster.py.
"""

import json
import re
import struct

# As BODIES in scene.ts. The first is a print's own, and a piece that wears it keeps its name.
BODIES = ("ff5230", "e6e1d8", "4f8a83", "8c6a9e", "5b6b80", "b98a6a")
ALTERNATE = "b93a1e"  # every other piece of a part that is cut to fit the bed


def worn(names):
    """{node name: the name that says its automatic color}, for those of these nodes that have one other than a print's own."""
    parts = [(name, *(name.split("@") + ["", ""])[:3]) for name in names]
    parts = [(name, paint, part, at) for name, paint, part, at in parts if paint != "context" and not paint.startswith("hardware-")]
    if any(re.match("color-[0-9a-f]{6}-", paint) for _, paint, _, _ in parts):
        return {}
    kinds = {}
    for _, _, part, at in sorted((row for row in parts if row[3]), key=lambda row: int(row[3])):
        kinds.setdefault(part or f"#{at}", len(kinds))
    out = {}
    for name, paint, part, at in parts:
        if paint == "text":
            continue
        if at:
            color = BODIES[(kinds[part or f"#{at}"] if len(kinds) > 1 else int(at) % 2) % len(BODIES)]
        elif body := re.fullmatch(r"body-\d+-(\d+)", paint):
            color = BODIES[int(body[1]) % len(BODIES)]
        else:
            color = ALTERNATE if re.fullmatch(r"piece-\d+-1", paint) else BODIES[0]
        if color != BODIES[0]:
            number = at or paint.split("-")[1]
            out[name] = f"color-{color}-{number}{name[len(paint):]}"
    return out


def colored(glb):
    """The GLB with those names in it, for a phone, which only knows the colors that a name says."""
    length = struct.unpack_from("<I", glb, 12)[0]
    said = json.loads(glb[20 : 20 + length])
    names = worn([node["name"] for node in said.get("nodes", ()) if "mesh" in node and "name" in node])
    if not names:
        return glb
    for one in [*said["nodes"], *said["meshes"]]:
        one["name"] = names.get(one.get("name"), one.get("name"))
    text = json.dumps(said, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    rest = glb[20 + length :]
    return glb[:8] + struct.pack("<II", 20 + len(text) + len(rest), len(text)) + glb[16:20] + text + rest
