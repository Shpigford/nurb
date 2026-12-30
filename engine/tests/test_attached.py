"""Files a person brings in that the CAD kernel opens are read in their own process."""

import json
import urllib.error

import pytest
from build123d import Box, Compound, Pos, Unit, export_step

from nurb import attached, objects, print_compare, recovery, sandbox, stepfile
from test_serve import free_port, get, post, serving


@pytest.fixture
def home(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    return tmp_path


def box(path):
    export_step(Box(10, 20, 30), path)
    return path


def damaged(path):
    path.write_text(box(path).read_text().replace("VECTOR('',#", "VECTOR('',#1"))
    return path


def test_the_engine_goes_on_after_a_damaged_step(tmp_path):
    good, bad = box(tmp_path / "good.step"), damaged(tmp_path / "bad.step")
    (tmp_path / "home").mkdir()
    with serving(tmp_path / "home", free_port()) as url:
        project = json.loads(post(f"{url}/api/projects", {"name": "case"})[2])["id"]
        for route in ("/api/mesh", f"/api/projects/{project}/objects"):
            with pytest.raises(urllib.error.HTTPError) as refused:
                post(url + route, {"path": str(bad)})
            assert refused.value.code == 400
            assert json.loads(refused.value.read())["error"].startswith("bad.step could")
        assert get(f"{url}/health")[0] == 200
        assert "10 x 20 x 30 mm" in json.loads(post(f"{url}/api/mesh", {"path": str(good), "project": project})[2])["text"]


def test_a_file_that_takes_too_long_is_refused_in_one_sentence(home):
    with pytest.raises(ValueError, match="^slow.step couldn't be read, so download it again or look for the same model as STL$"):
        attached.read("describe", box(home / "slow.step"), "slow.step", seconds=0, kept=None)


@pytest.mark.skipif(not sandbox.walled(wait=True), reason="there are no walls here")
def test_a_step_is_read_by_itself(home, monkeypatch):
    from build123d.exporters3d import _create_xde
    from nanocct.STEPCAFControl import STEPCAFControl_Writer
    from nanocct.STEPControl import STEPControl_AsIs

    pieces = [Box(10, 20, 30), Pos(50, 0, 0) * Box(7, 7, 7)]
    pieces[0].label, pieces[1].label = "one", "two"
    monkeypatch.chdir(home)
    writer = STEPCAFControl_Writer()
    writer.Transfer(_create_xde(Compound(label="both", children=pieces), Unit.MM), STEPControl_AsIs, "piece_")
    writer.Write("both.step")
    whole = home / "whole.step"
    whole.write_text((home / "both.step").read_text().replace("'piece_", f"'{home.as_posix()}/piece_"))
    with pytest.raises(ValueError, match="could"):
        attached.describe(whole)


def test_the_bodies_are_counted_away_from_the_engine(home, monkeypatch):
    def here(path):
        raise AssertionError("read in the engine's own process")

    monkeypatch.setattr(stepfile, "read", here)
    pieces = [Box(10, 20, 30), Pos(50, 0, 0) * Box(7, 7, 7)]
    pieces[0].label, pieces[1].label = "one", "two"
    path = home / "both.step"
    export_step(Compound(label="both", children=pieces), path)
    said, _ = attached.describe(path, "meshes/both.step")
    assert "It holds 2 separate bodies" in said and "2. two: 7 x 7 x 7 mm" in said
    assert objects.summary("both", objects.read(path)[1])["exact"]
    assert "reason" in recovery.from_bytes(path.read_bytes(), ".step", None)


def test_every_other_reader_of_a_damaged_step_refuses_it_too(home):
    bad = damaged(home / "bad.step").read_bytes()
    with pytest.raises(ValueError, match="could"):
        objects.read(bad, "bad.step")
    with pytest.raises(ValueError, match="could"):
        print_compare.download_mesh(bad, "step")
    assert "Could not read the plate" in recovery.from_bytes(bad, ".step", None)["reason"]


def test_a_download_is_measured_from_its_step(home):
    assert print_compare.download_mesh(box(home / "box.step").read_bytes(), "step").extents == pytest.approx([10, 20, 30])
