"""polish() says which edges it left sharp, and the build carries it to stats and inspect."""

import pathlib
import sys

from build123d import Box, Part

from nurb import builder, engine_run, mcp_server

# `from nurb import polish` hands back the function, which `__init__` binds over the module.
polish_mod = sys.modules["nurb.polish"]

NOTCH = pathlib.Path(__file__).parents[1] / "examples" / "notch"

FUSED = """from nurb import *


@part
def fused():
    body = Box(20.0, 20.0, 2.0)
    polished = polish(body, body.edges(), 1.5)
    return polished + Pos(30, 0, 0) * Box(5.0, 5.0, 5.0)
"""


def test_outside_a_build_polish_returns_only_the_shape():
    body = Box(20, 20, 2)
    out = polish_mod.polish(body, body.edges(), 1.5)
    assert isinstance(out, Part)
    assert polish_mod.LOG.get() is None
    assert not hasattr(out, "_nurb_polish")


def test_the_report_survives_what_the_part_does_after_polish(tmp_path):
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "fused.py"
    path.write_text(FUSED)
    shape, _, _ = builder.build(path)
    asked, kept, placed = polish_mod.sharp_edges(shape)
    # 2mm of plate leaves no room for a 1.5mm chamfer on both top and bottom edges.
    assert asked == 12 and kept < asked and len(placed) == asked - kept
    assert polish_mod.LOG.get() is None  # closed again after the build


STOOD = """from nurb import *


@part
def stood():
    body = Box(40.0, 20.0, 2.0)
    return stand(polish(body, body.edges(), 1.5), fins=False)
"""


def test_edges_that_moved_after_polish_are_counted_and_never_placed(tmp_path):
    # stand() turns what polish returned, so where polish saw an edge is empty air now.
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "stood.py"
    path.write_text(STOOD)
    shape, _, _ = builder.build(path)
    asked, kept, placed = polish_mod.sharp_edges(shape)
    assert kept < asked and placed == []
    assert polish_mod.stats(shape)["sharp"] == []


def test_a_part_that_drops_edges_reports_them_in_stats_and_inspect():
    result = engine_run._build_in_process(NOTCH, "holder_calipers", overrides={"chamfer_size": 1.5})
    assert result["error"] is None
    report = result["stats"]["polish"]
    assert (report["asked"], report["kept"]) == (26, 23)
    assert len(report["sharp"]) == 3
    for edge in report["sharp"]:
        assert len(edge["at"]) == 3 and edge["length"] > 0
        assert len(edge["line"]) >= 6 and len(edge["line"]) % 3 == 0
    text = "\n".join(result["inspect"])
    assert "polish  kept 23 of 26 edges, 3 left sharp" in text
    at = report["sharp"][0]["at"]
    assert f"({at[0]:7.2f},{at[1]:7.2f},{at[2]:7.2f})" in text


def test_a_part_that_keeps_every_edge_says_so():
    result = engine_run._build_in_process(NOTCH, "holder_calipers")
    assert result["stats"]["polish"] == {"asked": 26, "kept": 26, "sharp": []}
    assert "polish  kept all 26 edges" in "\n".join(result["inspect"])


def test_the_agent_gets_counts_without_the_viewer_paths():
    stats = {"ms": 1.0, "polish": {"asked": 3, "kept": 2, "sharp": [{"at": [0, 0, 0], "length": 1.0, "line": [0] * 6}]}}
    assert mcp_server._agent_stats(stats) == {"ms": 1.0, "polish": {"asked": 3, "kept": 2}}
    assert mcp_server._agent_stats({"ms": 1.0}) == {"ms": 1.0}
