"""A comparison builds both options without creating either in the library."""

import base64
import json

import pytest

from nurb import bending, db, designs, engine_run, slicing
from test_plate import call, conn  # noqa: F401
from test_spec import SPEC, requested

CLIP = dict(method="Edge clip", tradeoff="Slips off for cleaning but needs a free edge.", requires_drilling=False,
            source="""from nurb import *

@part
def bracket(width=50.0):
    return Box(width, 20, 5) - Pos(4, 0, 0) * Box(width, 12, 8)
""")
SCREW = dict(method="Screw plate", tradeoff="Sits flat but needs two holes.", requires_drilling=True,
             source="""from nurb import *

@part
def bracket(width=50.0):
    return Box(width, 20, 5) - Pos(-15, 0, 0) * Cylinder(2, 8) - Pos(15, 0, 0) * Cylinder(2, 8)
""")


@pytest.fixture
def project(conn):  # noqa: F811
    return db.create_project(conn, "Mount")


def compare(conn, project, **changes):
    args = dict(project_id=project, part_name="bracket", no_drilling=False, priority="tradeoff", designs=[CLIP, SCREW])
    failed, result = call(conn, "compare_designs", args | changes)
    assert not failed, result
    return result


def save(conn, project, option, **extra):
    args = dict(project_id=project, part_name="bracket", design_id=option["design_id"])
    return call(conn, "write_part_source", args | extra)


def test_choice_adopts_only_the_draft(conn, project):
    part, name = db.create_draft_part(conn, project)
    db.add_message(conn, project, "user", "What are my mounting options?", {}, part=name)
    result = compare(conn, project, priority="seconds")
    assert "wait" in result["next"]
    clip, screw = result["options"]
    # The only write is the card that shows the person both designs, in the offered order.
    card, = conn.execute("SELECT payload, part FROM messages WHERE project_id=? AND role='assistant'", (project,))
    shown = json.loads(card["payload"])
    assert shown["type"] == "designs" and card["part"] == name
    assert [d["method"] for d in shown["designs"]] == [clip["method"], screw["method"]]
    assert all(base64.b64decode(d["picture"]).startswith(b"\x89PNG") for d in shown["designs"])
    assert all("picture" not in row for row in result["options"])
    assert [clip["tradeoff"], screw["tradeoff"]] == [CLIP["tradeoff"], SCREW["tradeoff"]]
    for row in (clip, screw):
        assert row["size_mm"] == [50, 20, 5]
        assert {"seconds", "grams", "source"}.isdisjoint(row)
    assert save(conn, project, screw)[0]
    db.add_message(conn, project, "user", "Which is stronger?", {}, part=name)
    assert save(conn, project, clip)[0]
    db.add_message(conn, project, "user", "The first one", {}, part=name)
    assert "named option" in save(conn, project, screw)[1]
    db.add_message(conn, project, "user", "No drilling please.", {}, part=name)
    assert "needs drilling" in save(conn, project, screw)[1]
    db.add_message(conn, project, "user", "Second please", {}, part=name)
    assert "needs drilling" in save(conn, project, screw)[1]
    db.add_message(conn, project, "user", "Use the edge clip", {}, part=name)
    assert save(conn, project, clip, source=SCREW["source"])[0]
    failed, saved = save(conn, project, clip)
    assert not failed and saved["changed"], saved
    assert save(conn, project, screw)[0]
    row, = db.parts_of(conn, project)
    assert row["id"] == part and row["source"] == CLIP["source"] and not row["card_md"]
    for table in ("part_revisions", "build_runs"):
        assert conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0] == 1


def test_no_drilling_before_build(conn, project, monkeypatch):
    db.add_message(conn, project, "user", "Mount it without drilling", {})
    build = designs._build

    def check(path, deadline):
        assert path.read_text() == CLIP["source"]
        return build(path, deadline)

    monkeypatch.setattr(designs, "_build", check)
    clip, = compare(conn, project)["options"]
    assert clip["method"] == "Edge clip"
    assert not save(conn, project, clip)[0]


def test_measurements_and_build_failures(conn, project):
    assert not call(conn, "pin_spec", dict(SPEC, project_id=project, acceptance=[requested()]))[0]
    off = dict(CLIP, source=CLIP["source"].replace("50.0", "48.0"))
    result = compare(conn, project, designs=[off, dict(SCREW, source="broken")])
    assert result["options"] == [] and len(result["rejected"]) == 2
    assert not db.parts_of(conn, project)
    close = dict(CLIP, source=CLIP["source"].replace("50.0", "49.95"))
    screw, = compare(conn, project, designs=[close, SCREW], priority="fit")["options"]
    assert screw["requirements"][0]["actual"] == 50 and screw["requires_drilling"]


def test_estimates_share_one_preset(conn, project, monkeypatch):
    calls = []
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))

    def run(model, target, *kit, settings, timeout, **more):
        assert settings["wall_loops"] == "3"
        assert model.stat().st_size and 0 < timeout <= 30
        calls.append(kit)
        return ((600 if len(calls) == 1 else 400, None), target)

    monkeypatch.setattr(slicing, "run", run)
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    winner, = compare(conn, project, priority="seconds")["options"]
    assert winner["method"] == "Screw plate" and winner["seconds"] == 400 and "grams" not in winner
    assert len(calls) == 2 and calls[0] == calls[1]


def test_stale_choice_and_approval(conn, project, monkeypatch):
    part = db.create_part(conn, project, "bracket", SCREW["source"])
    clip, = compare(conn, project, no_drilling=True)["options"]
    monkeypatch.setattr(engine_run, "needs_approval",
        lambda conn, pid: bool((conn.execute("SELECT needs_approval FROM projects WHERE id=?", (pid,)).fetchone() or [0])[0]))
    conn.execute("UPDATE projects SET needs_approval=1")
    assert "Trust and build" in save(conn, project, clip)[1]
    conn.execute("UPDATE projects SET needs_approval=0")
    db.add_revision(conn, part, SCREW["source"] + "\n")
    assert "changed" in save(conn, project, clip)[1]
    assert db.parts_of(conn, project)[0]["source"] == SCREW["source"] + "\n"


def test_expiry_and_changed_requirements(conn, project, monkeypatch):
    clip, = compare(conn, project, no_drilling=True)["options"]
    assert not call(conn, "pin_spec", dict(SPEC, project_id=project, acceptance=[requested()]))[0]
    assert "changed" in save(conn, project, clip)[1]
    clip, = compare(conn, project, no_drilling=True)["options"]
    monkeypatch.setattr(designs, "time", type("Clock", (), {"monotonic": lambda: float("inf")}))
    assert "expired" in save(conn, project, clip)[1]
    assert not db.parts_of(conn, project)


def test_external_reply_and_empty_failure(conn, project):
    db.add_message(conn, project, "user", "An earlier desktop request", {})
    clip, screw = compare(conn, project)["options"]
    assert save(conn, project, screw, external_choice="Use the clip")[0]
    assert not save(conn, project, clip, external_choice="Use the clip")[0]
    rejected = dict(SCREW, source="from nurb import *\n@part\ndef bracket():\n    reject('')")
    result = compare(conn, project, designs=[CLIP, rejected])
    assert len(result["options"]) == 1 and result["rejected"]


def test_binding_notes_and_size_presets(conn, project):
    notes = dict(SPEC["conventions"], notes=["No drilling"])
    assert not call(conn, "pin_spec", dict(SPEC, project_id=project, conventions=notes))[0]
    clip, = compare(conn, project)["options"]
    assert not clip["requires_drilling"]
    other = dict(CLIP, method="Smaller clip", source=CLIP["source"].replace("50.0", "45.0"))
    failed, message = call(conn, "compare_designs", dict(project_id=project, part_name="bracket",
                                                        no_drilling=False, priority="tradeoff", designs=[CLIP, other]))
    assert failed and "trial_values" in message


def test_different_slice_settings_are_not_comparable():
    a = dict(stl=b"a", settings={})
    b = dict(stl=b"b", settings={"brim_type": "outer_only"})
    assert not designs._estimates(None, None, [a, b], 1)


def test_finished_size_survives_a_pinned_comparison(conn, project):
    width = requested(metric="y", target=30)
    width["criterion"] = "30 mm across after removing the fins."
    assert not call(conn, "pin_spec", dict(SPEC, project_id=project, acceptance=[width]))[0]
    diagonal = dict(CLIP, method="Diagonal", source=CLIP["source"].split("return")[0] + "return stand(Box(4, 30, 80))\n")
    result = compare(conn, project, designs=[diagonal, SCREW])
    option, = result["options"]
    assert option["size_mm"][1] == 30
    assert option["requirements"][0]["status"] == "pass"
    assert not save(conn, project, option)[0]


@pytest.mark.parametrize("comparable", [True, False])
@pytest.mark.parametrize("brief", ["spacer", "vent", "loaded bracket"])
def test_construction_tradeoffs(conn, project, monkeypatch, comparable, brief):
    # Keep the vent slots in both alternatives. The additional holes in the
    # second option reduce solid volume but add perimeters.
    base = "Box(width, 30, 8)"
    if brief == "vent":
        base += " - Box(34, 4, 10)"
    holes = " - [Pos(x, y, 0) * Cylinder(2, 10) for x in (-15, 0, 15) for y in (-8, 8)]"
    choices = [dict(CLIP, method=name, source=CLIP["source"].split("return")[0] + "return " + body + "\n")
               for name, body in [("Plain", base), ("Perforated", base + holes)]]
    monkeypatch.setattr(slicing, "kit", lambda root, material: (("machine", "process", "filament", "exe"), None))
    monkeypatch.setattr(bending, "preset_digest", lambda kit: "same")
    weights = iter([14, 19 if comparable else None])
    monkeypatch.setattr(slicing, "run", lambda model, target, *args, **kw: ((None, next(weights)), target))
    priority = "tradeoff" if brief == "loaded bracket" else "grams"
    options = compare(conn, project, priority=priority, designs=choices)["options"]
    if comparable and priority == "grams":
        assert [(o["method"], o["grams"]) for o in options] == [("Plain", 14)]
    else:
        assert len(options) == 2
        assert all(("grams" in o) == comparable for o in options)
