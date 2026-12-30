"""One design has one set of colors. `tints.json` is also what the 3D view of the app has to answer: see tints.test.ts."""

import io
import json
import math
import pathlib
import re
import zipfile

import numpy as np
import pytest
import trimesh

from nurb import instructions, raster, tints

CASES = json.loads(pathlib.Path(__file__).with_name("tints.json").read_text(encoding="utf-8"))


def _glb(nodes):
    """A box for each node with the surface the case gives it, one beside the other."""
    scene, at = trimesh.Scene(), 0
    for i, (name, said) in enumerate(nodes.items()):
        side = math.sqrt(said["surface"] / 6)
        mesh = trimesh.creation.box((side, side, side))
        mesh.apply_translation((at + side / 2, 0, 0))
        at += side + 4
        mesh.metadata["placed"] = [{"faces": len(mesh.faces), "kind": "part", "name": "", "piece": str(i), **({"how": "bought"} if said.get("bought") else {})}]
        scene.add_geometry(mesh, node_name=name, geom_name=name)
    return scene.export(file_type="glb")


@pytest.mark.parametrize("case", CASES, ids=lambda case: case["what"])
def test_pictures_steps_and_phones_have_the_colors_of_the_3d_view(case):
    wanted = {name: said["color"] for name, said in case["nodes"].items() if said["color"]}
    glb = _glb(case["nodes"])
    # Every box shows its top, which is in the color itself.
    pixels = raster.frame(glb, width=1200, height=500, shadow=None, ghost=False)
    seen = {bytes(row[:3]).hex() for row in np.unique(pixels.reshape(-1, 4), axis=0)}
    assert {"ff7050" if color == tints.ORANGE else color for color in wanted.values()} <= seen
    phone = trimesh.load(io.BytesIO(tints.colored(glb)), file_type="glb").geometry
    for called in ([name for name, _, _ in instructions._rows(glb)], list(phone)):
        told = [re.match("color-(.{6})-", name) for name in called if not name.startswith(("context", "hardware"))]
        assert sorted(one[1] if one else tints.ORANGE for one in told) == sorted(wanted.values())


def test_a_plate_shows_each_piece_as_the_design_does(tmp_path):
    from nurb import builder

    (tmp_path / "parts").mkdir()
    for name, size in (("low", 10), ("high", 20)):
        (tmp_path / "parts" / f"{name}.py").write_text(f"from nurb import *\n\n\n@part\ndef {name}(draft=False):\n    return Box(10, 10, {size})\n")
    whole = tmp_path / "parts" / "both.py"
    whole.write_text('from nurb import *\n\n\n@assembly\ndef both():\n    return use("low"), Pos(0, 0, 15) * use("high")\n')
    shape = builder.build(whole)[0]
    assert builder.worn(shape) == {"0": "#ff5230", "1": "#6f7b8b"}
    # And its print file still names no color, because each one would ask for a spool.
    builder.write_3mf(shape, tmp_path / "both.3mf")
    model = zipfile.ZipFile(tmp_path / "both.3mf").read("3D/3dmodel.model").decode()
    assert "displaycolor" not in model and "extruder" not in model


def test_two_tones_meet_in_a_line_on_a_curved_wall():
    ball = trimesh.creation.uv_sphere(radius=20, count=(24, 24))
    picture = raster.frame(raster.Shot([("part", ball)]), "back", width=400, height=400, shadow=None)
    under = (picture[..., :3] == raster.UNDER).all(axis=2) & (picture[..., 3] == 255)
    top = under.argmax(axis=0)[150:250]
    assert under.any(axis=0)[150:250].all() and np.abs(np.diff(top)).max() <= 1
