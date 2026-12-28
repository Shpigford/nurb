"""A size several parts share, typed on the page of one of them: all of them change, or none."""

import json

import pytest

from nurb import db, engine_run, shared, typed, variants
from test_plate import call, client, conn  # noqa: F401  (fixtures)

SYSTEM = """HEIGHT = 60.0  # height of every tray
WALL = 2.0  # wall
PEGS = 2  # pegs on each tray
_EPS = 0.01


def tray(width, height):
    return Box(width, 40, height) - Pos(0, 0, WALL) * Box(width - 2 * WALL, 40 - 2 * WALL, height)


from nurb import *
"""
TRAY = """from nurb import *
from system import HEIGHT, tray


@part
def %s(width=%s, height=HEIGHT, rim=HEIGHT + 5):
%s    return tray(width, height)
"""
LIMIT = """    if height > 80:
        reject("A knife would not lie flat.")
"""
DRAWER = """from nurb import *
from system import HEIGHT


@assembly
def drawer(height=HEIGHT):
    return [use("spoon_tray", height=height), Pos(100, 0, 0) * use("knife_tray", height=height)]
"""


@pytest.fixture
def trays(conn):  # noqa: F811
    project = db.create_project(conn, "Drawer", folder=True)
    db.create_part(conn, project, "system", SYSTEM, kind="module")
    ids = {}
    for name, width, more in (("spoon_tray", "70.0", ""), ("knife_tray", "50.0", LIMIT)):
        ids[name] = db.create_part(conn, project, name, TRAY % (name, width, more))
    ids["drawer"] = db.create_part(conn, project, "drawer", DRAWER)
    for part in ids.values():
        engine_run.run_build(conn, part)
    return project, ids


def put(client, part, name, was, value, path="size", **more):  # noqa: F811
    response = client.post(f"/api/parts/{part}/{path}", json={"name": name, "was": was, "value": value, **more})
    assert response.status_code == 200, response.text
    return response.json()


def height(conn, project):  # noqa: F811
    source = next(r["source"] for r in db.parts_of(conn, project) if r["name"] == "system")
    return {s["name"]: s["value"] for s in shared.settings(source)}["HEIGHT"]


def parts(client, project):  # noqa: F811
    return {p["name"]: p for p in client.get(f"/api/projects/{project}").json()["parts"]}


def tall(part):
    return part["build"]["stats"]["bbox"][2]


def test_the_page_is_told_which_parts_a_size_changes(conn, client, trays):  # noqa: F811
    project, _ = trays
    seen = parts(client, project)
    sizes = {p["name"]: p.get("shared") for p in seen["spoon_tray"]["params"]}
    both = ["knife_tray", "spoon_tray"]
    assert sizes == {"width": None, "height": {"file": "system", "name": "HEIGHT", "plain": True, "parts": both},
                     "rim": {"file": "system", "name": "HEIGHT", "plain": False, "parts": both}}
    # The wall is in what draws them, and no size of the part is it. The pegs change nothing.
    [wall] = seen["spoon_tray"]["shared"]
    assert (wall["name"], wall["default"], wall["shared"]["parts"]) == ("system.WALL", 2.0, both)
    assert seen["drawer"]["params"][0]["shared"]["parts"] == both


def test_it_changes_in_all_of_them_and_undo_puts_all_of_them_back(conn, client, trays):  # noqa: F811
    project, ids = trays
    before = {r["name"]: r["source"] for r in db.parts_of(conn, project)}
    saved = put(client, ids["spoon_tray"], "height", 60, 70, trying={"width": 90})
    assert saved["change"]["shared"] == {"file": "system", "name": "HEIGHT", "parts": ["knife_tray", "spoon_tray"]}
    seen = parts(client, project)
    assert [round(tall(seen[n])) for n in ("spoon_tray", "knife_tray", "drawer")] == [70, 70, 70]
    assert seen["spoon_tray"]["overrides"] == {"width": 90.0}
    assert {n: s for n, s in before.items() if n != "system"} == {r["name"]: r["source"] for r in db.parts_of(conn, project) if r["name"] != "system"}
    said = conn.execute("SELECT content FROM messages WHERE role='event'").fetchone()["content"]
    assert said == "Saved by hand: Height 60 to 70 in 2 parts."
    put(client, ids["knife_tray"], "height", 70, 60, undo=True)
    assert {r["name"]: r["source"] for r in db.parts_of(conn, project)} == before


def test_one_part_it_does_not_work_for_keeps_all_of_them_as_they_are(conn, client, trays):  # noqa: F811
    project, ids = trays
    no = put(client, ids["spoon_tray"], "height", 60, 100)
    assert no["why"] == "check" and no["refused"] == "Knife tray: A knife would not lie flat."
    assert height(conn, project) == 60 and not conn.execute("SELECT 1 FROM messages").fetchone()
    assert put(client, ids["knife_tray"], "height", 60, 100)["refused"] == "A knife would not lie flat."
    near = put(client, ids["spoon_tray"], "height", 60, 100, "size/nearest", grid=1)["value"]
    assert near is None or 60 < near <= 80


def test_the_nearest_shared_size_is_one_that_was_built(conn, client, trays, monkeypatch):  # noqa: F811
    _, ids = trays
    monkeypatch.setattr(typed, "NEAREST_SECONDS", 60)
    assert put(client, ids["spoon_tray"], "height", 60, 100, "size/nearest", grid=1)["value"] == 80


def test_a_size_somebody_else_set_meanwhile_stays(conn, client, trays):  # noqa: F811
    project, ids = trays
    put(client, ids["knife_tray"], "height", 60, 65)
    moved = put(client, ids["spoon_tray"], "height", 60, 70)
    assert moved["why"] == "moved" and moved["now"] == 65 and height(conn, project) == 65
    assert put(client, ids["spoon_tray"], "system.GONE", 1, 2)["why"] == "moved"


def test_a_size_worked_out_from_a_shared_one_names_it(conn, client, trays):  # noqa: F811
    _, ids = trays
    tied = put(client, ids["spoon_tray"], "rim", 65, 70)
    assert tied == {"refused": "Rim follows the shared height, which is 60. Change that one instead.", "why": "tied", "follows": "system.HEIGHT"}
    assert put(client, ids["spoon_tray"], "system.WALL", 2, 3)["change"]["to"] == 3
    assert put(client, ids["spoon_tray"], "system.PEGS", 2, 2.5)["why"] == "tied"


def test_saving_it_in_the_settings_panel_says_where_to_change_it(conn, client, trays):  # noqa: F811
    _, ids = trays
    said = client.post(f"/api/parts/{ids['spoon_tray']}/apply", json={"values": {"height": 70}}).json()
    assert said["written"] == [] and said["skipped"] == [{"name": "height", "why": "Height is shared by 2 parts. Type it over the print button to change it in all of them."}]
    both = client.post(f"/api/parts/{ids['spoon_tray']}/apply", json={"values": {"rim": 70, "width": 75}}).json()
    assert both["written"] == ["width"] and both["skipped"][0]["why"].startswith("Rim follows the shared height")


def test_a_saved_size_has_its_own_height(conn, client, trays):  # noqa: F811
    project, ids = trays
    client.post(f"/api/parts/{ids['spoon_tray']}/variants", json={"name": "Low", "values": {"height": 30}})
    put(client, ids["spoon_tray"], "height", 30, 35, variant="Low")
    assert height(conn, project) == 60
    assert variants.find(next(r["card_md"] for r in db.parts_of(conn, project) if r["name"] == "spoon_tray"), "Low")["values"]["height"] == 35


def test_what_was_wrong_before_is_no_reason_against_it(conn, client, trays):  # noqa: F811
    project, ids = trays
    db.edit_card(conn, ids["knife_tray"], lambda _: "```toml\n[printer]\nbed = [15,15,15]\n```")
    assert "change" in put(client, ids["spoon_tray"], "height", 60, 70)
    # The dialog for shared settings holds to its own rule: every part has to pass.
    version = client.get(f"/api/projects/{project}/system").json()["version"]
    refused = client.post(f"/api/projects/{project}/settings", json={"version": version, "changes": [{"file": "system", "name": "HEIGHT", "value": 75}]})
    assert refused.status_code in (404, 409)


def test_a_part_that_was_broken_before_holds_nobody_up(conn, client, trays, monkeypatch):  # noqa: F811
    project, ids = trays
    monkeypatch.setattr(typed, "NEAREST_SECONDS", 60)
    source = next(r["source"] for r in db.parts_of(conn, project) if r["name"] == "drawer")
    db.add_revision(conn, ids["drawer"], source.replace("[use", "[nothing, use"))
    assert put(client, ids["spoon_tray"], "height", 60, 100, "size/nearest", grid=1)["value"] == 80
    assert "change" in put(client, ids["spoon_tray"], "height", 60, 70)
    assert not conn.execute("SELECT 1 FROM unfinished_checks").fetchone()


def test_an_agent_is_told_before_it_puts_a_shared_size_back(conn, client, trays):  # noqa: F811
    project, ids = trays
    db.add_message(conn, project, "user", "Thicker walls", {})
    put(client, ids["spoon_tray"], "height", 60, 70)
    args = {"project_id": project, "name": "system", "source": SYSTEM.replace("WALL = 2.0", "WALL = 3.0")}
    failed, said = call(conn, "write_shared_source", args)
    assert failed and "HEIGHT from 60 to 70" in said and height(conn, project) == 70
    failed, said = call(conn, "write_shared_source", {**args, "source": args["source"].replace("60.0", "70.0")})
    assert not failed, said
    # And the lines about it don't get in the way of the part's own source.
    failed, said = call(conn, "edit_part_source", {"project_id": project, "part_name": "spoon_tray", "old_string": "70.0", "new_string": "72.0"})
    assert not failed, said


def test_a_name_shared_by_another_way_is_never_guessed():
    modules = shared.Modules({"system": "HEIGHT = 60.0\nWIDTH = 60.0\n"})
    part = "from nurb import *\nfrom system import HEIGHT as tall, WIDTH\n@part\ndef a(h=tall, both=tall + WIDTH, own=60.0, other=len('x')):\n    return Box(1, 1, h)\n"
    assert shared.linked(part, modules) == {"h": {"file": "system", "name": "HEIGHT", "plain": True}}
    assert shared.changed_by({"a": part}, modules, "system", "WIDTH") == ["a"]
    assert shared.linked("not python (", modules) == {}


def test_the_list_of_sizes_comes_without_an_agent(conn, client, trays):  # noqa: F811
    project, ids = trays
    offered = parts(client, project)["spoon_tray"]["next_steps"]
    assert offered[-1] == {"id": "sizes", "label": "What sizes can I change?", "say": "What sizes can I change?"}
    assert client.post(f"/api/parts/{ids['spoon_tray']}/sizes", json={}).status_code == 200
    [message] = client.get(f"/api/projects/{project}?part=spoon_tray").json()["messages"]
    assert message["payload"] == {"type": "sizes", "part_id": ids["spoon_tray"], "tool": "show_sizes"}
    assert message["content"] == "Width 70, height 60, rim 65, wall 2." and message["part"] == "spoon_tray"
    failed, said = call(conn, "show_sizes", {"project_id": project, "part_name": "spoon_tray"})
    assert not failed and said["sizes"]["wall"] == 2.0


def test_a_big_project_reads_each_design_once(monkeypatch):
    """Every part of a page asks which parts each setting changes. Reading them all again for each took minutes."""
    modules = shared.Modules({"system": "".join(f"SIZE_{n} = {n}.0  # size {n}\n" for n in range(10))})
    parts = {f"tray_{n}": f"from system import SIZE_{n % 10}\n@part\ndef tray_{n}(h=SIZE_{n % 10}):\n    return Box(1, 1, h)\n" for n in range(40)}
    parts["drawer"] = "from system import SIZE_0\n@part\ndef drawer():\n    return use('tray_0', h=SIZE_0)\n"
    read, tree = [], shared._tree
    monkeypatch.setattr(shared, "_tree", lambda source: read.append(source) or tree(source))
    for _ in parts:
        for n in range(10):
            assert shared.changed_by(parts, modules, "system", f"SIZE_{n}") == [f"tray_{m}" for m in range(n, 40, 10)]
    assert max(read.count(source) for source in parts.values()) <= 2
    # A changed design is read again, and its answer follows.
    parts["tray_1"] = parts["tray_1"].replace("SIZE_1", "SIZE_2")
    assert "tray_1" in shared.changed_by(parts, modules, "system", "SIZE_2")
    assert "tray_1" not in shared.changed_by(parts, modules, "system", "SIZE_1")


def test_what_is_kept_of_the_settings_is_not_the_callers_to_change():
    shared.settings("HEIGHT = 60.0\n")[0]["value"] = 1
    assert shared.settings("HEIGHT = 60.0\n")[0]["value"] == 60.0
