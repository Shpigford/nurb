"""Saved sizes by name: renamed, brought back from the history, and each with its own picture."""

import json
import threading

import pytest

from nurb import checks, db, engine_run, saved_sizes, serve, variants
from test_plate import a_folder, call, client, conn  # noqa: F401  (fixtures)
from test_variants import CARD, TILE_V2, tile_of


def test_renaming_keeps_everything_the_size_had_and_where_it_stood():
    card = variants.save(variants.save(CARD, "slim", {"size": 20.0}), "last", {"size": 5.0})
    out = variants.rename(card, "wide", "for \"big\" jars")
    assert [v["name"] for v in variants.of(out)] == ['for "big" jars', "slim", "last"]
    assert checks.settings_of(out)["variants"]['for "big" jars'] == {"params": {"size": 60.0}, "accepted": {"sliver": 26}}
    assert variants.rename(out, 'for "big" jars', "wide") == card
    assert variants.of(variants.rename(card, "slim", "Slim"))[1]["name"] == "Slim"
    for name, said in (("Last", "There is already a last."), ("x" * 41, "at most 40"), ("  ", "needs a name")):
        with pytest.raises(variants.VariantError, match=said):
            variants.rename(card, "wide", name)
    with pytest.raises(variants.VariantError, match="There is no Gone any more."):
        variants.rename(card, "Gone", "x")


def test_a_size_written_another_way_is_never_half_renamed():
    card = "```toml\n[variants]\nwide.params = { size = 60.0 }\n```\n"
    with pytest.raises(variants.VariantError, match="cannot change"):
        variants.rename(card, "wide", "x")


def test_what_changed_between_two_cards_is_named_only_when_it_is_one_thing():
    two = variants.save(CARD, "slim", {"size": 20.0})
    assert variants.said(variants.moved(CARD, two)) == "Made slim"
    assert variants.said(variants.moved(two, CARD)) == "Deleted slim"
    assert variants.said(variants.moved(two, variants.rename(two, "slim", "thin"))) == "Renamed slim to thin"
    assert variants.said(variants.moved(two, variants.save(two, "slim", {"size": 25.0}))) == "slim: Size 20 to 25"
    assert variants.moved(CARD, variants.save(two, "third", {"size": 1.0})) is None
    assert variants.moved(CARD, CARD.replace("sliver = 2\n", "sliver = 3\n")) is None


def shown(client, part):  # noqa: F811
    project = client.get(f"/api/projects/{part['project_id']}").json()
    return next(p for p in project["parts"] if p["id"] == part["id"])


def rows(client, part):  # noqa: F811
    return client.get(f"/api/parts/{part['id']}/revisions").json()["revisions"]


@pytest.fixture
def tile(conn, client):  # noqa: F811
    part = tile_of(conn, a_folder(conn, bed=(200, 200, 100)))
    assert client.post(f"/api/parts/{part['id']}/variants", json={"name": "Large", "values": {"size": 60}, "new": True}).status_code == 200
    return part


def test_a_name_that_is_taken_is_not_replaced_from_the_strip(conn, tile, client):  # noqa: F811
    refused = client.post(f"/api/parts/{tile['id']}/variants", json={"name": "large", "values": {"size": 10}, "new": True})
    assert refused.status_code == 400 and "There is already a Large." in refused.text
    assert shown(client, tile)["variants"][0]["values"] == {"size": 60.0}


def test_a_renamed_size_keeps_its_place_on_the_plate_and_its_undo(conn, tile, client):  # noqa: F811
    client.post(f"/api/projects/{tile['project_id']}/plate", json={"parts": {f"{tile['id']}/Large": {"count": 3}}})
    client.post(f"/api/parts/{tile['id']}/size", json={"name": "size", "was": 60, "value": 70, "variant": "Large"})
    answer = client.patch(f"/api/parts/{tile['id']}/variants/Large", json={"name": " For jars "})
    assert answer.json() == {"name": "For jars"}, answer.text
    items = client.get(f"/api/projects/{tile['project_id']}/plate").json()["items"]
    assert [(i["variant"], i["count"]) for i in items] == [(None, 1), ("For jars", 3)]
    assert db.plate_of(conn, tile["project_id"])["parts"].keys() == {f"{tile['id']}/For jars"}
    back = client.post(f"/api/parts/{tile['id']}/size", json={"name": "size", "was": 70, "value": 60, "variant": "For jars", "undo": True})
    assert back.json()["change"]["to"] == 60
    change = conn.execute("SELECT payload FROM messages WHERE json_extract(payload, '$.change.variant') IS NOT NULL").fetchone()
    assert json.loads(change["payload"])["change"]["variant"] == "For jars"
    assert client.patch(f"/api/parts/{tile['id']}/variants/Gone", json={"name": "x"}).status_code == 400


def test_the_history_has_a_row_with_its_own_picture_for_each_change(conn, tile, client):  # noqa: F811
    part = f"/api/parts/{tile['id']}"
    for was, value in ((60, 65), (65, 70)):
        client.post(f"{part}/size", json={"name": "size", "was": was, "value": value, "variant": "Large"})
    client.patch(f"{part}/variants/Large", json={"name": "Huge"})
    client.delete(f"{part}/variants/Huge")
    listed = rows(client, tile)
    assert [r["change"] for r in listed[:5]] == ["Deleted Huge", "Renamed Large to Huge", "Large: Size 65 to 70", "Large: Size 60 to 65", "Made Large"]
    assert listed[2]["group"] == listed[3]["group"] and listed[2]["group_change"] == "Large: Size 60 to 70"
    assert len({r["group"] for r in listed}) == 5
    assert listed[0]["variant"] == {"name": "Huge", "deleted": True} and "variant" not in listed[5]
    size = lambda r: client.get(f"{part}/revisions/{r['id']}").json()["build"]["stats"]["bbox"][0]  # noqa: E731
    assert [round(size(r)) for r in listed[:4]] == [70, 70, 70, 65]
    assert round(size(listed[5])) == 40


def test_bringing_one_back_leaves_the_design_and_the_other_sizes_alone(conn, tile, client):  # noqa: F811
    part = f"/api/parts/{tile['id']}"
    made = rows(client, tile)[0]
    client.post(f"{part}/variants", json={"name": "Small", "values": {"size": 20}, "new": True})
    client.post(f"{part}/size", json={"name": "size", "was": 60, "value": 70, "variant": "Large"})
    client.post(f"{part}/size", json={"name": "size", "was": 40, "value": 44})
    client.delete(f"{part}/variants/Large")
    gone = rows(client, tile)[0]
    source = tile_of(conn, tile["project_id"])["source"]
    answer = client.post(f"{part}/revisions/{gone['id']}/restore", json={"expected_revision_id": gone["id"]})
    assert answer.status_code == 200 and answer.json()["variant"] == "Large", answer.text
    now = shown(client, tile)
    assert {v["name"]: v["values"]["size"] for v in now["variants"]} == {"Small": 20, "Large": 70}
    assert now["overrides"] == {"size": 70.0} and tile_of(conn, tile["project_id"])["source"] == source
    client.post(f"{part}/revisions/{made['id']}/restore", json={})
    assert {v["name"]: v["values"]["size"] for v in shown(client, tile)["variants"]} == {"Small": 20, "Large": 60}
    again = client.post(f"{part}/revisions/{made['id']}/restore", json={})
    assert again.status_code == 400 and "Large is already like that." in again.text


def test_a_saved_size_costs_the_part_neither_its_build_nor_its_price(conn, tile, client):  # noqa: F811
    own = conn.execute("SELECT id FROM build_runs WHERE overrides='{}' ORDER BY started_at DESC LIMIT 1").fetchone()["id"]
    db.set_run_result(conn, own, "slice", {"grams": 9})
    before = conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]
    client.patch(f"/api/parts/{tile['id']}/variants/Large", json={"name": "Huge"})
    now = shown(client, tile)
    assert now["default_slice"] == {"grams": 9} and now["build"]["stale"] is False and now["overrides"] == {}
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == before + 1


def test_deleting_the_size_on_the_page_goes_to_the_parts_own_and_any_other_stays(conn, tile, client):  # noqa: F811
    client.post(f"/api/parts/{tile['id']}/variants", json={"name": "Small", "values": {"size": 20}, "new": True})
    engine_run.run_build(conn, tile["id"], overrides={"size": 60.0})
    client.delete(f"/api/parts/{tile['id']}/variants/Small")
    assert shown(client, tile)["overrides"] == {"size": 60.0}
    client.delete(f"/api/parts/{tile['id']}/variants/Large")
    now = shown(client, tile)
    assert now["overrides"] == {} and now["build"]["stale"] is False and now["build"]["stats"]["bbox"][0] == pytest.approx(40)


def test_going_back_to_a_message_takes_saved_sizes_back_too(conn, tile, client):  # noqa: F811
    db.edit_card(conn, tile["id"], lambda card: variants.save(card, "Kept", {"size": 11.0}) + "\n")
    said = db.add_message(conn, tile["project_id"], "user", "Also make a tall one", {})
    call(conn, "save_variant", {"project_id": tile["project_id"], "part_name": "tile", "name": "Tall", "values": {"size": 50}})
    call(conn, "write_part_source", {"project_id": tile["project_id"], "part_name": "tile", "source": TILE_V2.replace("40.0", "41.0")})
    client.post(f"/api/parts/{tile['id']}/size", json={"name": "size", "was": 60, "value": 70, "variant": "Large"})
    answer = client.post(f"/api/projects/{tile['project_id']}/messages/{said}/restore", json={})
    assert answer.status_code == 200, answer.text
    now = tile_of(conn, tile["project_id"])
    assert {v["name"]: v["values"]["size"] for v in variants.of(now["card_md"])} == {"Large": 60, "Kept": 11}
    assert "41.0" not in now["source"]


def test_the_agent_makes_one_and_the_page_stays_where_it_is(conn, tile, client):  # noqa: F811
    args = {"project_id": tile["project_id"], "part_name": "tile"}
    failed, saved = call(conn, "save_variant", {**args, "name": "Tall", "values": {"size": 50}})
    assert not failed and saved["size_mm"][0] == 50
    now = shown(client, tile)
    assert now["overrides"] == {} and now["build"]["stats"]["bbox"][0] == pytest.approx(40)
    message = client.get(f"/api/projects/{tile['project_id']}").json()["messages"][-1]
    assert message["payload"] == {"type": "saved_size", "part_id": tile["id"], "name": "Tall", "values": {"size": 50.0},
                                  "size_mm": saved["size_mm"], "tool": "save_variant"}
    assert rows(client, tile)[0]["status"] == "ok"
    failed, renamed = call(conn, "rename_variant", {**args, "name": "Tall", "to": "For brushes"})
    assert not failed and renamed["name"] == "For brushes"
    message = client.get(f"/api/projects/{tile['project_id']}").json()["messages"][-2]
    assert message["payload"]["name"] == "For brushes"
    failed, said = call(conn, "rename_variant", {**args, "name": "For brushes", "to": "large"})
    assert failed and "There is already a Large." in said


def test_each_size_has_its_own_picture_and_looking_stores_no_build(conn, tile, client, monkeypatch):  # noqa: F811
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    page = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/thumbnail/")]))
    part = shown(client, tile)
    large, own = part["variants"][0]["thumbnail_url"], part["own_thumbnail_url"]
    before = conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]
    pictures = [page.get(url) for url in (large, large + "&theme=dark", own)]
    assert [p.status_code for p in pictures] == [200, 200, 200] and len({p.content for p in pictures}) == 3
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == before
    # Another name, or another revision, is the same picture. Another design isn't.
    client.patch(f"/api/parts/{tile['id']}/variants/Large", json={"name": "Huge"})
    assert shown(client, tile)["variants"][0]["thumbnail_url"] == large
    serve.THUMBNAILS.clear()
    monkeypatch.setattr(engine_run, "trial_build", lambda *a, **k: pytest.fail("built again"))
    assert page.get(large).content == pictures[0].content
    call(conn, "write_part_source", {"project_id": tile["project_id"], "part_name": "tile", "source": TILE_V2.replace("4)", "5)")})
    changed = shown(client, tile)["variants"][0]["thumbnail_url"]
    assert changed != large and page.get(large).status_code == 200
    # A part that takes long is not built for a picture: that size has one once somebody opens it.
    monkeypatch.setattr(saved_sizes, "QUICK", -1)
    assert page.get(changed).status_code == 404
    engine_run.run_build(conn, tile["id"], overrides={"size": 60.0})
    assert page.get(changed).status_code == 200
    assert page.get(f"/thumbnail/{tile['project_id']}/tile.png?sizes=../../x").status_code == 404


def test_a_change_to_another_part_leaves_the_pictures_as_they_are(conn, tile):  # noqa: F811
    """Each changed size once had every saved size of every part built and drawn again."""
    project = tile["project_id"]
    params = [{"name": "size", "default": 40.0}]
    key = lambda: saved_sizes.shape_key(conn, tile, params, {"size": 60.0})  # noqa: E731
    lid = db.create_part(conn, project, "lid", "from nurb import *\nfrom sizes import WIDE\n\n@part\ndef lid():\n    return Box(WIDE, 9, 9)\n")
    first = key()
    db.add_revision(conn, lid, "from nurb import *\n\n@part\ndef lid():\n    return Box(7, 9, 9)\n")
    assert key() == first
    # What the part can read: a shared file, its own source, and the part that it says.
    shared = db.create_part(conn, project, "sizes", "WIDE = 9.0\n", kind="module")
    second = key()
    db.add_revision(conn, shared, "WIDE = 8.0\n")
    third = key()
    source = next(p for p in db.parts_of(conn, project) if p["id"] == tile["id"])["source"]
    db.add_revision(conn, tile["id"], source + "\nBESIDE = 'lid'\n")
    fourth = key()
    db.add_revision(conn, lid, "from nurb import *\n\n@part\ndef lid():\n    return Box(6, 9, 9)\n")
    assert len({first, second, third, fourth, key()}) == 5
