"""Inventory labels can be more specific than the geometry helpers."""

import json

import pytest

from nurb import inventory, mcp_server, workshop


@pytest.fixture(autouse=True)
def drawer(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))


def test_assortment_preserves_all_four_rows_without_conflating_styles():
    rows = []
    for thread in ("M2", "M3", "M4", "M5"):
        rows += [
            {"kind": "washer", "size": thread, "style": "flat"},
            {"kind": "washer", "size": thread, "style": "lock"},
            {"kind": "nut", "size": thread, "count": 130},
        ]
        rows.extend({"kind": "screw", "head": "button", "size": thread, "length": n} for n in (8, 12, 16, 20))
    preview = workshop.import_hardware(rows)
    assert len(preview["additions"]) == 28
    assert not workshop.saved_hardware()
    result = workshop.import_hardware(preview["additions"], save=True)
    assert result["hardware"] == preview["additions"] == workshop.saved_hardware()
    assert workshop.import_hardware(rows, save=True)["duplicates"] == 28
    assert [r["name"] for r in result["hardware"][:4]] == [
        "M2 flat washer", "M2 lock washer", "M2 hex nut", "M2 × 8 mm button-head screw"
    ]


def test_catalog_round_trip_and_chat_tool_agree():
    tools = json.loads(mcp_server.TOOLS_FILE.read_text(encoding="utf-8"))
    fields = next(t for t in tools if t["name"] == "save_hardware")["inputSchema"]["properties"]
    assert set(fields["kind"]["enum"]) == set(workshop.HARDWARE_KINDS)
    assert set(fields["head"]["enum"]) == set(inventory.HEADS)
    items = [{"kind": kind, "size": example} for kind, (_, _, example) in inventory.PARTS.items() if kind != "other"]
    items.extend({"kind": "screw", "size": "#6-32", "head": head, "length": 12} for head in inventory.HEADS)
    for kind in ("nut", "washer"):
        items.extend({"kind": kind, "style": style, "size": "M2.5"} for style in inventory.CATALOG[kind])
    items.append({"kind": "tube", "size": '1/4" PTFE'})
    result = workshop.import_hardware(items, save=True)
    assert len(result["additions"]) == len(items)
    assert workshop.saved_hardware() == result["additions"]
    assert workshop.import_hardware(items)["duplicates"] == len(items)


def test_dont_guess_missing_or_corrupt_sizes():
    rows = [
        {"kind": "washer", "size": "M3"},
        {"kind": "screw", "size": "M3", "length": 8, "head": " "},
        {"kind": "nut", "size": "M3", "style": "unknown"},
        {"kind": "spring", "size": '3"]\nfoo = 1'},
        {"kind": "battery", "size": "3.7 V 4400 mAh"},
        {"kind": "motor", "size": None},
        {"kind": "motor", "size": "unknown"},
        {"kind": "motor", "size": "NEMA 17" * 1000},
    ]
    assert workshop.import_hardware(rows, save=True)["skipped"] == len(rows)
    assert workshop.saved_hardware() == []


def test_uncertain_and_unsupported_rows_never_get_saved_even_with_valid_dimensions():
    screw = {"kind": "screw", "head": "button", "size": "M3", "length": 10}
    rows = [
        {**screw, "status": "clarify", "label": "M3 screw", "reason": "10 or 16 mm?"},
        {**screw, "status": "unsupported"},
        {**screw, "status": "maybe"},
        {**screw, "status": ["recognized"]},
        {"kind": "screw", "length": 4, "size": "M4"},
        {"kind": "unknown-type", "size": "M2"},
        {"kind": "other", "size": "Mystery 42"},
        {"kind": "nut", "size": "M5"},
    ]
    result = workshop.import_hardware(rows, save=True)
    assert result["clarify"][0] == {"kind": "screw", "label": "M3 screw", "reason": "10 or 16 mm?"}
    assert "head style" in result["clarify"][-1]["reason"]
    assert len(result["clarify"]) == 4
    assert len(result["unsupported"]) == 3
    assert [item["name"] for item in workshop.saved_hardware()] == ["M5 hex nut"]
    assert workshop.save_hardware(rows[-2])[-1]["name"] == "Mystery 42"


def test_clarification_text_is_bounded_and_never_treated_as_dimensions():
    scan = workshop.review_hardware([{"status": "clarify", "label": " loose   screw ", "reason": "M3 " * 300}], [])
    assert not scan["additions"]
    issue = scan["clarify"][0]
    assert issue["label"] == "loose screw"
    assert len(issue["reason"]) == 160


def test_sensor_markings_with_different_line_breaks_are_one_model():
    rows = [{"kind": "sensor", "size": model} for model in ("BNO-055", "BNO 055", "bno055", "BNO085")]
    result = workshop.import_hardware(rows, save=True)
    assert [r["size"] for r in result["additions"]] == ["BNO055", "BNO085"]
    assert result["duplicates"] == 2
