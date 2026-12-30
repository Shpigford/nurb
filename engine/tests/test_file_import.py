"""A STEP file opened straight from the library: a new design that is the file, with nobody asked to draw anything."""

import functools

import pytest
from build123d import Box, export_step
from build123d import import_step as reader

from nurb import attached, db, engine_run, file_import, serve, stepfile
from test_attached import damaged
from test_stepfile import bracket, conn, dial, same  # noqa: F401  -- conn is a fixture

LIMIT = serve.MESH_KEEP_LIMIT


def brought(conn, tmp_path, shape, name):
    export_step(shape, tmp_path / name)
    project, part = file_import.keep(conn, file_import.read(tmp_path / name, LIMIT), serve._mesh_slot)
    return project, conn.execute("SELECT p.*, r.source FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE p.id = ?", (part,)).fetchone()


def built(conn, part, tmp_path):
    _, result = engine_run.run_build(conn, part["id"])
    assert result["error"] is None
    out = tmp_path / "out.step"
    out.write_bytes(engine_run.export_part(conn, part["id"], "step")[0])
    return result, reader(out)


def test_the_design_is_the_file(conn, tmp_path):  # noqa: F811
    project, part = brought(conn, tmp_path, bracket(), "Motor Mount v2.STEP")
    assert (part["name"], part["title"]) == ("motor_mount_v2", "Motor Mount v2")
    assert db.mesh_paths(conn, project) == ["meshes/Motor-Mount-v2.step"]
    assert not db.get_project(conn, project)["folder"] and not db.get_project(conn, project)["needs_approval"]
    result, out = built(conn, part, tmp_path)
    same(bracket(), out)
    assert result["stats"]["bbox"] == pytest.approx([70, 40, 36])
    # The same bytes are kept, so nothing is lost by taking the project out again.
    kept = db.project_file(conn, project, "meshes/Motor-Mount-v2.step")["content"]
    assert bytes(kept) == (tmp_path / "Motor Mount v2.STEP").read_bytes()


def test_a_file_with_several_bodies_keeps_each_where_it_is(conn, tmp_path):  # noqa: F811
    _, part = brought(conn, tmp_path, dial(), "dial.stp")
    assert "@assembly" in part["source"]
    _, out = built(conn, part, tmp_path)
    ours, theirs = (sorted(shape.solids(), key=lambda s: s.center().X) for shape in (dial(), out))
    assert len(theirs) == 2
    for a, b in zip(ours, theirs):
        same(a, b)


@pytest.mark.parametrize("stem, name", [
    ("class", "imported_class"), ("import_step", "imported_import_step"), ("608-2RS bearing", "imported_608_2rs_bearing"),
    ("Ünï", "n"), ("日本", "imported"), ("a" * 90, "a" * 60),
])
def test_any_file_name_makes_a_name_that_builds(stem, name):
    assert file_import.name_for(stem) == name
    assert db.PART_NAME.match(name)
    compile(stepfile.source(name, "meshes/x.step", 1), "x", "exec")


def test_what_cannot_come_in_says_why_and_leaves_nothing(conn, tmp_path, monkeypatch):  # noqa: F811
    path = tmp_path / "broken.step"
    export_step(bracket(), path)
    whole = path.read_bytes()
    for content in (b"", b"hello", whole[: len(whole) // 3]):
        path.write_bytes(content)
        with pytest.raises(ValueError, match="broken.step could not be read as a STEP model"):
            file_import.read(path, LIMIT)
    with pytest.raises(ValueError, match="nurb imports files up to 0 MB"):
        file_import.read(path, 10)
    with pytest.raises(ValueError, match="cannot read"):
        file_import.read(tmp_path / "gone.step", LIMIT)
    with pytest.raises(ValueError, match="Choose a STEP file"):
        file_import.read(tmp_path / "part.stl", LIMIT)
    export_step(Box(1, 1, 1).faces()[0], path)
    with pytest.raises(ValueError, match="broken.step has no solids"):
        file_import.read(path, LIMIT)
    export_step(Box(1, 1, 1), path)
    monkeypatch.setattr(attached, "read", functools.partial(attached.read, seconds=0))
    with pytest.raises(ValueError, match="^broken.step couldn't be read, so export it again, with less detail if it is large"):
        file_import.read(path, LIMIT)
    assert conn.execute("SELECT count(*) FROM projects").fetchone()[0] == 0
    assert not [*db.home().rglob("*.step")]


def test_a_file_that_ends_its_reader_is_a_sentence_and_not_the_end_of_the_app(conn, tmp_path, monkeypatch):  # noqa: F811
    def here(path):
        raise AssertionError("read in the engine's own process")

    monkeypatch.setattr(stepfile, "read", here)
    with pytest.raises(ValueError, match="^bad.step could"):
        file_import.read(damaged(tmp_path / "bad.step"), LIMIT)
