"""polish() says which edges it left sharp, and the build carries it to stats and inspect."""

import pathlib
import importlib

from build123d import Box, Location, Part

from nurb import builder, engine_run, mcp_server

# `from nurb import polish` hands back the function, which `__init__` binds over the module.
polish_mod = importlib.import_module("nurb.polish")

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


def test_a_body_polished_before_takes_one_chamfer_and_comes_out_the_same(monkeypatch):
    calls, chamfer = [], polish_mod._chamfer
    monkeypatch.setattr(polish_mod, "_chamfer", lambda *a: calls.append(1) or chamfer(*a))

    def polished(edges=lambda body: body.edges(), size=1.5, **moved):
        body = Box(20, moved.get("depth", 20), 2)
        calls.clear()
        log = polish_mod.LOG.set([])
        try:
            out = polish_mod.polish(body, edges(body), size)
            asked, kept, dropped = polish_mod.LOG.get()[0]
        finally:
            polish_mod.LOG.reset(log)
        return len(calls), (out.volume, len(out.faces()), asked, kept, [tuple(e.center()) for e in dropped])

    polish_mod._LANDED.clear()
    tries, first = polished()
    again, second = polished()
    assert tries > 1 and again == 1 and second == first
    # Another body, size or set of edges is another question.
    for other in (dict(depth=21), dict(size=1.4), dict(edges=lambda body: body.edges()[:6])):
        assert polished(**other)[0] != 1 or other.get("edges")
    assert len(polish_mod._LANDED) == 4


def test_a_list_of_solids_still_polishes():
    solids = (Box(20, 20, 6) + Box(5, 5, 5).moved(Location((40, 0, 0)))).solids()
    out = polish_mod.polish(solids, solids.edges(), 0.5)
    assert out.volume < sum(s.volume for s in solids)
