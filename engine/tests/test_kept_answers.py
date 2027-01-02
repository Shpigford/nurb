"""What nurb worked out is kept over an update. An answer that a newer nurb would give otherwise must never be among it, and nobody would
notice one: it would only show a piece on a wrong way."""

import ast
import pathlib
import shutil

import numpy as np
import pytest
import trimesh

from nurb import kept_answers, ropes, step_moves

NURB = pathlib.Path(kept_answers.__file__).parent
# What may be used beside the files an answer is named by, because it has no say in it, or is in its name in another way.
BESIDE = {
    ("between", "zbuffer"): {"progress"},
    ("ropes", "way_in", "shadows"): {"kept_answers"},
    step_moves.MADE_BY: {
        "kept_answers", "progress", "crew", "with_engine", "engine_run.*", "wiring_steps.Wire",
        "raster.Shot", "raster.eye", "raster._paint_of",  # the eyes are made anew each time, and the paint of each name is in `same`
        "instructions.recall", "instructions.remembered", "instructions.STEP_PICTURE", "instructions.SEVERAL",
        "instructions.FASTENS", "instructions.TAPE",  # in `same`
        "instructions._gap_between",  # hands on to `between`
    },
}


def used(name):
    """Everything of nurb's that this file uses: "module" for a whole one that only is imported, or "module.thing"."""
    tree, modules, out = ast.parse((NURB / f"{name}.py").read_text(encoding="utf-8")), set(), set()
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.level:
            modules |= {one.name for one in node.names} if node.module is None else set()
            out |= {f"{node.module}.{one.name}" for one in node.names} if node.module else set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id in modules:
            out.add(f"{node.value.id}.{node.attr}")
    return out


@pytest.mark.parametrize("files", BESIDE)
def test_an_answer_is_named_by_all_the_code_that_makes_it(files):
    """When this fails: name the file it now uses in `kept_answers.code(...)` too, and only if it has no say in the answer put it above."""
    fine = {*files, *BESIDE[files], "_native"}  # the compiled part is in the name of every file that uses it, see below
    assert not {one for name in files for one in used(name) if one.split(".")[0] not in fine and one not in fine and f"{one.split('.')[0]}.*" not in fine}


def test_only_a_change_to_those_files_takes_an_answer_away(tmp_path, monkeypatch):
    for file in NURB.glob("*.py"):
        shutil.copy(file, tmp_path)
    code = lambda *files: kept_answers.code.__wrapped__(*files)  # noqa: E731
    monkeypatch.setattr(kept_answers, "__file__", str(tmp_path / "kept_answers.py"))
    was, all_ = code("between", "zbuffer"), code()
    (tmp_path / "instructions.py").write_text("another")
    assert code("between", "zbuffer") == was and code() != all_
    (tmp_path / "zbuffer.py").write_text("another")
    assert code("between", "zbuffer") != was


def step(up=5.0, name="piece-a", limp=False):
    box, lid = trimesh.creation.box((10, 10, 2)), trimesh.creation.box((10, 10, 2))
    lid.apply_translation((0, 0, up))
    return {"puts": step_moves.Puts([("body", box)], pieces={"lid": [(name, lid)]}, ways={"lid": np.array([0, 0, 1.0])}, wires={id(lid)} if limp else set(), lies=([], []))}


def test_steps_have_the_same_name_only_while_everything_in_them_is_the_same():
    was = step_moves.same([step()], ["one"])
    assert was and step_moves.same([step()], ["one"]) == was, "made anew, as after a restart"
    others = [step(up=5.01), step(name="color-00FF00-0"), step(limp=True)]
    assert len({was, step_moves.same([step()], ["two"]), *(step_moves.same([one], ["one"]) for one in others)}) == 5
    odd = step()
    odd["puts"].leaves = {"lid": {"what": object()}}
    assert step_moves.same([odd], ["one"]) is None, "it has no name that means the same tomorrow"


def test_how_a_wire_lies_is_worked_out_once_and_anew_where_something_moved(tmp_path, monkeypatch):
    import manifold3d

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    laid, real = [], ropes.laid
    monkeypatch.setattr(ropes, "laid", lambda *args: laid.append(1) or real(*args))
    lie = lambda high: ropes.lie([np.array([[0, 0, 20.0], [0, 0, 26], [30, 0, 26]])], [(2, 0)], manifold3d.Manifold.cube((80, 80, high), True), 0.75)  # noqa: E731
    [first], [again] = lie(10), lie(10)
    assert (first == again).all() and len(laid) == 1
    lie(11)
    assert len(laid) == 2
    # The kernel now and then lists the same triangles in another order, and the answer was worked out again for nothing.
    solid = manifold3d.Manifold.cube((80, 80, 10), True).to_mesh()
    turned = manifold3d.Mesh(np.array(solid.vert_properties, dtype=np.float32), np.array(np.roll(np.asarray(solid.tri_verts)[::-1], 1, axis=1), dtype=np.uint32, order="C"))
    assert (ropes._corners(solid) == ropes._corners(turned)).all()


def test_another_compiled_part_takes_away_the_answers_of_the_files_that_use_it(monkeypatch):
    code = lambda *files: kept_answers.code.__wrapped__(*files)  # noqa: E731
    with_it, without = code("between", "zbuffer"), code("between")
    monkeypatch.setattr(kept_answers._native, "SOURCES", "another")
    assert code("between", "zbuffer") != with_it and code("between") == without
