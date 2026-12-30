"""Changes made by hand on a part: a rounded edge, a hole, and what keeps them there."""

import json
import re
import threading

import pytest

from nurb import builder, db, edit, engine_run, hand, hand_plan, mcp_server, variants

BASE = "http://127.0.0.1:7373"

BRACKET = """from nurb import *


@part
def bracket(width=80.0, depth=50.0, thickness=6.0, upright=40.0):
    plate = Pos(0, 0, thickness / 2) * Box(width, depth, thickness)
    wall = Pos(0, depth / 2 - thickness / 2, upright / 2) * Box(width, thickness, upright)
    return plate + wall
"""

RACK = """from nurb import *


@part
def rack(slots=3, pitch=20.0):
    base = Pos(0, 0, 2) * Box(slots * pitch, 40, 4)
    for i in range(slots):
        base += Pos((i - (slots - 1) / 2) * pitch, 0, 9) * Box(10, 30, 10)
    return base
"""


@pytest.fixture
def root(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    (tmp_path / "project" / "parts").mkdir(parents=True)
    return tmp_path / "project"


@pytest.fixture
def conn(root):
    conn = db.connect(root.parent / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def client(conn):
    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    return TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))


def add(root, name, source, kind, at, normal, size=None, stay=None, **asked):
    """The source with one change made at a click, or the sentence that says why not."""
    (root / "parts" / f"{name}.py").write_text(source)
    made = hand_plan.run(root, "plan", 60, name=name, values={}, kind=kind, at=at, normal=normal, piece=None, **asked)
    if "refused" in made:
        return made["refused"]
    out = hand_plan.run(root, "write", 60, made=made, size=size or made["size"], stay=stay or {})
    return out.get("refused") or out


def built(root, name, source, **sizes):
    path = root / "parts" / f"{name}.py"
    path.write_text(source)
    return builder.build(path, overrides=sizes or None)[0]


def test_a_hole_is_one_step_that_follows_the_part(root):
    out = add(root, "bracket", BRACKET, "hole", (30, -20, 6), (0, 0, 1), 5.0)
    source = out["source"]
    assert "added_hole=5.0" in source and out["param"] == "added_hole"
    assert [(s["name"], s["kind"], s["size"]) for s in edit.hand_steps(source)] == [("added_hole", "hole", 5.0)]
    # Everything that was there is still there, a line for a line.
    kept = [line for line in BRACKET.splitlines() if "return" not in line and "def " not in line]
    assert all(line in source.splitlines() for line in kept)
    assert "by hand" in source
    [row] = built(root, "bracket", source)._nurb_hand
    assert row["at"] == pytest.approx([30, -20, 6]) and row["depth"] == pytest.approx(6)
    # 10 mm from the right end before, and 10 mm from it after.
    [row] = built(root, "bracket", source, width=120.0, depth=60.0, thickness=8.0)._nurb_hand
    assert row["at"] == pytest.approx([50, -25, 8]) and row["depth"] == pytest.approx(8)


def test_a_rounded_edge_follows_the_part_and_takes_away_what_it_should(root):
    out = add(root, "bracket", BRACKET, "round", (3, -25, 6), (0, 0, 1), 2.0)
    for sizes in ({}, {"width": 120.0, "depth": 70.0}):
        plain, made = built(root, "bracket", BRACKET, **sizes), built(root, "bracket", out["source"], **sizes)
        width = sizes.get("width", 80.0)
        assert plain.volume - made.volume == pytest.approx((4 - 3.14159) * width, rel=1e-3)
        assert made._nurb_hand[0]["at"][1] == pytest.approx(-sizes.get("depth", 50.0) / 2)


def test_two_changes_stack_and_the_second_keeps_the_first(root):
    first = add(root, "bracket", BRACKET, "round", (0, -25, 6), (0, 0, 1))
    second = add(root, "bracket", first["source"], "hole", (0, 0, 6), (0, 0, 1))
    third = add(root, "bracket", second["source"], "hole", (20, 0, 6), (0, 0, 1))
    assert [s["name"] for s in edit.hand_steps(third["source"])] == ["rounded_edge", "added_hole", "added_hole_2"]
    assert third["source"].count("made = plate + wall") == 1 and third["source"].count("return made") == 1


@pytest.mark.parametrize("kind, at, normal, why", [
    ("round", (0, -25, 0), (0, -1, 0), "print bed"),
    ("round", (0, 19, 6), (0, 0, 1), "inside corner"),
    ("hole", (0, 22, 40), (0, 0, 1), None),
    ("hole", (0, 24.6, 40), (0, 0, 1), "does not fit|no room"),
    ("hole", (0, 0, 60), (0, 0, 1), "flat face"),
])
def test_says_no_where_it_would_not_work(root, kind, at, normal, why):
    out = add(root, "bracket", BRACKET, kind, at, normal)
    assert re.search(why, out) if why else isinstance(out, dict)


def test_says_no_to_a_size_that_does_not_fit_and_names_one_that_does(root):
    (root / "parts" / "bracket.py").write_text(BRACKET)
    made = hand_plan.run(root, "plan", 60, name="bracket", values={}, kind="round", at=(0, -25, 6), normal=(0, 0, 1), piece=None)
    out = hand_plan.run(root, "write", 60, made=made, size=9.0, stay={})
    assert out["size"] is True and "won't round at 9 mm" in out["refused"] and "mm fits" in out["refused"]


def test_says_no_to_a_mesh_and_to_a_part_with_two_ways_out(root):
    mesh = "from nurb import *\n\n\n@part\ndef lump():\n    return Mesh(Box(20, 20, 20))\n"
    assert "mesh" in add(root, "lump", mesh, "hole", (0, 0, 10), (0, 0, 1))
    two = BRACKET.replace("    return plate + wall", "    if upright < 10:\n        return plate\n    return plate + wall")
    assert "no one place" in add(root, "bracket", two, "hole", (0, 0, 6), (0, 0, 1))


def test_a_repeated_piece_asks_which_one_and_follows_it(root):
    (root / "parts" / "rack.py").write_text(RACK)
    made = hand_plan.run(root, "plan", 60, name="rack", values={}, kind="hole", at=(20, 5, 14), normal=(0, 0, 1), piece=None)
    [ask] = made["asks"]
    assert ask["param"] == "slots" and [o["say"] for o in ask["options"]] == ["3rd from the left", "1st from the right"]
    assert "Choose" in hand_plan.run(root, "write", 60, made=made, size=3.0, stay={})["refused"]
    for end, slots, x in (("low", 5, 0), ("high", 5, 40), ("high", 2, 10)):
        out = hand_plan.run(root, "write", 60, made=made, size=3.0, stay={"slots": end})
        assert built(root, "rack", out["source"], slots=slots)._nurb_hand[0]["at"][0] == pytest.approx(x)
        (root / "parts" / "rack.py").write_text(RACK)
    # The row's pitch is another size, so both at once is more than each alone.
    out = hand_plan.run(root, "write", 60, made=made, size=3.0, stay={"slots": "high"})
    assert built(root, "rack", out["source"], slots=5, pitch=30.0)._nurb_hand[0]["at"][0] == pytest.approx(60)


def test_an_edit_that_lost_its_place_says_so_and_never_moves_elsewhere(root):
    source = add(root, "bracket", BRACKET, "hole", (30, -20, 6), (0, 0, 1))["source"]
    away = source.replace("near=(", "near=(100 + ")
    with pytest.raises(hand.Lost, match="Added hole: .*has moved"):
        built(root, "bracket", away)


def test_shared_constants_and_measurements_move_it_too(root):
    (root / "system.py").write_text("from nurb import *\n\nUNIT = 20.0\n\n\ndef base():\n    return Box(UNIT * 3, 40, 5)\n")
    (root / "measurements.toml").write_text('[tall]\nvalue = 5.0\nunit = "mm"\nhow = "calipers"\n')
    source = 'from nurb import *\nfrom system import base\n\n\n@part\ndef tray():\n    return base() + Pos(0, 0, measured("tall")) * Box(10, 10, measured("tall"))\n'
    out = add(root, "tray", source, "hole", (0, 0, 7.5), (0, 0, 1), 3.0)
    assert 'measured("tall")' in out["source"]
    edge = add(root, "tray", source, "round", (30, 0, 2.5), (0, 0, 1))
    assert "from system import UNIT" in edge["source"] and "UNIT" in edge["source"].split("near=")[1]
    (root / "system.py").write_text("from nurb import *\n\nUNIT = 26.0\n\n\ndef base():\n    return Box(UNIT * 3, 40, 5)\n")
    assert built(root, "tray", edge["source"])._nurb_hand[0]["at"][0] == pytest.approx(39)


def test_colors_screws_and_moves_stay_on_the_part(root):
    from nurb.builder import placed_hardware
    from nurb.color import placed_bodies

    source = """from nurb import *


@part
def lid(width=60.0):
    body = Box(width, 40, 6)
    body -= fasten(Pos(20, 10, 3), "M3", "clearance", depth=6, screw=10)
    body = add_color(body, "#2f6fed")
    return Pos(0, 0, 13) * add_color(body, "#e8a13a", Pos(-20, 0, 2) * Box(8, 8, 2))
"""
    plain = built(root, "lid", source)
    out = add(root, "lid", source, "hole", (0, -10, 16), (0, 0, 1), 4.0)
    made = built(root, "lid", out["source"])
    assert [c for c, _ in placed_bodies(made)] == [c for c, _ in placed_bodies(plain)]
    where = [tuple(at.position) for _, at in placed_hardware(made)]
    assert where == [pytest.approx(tuple(at.position)) for _, at in placed_hardware(plain)]
    assert plain.volume - made.volume == pytest.approx(3.14159 * 4 * 6, rel=1e-3)
    assert made.bounding_box().min.Z == pytest.approx(10)


SIGNATURES = [
    "def p(a=1.0):", "def p():", "def p(a=1.0, draft=False):", "def p(\n    a=1.0,  # how wide\n    b=2.0,\n):", "def p(\n    a=1.0,\n    b=2.0\n):",
    "def p(\n    a=1.0, b=2.0,\n    draft=False,\n):", 'def p(a: Annotated[float, Group("Size")] = 1.0):',
]


@pytest.mark.parametrize("signature", SIGNATURES)
@pytest.mark.parametrize("last", ["return Box(9, 9, 9)", "return (\n        Box(9, 9, 9)\n        + Box(1, 1, 20)  # a pin\n    )", "body = Box(9, 9, 9)\n    return body  # done"])
def test_the_step_goes_into_every_shape_of_source(signature, last):
    source = f"from nurb import *\n\n\n@part\n{signature}\n    {last}\n"
    step = edit.HandStep("hole", "(0, 0, 4.5)", [0, 0, 1], 3.0, "the top")
    out, param = edit.add_hand_step(source, "p", step)
    assert edit._sizes(out)[param] == 3.0 and list(edit._sizes(out))[-1 - ("draft" in signature)] == param
    again, second = edit.add_hand_step(out, "p", step)
    assert second == "added_hole_2" and len(edit.hand_steps(again)) == 2


def test_a_part_that_imports_names_one_by_one_gets_the_step_too():
    source = "from nurb import Box, part\n\n\n@part\ndef p(a=1.0):\n    return Box(a, 9, 9)\n"
    out, _ = edit.add_hand_step(source, "p", edit.HandStep("round", "(0, 0, 4.5)", [[0, 0, 1], [1, 0, 0]], 1.0, "the top"))
    assert "from nurb import hand_round\n" in out


# --- through the app's own routes ----------------------------------------------


def saved(conn, name="bracket", source=BRACKET):
    project = db.create_project(conn, "Bench")
    part = db.create_part(conn, project, name, source)
    engine_run.run_build(conn, part)
    return project, part


def current(conn, part):
    return conn.execute("SELECT r.* FROM parts p JOIN part_revisions r ON r.id=p.current_revision_id WHERE p.id=?", (part,)).fetchone()


def by_hand(client, part, size=4.0, values=None, **click):
    click = {"kind": "hole", "at": [30, -20, 6], "normal": [0, 0, 1], **click}
    plan = client.post(f"/api/parts/{part}/hand/plan", json={**click, "values": values or {}}).json()
    return plan if "refused" in plan else client.post(f"/api/parts/{part}/hand", json={"plan": plan["id"], "size": size, "stay": {}}).json()


def test_save_history_and_undo(conn, client):
    project, part = saved(conn)
    out = by_hand(client, part, values={"width": 90.0}, at=[30, -20, 6])
    assert out["problems"] == [] and current(conn, part)["note"] == "4 mm hole by hand"
    assert db.list_revisions(conn, part)[0]["change"] == "4 mm hole by hand"
    run = db.latest_run(conn, part)
    # The sizes on the page stay as they were, saved or not.
    assert json.loads(run["overrides"]) == {"width": 90.0} and "width=80.0" in current(conn, part)["source"]
    [made] = json.loads(run["stats"])["hand_edits"]
    assert made["param"] == "added_hole" and made["at"] == pytest.approx([30, -20, 6])
    undone = client.post(f"/api/parts/{part}/revisions/{out['before']}/restore", json={"expected_revision_id": out["revision_id"]})
    assert undone.status_code == 200 and current(conn, part)["source"] == BRACKET


def test_the_chat_says_who_did_it_and_the_next_turn_hears_of_it(conn, client):
    project, part = saved(conn)
    client.post(f"/api/projects/{project}/messages", json={"role": "user", "content": "a bracket", "part": "bracket"})
    out = by_hand(client, part)
    client.post(f"/api/parts/{part}/revisions/{out['before']}/restore", json={"expected_revision_id": out["revision_id"]})
    did = conn.execute("SELECT role, content FROM messages WHERE content != '' ORDER BY sequence_number").fetchall()[1:]
    assert [tuple(row) for row in did] == [("event", "You added a 4 mm hole on the top."), ("event", "Restored rev 1 of bracket.")]
    numbered = db.message_numbers(conn, project)
    said = client.post(f"/api/projects/{project}/messages", json={"role": "user", "content": "make it wider", "part": "bracket"}).json()
    assert len(numbered) == 1
    assert said["by_person"] == [row["content"] for row in did]
    # Once told, it is not told again.
    assert "by_person" not in client.post(f"/api/projects/{project}/messages", json={"role": "user", "content": "and taller", "part": "bracket"}).json()


def test_each_one_has_its_own_history_row_and_credits_no_message(conn, client):
    project, part = saved(conn)
    client.post(f"/api/projects/{project}/messages", json={"role": "user", "content": "a bracket", "part": "bracket"})
    by_hand(client, part)
    assert by_hand(client, part, size=2.5, at=[-30, -20, 6])["problems"] == []
    second, first, _ = db.list_revisions(conn, part)
    assert [second["group_change"], first["group_change"]] == ["2.5 mm hole by hand", "4 mm hole by hand"]
    assert second["group"] != first["group"] and second["message"] is None and first["message"] is None


def test_another_size_for_one_leaves_the_sizes_being_tried_alone(conn, client):
    _, part = saved(conn)
    by_hand(client, part, values={"width": 90.0})
    sent = {"values": {"added_hole": 6.0}, "expected_revision_id": current(conn, part)["id"], "trying": {"width": 90.0}}
    assert client.post(f"/api/parts/{part}/apply", json=sent).status_code == 200
    source, run = current(conn, part)["source"], db.latest_run(conn, part)
    assert "added_hole=6.0" in source and "width=80.0" in source and json.loads(run["overrides"]) == {"width": 90.0}
    assert json.loads(run["stats"])["hand_edits"][0]["size"] == 6.0


def test_nothing_is_saved_when_it_can_not_be_or_the_part_moved_on(conn, client):
    _, part = saved(conn)
    before = current(conn, part)["id"]
    assert "refused" in by_hand(client, part, kind="round", at=[0, -25, 0], normal=[0, -1, 0])
    assert by_hand(client, part, size=70.0)["size"] is True
    assert current(conn, part)["id"] == before
    plan = client.post(f"/api/parts/{part}/hand/plan", json={"kind": "hole", "at": [30, -20, 6], "normal": [0, 0, 1]}).json()
    later = db.add_revision(conn, part, BRACKET.replace("80.0", "82.0"))
    assert "changed since" in client.post(f"/api/parts/{part}/hand", json={"plan": plan["id"], "size": 4, "stay": {}}).json()["refused"]
    assert current(conn, part)["id"] == later


def test_a_new_problem_is_saved_and_said(conn, client):
    # A bar on a hollow leg and a post. The hole takes away what the leg stands on.
    source = """from nurb import *


@part
def grip(width=60.0, depth=30.0, base=3.0, tall=20.0):
    plate = Pos(0, 0, base / 2) * Box(width, depth, base)
    leg = Pos(-10, 0, base + tall / 2) * (Box(12, 12, tall) - Box(4, 4, tall))
    post = Pos(12, 0, base + tall / 2) * Box(8, 8, tall)
    bar = Pos(0, 0, base + tall + 3) * Box(32, 8, 6)
    return plate + leg + post + bar
"""
    _, part = saved(conn, "grip", source)
    out = by_hand(client, part, size=18.0, at=[-10, 0, 0], normal=[0, 0, -1])
    assert out["problems"] and "added_hole" in current(conn, part)["source"]


def test_sizes_being_tried_outlive_the_background_builder(conn, client):
    _, part = saved(conn)
    seen = []
    real = engine_run._build_and_record

    def slow(conn, row, overrides, *rest, **more):
        seen.append(engine_run.at_own_sizes(row["current_revision_id"]))
        return real(conn, row, overrides, *rest, **more)

    engine_run._build_and_record = slow
    try:
        by_hand(client, part, values={"width": 90.0})
    finally:
        engine_run._build_and_record = real
    assert seen == [True] and not engine_run.at_own_sizes(current(conn, part)["id"])


def test_a_size_far_too_large_still_names_one_that_fits(conn, client):
    _, part = saved(conn)
    out = by_hand(client, part, size=4000.0, kind="round", at=[0, -25, 6])
    assert out["size"] is True and re.search(r"5(\.5)? mm fits", out["refused"])


def test_a_change_on_an_assembly_goes_into_the_clicked_part(conn, client):
    project = db.create_project(conn, "Box", folder=True)
    plate = "from nurb import *\n\n\n@part\ndef plate(width=40.0):\n    return Box(width, 30, 4)\n"
    pair = '''from nurb import *


@assembly
def pair():
    return use("plate"), Pos(0, 0, 30) * Rot(0, 0, 90) * use("plate", width=60.0)
'''
    part = db.create_part(conn, project, "plate", plate)
    both = db.create_part(conn, project, "pair", pair)
    engine_run.run_build(conn, both)
    # On the second one, which is turned and 60 long: 25 along its own length.
    out = by_hand(client, both, at=[0, 25, 32], normal=[0, 0, 1], piece="plate")
    assert out["part_id"] == part and current(conn, both)["source"] == pair
    assert "added_hole" in current(conn, part)["source"]
    engine_run.run_build(conn, part)
    [made] = json.loads(db.latest_run(conn, part)["stats"])["hand_edits"]
    assert made["at"] == pytest.approx([15, 0, 2])


@pytest.mark.parametrize("plane, there", [("Plane.YZ", (-15, 5, 2)), ("Plane.YZ.offset(10)", (5, 5, 2)), ("Plane.XZ.offset(10)", (15, -25, 2))])
def test_a_change_to_either_hand_is_on_both(conn, client, plane, there):
    hand_source = f'''from nurb import *


@part
def arm(mirrored=False):
    made = Box(40, 30, 4) - Pos(-12, 9, 0) * Box(6, 4, 9)
    return mirror(made, about={plane}) if mirrored else made
'''
    pair = '''from nurb import *


@assembly
def pair():
    return use("arm"), Pos(0, 0, 30) * use("arm", mirrored=True)
'''
    x, y, z = there
    clicks = [("part", {"at": [15, 5, 2]}), ("part", {"at": [x, y, z], "values": {"mirrored": True}}),
              ("pair", {"at": [15, 5, 2], "piece": "arm"}), ("pair", {"at": [x, y, z + 30], "piece": "arm"})]
    sources = set()
    for on, click in clicks:
        project = db.create_project(conn, "Arms", folder=True)
        part = db.create_part(conn, project, "arm", hand_source, card_md=variants.save("", "Mirrored", {"mirrored": True}))
        both = db.create_part(conn, project, "pair", pair)
        for one in (part, both):
            engine_run.run_build(conn, one)
        out = by_hand(client, part if on == "part" else both, **click)
        assert "refused" not in out, out
        sources.add(current(conn, part)["source"])
        # On the page of each hand it is where that hand has it, and still there.
        for values, at in (({}, (15, 5, 2)), ({"mirrored": True}, there)):
            engine_run.run_build(conn, part, overrides=values)
            [row] = json.loads(db.latest_run(conn, part)["stats"])["hand_edits"]
            assert row["at"] == pytest.approx(at) and row["param"] == "added_hole" and "gone" not in row
    [source] = sources
    assert source.index("hand_hole(made") < source.index("return mirror(made") and source.count("return") == 1


def test_words_after_the_mirror_leave_a_change_by_hand_on_both(root):
    source = '''from nurb import *


@part
def arm(mirrored=False):
    made = Pos(30, 0, 0) * Box(40, 30, 4)
    body = mirror(made, about=Plane.YZ) if mirrored else made
    return add_text(body, "UP", size=6)
'''
    out = add(root, "arm", source, "hole", (45, 10, 2), (0, 0, 1), 3.0)
    assert out["source"].index("hand_hole(made") < out["source"].index("body = mirror(made") < out["source"].index("return add_text(body")
    other = built(root, "arm", out["source"], mirrored=True)
    row = edit.other_hand(out["source"], "arm").row(other._nurb_hand[0])
    assert row["at"] == pytest.approx([-45, 10, 2]) and hand.still_there(other, row)


def test_a_rounded_edge_is_on_both_hands_too(root):
    source = '''from nurb import *


@part
def arm(mirrored=False):
    made = Pos(30, 0, 0) * Box(40, 30, 4)
    return mirror(made, about=Plane.YZ) if mirrored else made
'''
    out = add(root, "arm", source, "round", (50, 0, 2), (1, 0, 0), 1.0)
    one, other = (built(root, "arm", out["source"], mirrored=m) for m in (False, True))
    assert one.volume == pytest.approx(other.volume) and one.volume < 40 * 30 * 4 - 1
    both = edit.other_hand(out["source"], "arm")
    row = both.row(other._nurb_hand[0])
    assert row["at"] == pytest.approx([-50, 0, 2]) and hand.still_there(other, row) and [-1, 0, 0] in [[round(v) for v in f] for f in row["facing"]]


def call(conn, tool, project, **args):
    result = mcp_server.dispatch(conn, tool, {"project_id": project, "part_name": "bracket", **args}, BASE)
    return result.is_error, result.content[0].text


def test_an_agent_can_not_drop_one_without_saying_so(conn, client):
    project, part = saved(conn)
    by_hand(client, part)
    kept = current(conn, part)
    failed, said = call(conn, "write_part_source", project, source=BRACKET.replace("80.0", "90.0"))
    assert failed and "added_hole" in said and "near=(" in said and current(conn, part)["id"] == kept["id"]
    line = next(l for l in kept["source"].splitlines(keepends=True) if "hand_hole(" in l)
    failed, said = call(conn, "edit_part_source", project, old_string=line, new_string="")
    assert failed and "Not saved" in said
    # Asked for by the person, it goes.
    failed, _ = call(conn, "write_part_source", project, source=BRACKET, remove_hand_edits=["added_hole"])
    assert not failed and current(conn, part)["source"] == BRACKET


def test_an_agent_hears_when_its_write_moved_or_resized_one(conn, client):
    project, part = saved(conn)
    by_hand(client, part)
    source = current(conn, part)["source"]
    failed, said = call(conn, "write_part_source", project, source=source.replace("upright=40.0", "upright=44.0"))
    answer = json.loads(said)
    assert not failed and answer["hand_edits"][0]["at"] == pytest.approx([30, -20, 6]) and "hand_edits_note" not in answer
    failed, said = call(conn, "write_part_source", project, source=source.replace("near=(", "near=(-5 + ").replace("added_hole=4.0", "added_hole=6.0"))
    [made] = json.loads(said)["hand_edits"]
    assert made["was_at"] == pytest.approx([30, -20, 6]) and made["was_size"] == 4 and "hand_edits_note" in json.loads(said)


# --- what a reviewer broke -----------------------------------------------------


def test_an_edit_has_to_fit_at_the_saved_sizes_and_variants_too(conn, client):
    source = BRACKET.replace("thickness=6.0", "thickness=3.0")
    _, part = saved(conn, source=source)
    out = by_hand(client, part, size=5.0, values={"thickness": 12.0}, kind="round", at=[0, -25, 12])
    assert out["size"] is True and "not at the part's saved sizes" in out["refused"] and current(conn, part)["source"] == source
    client.post(f"/api/parts/{part}/variants", json={"name": "Thin", "values": {"thickness": 1.2}})
    assert "in Thin" in by_hand(client, part, size=2.0, kind="round", at=[0, -25, 3])["refused"]


def test_an_edit_has_to_fit_wherever_an_assembly_places_the_part(conn, client):
    project = db.create_project(conn, "Box", folder=True)
    plate = "from nurb import *\n\n\n@part\ndef plate(width=60.0):\n    return Box(width, 30, 4)\n"
    part = db.create_part(conn, project, "plate", plate)
    pair = db.create_part(conn, project, "pair", 'from nurb import *\n\n\n@assembly\ndef pair():\n    return use("plate"), Pos(0, 0, 30) * use("plate", width=12.0)\n')
    engine_run.run_build(conn, pair)
    out = by_hand(client, pair, size=12.0, at=[0, 0, 2], normal=[0, 0, 1], piece="plate")
    assert "Pair places this part at another size" in out["refused"] and current(conn, part)["source"] == plate


@pytest.mark.parametrize("line, at", [
    ("    return Pos(max(w / 2, 35) - 15, 0, 0) * Box(30, 30, 6)", (30, 0, 3)),
    ("    return Pos([40, 60, 90][int(w // 40)] / 2, 0, 0) * Box(30, 30, 6)", (50, 0, 3)),
])
def test_a_place_that_bends_with_a_size_is_refused(root, line, at):
    out = add(root, "p", f"from nurb import *\n\n\n@part\ndef p(w=80.0):\n{line}\n", "hole", at, (0, 0, 1))
    assert "safely" in out


def test_a_number_that_picks_from_a_list_is_refused(root):
    source = "from nurb import *\n\n\n@part\ndef p(pick=1):\n    return Box([40, 60, 90][pick], 30, 6)\n"
    assert "safely" in add(root, "p", source, "hole", (20, 0, 3), (0, 0, 1))


def test_an_agent_that_fills_or_skips_a_step_is_told(conn, client):
    project, part = saved(conn)
    by_hand(client, part)
    source = current(conn, part)["source"]
    for broken in (
        source.replace("    return made", "    return made + Pos(30, -20, 3) * Box(10, 10, 6)"),
        source.replace("    return made", "    return plate + wall"),
    ):
        failed, said = call(conn, "write_part_source", project, source=broken)
        answer = json.loads(said)
        assert not failed and answer["hand_edits"][0]["gone"] and "not on the finished part" in answer["hand_edits_note"]
    failed, said = call(conn, "write_part_source", project, source=source.replace("return made", "retrun made"))
    assert failed and "does not parse" in said and "leaves" not in said


def test_a_failed_edit_says_so_in_its_own_words(conn, client):
    _, part = saved(conn)
    by_hand(client, part)
    answer = client.post(f"/api/parts/{part}/params", json={"values": {"added_hole": 60.0}}).json()
    assert "Added hole: a hole of 60 mm does not fit" in json.dumps(answer)


def test_an_assembly_hears_of_a_change_to_one_of_its_pieces(conn, client):
    project = db.create_project(conn, "Box", folder=True)
    db.create_part(conn, project, "plate", "from nurb import *\n\n\n@part\ndef plate(width=40.0):\n    return Box(width, 30, 4)\n")
    pair = db.create_part(conn, project, "pair", 'from nurb import *\n\n\n@assembly\ndef pair():\n    return use("plate"), Pos(0, 0, 30) * use("plate")\n')
    engine_run.run_build(conn, pair)
    assert "refused" not in by_hand(client, pair, at=[0, 5, 32], normal=[0, 0, 1], piece="plate")
    said = client.post(f"/api/projects/{project}/messages", json={"role": "user", "content": "paint it", "part": "pair"}).json()
    assert said["by_person"] == ["You added a 4 mm hole on the top of the plate."]


def test_a_default_in_parentheses_and_a_form_feed(root):
    source = BRACKET.replace("upright=40.0", "upright=(20.0 * 2)").replace("    plate =", "\x0c\n    plate =")
    assert "added_hole=4.0" in add(root, "bracket", source, "hole", (30, -20, 6), (0, 0, 1))["source"]
