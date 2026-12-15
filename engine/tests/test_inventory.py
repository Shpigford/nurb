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
    items = [{"kind": kind, "size": example} for kind, (_, _, example) in inventory.PARTS.items()]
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
        {"kind": "motor", "size": None},
        {"kind": "motor", "size": "unknown"},
        {"kind": "motor", "size": "NEMA 17" * 1000},
    ]
    assert workshop.import_hardware(rows, save=True)["skipped"] == len(rows)
    assert workshop.saved_hardware() == []
