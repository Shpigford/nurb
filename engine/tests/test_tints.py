"""One design has one set of colors. `tints.json` is also what the 3D view of the app has to answer: see tints.test.ts."""

import json
import pathlib
import re

import numpy as np
import pytest
import trimesh

from nurb import instructions, raster, tints

CASES = json.loads(pathlib.Path(__file__).with_name("tints.json").read_text(encoding="utf-8"))
VIEW_JS = pathlib.Path(__file__).parents[2] / "packages/ui/share/view.js"


def _glb(names):
    scene = trimesh.Scene()
    for i, name in enumerate(names):
        mesh = trimesh.creation.box((10, 10, 10))
        mesh.apply_translation((14 * i, 0, 0))
        mesh.metadata["placed"] = [{"faces": len(mesh.faces), "kind": "part", "name": "", "piece": str(i)}]
        scene.add_geometry(mesh, node_name=name, geom_name=name)
    return scene.export(file_type="glb")


@pytest.mark.parametrize("case", CASES, ids=lambda case: case["what"])
def test_pictures_steps_and_phones_have_the_colors_of_the_3d_view(case):
    names = [name for name, color in case["nodes"].items() if color]
    wanted = [case["nodes"][name] for name in names]
    glb = _glb(case["nodes"])
    # Every box shows its top, which is in the color itself.
    pixels = raster.frame(glb, width=900, height=500, shadow=None, ghost=False)
    seen = {bytes(row[:3]).hex() for row in np.unique(pixels.reshape(-1, 4), axis=0)}
    assert {"ff7050" if color == tints.BODIES[0] else color for color in wanted} <= seen
    for called in ([name for name, _, _ in instructions._rows(glb)], list(trimesh.load(trimesh.util.wrap_as_stream(tints.colored(glb)), file_type="glb").geometry)):
        told = [re.match("color-(.{6})-", name) for name in called if not name.startswith(("context", "hardware"))]
        assert sorted(one[1] if one else tints.BODIES[0] for one in told) == sorted(wanted)


def test_the_page_of_a_published_project_has_the_same_colors():
    assert re.search(r"const BODIES = \[(.*?)\]", VIEW_JS.read_text(encoding="utf-8"))[1] == ", ".join(f"0x{color}" for color in tints.BODIES)


def test_a_plate_shows_each_piece_as_the_design_does(tmp_path):
    from nurb import builder

    (tmp_path / "parts").mkdir()
    for name, size in (("low", 10), ("high", 20)):
        (tmp_path / "parts" / f"{name}.py").write_text(f"from nurb import *\n\n\n@part\ndef {name}(draft=False):\n    return Box(10, 10, {size})\n")
    whole = tmp_path / "parts" / "both.py"
    whole.write_text('from nurb import *\n\n\n@assembly\ndef both():\n    return use("low"), Pos(0, 0, 15) * use("high")\n')
    assert builder.worn(builder.build(whole)[0]) == {"0": "#ff5230", "1": "#e6e1d8"}


def test_two_tones_meet_in_a_line_on_a_curved_wall():
    ball = trimesh.creation.uv_sphere(radius=20, count=(24, 24))
    picture = raster.frame(raster.Shot([("part", ball)]), "back", width=400, height=400, shadow=None)
    under = (picture[..., :3] == raster.UNDER).all(axis=2) & (picture[..., 3] == 255)
    top = under.argmax(axis=0)[150:250]
    assert under.any(axis=0)[150:250].all() and np.abs(np.diff(top)).max() <= 1
