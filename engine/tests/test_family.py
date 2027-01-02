"""A matching set changes in one step, including the geometry the viewer reads."""

import json
import shutil
import threading

import pytest

from nurb import builder, crew, db, engine_run, family, folder, materialize, variants
from test_notch_fit import PARTS, floors
from test_plate import client, conn  # noqa: F401
from test_tools import call, message, payload


@pytest.fixture
def rails(conn):
    pid = db.create_project(conn, "Rails", folder=True)
    db.create_part(conn, pid, "rail", "PITCH = 20.0\nDOUBLE = PITCH * 2\n_EPS = 0.1", kind="module")
    db.create_part(conn, pid, "fit", "GAP = 1.0", kind="module")
    db.create_part(conn, pid, "helper", "from rail import PITCH", kind="module")
    source = """from nurb import *
from helper import PITCH
from fit import GAP

@part
def bin(limit=60.0):
    if PITCH + GAP > limit:
        raise ValueError("Too wide for the bracket")
    return Box(PITCH, 12, GAP + 2)
"""
    db.create_part(conn, pid, "bin_a", source)
    db.create_part(conn, pid, "bin_b", source, variants.save("", "Small", {"limit": 25.0}))
    return pid


def batch(conn, pid, pitch=22):
    return dict(project_id=pid, version=family.version(conn, pid),
                changes=[dict(file="rail", name="PITCH", value=pitch), dict(file="fit", name="GAP", value=2)])


def sizes(conn, pid):
    return [json.loads(db.latest_run(conn, p["id"])["stats"])["bbox"]
            for p in db.parts_of(conn, pid) if p["kind"] == "part"]


def test_two_files_one_undo(conn, client, rails):
    url = f"/api/projects/{rails}"
    sent = batch(conn, rails)
    reply = client.post(url + "/settings", json=sent)
    assert reply.status_code == 200, reply.text
    assert sizes(conn, rails) == [[22, 12, 4]] * 2
    assert client.post(url + "/settings", json=sent).status_code == 409
    system = payload(call(conn, "get_project", {"project_id": rails}))["system"]
    assert system["undo"]["changes"] == reply.json()["undo"]["changes"] == [
        dict(file="rail", name="PITCH", before=20, value=22),
        dict(file="fit", name="GAP", before=1, value=2),
    ]
    undo = dict(project_id=rails, version=system["version"], undo=system["undo"]["id"])
    assert payload(call(conn, "apply_shared_settings", undo))["undo"] is None
    assert sizes(conn, rails) == [[20, 12, 3]] * 2
    assert client.post(url + "/settings", json=undo).status_code == 409


def test_variant_vetoes_both_files_and_names_the_blocker(conn, client, rails):
    before = family.version(conn, rails)
    result = call(conn, "apply_shared_settings", batch(conn, rails, 24))
    assert "bin_b (Small): Too wide" in message(result)
    assert family.version(conn, rails) == before
    assert not conn.execute("SELECT 1 FROM build_runs").fetchone()
    chat = client.get(f"/api/projects/{rails}").json()["messages"]
    assert chat[-1]["project_chat"] and "Bin b (Small)" in chat[-1]["content"]
    assert "pitch 24" in chat[-1]["content"]
    response = client.post(f"/api/projects/{rails}/settings", json=batch(conn, rails, 24))
    assert response.status_code == 409
    assert response.json()["blocker"] == dict(part="Bin b (Small)", reason="Too wide for the bracket")
    for name in ("DOUBLE", "_EPS"):
        assert client.post(f"/api/projects/{rails}/settings", json=dict(file="rail", name=name, value=5)).status_code == 400


def test_concurrent_edit_cannot_be_overwritten(conn, rails, monkeypatch):
    original = engine_run.trial_build
    rail = next(p for p in db.parts_of(conn, rails) if p["name"] == "rail")

    def edit(*args, **kwargs):
        monkeypatch.setattr(engine_run, "trial_build", original)
        db.add_revision(conn, rail["id"], "PITCH = 19.0")
        return original(*args, **kwargs)

    monkeypatch.setattr(engine_run, "trial_build", edit)
    assert "project changed" in message(call(conn, "apply_shared_settings", batch(conn, rails)))
    assert not conn.execute("SELECT 1 FROM build_runs").fetchone()
    assert [p["source"] for p in db.parts_of(conn, rails) if p["name"] in ("fit", "rail")] == ["GAP = 1.0", "PITCH = 19.0"]


@pytest.mark.parametrize("first", ['use(name="bin_a")', 'use("bin_" + "a")'])
def test_assembly_vetoes_shared_source_edit(conn, rails, first):
    db.create_part(conn, rails, "rack", f"""from nurb import *
@assembly
def rack():
    return {first}, Pos(21, 0, 0) * Box(22, 12, 3)
""")
    before = family.version(conn, rails)
    result = call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0"))
    assert "rack: Fixed pieces overlap" in message(result)
    assert family.version(conn, rails) == before


def test_an_old_failure_does_not_veto_a_shared_edit(conn, rails):
    db.create_part(conn, rails, "stuck", """from nurb import *
from rail import PITCH

@assembly
def stuck():
    return Box(10, 10, 10), Pos(5, 0, 0) * Box(10, 10, 10)
""")
    said = payload(call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")))
    assert next(p for p in db.parts_of(conn, rails) if p["name"] == "rail")["source"].startswith("PITCH = 22.0")
    assert [e["part"] for e in said["still_failing"]] == ["stuck"] and "overlap" in said["still_failing"][0]["reason"]


def test_shared_settings_still_want_every_part_to_pass(conn, rails):
    db.create_part(conn, rails, "aaa", BROKEN.format(name="aaa"))
    before = family.version(conn, rails)
    assert "aaa: No room at 22" in message(call(conn, "apply_shared_settings", batch(conn, rails)))
    assert family.version(conn, rails) == before


def test_an_old_failure_of_a_saved_variant_is_named(conn, rails):
    bin_a = next(p for p in db.parts_of(conn, rails) if p["name"] == "bin_a")
    db.create_part(conn, rails, "aaa", bin_a["source"].replace("def bin(", "def aaa("), variants.save("", "Tiny", {"limit": 10.0}))
    said = payload(call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")))
    assert said["still_failing"] == [{"part": "aaa", "variant": "Tiny", "reason": "Too wide for the bracket"}]
    assert "bin_a" in said["inspect"]


def test_a_part_that_failed_before_still_refuses_what_an_edit_adds(conn, rails):
    """Loose pieces are its old failure. Not building any more is a new one."""
    loose = db.create_part(conn, rails, "loose", """from nurb import *
from rail import PITCH

@part
def loose():
    if PITCH > 23:
        raise ValueError("Too wide for the shelf")
    return Box(10, 10, 10) + Pos(PITCH, 0, 0) * Box(10, 10, 10)
""")
    edit = dict(project_id=rails, name="rail", old_string="20.0", new_string="24.0")
    result = call(conn, "edit_shared_source", edit)
    assert result.is_error and "loose: Too wide for the shelf" in message(result)
    assert next(p for p in db.parts_of(conn, rails) if p["name"] == "rail")["source"].startswith("PITCH = 20.0")
    result = call(conn, "edit_shared_source", {**edit, "new_string": "22.0"})
    assert not result.is_error, message(result)
    failing = [f["rule"] for f in json.loads(db.latest_run(conn, loose)["findings"]) if f["severity"] == "fail"]
    assert failing, "the old failure is let through and still said"


def test_an_old_failure_does_not_excuse_another_one(conn, rails):
    """It builds before and after. Too big for the bed is its old failure, and the edit makes it fall in two pieces as well."""
    long = db.create_part(conn, rails, "long", """from nurb import *
from rail import PITCH

@part
def long():
    bar = Box(2000 + PITCH, 10, 10)
    return bar + Pos(0, 50, 0) * Box(10, 10, 10) if PITCH > 23 else bar
""")
    before = family.version(conn, rails)
    edit = dict(project_id=rails, name="rail", old_string="20.0", new_string="24.0")
    result = call(conn, "edit_shared_source", edit)
    assert result.is_error and "long: " in message(result) and "2 separate pieces" in message(result), message(result)
    assert family.version(conn, rails) == before
    said = payload(call(conn, "edit_shared_source", {**edit, "new_string": "22.0"}))
    (old,) = said["still_failing"]
    assert old["part"] == "long" and "2022" in old["reason"] and "2020" in old["before"], "one that became worse says both"
    assert db.latest_run(conn, long)["status"] == "ok"


BROKEN = """from nurb import *
from rail import PITCH

@part
def {name}(fixed=False):
    if not fixed or PITCH > 23:
        raise ValueError(f"No room at {{PITCH}}")
    return Box(10, 10, 10)
"""


def test_a_part_that_never_built_is_named_and_a_working_one_is_shown(conn, rails):
    """It comes first by name and has no build to read back, and its failure is recorded all the same."""
    broken = db.create_part(conn, rails, "aaa", BROKEN.format(name="aaa"))
    said = payload(call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")))
    assert said["changed"] and said["passed"] and "bin_a" in said["inspect"]
    assert said["still_failing"] == [{"part": "aaa", "reason": "No room at 22.0", "before": "No room at 20.0"}]
    assert "failed before this edit too" in said["note"]
    assert "No room at 22.0" in db.latest_run(conn, broken)["error"]


def test_when_no_part_builds_the_answer_is_the_failure_as_it_is_now(conn, rails):
    for row in db.parts_of(conn, rails):
        if row["kind"] == "part":
            conn.execute("UPDATE parts SET archived=1 WHERE id=?", (row["id"],))
    broken = db.create_part(conn, rails, "aaa", BROKEN.format(name="aaa"))
    engine_run.run_build(conn, broken)
    assert "No room at 20.0" in db.latest_run(conn, broken)["error"]
    said = payload(call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")))
    assert said["changed"] and said["status"] == "error" and not said["passed"]
    assert [e["part"] for e in said["still_failing"]] == ["aaa"] and "No room at 22.0" in said["error"]


def test_a_working_variant_of_a_broken_part_still_refuses(conn, rails):
    db.create_part(conn, rails, "aaa", BROKEN.format(name="aaa"), variants.save("", "Fixed", {"fixed": True}))
    edit = dict(project_id=rails, name="rail", old_string="20.0", new_string="24.0")
    result = call(conn, "edit_shared_source", edit)
    assert result.is_error and "aaa (Fixed): No room at 24.0" in message(result)
    # A file that fails at its imports names no parameters, and its variant is no second default for that.
    result = call(conn, "edit_shared_source", {**edit, "old_string": "PITCH = 20.0\nDOUBLE = PITCH", "new_string": "WIDTH = 20.0\nDOUBLE = WIDTH"})
    assert result.is_error and "aaa (Fixed): " in message(result) and "PITCH" in message(result)
    assert payload(call(conn, "edit_shared_source", {**edit, "new_string": "22.0"}))["changed"]


LOOSE = """from nurb import *
from rail import PITCH

@part
def {name}():
    return Box(10, 10, 10) + Pos(PITCH, 0, 0) * Box(10, 10, 10)
"""


def watched(monkeypatch):
    """(part, the copy of the project it was tried in) for each trial."""
    real, seen = engine_run.trial_build, []
    monkeypatch.setattr(engine_run, "trial_build", lambda root, name, *a, **k: seen.append((name, root.name)) or real(root, name, *a, **k))
    return seen


def test_a_part_whose_build_is_stored_is_not_built_as_it_was_before(conn, rails, monkeypatch):
    loose = db.create_part(conn, rails, "loose", LOOSE.format(name="loose"))
    engine_run.run_build(conn, loose)
    db.create_part(conn, rails, "other", "from nurb import *\n\n@part\ndef other():\n    return Box(1, 1, 1)\n")
    seen = watched(monkeypatch)
    edit = dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")
    assert payload(call(conn, "edit_shared_source", edit))["still_failing"][0]["part"] == "loose"
    assert seen and {where for _, where in seen} == {"after"}
    # What the edit itself built counts for the next one.
    seen.clear()
    assert payload(call(conn, "edit_shared_source", {**edit, "old_string": "22.0", "new_string": "21.0"}))["still_failing"][0]["part"] == "loose"
    assert {where for _, where in seen} == {"after"}
    # Its card can accept what was wrong, and another shared file can change what it is, so then it is built again.
    monkeypatch.undo()
    seen = watched(monkeypatch)
    db.edit_card(conn, loose, lambda card: variants.save(card, "Same", {}))
    assert not call(conn, "edit_shared_source", {**edit, "old_string": "21.0", "new_string": "21.5"}).is_error
    assert ("loose", "before") in seen
    engine_run.run_build(conn, loose)
    seen = watched(monkeypatch)
    helper = next(p for p in db.parts_of(conn, rails) if p["name"] == "rail")
    db.add_revision(conn, helper["id"], helper["source"] + "\nMORE = 1")
    assert not call(conn, "edit_shared_source", {**edit, "old_string": "21.5", "new_string": "22.0"}).is_error
    assert ("loose", "before") in seen


def test_a_stored_assembly_does_not_say_that_its_pieces_fit(conn, rails):
    """An ordinary build has nothing against fixed pieces that overlap, and the check of a shared edit has."""
    stuck = db.create_part(conn, rails, "stuck", """from nurb import *
from rail import PITCH

@assembly
def stuck():
    return Box(10, 10, 10), Pos(5, 0, 0) * Box(10, 10, 10)
""")
    assert engine_run.run_build(conn, stuck)[1]["glb_bytes"]
    said = payload(call(conn, "edit_shared_source", dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")))
    assert [e["part"] for e in said["still_failing"]] == ["stuck"]


def test_many_parts_are_checked_side_by_side(conn, rails, monkeypatch):
    for n in range(4):
        db.create_part(conn, rails, f"loose_{n}", LOOSE.format(name=f"loose_{n}"))
    monkeypatch.setattr(family, "ALONE", 0)
    monkeypatch.setattr(crew, "size", lambda: 2)
    here, real, at = threading.get_ident(), engine_run.trial_build, {}
    helped = threading.Event()

    def trial(root, name, *args, **kwargs):
        mine = threading.get_ident() == here
        if mine and at:
            helped.wait(60)  # so that there is something left for the others
        made = real(root, name, *args, **kwargs)
        at[name] = mine
        if not mine:
            helped.set()
        return made

    monkeypatch.setattr(engine_run, "trial_build", trial)
    edit = dict(project_id=rails, name="rail", old_string="20.0", new_string="22.0")
    said = payload(call(conn, "edit_shared_source", edit))
    assert [e["part"] for e in said["still_failing"]] == [f"loose_{n}" for n in range(4)]
    assert set(at.values()) == {True, False} and "still_checking" not in said
    assert sizes(conn, rails)[-1] == [32, 10, 10]
    result = call(conn, "edit_shared_source", {**edit, "old_string": "22.0", "new_string": "70.0"})
    assert result.is_error and "Too wide for the bracket" in message(result)
    assert not engine_run._BESIDE


def test_notch_bins_follow_the_channel_without_touching_an_equal_number(conn, client, tmp_path):
    root = tmp_path / "Notch"
    (root / "parts").mkdir(parents=True)
    for file in ("system.py", "measurements.toml"):
        shutil.copy(PARTS.parent / file, root)
    for name in ("bin_small_parts", "second_bin"):
        for suffix in (".py", ".md"):
            shutil.copy(PARTS / ("bin_small_parts" + suffix), root / "parts" / (name + suffix))
    pid, _ = folder.import_folder(conn, root)
    db.approve_project(conn, pid)
    other = db.create_part(conn, pid, "unrelated", "from nurb import *\n@part\ndef spacer(gap=0.25): return Box(20, 20, 3)")
    url = f"/api/projects/{pid}/settings"
    refused = client.post(url, json=dict(file="system", name="CLEARANCE", value=2))
    assert refused.status_code == 409
    assert "Raise it above" in refused.json()["error"]
    assert refused.json()["blocker"]["part"] == "Small parts bin"
    assert refused.json()["blocker"]["reason"].startswith("Item depth 6.0 leaves no material")
    assert "Raise it above" not in refused.json()["blocker"]["reason"]
    response = client.post(url, json=dict(file="system", name="SIDE_CLEARANCE", value=0.28))
    assert response.status_code == 200, response.text
    undo = response.json()["undo"]
    assert undo["count"] == 2
    system = next(f for f in response.json()["files"] if f["name"] == "system")
    assert [s["name"] for s in system["settings"]] == ["TOP_MARGIN", "CLEARANCE", "SIDE_CLEARANCE", "BRACKET_PLAY"]
    for width in (21.12, 21.06):
        if width == 21.06:
            assert client.post(url, json={"undo": undo["id"]}).status_code == 200
        path = materialize.materialize(conn, pid, into=tmp_path / str(width))
        for part in db.parts_of(conn, pid):
            if part["kind"] != "part" or part["id"] == other:
                continue
            shape, _, _ = builder.build(path / "parts" / f"{part['name']}.py")
            assert floors(shape) == [(0, width), (25.4, width), (50.8, width)]
            run = db.latest_run(conn, part["id"])
            assert json.loads(run["stats"])["volume"] == pytest.approx(shape.volume, abs=1)
    assert len(db.list_revisions(conn, other)) == 1
    assert db.latest_run(conn, other) is None


def test_cut_from_through_an_alias_checks_the_mate(conn, rails):
    db.create_part(conn, rails, "bin_fit_test", """from nurb import *
import nurb as n
@part
def coupon():
    piece = n.cut_from(name="bin_a", region=Box(30, 30, 30))
    if piece.bounding_box().size.X > 21:
        raise ValueError("Rail will not seat")
    return piece
""")
    before = family.version(conn, rails)
    assert "bin_fit_test: Rail will not seat" in message(call(conn, "apply_shared_settings", batch(conn, rails)))
    assert family.version(conn, rails) == before


def test_new_variant_during_trial_cancels_the_batch(conn, rails, monkeypatch):
    original = engine_run.trial_build
    part = next(p for p in db.parts_of(conn, rails) if p["name"] == "bin_a")

    def add_preset(*args, **kwargs):
        monkeypatch.setattr(engine_run, "trial_build", original)
        db.edit_card(conn, part["id"], lambda card: variants.save(card, "Short", {"limit": 21.0}))
        return original(*args, **kwargs)

    monkeypatch.setattr(engine_run, "trial_build", add_preset)
    assert "project changed" in message(call(conn, "apply_shared_settings", batch(conn, rails)))
    assert not conn.execute("SELECT 1 FROM build_runs").fetchone()
    assert not family.last_change(conn, rails)


def test_sibling_import_and_retired_variant_field(conn, rails):
    db.create_part(conn, rails, "clip", """from nurb import *
from parts.bin_b import PITCH

@part
def clip():
    return Box(PITCH, 10, 3)
""", variants.save("", "Older", {"retired": 4.0}))
    result = payload(call(conn, "apply_shared_settings", batch(conn, rails)))
    assert "clip" in result["importers"]
    assert sizes(conn, rails)[-1] == [22, 10, 3]


def test_ordinary_spacer_still_resizes_and_exports(conn, client):
    pid = db.create_project(conn, "Spacer")
    key = db.create_part(conn, pid, "spacer", """from nurb import *
@part
def spacer(width=20.0):
    return Box(width, 10, 3)
""")
    engine_run.run_build(conn, key)
    url = f"/api/parts/{key}"
    assert client.post(url + "/apply", json={"values": {"width": 25}}).status_code == 200
    assert sizes(conn, pid) == [[25, 10, 3]]
    file = client.post(url + "/export", json={"format": "stl", "values": {}})
    assert file.status_code == 200 and len(file.content) > 84
    assert client.get(f"/api/projects/{pid}").json()["shared"] == []
