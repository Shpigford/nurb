"""A result belongs to one download and to the workshop that printed it."""

import json
import threading
from contextlib import closing

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, engine_run, fit_tests, folder, serve, share
from test_tools import call, payload

SETUP = 'profile = "bambu_a1"\nmaterial = "petg"\nnozzle = "0.4"\n'
SOURCE = """from nurb import *
@part
def clip_fit_test():
    w = measured("rod")
    return Part() + [Pos(i * 15, 0, 0) * Box(w + c, 10, 2) for i, c in enumerate(fit_steps("gap"))]
"""


@pytest.fixture
def library(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    with TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")])) as client:
        yield conn, client
    while engine_run.take_rebuild():
        pass
    conn.close()


def project(conn, name="clip"):
    pid = db.create_project(conn, name, SETUP)
    data = dict(project_id=pid, name="gap", value_mm=0.2, provisional=True, how="table", fit_family="snug", fit_axis="x")
    assert call(conn, "record_measurement", {k: v for k, v in data.items() if k != "fit_axis"}).is_error
    assert payload(call(conn, "record_measurement", data))["measurement"]["fit_axis"] == "x"
    db.set_measurement(conn, pid, "rod", 10, "calipers")
    return pid


def report(conn, client, selected=0.3):
    pid = project(conn)
    coupon = db.create_part(conn, pid, "clip_fit_test", SOURCE)
    engine_run.run_build(conn, coupon)
    url = f"/api/parts/{coupon}"
    assert client.post(url + "/export", json={"format": "stl"}).status_code == 200
    part = client.get(f"/api/projects/{pid}").json()["parts"][0]
    sent = {"export_id": part["fit_export_id"], "value_mm": selected}
    assert client.post(url + "/confirm-fit", json=sent).status_code == 200
    assert client.post(url + "/confirm-fit", json=sent).status_code == (200 if selected == 0.2 else 409)
    gap, rod = db.measurements_of(conn, pid)
    assert gap["value"] == selected and not gap["provisional"]
    assert (rod["value"], rod["how"], rod["provisional"]) == (10, "calipers", False)
    return pid, sent["export_id"]


def test_replayed_export_counts_once_even_if_the_start_fit(library):
    conn, client = library
    pid, export = report(conn, client, 0.2)
    coupon = db.parts_of(conn, pid)[0]["id"]
    retry = client.post(f"/api/parts/{coupon}/confirm-fit", json={"export_id": export, "value_mm": 0.3})
    assert retry.status_code == 409
    [row] = conn.execute("SELECT * FROM fit_observations")
    assert row["export_id"] == export
    assert row["revision_id"] == db.parts_of(conn, pid)[0]["current_revision_id"]
    assert (row["family"], row["axis"], row["start_mm"], row["selected_mm"]) == ("snug", "x", 0.2, 0.2)
    assert (row["printer"], row["material"], row["nozzle"]) == ("bambu_a1", "petg", "0.4")
    with closing(db.connect()) as reopened:
        assert reopened.execute("SELECT export_id FROM fit_observations").fetchone()[0] == export
    part = db.parts_of(conn, pid)[0]
    db.add_revision(conn, part["id"], SOURCE + "\n")
    db.restore_revision(conn, part["id"], row["revision_id"])
    assert client.get(f"/api/projects/{pid}").json()["parts"][0]["fit_export_id"] is None
    assert conn.execute("SELECT count(*) FROM fit_observations").fetchone()[0] == 1
    db.delete_project(conn, pid)
    assert not conn.execute("SELECT * FROM fit_observations").fetchall()


def test_only_matching_repeats_offer_a_manual_change(library):
    conn, client = library
    pid = project(conn, "new")
    url = f"/api/projects/{pid}"
    old = db.create_project(conn, "old")
    db.set_measurement(conn, old, "fit", 0.5, "snug, started at 0.2 on bambu_a1 in petg" + fit_tests.PROVENANCE)
    for _ in range(3):
        assert not fit_tests.printed_before(conn, pid)
        report(conn, client)
    offer = client.get(url + "/system").json()["measurements"][0]["printed_before"]
    assert offer["count"] == 3 and offer["value_mm"] == 0.3
    gap, rod = payload(call(conn, "read_measurements", {"project_id": pid}))["measurements"]
    assert gap["printed_before"] == offer and gap["value_mm"] == 0.2
    assert "printed_before" not in rod
    change = {"offer": offer, "value_mm": 0.3}
    for setup in (SETUP.replace("0.4", "0.6"), SETUP.replace("petg", "pla"), SETUP.replace("a1", "p1s")):
        db.set_printer(conn, pid, setup)
        assert not fit_tests.printed_before(conn, pid)
        assert client.patch(url + "/measurements/gap", json=change).status_code == 409
    db.set_printer(conn, pid, SETUP)
    for family, axis, start in (("moving", "x", 0.2), ("snug", "y", 0.2), ("snug", "x", 0.21)):
        db.set_measurement(conn, pid, "gap", start, "table", provisional=True, fit_family=family, fit_axis=axis)
        assert not fit_tests.printed_before(conn, pid)
    db.set_measurement(conn, pid, "gap", 0.2, "calipers")
    assert not fit_tests.printed_before(conn, pid)
    assert client.patch(url + "/measurements/gap", json=change).status_code == 409
    assert db.measurements_of(conn, pid)[0]["how"] == "calipers"
    db.set_measurement(conn, pid, "gap", 0.2, "table", provisional=True, fit_family="snug", fit_axis="x")
    result = client.patch(url + "/measurements/gap", json=change).json()["measurements"][0]
    assert result["provisional"] and result["value_mm"] == 0.3 and "3 matching prints" in result["how"]
    assert client.patch(url + "/measurements/gap", json=change).json()["measurements"][0] == result
    db.set_printer(conn, pid, SETUP.replace("0.4", "0.6"))
    restored = client.get(url + "/system").json()["measurements"][0]
    assert restored["value_mm"] == 0.2 and restored["how"] == "table" and not restored["printed_before"]
    db.set_printer(conn, pid, SETUP)
    assert client.patch(url + "/measurements/gap", json=change).status_code == 200
    reset = client.patch(url + "/measurements/gap", json={"value_mm": 0.2}).json()["measurements"][0]
    assert reset["printed_before"] == offer and "matching prints" not in reset["how"]
    assert client.patch(url + "/measurements/gap", json=change).status_code == 200
    coupon = db.create_part(conn, pid, "clip_fit_test", SOURCE)
    engine_run.run_build(conn, coupon)
    assert client.post(f"/api/parts/{coupon}/export", json={"format": "stl"}).status_code == 200
    export = client.get(url).json()["parts"][0]["fit_export_id"]
    assert client.post(f"/api/parts/{coupon}/confirm-fit", json={"export_id": export, "value_mm": 0.4}).status_code == 200
    confirmed = db.measurements_of(conn, pid)[0]
    assert confirmed["how"] == reset["how"] + fit_tests.PROVENANCE and confirmed["value"] == 0.4
    assert not db.set_printer(conn, pid, SETUP.replace("0.4", "0.6"))
    assert db.measurements_of(conn, pid)[0]["value"] == 0.4
    report(conn, client, 0.2)
    assert not fit_tests.printed_before(conn, project(conn, "conflict"))


def test_private_fit_history_stays_out_of_portable_copies(library, tmp_path):
    conn, client = library
    pid, export = report(conn, client)
    db.set_measurement(conn, pid, "other", 0.3, "0.3 from the fit test in PrivateName, same printer, material and nozzle, not printed yet", provisional=True)
    part = db.create_part(conn, pid, "clip", 'from nurb import *\n@part\ndef clip():\n    return Box(10 + measured("gap"), 5 + measured("other"), 2)\n')
    engine_run.run_build(conn, part)
    row = next(p for p in db.parts_of(conn, pid) if p["id"] == part)
    bundle = share.bundle(conn, row, db.latest_run(conn, part), {})
    copy = folder.checkout(conn, pid, tmp_path / "copy")
    for data in (json.dumps(bundle), (copy / "measurements.toml").read_text()):
        assert export not in data and "PrivateName" not in data and fit_tests.PROVENANCE not in data
    for opened, _ in (share.land(conn, bundle), folder.import_folder(conn, copy)):
        assert all(m["provisional"] for m in db.measurements_of(conn, opened) if m["name"] != "rod")
    assert conn.execute("SELECT count(*) FROM fit_observations").fetchone()[0] == 1


def test_scoring_counts_misses_including_fallbacks_and_rejects_leakage():
    from evaluate_fits import score

    base = dict(printer="a1", material="petg", nozzle="0.4", family="snug", axis="x", start_mm=0.2)
    history = [dict(base, export_id=str(i), selected_mm=0.3) for i in range(3)]
    later = dict(base, export_id="later", printed_mm=[0.2, 0.3], fit_mm=[0.3])
    fallback = dict(later, nozzle="0.6", export_id="other", fit_mm=[])
    assert score(history, [later, fallback]) == dict(prints=2, changed=1, baseline_misses=2, candidate_misses=1, regressions=0)
    assert score(history, [dict(later, fit_mm=[0.2])])["regressions"] == 1
    miss = dict(base, export_id="miss", outcome="tight", printed_mm=0.3)
    assert score([*history, miss], [later])["changed"] == 0
    with pytest.raises(ValueError, match="distinct"):
        score(history, [dict(later, export_id="0")])
    with pytest.raises(ValueError, match="both starts"):
        score(history, [dict(later, printed_mm=[0.3])])


def test_upgrade_keeps_legacy_provenance_without_creating_history(tmp_path, monkeypatch):
    import sqlite3

    path = tmp_path / "old.db"
    with monkeypatch.context() as patch, closing(sqlite3.connect(path, autocommit=True)) as conn:
        before = next(i for i, step in enumerate(db.MIGRATIONS) if callable(step) and "_add_fit_history" in step.__code__.co_names)
        patch.setattr(db, "MIGRATIONS", db.MIGRATIONS[:before])
        db.migrate(conn)
        pid = db.create_project(conn, "old", SETUP)
        note = "snug, started at 0.2 on bambu_a1 in petg" + fit_tests.PROVENANCE
        conn.execute("INSERT INTO measurements (id, project_id, name, value, how, value_changed_at) VALUES (?, ?, ?, ?, ?, ?)",
                     (db.new_id(), pid, "gap", 0.3, note, db.now()))
    with closing(db.connect(path)) as conn:
        [row] = db.measurements_of(conn, pid)
        assert row["how"] == note and row["fit_axis"] is None and row["fit_family"] is None
        assert not conn.execute("SELECT * FROM fit_observations").fetchall()


def test_card_material_and_mcp_acceptance(library):
    from nurb import mcp_server

    conn, client = library
    pid = project(conn)
    for _ in range(3):
        report(conn, client)
    coupon = db.create_part(conn, pid, "clip_fit_test", SOURCE)
    offer = fit_tests.printed_before(conn, pid)["gap"]
    args = dict(project_id=pid, name="gap", value_mm=0.3, how="chosen", provisional=True, printed_before=offer)
    payload(call(conn, "record_measurement", args))
    assert not fit_tests.printed_before(conn, pid)
    other = db.create_project(conn, "other", SETUP.replace("0.4", "0.6"))
    moving = db.create_part(conn, pid, "clip", CLIP)
    _, before = engine_run.run_build(conn, moving)
    assert before["stats"]["bbox"][0] == pytest.approx(10.3)
    while engine_run.take_rebuild():
        pass
    assert client.post(f"/api/parts/{moving}/project", json={"project_id": other}).status_code == 200
    assert db.measurements_of(conn, other)[0]["value"] == 0.2
    assert engine_run.take_rebuild() == moving
    _, after = engine_run.run_build(conn, moving)
    assert after["stats"]["bbox"][0] == pytest.approx(10.2)
    mcp_server.choose_part_material(conn, db.parts_of(conn, pid)[0], "pla")
    assert db.measurements_of(conn, pid)[0]["value"] == 0.2
    assert not fit_tests.printed_before(conn, pid)
    assert call(conn, "record_measurement", args).is_error
    engine_run.run_build(conn, coupon)
    url = f"/api/parts/{coupon}"
    assert client.post(url + "/export", json={"format": "stl"}).status_code == 200
    export = client.get(f"/api/projects/{pid}").json()["parts"][0]["fit_export_id"]
    assert client.post(url + "/confirm-fit", json={"export_id": export, "value_mm": 0.2}).status_code == 200
    assert conn.execute("SELECT material FROM fit_observations WHERE export_id = ?", (export,)).fetchone()[0] == "pla"


CLIP = """from nurb import *
@part
def clip(width=10.0):
    return Box(measured("rod") + measured("gap"), width, 2)
"""


def send(client, pid, content, role="user", **extra):
    reply = client.post(f"/api/projects/{pid}/messages", json=dict(role=role, content=content, **extra))
    assert reply.is_success, reply.text


def download(conn, client, part, **extra):
    _, built = engine_run.run_build(conn, part)
    assert not built["error"]
    response = client.post(f"/api/parts/{part}/export", json={"format": "stl", **extra})
    assert response.status_code == 200
    return built["stats"]["bbox"]


def test_fit_learning_from_ordinary_reprints_without_a_coupon(library):
    conn, client = library
    for _ in range(3):
        pid = project(conn)
        clip = db.create_part(conn, pid, "clip", CLIP)
        assert db.measurements_of(conn, pid)[0]["value"] == 0.2
        download(conn, client, clip)
        send(client, pid, "That was too tight.")
        send(client, pid, "It fits perfectly!")
        gap, rod = db.measurements_of(conn, pid)
        assert gap["value"] == 0.2 and gap["provisional"]
        assert rod["how"] == "calipers"
        url = f"/api/projects/{pid}/measurements/gap"
        assert client.patch(url, json={"value_mm": 0.3}).is_success
        send(client, pid, "It fits!")
        assert db.measurements_of(conn, pid)[0]["provisional"]
        download(conn, client, clip)
        send(client, pid, "This fits perfectly!")
        gap, rod = db.measurements_of(conn, pid)
        assert not gap["provisional"] and gap["how"].endswith(fit_tests.PRINTED)
        assert fit_tests.portable(dict(gap)) == ("Edited by hand", True)
    history = conn.execute("SELECT outcome, start_mm, selected_mm FROM fit_observations ORDER BY reported_at")
    assert list(map(tuple, history)) == [("tight", 0.2, None), ("fits", 0.2, 0.3)] * 3
    pid = project(conn)
    gap, rod = db.measurements_of(conn, pid)
    assert gap["value"] == 0.3 and gap["provisional"] and rod["value"] == 10
    assert "0.2 mm after 3 matching prints" in gap["how"]
    assert fit_tests.portable(dict(gap)) == ("from a shared part", True)
    clip = db.create_part(conn, pid, "clip", CLIP)
    assert download(conn, client, clip)[0] == pytest.approx(10.3)
    data = client.get(f"/api/projects/{pid}").json()
    assert data["measurements"][0]["fit_family"] == "snug"
    assert "_fit_inputs" not in data["parts"][0]["build"]["stats"]
    send(client, pid, "Too loose")
    assert db.measurements_of(conn, project(conn))[0]["value"] == 0.2


def test_fit_learning_only_at_creation_and_only_for_clearances(library):
    conn, client = library
    for _ in range(3):
        report(conn, client)
    pid = project(conn)
    url = f"/api/projects/{pid}"
    gap, rod = client.get(url + "/system").json()["measurements"]
    assert gap["value_mm"] == 0.3 and gap["provisional"] and not gap["printed_before"]
    args = dict(project_id=pid, name="gap", value_mm=0.2, how="chosen", provisional=True, fit_family="snug", fit_axis="x")
    for changes in ({}, dict(name="explicit", provisional=False), dict(name="other", fit_axis="xy"),
                    dict(name="press", fit_family="press"), dict(name="untyped", fit_axis=None, fit_family=None)):
        params = {k: v for k, v in (args | changes).items() if v is not None}
        row = payload(call(conn, "record_measurement", params))["measurement"]
        assert row["value_mm"] == 0.2 and row["how"] == "chosen"
    pid = project(conn)
    db.set_printer(conn, pid, SETUP.replace("petg", "pla"))
    assert db.measurements_of(conn, pid)[0]["value"] == 0.2
    pid = project(conn)
    response = client.patch(f"/api/projects/{pid}/measurements/gap", json={"value_mm": 0.25})
    assert response.is_success
    db.set_printer(conn, pid, SETUP.replace("0.4", "0.6"))
    assert db.measurements_of(conn, pid)[0]["value"] == 0.25


def test_fit_feedback_requires_one_current_download_in_this_chat(library):
    conn, client = library
    pid = project(conn)
    clip = db.create_part(conn, pid, "clip", CLIP)
    send(client, pid, "That was too tight.")
    download(conn, client, clip)
    for content in ("Would that be too tight?", "not too loose", "it fits but the screw is too tight", "fit", "this fits?"):
        send(client, pid, content)
    send(client, pid, "This fits perfectly", "assistant")
    send(client, pid, "This fits perfectly", files=["other.png"])
    assert not conn.execute("SELECT * FROM fit_observations").fetchall()
    export = json.loads(db.latest_run(conn, clip)["fit_export"])["id"]
    assert client.post(f"/api/parts/{clip}/confirm-fit", json={"export_id": export}).status_code == 409
    assert client.get(f"/api/projects/{pid}").json()["parts"][0]["fit_export_id"] is None
    assert client.post(f"/api/parts/{clip}/export", json={"format": "stl", "values": {"width": 11}}).is_success
    send(client, pid, "This fits perfectly")
    download(conn, client, clip)
    db.set_printer(conn, pid, SETUP.replace("0.4", "0.6"))
    send(client, pid, "That was too loose")
    download(conn, client, clip)
    db.add_revision(conn, clip, CLIP + "\n")
    send(client, pid, "It fits")
    db.set_measurement(conn, pid, "rod", 10, "guess", provisional=True)
    download(conn, client, clip)
    send(client, pid, "It fits")
    assert not conn.execute("SELECT * FROM fit_observations").fetchall()
    db.set_measurement(conn, pid, "rod", 10, "calipers")
    coupon = db.create_part(conn, pid, "clip_fit_test", SOURCE)
    download(conn, client, coupon)
    download(conn, client, clip)
    send(client, pid, "It fits", chat_id=coupon)
    send(client, pid, "It fits")
    assert not conn.execute("SELECT * FROM fit_observations").fetchall()
    send(client, pid, "It fits", chat_id=clip)
    assert conn.execute("SELECT count(*) FROM fit_observations").fetchone()[0] == 1


def test_material_override_in_a_new_reader_resets_before_review_and_rebuilds_siblings(library):
    from nurb import card, requirements

    conn, client = library
    for _ in range(3):
        report(conn, client)
    pid = project(conn)
    first = db.create_part(conn, pid, "clip", CLIP)
    second = db.create_part(conn, pid, "base", 'from nurb import *\n@part\ndef base():\n    return Box(1, 2, 3)\n',
                            card_md=card.with_material(None, "pla"))
    _, before = engine_run.run_build(conn, first)
    assert before["stats"]["bbox"][0] == pytest.approx(10.3)
    while engine_run.take_rebuild():
        pass
    result = payload(call(conn, "write_part_source", dict(
        project_id=pid, part_name="base", source=CLIP.replace("def clip(", "def base("),
    )))
    assert result["stats"]["bbox"][0] == pytest.approx(10.2)
    run = db.latest_run(conn, second)
    part = next(p for p in db.parts_of(conn, pid) if p["id"] == second)
    assert result["review_key"] == requirements.review_key(run["id"], requirements.review_inputs(conn, part))
    assert engine_run.take_rebuild() == first
    _, after = engine_run.run_build(conn, first)
    assert after["stats"]["bbox"][0] == pytest.approx(10.2)
