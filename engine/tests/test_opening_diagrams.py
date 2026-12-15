"""Measurement cards keep the scan still even when the holder lies on its end."""

import base64
import io
import json

import numpy as np
import pytest
import trimesh
from build123d import Box, Cylinder, Pos, Rot
from PIL import Image

from nurb import builder, db, mcp_server, object_fit, objects, pocket, serve

SOURCE = '''from nurb import *

@part
def tray():
    shell = Box(86, 56, 18) - Pos(0, 0, 4) * Box(82, 52, 18)
    pose = Pos(0, 0, 43) * Rot(0, 90, 0)
    return show_with(pose * shell, pose * Pos(0, 0, -5) * scanned("pack"), insert="-X", access={})
'''


def test_print_rotation_keeps_both_cards_in_the_same_view(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Tray")

    def call(tool, **args):
        result = mcp_server.dispatch(conn, tool, dict(project_id=project, **args), "")
        assert not result.is_error, result.content[0].text
        return json.loads(result.content[0].text)

    path = tmp_path / "pack.stl"
    trimesh.creation.box([80, 50, 22]).apply_translation([0, 0, 11]).export(path)
    call("add_object", path=str(path))
    first = call("write_part_source", part_name="tray", source=SOURCE)
    assert first["asked"] == ["tray_max_y", "tray_max_z"]
    assert all("as shown" not in f["message"] for f in first["findings"])
    asks = mcp_server._open_asks(conn, project)
    cards = [m["payload"]["ask"] for m in serve._project(conn, project)["messages"]
             if (m.get("payload") or {}).get("type") == "ask"]
    assert [card["name"] for card in cards] == ["short side", "long side"]
    for i, card in enumerate(cards):
        assert card["name"] in card["measure"] and "as shown" in card["measure"]
        image = np.asarray(Image.open(io.BytesIO(base64.b64decode(card["diagram"]))).convert("RGBA"))
        y, x = np.where((image == [255, 132, 92, 255]).all(axis=2))
        # The vertical dimension sits to the right, the horizontal one underneath.
        assert (np.bincount(y).max() > np.bincount(x).max()) == (i == 1)
        assert not image[0, 0, 3]
    assert asks[0][1]["projection"]["basis"] == asks[1][1]["projection"]["basis"]
    assert mcp_server._outdated_card(asks[0][1], first["stats"]["object_fit"]["spans"][1])
    call("write_part_source", part_name="tray", source=SOURCE + "\n")
    assert mcp_server._open_asks(conn, project) == asks
    assert not mcp_server.answer_ask(conn, project, asks[0][0], "short", size="49", how="calipers")["say"]
    reply = mcp_server.answer_ask(conn, project, asks[1][0], "long", size="79", how="calipers")
    assert "Short side: 49 mm" in reply["say"] and "Long side: 79 mm" in reply["say"]
    assert {m["name"]: m["value"] for m in db.measurements_of(conn, project)} == {"tray_max_y": 49, "tray_max_z": 79}
    conn.close()


@pytest.mark.parametrize("pose, insert", [(Pos(), "-Z"), (Rot(180, 0, 0), "Z"), (Rot(0, 90, 0), "-X")])
def test_limits_exclude_the_overhang_and_include_the_cut(pose, insert):
    # A flared head above the holder must not widen the measured opening.
    body = trimesh.creation.box([40, 24, 24]).apply_translation([0, 0, 12])
    head = trimesh.creation.box([60, 32, 8]).apply_translation([0, 0, 30])
    scan = objects.Scan("device", trimesh.util.concatenate([body, head]))
    placed = pose * Pos(4, 8, 0) * scan
    tray = Pos(4, 8, 6) * (Box(50, 34, 18) - Pos(0, 0, 3) * Box(42, 26, 18))
    spans = list(pocket._opening(builder.to_mesh(pose * tray), placed.mesh, insert, placed))
    assert len(spans) == 2
    for _, _, estimate, view, _ in spans:
        direction = int(view["vertical"])
        length = np.ptp(np.asarray(view["tips"])[:, direction])
        assert length == pytest.approx(estimate)
        assert length == pytest.approx([40, 24][direction])
        assert object_fit.opening_diagram(scan.mesh, view).startswith(b"\x89PNG")


def test_diameter_card_uses_the_widest_sampled_direction():
    mesh = trimesh.creation.cylinder(radius=20, height=25, sections=64).apply_translation([0, 0, 12.5])
    mesh.vertices[:, 1] *= 1.04
    scan = objects.Scan("jar", mesh)

    tray = Pos(0, 0, 6) * (Cylinder(26, 18) - Pos(0, 0, 3) * Cylinder(22, 18))
    [(axis, _, estimate, view, _)] = pocket._opening(builder.to_mesh(tray), mesh, "-Z", scan)
    assert axis == "diameter" and estimate == pytest.approx(41.6)
    assert view["basis"][0] == pytest.approx([0, 1, 0])
    assert not view["vertical"]
