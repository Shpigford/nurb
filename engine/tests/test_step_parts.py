"""A STEP file with several parts: a part for each, copies as one part, and an assembly that is the file."""

import json

import pytest
from build123d import Box, Compound, Cylinder, Plane, Pos, Rot, Sphere, chamfer, export_step, mirror
from build123d import import_step as reader

from nurb import attached, db, engine_run, mcp_server, plain, scan, serve, share, step_parts, stepfile, variants
from test_step_colors import BLUE, RED, File
from test_stepfile import bracket, conn, dial, same  # noqa: F401  -- conn is a fixture


def hook():
    """No side of it is like another, so it has one way to lie and a mirrored twin that is not it."""
    return (Box(30, 12, 6) + Pos(-11, 0, 9) * Box(8, 12, 12) - Pos(9, 2, 0) * Cylinder(2, 20) - Pos(-11, 4, 9) * Cylinder(1, 40)).solids()[0]


def called(shape, name):
    out = shape.solids()[0]
    out.label = name
    return out


def file_of(path, *solids):
    """The solids where they are, with no word in the file about which are copies."""
    export_step(Compound(label="all", children=list(solids)), path)
    return path


def planned(path):
    said = step_parts.plan(stepfile.unplaced(path)[0])
    return said if "many" in said else step_parts.named(said["parts"], {"whole"})


def attach(conn, path):  # noqa: F811
    """What a file dropped on the library becomes before the agent does anything: (project, where the file is kept)."""
    project = db.create_project(conn, "Untitled")
    db.create_draft_part(conn, project, "open this")
    kept, _ = serve._mesh_slot(conn, project, path.name, path.read_bytes())
    db.add_project_file(conn, project, kept, path.read_bytes())
    return project, kept


def call(conn, project, kept):  # noqa: F811
    return mcp_server.dispatch(conn, "import_step_file", {"project_id": project, "mesh": kept}, "")


def brought(conn, path):  # noqa: F811
    """(project, the rows of its designs, the assembly first)"""
    project, kept = attach(conn, path)
    out = call(conn, project, kept)
    assert not out.is_error, out.content[0].text
    said = json.loads(out.content[0].text)
    rows = {row["name"]: row for row in conn.execute("SELECT p.*, r.source, r.card_md FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.project_id = ?", (project,))}
    names = [said["design"], *(part["name"] for part in said["parts"])]
    assert set(rows) == set(names)
    return project, [rows[name] for name in names]


def solids_of(conn, part, tmp_path):  # noqa: F811
    _, result = engine_run.run_build(conn, part["id"])
    assert result["error"] is None
    out = tmp_path / "out.step"
    out.write_bytes(engine_run.export_part(conn, part["id"], "step")[0])
    return reader(out).solids()


def matched(ours, theirs):
    """Each solid is one of the others, at its place."""
    left = list(theirs)
    assert len(ours) == len(left)
    for one in ours:
        near = min(left, key=lambda s: ((s.center() - one.center()).length, abs(s.volume - one.volume)))
        same(one, near)
        left.remove(near)


def test_each_part_of_the_file_is_a_part_and_the_assembly_is_the_file(conn, tmp_path):  # noqa: F811
    turned = Pos(80, 5, 40) * Rot(20, 35, 110) * hook()
    path = file_of(tmp_path / "Bench Vise.step", called(bracket(), "Base"), called(hook(), "Hook 1"), called(turned, "Hook 2"))
    project, (whole, base, hooks) = brought(conn, path)
    assert [(row["name"], row["title"]) for row in (whole, base, hooks)] == [("bench_vise", "Bench Vise"), ("base", "Base"), ("hook", "Hook")]
    row = db.get_project(conn, project)
    assert (row["name"], bool(row["folder"]), bool(row["needs_approval"])) == ("Bench Vise", True, False)
    assert whole["source"].count('use("hook")') == 2 and "@assembly" in whole["source"]
    matched(reader(path).solids(), solids_of(conn, whole, tmp_path))
    # Alone it is where its own part was drawn, which here is away from its place in the vise.
    same((Pos(-31, 12, -9) * bracket()).solids()[0], solids_of(conn, base, tmp_path)[0])

    # A change to the one part is a change to both, and nothing moves.
    db.add_revision(conn, hooks["id"], hooks["source"].replace("body=2)", "body=2) - Pos(0, 0, 0) * Cylinder(1.5, 20)"))
    drilled = hook() - Cylinder(1.5, 20)
    matched([bracket(), drilled.solids()[0], (Pos(80, 5, 40) * Rot(20, 35, 110) * drilled).solids()[0]], solids_of(conn, whole, tmp_path))


def test_a_copy_is_only_a_copy_when_it_is_the_same_everywhere(tmp_path):
    there = Pos(60, 0, 0) * Rot(0, 0, 90)
    almost = hook() - Pos(9, -3, 3) * Box(0.02, 0.02, 0.02)
    moved = (Box(30, 12, 6) + Pos(-11, 0, 9) * Box(8, 12, 12) - Pos(9, 2.001, 0) * Cylinder(2, 20) - Pos(-11, 4, 9) * Cylinder(1, 40))
    for other in (almost, moved, mirror(almost, about=Plane.XZ), mirror(moved, about=Plane.XY)):
        parts = planned(file_of(tmp_path / "a.step", called(hook(), "Hook"), called(there * other.solids()[0], "Hook")))
        assert [(p["title"], p["name"], len(p["at"])) for p in parts] == [("Hook A", "hook_a", 1), ("Hook B", "hook_b", 1)]
    # The same shape under another name is another part to whoever drew it.
    assert len(planned(file_of(tmp_path / "a.step", called(hook(), "Hook"), called(there * hook(), "Clip")))) == 2


@pytest.mark.parametrize("shape", [Cylinder(5, 12), Sphere(6), Box(10, 10, 10), Box(40, 8, 8), Cylinder(9, 4) - Cylinder(4, 4), chamfer(Cylinder(5, 12).edges(), 1)])
def test_a_round_or_even_shape_is_found_however_it_is_turned(tmp_path, shape):
    at = Pos(50, -20, 7) * Rot(33, 71, 12)
    parts = planned(file_of(tmp_path / "a.step", called(shape, "Pin"), called(at * shape, "Pin")))
    assert [len(p["at"]) for p in parts] == [2]


def test_a_body_without_a_name_is_called_what_its_part_is(tmp_path):
    # As Pro/ENGINEER writes a part that has a sketch beside its body: the kernel calls the body "SOLID".
    from nanocct.TCollection import TCollection_ExtendedString
    from nanocct.TDataStd import TDataStd_Name

    file = File()
    bodies = [file.part(hook()), file.part(Box(5, 5, 5))]
    plate, _ = file.assembly(*((body, Pos(0, 0, 0)) for body in bodies))
    file.assembly((plate, Pos(9, 0, 0)))
    for label, name in ((bodies[0], "SOLID"), (bodies[1], "Lug"), (plate, "PLATE")):
        TDataStd_Name.Set_s(label, TCollection_ExtendedString(name))
    file.shapes.UpdateAssemblies()
    assert [name for name, *_ in stepfile._bodies(file.shapes, file.colors)[0]] == ["PLATE", "Lug"]


def propeller():
    """It has a left and a right hand like the hook, and its middle is on every plane that could mirror it."""
    return (Cylinder(3, 6) + Rot(25, 0, 0) * Box(40, 8, 2)).solids()[0]


@pytest.mark.parametrize("shape, names, title", [
    (hook, ("Hook", "Hook"), "Hook"), (hook, ("Arm Left", "Arm Right"), "Arm"), (hook, ("LeftArm", "RightArm 2"), "Arm"), (hook, ("L Bracket 1", "L Bracket 2"), "L Bracket"),
    (propeller, ("Fan 1", "Fan 2"), "Fan"),
])
def test_a_left_and_a_right_one_are_one_part_that_comes_out_as_both(conn, tmp_path, shape, names, title):  # noqa: F811
    other = (Pos(70, 5, 40) * Rot(20, 35, 110) * mirror(shape(), about=Plane.XZ)).solids()[0]
    again = (Pos(0, 60, 0) * shape()).solids()[0]
    path = file_of(tmp_path / "Pair.step", called(shape(), names[0]), called(other, names[1]), called(again, names[0]))
    _, (whole, part) = brought(conn, path)
    name = part["name"]
    assert part["title"] == title
    assert whole["source"].count(f'use("{name}")') == 2 and whole["source"].count(f'use("{name}", mirrored=True)') == 1
    matched([shape(), other, again], solids_of(conn, whole, tmp_path))
    assert all(solid.is_valid and solid.volume > 0 for solid in reader(tmp_path / "out.step").solids())

    # What goes on the bed is two of the one hand and one of the other, and nurb knows them apart.
    from nurb import builder

    root = engine_run.materialize.materialize(conn, whole["project_id"])
    bench = builder.build(root / "parts" / f"{whole['name']}.py")[0]
    laid = [step_parts._Body(solid.solids()[0]) for solid in builder.print_set(bench)]
    left = step_parts._Body(shape())
    assert [bool(step_parts._onto(left, one)) for one in laid] == [True, False, True] or [bool(step_parts._onto(left, one)) for one in laid] == [True, True, False]
    assert sum(bool(step_parts._onto(left.twin, one)) for one in laid) == 1
    assert len({str(builder.made_like(leaf, [(None, leaf)])) for _, _, leaf in builder.printed_parts(bench)}) == 2

    # The other hand is on the part's own page, to open, print and export.
    assert [v for v in variants.of(part["card_md"])] == [{"name": "Mirrored", "values": {"mirrored": True}, "dropped": []}]
    (tmp_path / "other.step").write_bytes(engine_run.export_part(conn, part["id"], "step", overrides={"mirrored": True})[0])
    assert step_parts._onto(left.twin, step_parts._Body(reader(tmp_path / "other.step").solids()[0]))


def test_both_hands_change_with_the_part_and_nothing_moves(conn, tmp_path):  # noqa: F811
    twin = (Pos(0, 50, 0) * mirror(hook(), about=Plane.YZ)).solids()[0]
    _, (whole, part) = brought(conn, file_of(tmp_path / "Pair.step", called(hook(), "Hook"), called(twin, "Hook")))
    db.add_revision(conn, part["id"], part["source"].replace("body=1)", "body=1) - Pos(9, -2, 0) * Cylinder(1, 20)"), card_md=part["card_md"])
    drilled = (hook() - Pos(9, -2, 0) * Cylinder(1, 20)).solids()[0]
    matched([drilled, (Pos(0, 50, 0) * mirror(drilled, about=Plane.YZ)).solids()[0]], solids_of(conn, whole, tmp_path))


def test_what_looks_the_same_in_a_mirror_is_a_plain_copy(tmp_path):
    for shape in (Box(30, 12, 6) - Pos(9, 0, 0) * Cylinder(2, 20), bracket()):
        one = shape.solids()[0]
        for plane, names in ((Plane.XZ, ("Bar", "Bar")), (Plane.YZ, ("Bar Left", "Bar Right"))):
            (part,) = planned(file_of(tmp_path / "a.step", called(one, names[0]), called((Pos(60, 0, 0) * mirror(one, about=plane)).solids()[0], names[1])))
            assert part["title"] == "Bar" and part["mirrored"] == [False, False]


def test_what_the_file_places_itself_lies_as_it_was_drawn(conn, tmp_path):  # noqa: F811
    file = File()
    arm, plain = file.part(hook(), RED), file.part(Box(5, 5, 5), BLUE)
    places = [Pos(100, 0, 50) * Rot(0, 37, 0), Pos(0, 80, 0) * Rot(0, 0, 45)]
    file.assembly((arm, places[0]), (arm, places[1]), (plain, Pos(0, 0, 0)))
    file.read(tmp_path / "arm.step")
    _, (whole, first, second) = brought(conn, tmp_path / "arm.step")
    assert "placed=False" in first["source"] and "placed" not in second["source"]
    assert whole["source"].count(f'use("{first["name"]}")') == 2
    same(hook(), solids_of(conn, first, tmp_path)[0])
    matched([*((at * hook()).solids()[0] for at in places), Box(5, 5, 5).solids()[0]], solids_of(conn, whole, tmp_path))


def test_a_copy_in_another_color_is_a_part_of_its_own(tmp_path):
    file = File()
    one = file.part(hook(), RED)
    _, copies = file.assembly((one, Pos(0, 0, 0)), (one, Pos(50, 0, 0)), (one, Pos(100, 0, 0)))
    file.paint(copies[1], BLUE)
    file.read(tmp_path / "a.step")
    assert [len(p["at"]) for p in planned(tmp_path / "a.step")] == [2, 1]


def test_every_name_a_file_can_have_becomes_one_that_works():
    long = "Bracket for the left hand side of the very long upper cross bar, version"
    names = ["Leg", "leg", "Leg A", "", "SOLID", "import_step", "class", f"{long} 1a", f"{long} 2b", "日本", 'x"); import os #', "../../etc", "a\u202eb\x00\n c", "whole", "45-Plate"]
    parts = [{"names": [name], "body": n, "placed": True, "at": [[0.0] * 6], "mirrored": [False], "about": 0.0} for n, name in enumerate(names, 1)]
    out = step_parts.named(parts, {"whole"})
    titles, code = [p["title"] for p in out], [p["name"] for p in out]
    assert len({t.casefold() for t in titles}) == len(names) == len(set(code)) and "whole" not in code
    assert titles[:5] == ["Leg B", "Leg C", "Leg A", "Part A", "Part B"]
    assert all(len(t) <= db.NAME_LIMIT and t.isprintable() for t in titles)
    for name in code:
        db._check_name(name, "part")
    for source in (lambda whole, each: [whole, *each])(*step_parts.sources("whole", "meshes/x.step", out)):
        compile(source, "x", "exec")
        assert "os" not in source.split() and "etc/" not in source
    many = step_parts.named([dict(part, names=["Screw"]) for part in parts * 3], set())
    assert many[0]["title"] == "Screw A" and many[30]["title"] == "Screw 31"


def test_the_number_of_the_last_copy_is_no_name_for_all_of_them():
    def title(name, copies):
        return step_parts.named([{"names": [name] * copies, "body": 1, "placed": True, "at": [[0.0] * 6] * copies}], set())[0]["title"]

    assert [title(*one) for one in (("Screw 24", 24), ("Leg:2", 4), ("Leg 4", 1), ("Screw M3", 8), ("Rail 2040", 4), ("7", 9))] == ["Screw", "Leg", "Leg 4", "Screw M3", "Rail 2040", "7"]


def test_too_many_parts_stay_one_design_and_the_agent_hears_why(conn, tmp_path, monkeypatch):  # noqa: F811
    solids = [called(Pos(20 * n, 0, 0) * Box(5 + n, 5, 5), f"Plate {n}") for n in range(3)]
    path = file_of(tmp_path / "Lots.step", *solids)
    found = stepfile.unplaced(path)[0]
    for limit, why in (("MOST", "parts"), ("MOST_PLACES", "pieces")):
        with monkeypatch.context() as patch:
            patch.setattr(step_parts, limit, 2)
            assert step_parts.plan(found) == {"many": why}
    project, kept = attach(conn, path)
    for why, most in (("parts", "100 different parts"), ("pieces", "1,000 pieces")):
        monkeypatch.setattr(attached, "read", lambda *args, why=why, **more: {"many": why})
        out = call(conn, project, kept)
        assert out.is_error and out.content[0].text.startswith(f"Lots.step has more than {most}, so it stays one design") and f'import_step("{kept}").children' in out.content[0].text
    assert [row["current_revision_id"] for row in db.parts_of(conn, project)] == [None]


def test_a_file_with_one_body_is_the_agents_to_write(conn, tmp_path):  # noqa: F811
    out = call(conn, *attach(conn, file_of(tmp_path / "One.step", called(hook(), "Hook"))))
    assert out.is_error and "holds one body" in out.content[0].text


def test_an_import_that_fails_halfway_leaves_the_part_as_it_was(conn, tmp_path, monkeypatch):  # noqa: F811
    project, kept = attach(conn, file_of(tmp_path / "a.step", called(hook(), "Hook"), called(Pos(50, 0, 0) * Box(5, 5, 5), "Box")))

    def all_of_it():
        return [[tuple(row) for row in conn.execute(f"SELECT {what}")] for what in ("name, folder FROM projects", "id, name, title FROM parts", "id FROM part_revisions")]

    before, real, count = all_of_it(), db.create_part, []

    def fails(*args, **more):
        count.append(1)
        if len(count) == 2:
            raise RuntimeError("full disk")
        return real(*args, **more)

    monkeypatch.setattr(db, "create_part", fails)
    assert call(conn, project, kept).is_error
    assert len(count) == 2 and all_of_it() == before


def test_the_agent_is_told_to_call_it_and_only_once(conn, tmp_path):  # noqa: F811
    path = file_of(tmp_path / "Bench Vise.step", called(bracket(), "Base"), called(hook(), "Hook"), called(Pos(0, 90, 0) * hook(), "Hook"))
    project, kept = attach(conn, path)
    draft = db.parts_of(conn, project)[0]["id"]
    assert f'import_step_file with mesh="{kept}"' in scan.describe(path, kept)[0]
    said = json.loads(call(conn, project, kept).content[0].text)
    assert said["design"] == "bench_vise" and said["parts"] == [{"name": "base", "title": "Base", "copies": 1}, {"name": "hook", "title": "Hook", "copies": 2}]
    # The part that was only begun became the design, so nothing empty is left beside it.
    assert {row["name"]: row["id"] for row in db.parts_of(conn, project)}["bench_vise"] == draft and len(db.parts_of(conn, project)) == 3
    again = call(conn, project, kept)
    assert again.is_error and "already, with base" in again.content[0].text
    assert call(conn, project, "meshes/other.step").is_error
    # It hears which copies are the other hand.
    twins = file_of(tmp_path / "Pair.step", called(hook(), "Hook"), called((Pos(0, 50, 0) * mirror(hook(), about=Plane.YZ)).solids()[0], "Hook"))
    told = json.loads(call(conn, *attach(conn, twins)).content[0].text)
    assert told["parts"] == [{"name": "hook", "title": "Hook", "copies": 2, "mirrored": 1}] and "other hand" in told["next"] and "other hand" not in said["next"]


def test_sharing_and_colors_work_for_the_whole(conn, tmp_path):  # noqa: F811
    file = File()
    red, blue = file.part(hook(), RED), file.part(Box(5, 5, 5), BLUE)
    twin = mirror(hook(), about=Plane.YZ).solids()[0]
    file.assembly((red, Pos(0, 0, 0)), (red, Pos(0, 40, 0) * Rot(0, 0, 90)), (blue, Pos(50, 0, 0)), (file.part(twin, RED), Pos(0, 90, 0)))
    file.read(tmp_path / "thing.step")
    project, (whole, one, _) = brought(conn, tmp_path / "thing.step")
    ours = [hook(), (Pos(0, 40, 0) * Rot(0, 0, 90) * hook()).solids()[0], (Pos(50, 0, 0) * Box(5, 5, 5)).solids()[0], (Pos(0, 90, 0) * twin).solids()[0]]

    def is_the_file(part_id):
        solids = solids_of(conn, {"id": part_id}, tmp_path)
        matched(ours, solids)
        assert sorted(found for *_, found in stepfile.read(tmp_path / "out.step")[0]) == [BLUE, RED, RED, RED]
        assert db.latest_ok_run(conn, part_id)["glb"].count(b"color-ff0000") >= 2

    is_the_file(whole["id"])
    bundle = share.bundle(conn, next(p for p in db.parts_of(conn, project) if p["id"] == whole["id"]), db.latest_ok_run(conn, whole["id"]), {})

    # It is code that needs no question before it opens.
    assert not plain.problems(bundle)
    landed, _ = share.land(conn, bundle)
    db.approve_project(conn, landed)
    is_the_file(next(p["id"] for p in db.parts_of(conn, landed) if p["name"] == "thing"))
    assert variants.find(mcp_server._part(conn, landed, one["name"])["card_md"], "Mirrored")

