"""The fit of a system on somebody's own printer: a number that means another room than nurb thinks, or an answer that reaches the
wrong filament, costs a print and every part after it. And none of it may leave this computer."""

import contextlib
import json
import pathlib
import shutil

import pytest

from nurb import builder, checks, db, engine_run, fit_rooms, folder, goes_on, materialize, print_compare, requirements, share, systems

COBBLE = pathlib.Path(__file__).parents[1] / "examples" / "cobble"
RAIL = pathlib.Path(__file__).parent / "systems" / "rail"
PLA, PETG = ("bambu-a1", "pla", "0.4"), ("bambu-a1", "petg", "0.4")


@pytest.fixture(autouse=True)
def opened(systems_open):
    pass


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    with contextlib.closing(db.connect()) as conn:
        yield conn


@pytest.fixture
def cobble(conn, monkeypatch):
    """Cobble in the library, with its machine said by the test."""
    project, _ = folder.import_folder(conn, COBBLE)
    here = {"machine": PLA}
    monkeypatch.setattr(fit_rooms, "_machine", lambda conn, project_id, part=None: here["machine"])
    monkeypatch.setattr(engine_run, "want_rebuild", lambda ids, project_id: here.update(rebuilt=list(ids)))
    return project, here


def part_of(conn, project, name):
    return next(row for row in db.parts_of(conn, project) if row["name"] == name)


def stored(conn, project, name, **stats):
    """A finished build of this part with these numbers, without building it."""
    part = part_of(conn, project, name)
    with db.transaction(conn):
        conn.execute(
            "INSERT INTO build_runs (id, revision_id, status, findings, inspect_report, stats, params, overrides, started_at, finished_at) VALUES (?, ?, 'ok', '[]', '{}', ?, '[]', '{}', ?, ?)",
            (db.new_id(), part["current_revision_id"], json.dumps(stats), db.now(), db.now()),
        )
    return part


STEPS = [{"fit": "edge", "values": [0.1, 0.2, 0.3, 0.4, 0.5], "first": 1, "of": "gap", "by": 0.1, "start": 0.3, "says": "Drops in."}]


@pytest.fixture
def tested(conn, cobble):
    project, here = cobble
    stored(conn, project, "tile", _rooms={"edge": 0.3})
    stored(conn, project, "pen_cup", _rooms={"foot": 0.2})
    return stored(conn, project, "fit_test", room_steps=STEPS), project, here


# ---------------------------------------------------------------- in a build


def copy(tmp_path, source=COBBLE, rooms=None, **changes):
    root = tmp_path / "design"
    shutil.copytree(source, root, ignore=shutil.ignore_patterns("__pycache__"))
    for name, (old, new) in changes.items():
        file = root / (f"{name}.py" if name == "system" else f"parts/{name}.py")
        text = file.read_text()
        assert old in text
        file.write_text(text.replace(old, new))
    if rooms:
        (root / fit_rooms.FILENAME).write_text(rooms)
    return root


def judged(root, name):
    shape = builder.build(root / "parts" / f"{name}.py")[0]
    return shape, [one for one in checks.run(shape, checks.Context()) if one.rule in goes_on.RULES]


def test_a_part_gets_the_room_that_was_found(tmp_path):
    plain, _ = judged(copy(tmp_path / "a"), "tile")
    wider, found = judged(copy(tmp_path / "b", rooms='material = "pla"\n[rooms."pla"."edge"]\nvalue = 0.5\ntries = 0.3\n'), "tile")
    assert plain._nurb_rooms[0]["edge"] == 0.3 and wider._nurb_rooms[0]["edge"] == 0.5
    assert wider.volume < plain.volume - 20
    assert found == []
    # What a fit is stays the same for everybody, whatever room somebody has in it.
    assert {row["mark"] for row in wider._nurb_fit_rows if row["fit"] == "edge"} == {row["mark"] for row in plain._nurb_fit_rows if row["fit"] == "edge"}


def test_another_filament_has_an_answer_of_its_own(tmp_path):
    rooms = 'material = "petg"\n[rooms."pla"."edge"]\nvalue = 0.5\ntries = 0.3\n'
    root = copy(tmp_path, rooms=rooms)
    assert judged(root, "tile")[0]._nurb_rooms[0]["edge"] == 0.3
    (root / "parts" / "tile.md").write_text('```toml nurb\n[part]\nmaterial = "pla"\n```\n'.replace("toml nurb", checks.CARD_SETTINGS))
    assert judged(root, "tile")[0]._nurb_rooms[0]["edge"] == 0.5


def test_the_test_print_of_cobble_is_what_its_numbers_say(tmp_path):
    shape, found = judged(copy(tmp_path), "fit_test")
    assert found == []
    assert shape._nurb_rooms[1] == [{**STEPS[0], "says": "Drops in from above and can't slide apart."}]


def test_a_test_print_goes_on_where_the_last_one_ended(tmp_path):
    shape, found = judged(copy(tmp_path, rooms='material = "pla"\n[rooms."pla"."edge"]\nvalue = 0.8\ntries = 0.8\n'), "fit_test")
    assert shape._nurb_rooms[1][0]["values"] == [0.6, 0.7, 0.8, 0.9, 1.0]
    assert found == []


@pytest.mark.parametrize("old, new, says", [
    ("enumerate(rooms)", "enumerate(reversed(rooms))", "its hole is larger"),
    ("tab_hole(gap)", "tab_hole(0.3)", "number 1 has to be"),
    ("str(n + 1)", "str(5 - n)", "the number nearest to place 1 is 5"),
    ("str(n + 1)", 'f"{rooms[n]:g}"', "it has no number 1"),
    ('body = fit_at(body, "edge", "takes", at)', "pass", "never says where"),
    ('body = fit_at(body, "edge", "takes", at)', 'body = fit_at(body, "edge", "takes", at) if n else body', "names 4 places"),
])
def test_a_wrong_number_on_a_test_print_is_found(tmp_path, old, new, says):
    _, found = judged(copy(tmp_path, fit_test=(old, new)), "fit_test")
    assert [one.rule for one in found] == ["fit_unclear"] and says in found[0].message, found


STRIP = "body += grip + box(6, -21, 0, 3, 22, 1.2)"


@pytest.mark.parametrize("apart, says", [
    ("body += grip", None),
    ("body = Compound(children=[body, grip])", None),
    ("body += Pos(0, 0, 3) * grip", "3.0mm in the air"),
    ("body += Pos(0, 19.9, 0) * grip", "will print stuck together"),
])
def test_the_piece_to_try_with_may_lie_loose(tmp_path, apart, says):
    shape = builder.build(copy(tmp_path, fit_test=(STRIP, apart)) / "parts" / "fit_test.py")[0]
    found = checks.run(shape, checks.Context())
    assert len(shape.solids()) == 2 and (says in " ".join(one.said for one in found) if says else found == []), found


def test_a_wrong_number_is_found_beside_a_loose_piece_too(tmp_path):
    root = copy(tmp_path, fit_test=(STRIP, "body += grip"))
    file = root / "parts" / "fit_test.py"
    file.write_text(file.read_text().replace("str(n + 1)", "str(5 - n)"))
    assert "the number nearest to place 1 is 5" in judged(root, "fit_test")[1][0].message


def test_any_other_part_in_two_pieces_still_came_apart(tmp_path):
    (tmp_path / "parts").mkdir()
    (tmp_path / "parts" / "two.py").write_text("from nurb import *\n\n\n@part\ndef two():\n    return Box(9, 9, 9) + Pos(20, 0, 0) * Box(9, 9, 9)\n")
    assert [one.rule for one in checks.run(builder.build(tmp_path / "parts" / "two.py")[0], checks.Context())] == ["solids"]


def test_room_on_both_sides_is_found(tmp_path):
    root = copy(tmp_path, system=("return _tab(0, HIGH)", 'return _tab(-room("edge") / 2, HIGH)'))
    assert "counts twice" in judged(root, "fit_test")[1][0].message


def test_a_larger_catch_that_somebody_felt_is_no_mistake(tmp_path):
    (tmp_path / "parts").mkdir()
    fit = {"name": "rail", "room": {"start": 0.6, "by": 0.15, "of": "catch"}, "bends": 1.0}
    assert fit_rooms.bent(tmp_path, fit)["bends"] == 1.0
    (tmp_path / fit_rooms.FILENAME).write_text('material = "pla"\n[rooms."pla"."rail"]\nvalue = 0.9\ntries = 0.6\n')
    assert fit_rooms.bent(tmp_path, fit)["bends"] == pytest.approx(1.3)


# ---------------------------------------------------------------- the answer


def test_every_part_follows_the_number(conn, tested):
    test, project, here = tested
    said = fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 4)
    assert said["value_mm"] == 0.4 and said["parts"] == 1
    assert here["rebuilt"] == [part_of(conn, project, "tile")["id"]]  # the cup has nothing of it, and the test stays the one they hold
    assert "value = 0.4\ntries = 0.3" in fit_rooms.toml(conn, project)
    asked = fit_rooms.question(conn, test, {"room_steps": STEPS})["fits"][0]
    assert asked["chosen"] == 4


def test_another_printer_starts_again_and_the_first_one_keeps_its_answer(conn, tested):
    test, project, here = tested
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 5)
    here["machine"] = PETG
    assert fit_rooms.value(conn, project, "edge", PETG) is None
    stored(conn, project, "tile", _rooms={"edge": 0.5})
    assert part_of(conn, project, "tile")["id"] in fit_rooms.out_of_date(conn, project)
    here["machine"] = ("prusa-mk4", "pla", "0.4")
    assert fit_rooms.toml(conn, project) == ""
    here["machine"] = PLA
    assert "value = 0.5" in fit_rooms.toml(conn, project)
    assert fit_rooms.out_of_date(conn, project) == []


@pytest.mark.parametrize("of, said, first", [("gap", "tight", 0.6), ("gap", "loose", None), ("catch", "loose", 0.6), ("catch", "tight", None)])
def test_none_of_them_makes_a_new_test(conn, tested, of, said, first):
    test, project, here = tested
    steps = [{**STEPS[0], "of": of}]
    stored(conn, project, "fit_test", room_steps=steps)
    if first is None:
        steps[0]["values"] = [0.05, 0.15, 0.25, 0.35, 0.45]
        with pytest.raises(fit_rooms.Refused, match="can't go any further"):
            fit_rooms.answer(conn, test, {"room_steps": steps}, "edge", said)
        return
    fit_rooms.answer(conn, test, {"room_steps": steps}, "edge", said)
    row = conn.execute("SELECT * FROM rooms").fetchone()
    assert fit_rooms._around(row["tries"], 0.1, 5)[0] == pytest.approx(first)
    assert test["id"] in here["rebuilt"]


def test_an_answer_goes_by_the_print_in_their_hand(conn, tested):
    """The design moved on after the file was saved: number 2 is what it was on that print."""
    test, project, here = tested
    with db.transaction(conn):
        conn.execute("INSERT INTO print_exports VALUES ('x', ?, ?, '', ?, x'00')", (test["id"], test["current_revision_id"], json.dumps({"machine": list(PLA), "room_steps": [{**STEPS[0], "values": [0.3, 0.4, 0.5, 0.6, 0.7]}]})))
    assert fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 2)["value_mm"] == 0.4
    with pytest.raises(fit_rooms.Refused, match="newer test print"):
        fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 2, "older")
    # All of them wrong: that print has said what it can, and the next one isn't printed yet.
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", "tight", "x")
    assert fit_rooms.question(conn, test, {"room_steps": STEPS})["fits"][0]["export_id"] is None


def test_the_overview_says_where_the_fit_is_settled(conn, tested):
    test, project, here = tested
    stats, state = {"room_steps": STEPS}, lambda: fit_rooms.settled(conn, project)["state"]  # noqa: E731
    assert fit_rooms.settled(conn, project) == {"test": "fit_test", "state": "new", "here": fit_rooms._called(PLA), "others": []}
    with db.transaction(conn):
        conn.execute("INSERT INTO print_exports VALUES ('sent', ?, ?, '{}', ?, '')", (test["id"], test["current_revision_id"], json.dumps({"machine": PLA, "room_steps": STEPS})))
    assert state() == "answer"
    fit_rooms.answer(conn, test, stats, "edge", "tight")
    assert state() == "again"
    fit_rooms.answer(conn, test, stats, "edge", 4)
    assert state() == "fits"
    here["machine"] = PETG  # settled over there, and new here
    assert fit_rooms.settled(conn, project) == {"test": "fit_test", "state": "new", "here": fit_rooms._called(PETG), "others": [fit_rooms._called(PLA)]}


def test_without_a_test_print_the_overview_says_so_and_waits_for_a_build(conn, cobble):
    project, _ = cobble
    assert fit_rooms.settled(conn, project) is None  # not built yet, so nobody knows
    stored(conn, project, "fit_test", ms=1)
    assert fit_rooms.settled(conn, project)["test"] is None


def test_undo_brings_back_the_answer_before(conn, tested):
    test, project, here = tested
    first = fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 2)
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 5)
    fit_rooms.undo(conn, first["id"])
    assert fit_rooms.value(conn, project, "edge", PLA) == 0.2
    with pytest.raises(fit_rooms.Refused):
        fit_rooms.undo(conn, first["id"])
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 1)
    with db.transaction(conn):
        conn.execute("DELETE FROM rooms")
    only = fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 1)
    fit_rooms.undo(conn, only["id"])
    assert fit_rooms.toml(conn, project) == ""


# ---------------------------------------------------------------- what leaves this computer


def test_nothing_of_it_goes_along(conn, tested, tmp_path):
    test, project, here = tested
    before, plain = requirements.input_digest(conn, test), materialize.digest(conn, project)
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 5)
    assert requirements.input_digest(conn, test) != before and materialize.digest(conn, project) != plain
    assert fit_rooms.as_designed(requirements.input_digest)(conn, test) == before
    mine = materialize.materialize(conn, project, into=tmp_path / "mine")
    theirs = fit_rooms.as_designed(materialize.materialize)(conn, project, into=tmp_path / "theirs")
    assert (mine / fit_rooms.FILENAME).is_file() and not (theirs / fit_rooms.FILENAME).exists()
    folder.checkout(conn, project, tmp_path / "out")
    assert not list((tmp_path / "out").rglob(fit_rooms.FILENAME))


def test_a_link_has_the_shape_as_it_was_designed(conn, tested):
    test, project, here = tested
    tile = part_of(conn, project, "tile")
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 5)
    run_id, result = engine_run.run_build(conn, tile["id"])
    assert result["error"] is None and result["stats"]["_rooms"]["edge"] == 0.5
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()
    given = fit_rooms.run_for_others(conn, tile, {}, run)
    stats = json.loads(given["stats"])
    assert stats["_rooms"]["edge"] == 0.3 and stats["volume"] > result["stats"]["volume"]
    assert db.latest_run(conn, tile["id"], summary=True)["id"] == run_id  # their own stays on the page
    assert "0.5" not in json.dumps(share.bundle(conn, {**dict(tile), "source": tile["source"]}, given, {})["measurements"])


def test_the_page_keeps_somebodys_own_fit_after_publishing(conn, tested):
    from nurb import publish_desk

    test, project, here = tested
    tile = part_of(conn, project, "tile")
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 5)
    run_id, _ = engine_run.run_build(conn, tile["id"])
    run = conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()
    told = publish_desk.ready(conn, tile, run)
    sent = json.loads(conn.execute("SELECT stats FROM build_runs WHERE id = ?", (told["run_id"],)).fetchone()["stats"])
    assert sent["_rooms"]["edge"] == 0.3
    assert db.latest_run(conn, tile["id"], summary=True)["id"] == run_id
    assert publish_desk.ready(conn, tile, run)["run_id"] == told["run_id"]  # and it is made once


def test_a_saved_file_remembers_what_it_tries(conn, tested):
    test, project, here = tested
    assert print_compare.snapshot(conn, test, "3mf", {})["room_steps"] == STEPS
    assert "room_steps" not in print_compare.snapshot(conn, part_of(conn, project, "tile"), "3mf", {})


def test_a_test_print_from_before_the_printer_was_set_up_counts_for_it(conn, tested):
    test, project, here = tested
    here["machine"] = nowhere = ("", "pla", "0.4")
    with db.transaction(conn):
        conn.execute("INSERT INTO print_exports VALUES ('sent', ?, ?, '{}', ?, '')", (test["id"], test["current_revision_id"], json.dumps({"machine": nowhere, "room_steps": STEPS})))
    here["machine"] = PLA
    assert fit_rooms.settled(conn, project)["state"] == "answer"  # still asked once there is a printer
    here["machine"] = nowhere
    fit_rooms.answer(conn, test, {"room_steps": STEPS}, "edge", 4)
    here["machine"] = PLA
    fit_rooms.refresh(conn, project)
    assert fit_rooms.settled(conn, project)["state"] == "fits"
    # A second printer is another one, and is asked for itself.
    here["machine"] = PETG
    fit_rooms.refresh(conn, project)
    assert fit_rooms.settled(conn, project)["state"] == "new"


def test_the_page_hears_that_a_test_print_went_out(conn, tested, monkeypatch):
    test, project, here = tested
    heard = []
    monkeypatch.setattr(db, "changed", lambda *event: heard.append(event))
    record = print_compare.snapshot(conn, test, "3mf", {})
    print_compare.remember(conn, test["id"], record, b"x")
    assert ("part", test["id"], project) in heard
