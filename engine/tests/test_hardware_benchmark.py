"""Offline checks. Live scans require an explicit choice to send photographs."""

import importlib.util
from pathlib import Path

import pytest

file = Path(__file__).resolve().parents[2] / "desktop/benchmarks/hardware/bench.py"
spec = importlib.util.spec_from_file_location("hardware_bench", file)
bench = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bench)


def test_answer_key_and_scoring_contract():
    cases = bench.read(bench.CASES)
    bench.check(cases)
    assert len({c["sha256"] for c in cases}) >= 100
    assert {"unrelated", "low-light", "organizer", "bag", "marking", "unlabeled", "unsupported", "chat"} <= {c["group"] for c in cases}
    perfect = [{"id": c["id"], "items": c["expected"]} for c in cases]
    assert bench.evaluate(cases, perfect)["passed"]
    assert not bench.evaluate(cases, perfect[:-1])["passed"]
    with pytest.raises(ValueError):
        bench.evaluate(cases, perfect + perfect[:1])


def test_scoring_compares_whole_items_after_import_and_counts_unrelated_saves():
    item = dict(kind="screw", size="M3", head="flat", length=8)
    cases = [dict(id="bin", group="organizer", expected=[item]), dict(id="cat", group="unrelated", expected=[])]
    rows = [dict(id="bin", items=[item, item]), dict(id="cat", items=[])]
    result = bench.evaluate(cases, rows)
    assert result["passed"] and result["counts"]["filtered"] == 1
    assert result["by_kind"]["screw"]["matched"] == 1
    assert result["by_kind"]["bearing"]["expected"] == 0
    rows[0]["items"] = [dict(item, head="button")]
    rows[1]["items"] = [dict(item, length=20)]
    result = bench.evaluate(cases, rows)
    assert not result["passed"] and result["recall"] == result["precision"] == 0
    assert result["counts"]["unverified"] == result["counts"]["unrelated"] == 1
    assert not bench.evaluate(cases, [dict(id="bin", error="timeout"), rows[1]])["passed"]


def test_cached_photo_must_match_a_verified_encoding(tmp_path, monkeypatch):
    row = dict(id="one", url="https://example.org/item.jpg", sha256="b" * 64)
    path = tmp_path / (row["sha256"] + ".jpg")
    path.write_bytes(b"wrong")
    monkeypatch.setattr(bench.subprocess, "check_output", lambda _: b"changed source")
    with pytest.raises(ValueError, match="Source changed"):
        bench.fetch([row], tmp_path)


def test_a_single_unverified_size_fails_even_above_the_precision_target():
    item = dict(kind="nut", size="M3")
    cases = [dict(id=i, expected=[item], group="bag") for i in range(110)]
    got = [dict(id=i, items=[item]) for i in range(110)]
    got[5]["items"].append(dict(item, size="M4"))
    score = bench.evaluate(cases, got)
    assert score["precision"] > .99 and not score["passed"]
