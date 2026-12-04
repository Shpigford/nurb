"""Variants: named sets of slider values on a part, saved into its card."""

import io

import pytest
import trimesh

from nurb import checks, db, variants
from test_plate import a_folder, call, client, conn  # noqa: F401  (fixtures)

CARD = """# Hook

Why it is shaped this way.

```toml
[accepted]
sliver = 2

[variants.wide.params]
size = 60.0

[variants.wide.accepted]
sliver = 26
```

More notes.
"""


def test_saving_a_variant_edits_only_its_own_table():
    out = variants.save(CARD, "0.6 nozzle", {"size": 30.0, "label": 'A "B"', "on": True, "count": 3})
    assert out.startswith("# Hook\n\nWhy it is shaped this way.") and out.endswith("```\n\nMore notes.\n")
    block = checks.settings_of(out)
    assert block["accepted"] == {"sliver": 2}
    assert block["variants"]["wide"] == {"params": {"size": 60.0}, "accepted": {"sliver": 26}}
    assert block["variants"]["0.6 nozzle"]["params"] == {"size": 30.0, "label": 'A "B"', "on": True, "count": 3}


def test_saving_again_replaces_the_values_in_place_and_keeps_accepted_findings():
    two = variants.save(CARD, "slim", {"size": 20.0})
    out = variants.save(two, "wide", {"size": 70.0})
    assert [v["name"] for v in variants.of(out)] == ["wide", "slim"]
    assert checks.settings_of(out)["variants"]["wide"] == {"params": {"size": 70.0}, "accepted": {"sliver": 26}}


def test_deleting_takes_the_variants_accepted_findings_too():
    out = variants.delete(CARD, "wide")
    assert checks.settings_of(out) == {"accepted": {"sliver": 2}}
    with pytest.raises(variants.VariantError, match="no variant called wide"):
        variants.delete(out, "wide")


def test_a_part_with_no_card_gets_one():
    out = variants.save(None, "big", {"size": 80.0})
    assert variants.of(out) == [{"name": "big", "values": {"size": 80.0}, "dropped": []}]


def test_a_parameter_the_part_lost_is_dropped_and_named():
    [wide] = variants.of(CARD, [{"name": "width"}])
    assert wide == {"name": "wide", "values": {}, "dropped": ["size"]}


def test_a_snapshot_holds_every_settable_parameter():
    params = [
        {"name": "size", "kind": "float", "default": 40.0},
        {"name": "count", "kind": "int", "default": 2},
        {"name": "fit", "kind": "float", "default": None},
    ]
    assert variants.snapshot(params, {"count": 4}) == {"size": 40.0, "count": 4}


def test_a_bad_name_is_refused_in_words():
    for name in ("", "   ", "x" * 41, "tab\there"):
        with pytest.raises(variants.VariantError):
            variants.save(CARD, name, {"size": 1.0})


# --- through the app and the agent ---------------------------------------------


def tile_of(conn, project_id):
    return next(p for p in db.parts_of(conn, project_id) if p["name"] == "tile")


def test_the_page_saves_lists_and_deletes_a_variant_without_a_new_revision(conn, client):  # noqa: F811
    project_id = a_folder(conn)
    tile = tile_of(conn, project_id)
    saved = client.post(f"/api/parts/{tile['id']}/variants", json={"name": "Large", "values": {"size": 60}})
    assert saved.status_code == 200, saved.text
    assert saved.json() == {"name": "Large", "values": {"size": 60.0}}
    shown = next(p for p in client.get(f"/api/projects/{project_id}").json()["parts"] if p["name"] == "tile")
    assert shown["variants"] == [{"name": "Large", "values": {"size": 60.0}, "dropped": []}]
    # The card changed in place: no new revision, so the last build is not stale.
    assert shown["revision"] == 1 and shown["build"]["stale"] is False

    refused = client.post(f"/api/parts/{tile['id']}/variants", json={"name": "x", "values": {"nope": 1}})
    assert refused.status_code == 400 and "no parameter named nope" in refused.text

    assert client.delete(f"/api/parts/{tile['id']}/variants/Large").status_code == 200
    shown = next(p for p in client.get(f"/api/projects/{project_id}").json()["parts"] if p["name"] == "tile")
    assert shown["variants"] == []


def test_restoring_an_old_revision_keeps_the_variants(conn, client):  # noqa: F811
    project_id = a_folder(conn)
    tile = tile_of(conn, project_id)
    first = tile["current_revision_id"]
    call(conn, "write_part_source", {"project_id": project_id, "part_name": "tile", "source": TILE_V2})
    client.post(f"/api/parts/{tile['id']}/variants", json={"name": "Large", "values": {"size": 60}})
    db.restore_revision(conn, tile["id"], first)
    assert [v["name"] for v in variants.of(tile_of(conn, project_id)["card_md"])] == ["Large"]


TILE_V2 = """from nurb import *


@part
def tile(size=40.0):
    return Box(size, size, 4)
"""


def test_the_plate_prints_a_part_at_its_variant(conn, client):  # noqa: F811
    project_id = a_folder(conn)
    tile = tile_of(conn, project_id)
    client.post(f"/api/parts/{tile['id']}/variants", json={"name": "Small", "values": {"size": 20}})
    laid = client.post(f"/api/projects/{project_id}/plate", json={"parts": {tile["id"]: {"variant": "Small"}}}).json()
    [item] = laid["items"]
    assert item["variant"] == "Small" and item["variants"] == ["Small"]
    shown = trimesh.load(io.BytesIO(client.get(laid["plates"][0]["glb_url"]).content), file_type="glb")
    assert shown.extents[0] == pytest.approx(20, abs=0.5)

    refused = client.post(f"/api/projects/{project_id}/plate", json={"parts": {tile["id"]: {"variant": "Huge"}}})
    assert refused.status_code == 400 and "no variant called" in refused.text

    # Deleting the variant puts the part back at its defaults rather than off the plate.
    client.delete(f"/api/parts/{tile['id']}/variants/Small")
    [item] = client.get(f"/api/projects/{project_id}/plate").json()["items"]
    assert item["variant"] is None


def test_the_agent_saves_lists_and_plates_a_variant(conn):  # noqa: F811
    project_id = a_folder(conn)
    failed, saved = call(conn, "save_variant", {"project_id": project_id, "part_name": "tile", "name": "0.6 nozzle", "values": {"size": 30}})
    assert not failed, saved
    assert saved == {"part_name": "tile", "name": "0.6 nozzle", "values": {"size": 30.0}, "replaced": False}
    failed, listed = call(conn, "list_variants", {"project_id": project_id, "part_name": "tile"})
    assert listed == {"part_name": "tile", "variants": [{"name": "0.6 nozzle", "values": {"size": 30.0}}]}

    failed, laid = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "tile", "variant": "0.6 nozzle"}]})
    assert not failed and laid["parts"] == [{"part_name": "tile", "count": 1, "on": True, "variant": "0.6 nozzle"}]
    failed, laid = call(conn, "set_plate", {"project_id": project_id, "parts": [{"part_name": "tile", "variant": None}]})
    assert laid["parts"] == [{"part_name": "tile", "count": 1, "on": True}]

    failed, said = call(conn, "delete_variant", {"project_id": project_id, "part_name": "tile", "name": "nope"})
    assert failed and "no variant called nope" in said
    failed, _ = call(conn, "delete_variant", {"project_id": project_id, "part_name": "tile", "name": "0.6 nozzle"})
    assert not failed


def test_the_checks_read_a_variant_saved_from_the_sliders(conn, tmp_path):  # noqa: F811
    """The card is the one place a variant lives, so the engine's own reading of a
    card, which judges a build by its variant's settings, sees one saved here."""
    from nurb import materialize

    project_id = a_folder(conn)
    tile = tile_of(conn, project_id)
    db.edit_card(conn, tile["id"], lambda card: variants.save(card, "Small", {"size": 20.0}))
    root = materialize.materialize(conn, project_id, into=tmp_path / "out")
    names = [(name, overrides) for name, overrides, _ in checks.configurations(root / "parts" / "tile.py")]
    assert names == [("tile", {}), ("Small", {"size": 20.0})]


def test_awkward_names_and_text_round_trip_through_toml():
    out = variants.save(None, "a.b \"c\" ä", {"größe": 2.0, "label": "x\x7fy\nz"})
    assert variants.of(out) == [{"name": 'a.b "c" ä', "values": {"größe": 2.0, "label": "x\x7fy\nz"}, "dropped": []}]


def test_a_card_whose_variants_is_not_a_table_lists_none():
    assert variants.of("```toml\nvariants = 3\n```\n") == []


def test_the_agent_tools_still_work_after_a_build_that_failed(conn):  # noqa: F811
    project_id = a_folder(conn)
    call(conn, "write_part_source", {"project_id": project_id, "part_name": "tile", "source": "from nurb import *\n\n@part\ndef tile(size=40.0):\n    raise ValueError('boom')\n"})
    failed, saved = call(conn, "save_variant", {"project_id": project_id, "part_name": "tile", "name": "Big", "values": {"size": 50}})
    assert not failed, saved
