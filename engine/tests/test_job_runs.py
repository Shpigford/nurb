"""A design with a job from the moment an agent saves it: the real tools, the real worker behind its walls, and real marbles."""

import json

import pytest

from nurb import db, job_runs, mcp_server, trying

BASE = "http://127.0.0.1:7373"
CUP = '''from nurb import *
from nurb.jobs import *


@part
def cup(wide=14.0, high=30.0):
    return Pos(0, 0, high / 2) * Box(60, 60, high) - Pos(0, 0, high / 2 + 4) * Cylinder(wide / 2, high)


@job(cup, vary=dict(wide=(12, 50)))
def catches(p):
    """The marble has to drop into the cup."""
    marble = ball(16)
    return play(let_go(marble, at=(0, 0, p.high + 25), spread=(2, 2, 1)), must=settles_in(marble, Pos(0, 0, 14) * Cylinder(p.wide / 2, 20)), seconds=1)
'''

ARM = '''from nurb import *
from nurb.jobs import *


@part
def arm(root=8.0, tip=8.0):
    side = Polygon((0, 0), (0, -root), (80, -tip), (80, 0), align=None)
    return Rot(90, 0, 0) * extrude(side, 20) + Pos(-3, -10, -15) * Box(6, 20, 60)


@job(arm, vary=dict(root=(6, 14), tip=(3, 9)))
def carries_a_bag(p):
    """A bag hangs at the end of the arm, and the arm bends as little as it can."""
    return hang(weight(kg=3, on=Pos(72, -10, 0) * Box(14, 22, 2)), held=[clamped(Pos(-6, -10, -15) * Box(1, 22, 62))])
'''


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(trying, "OPEN", True)
    monkeypatch.setattr(trying.os, "cpu_count", lambda: 2)  # the other tests want the computer too
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    for now in list(trying._jobs.values()):
        now["stop"].set()
    if trying._worker:
        trying._worker.join(30)
    conn.close()


def test_an_agent_saves_a_design_and_hears_which_size_does_the_job(conn):
    project = db.create_project(conn, "Cup")
    saved = mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "cup", "source": CUP}, BASE)
    said = json.loads(saved.content[0].text)
    assert said["status"] == "ok" and said["job"]["state"] == "running"  # the shape waits for nothing
    part = db.parts_of(conn, project)[0]
    for _ in range(4):
        trying.wait(part["id"])
    told = json.loads(mcp_server.dispatch(conn, "read_findings", {"project_id": project, "part_name": "cup"}, BASE).content[0].text)["job"]
    assert told["jobs"][0]["goal"] == "The marble has to drop into the cup." and told["jobs"][0]["holds"] == "yes", told
    assert told["jobs"][0]["this design"]["worked"] == 0 and told["jobs"][0]["with the better sizes"]["worked"] >= 196
    assert 16.5 < told["better_sizes"]["wide"] < 45


def test_an_agent_hears_that_the_same_plastic_bends_less_somewhere_else(conn):
    project = db.create_project(conn, "Arm")
    mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "arm", "source": ARM}, BASE)
    part = db.parts_of(conn, project)[0]
    for _ in range(4):
        trying.wait(part["id"])
    told = json.loads(mcp_server.dispatch(conn, "read_findings", {"project_id": project, "part_name": "arm"}, BASE).content[0].text)["job"]
    better = told["better_sizes"]
    assert better["root"] > 9 and better["tip"] < 7, told
    chosen = told["jobs"][0]["with the better sizes"]
    assert chosen["say"] and "bends" in chosen["say"][0] and told["jobs"][0]["holds"] == "yes"
    assert "mm" not in json.dumps(chosen)  # a comparison, and no number that somebody could take for a promise


def test_an_ordinary_part_is_never_asked_for_a_job():
    assert not job_runs.has("from nurb import *") and not job_runs.has(None) and job_runs.has(CUP)


def test_what_is_wrong_with_a_job_is_said_and_the_part_still_builds(tmp_path):
    (tmp_path / "parts").mkdir()
    for name, old, new, says in (
        ("a", "return play(", "play(", "has to return play"), ("b", "ball(16)", "ball(0)", "a diameter"), ("c", "p.high", "p.deep", "no attribute 'deep'"),
    ):
        (tmp_path / "parts" / f"{name}.py").write_text(CUP.replace(old, new), encoding="utf-8")
        job = job_runs.run_in_process(str(tmp_path), name)["jobs"][0]
        assert job["state"] == "cant" and says in job["why"], job


SYSTEM = "SLOT = 12.0  # how wide the way is\n"
GUTTER = '''from nurb import *
from system import SLOT


@part
def gutter(fall=6.0):
    """A way with two walls that falls to one end."""
    return Pos(0, 0, 20) * Box(100, SLOT + 8, 40) - Pos(0, 0, 14) * Rot(0, fall, 0) * Pos(0, 0, 30) * Box(160, SLOT, 60)
'''
TRAY = '''from nurb import *


@part
def tray(deep=14.0):
    return Box(90, 60, deep + 3, align=(Align.CENTER, Align.CENTER, Align.MIN)) - Pos(0, 0, 3) * Box(82, 52, deep + 1, align=(Align.CENTER, Align.CENTER, Align.MIN))
'''
TOY = '''from nurb import *
from nurb.jobs import *


@assembly
def toy():
    return [Pos(0, 0, 20) * use("gutter"), Pos(98, 0, 0) * use("tray")]


@job(toy, vary={"system.SLOT": (12, 30), "gutter.fall": (6, 14)})
def rolls_into_the_tray(p):
    """The marble has to roll down the gutter and stay in the tray."""
    marble = ball(16)
    return play(let_go(marble, at=(-35, 0, 55), spread=(2, 1, 1)), must=settles_in(marble, Pos(98, 0, 12) * Box(82, 52, 18)), seconds=3)
'''


def test_the_sizes_of_the_parts_of_an_assembly_are_found_with_real_builds(conn):
    """One size is in a shared file and one in a part. The marble doesn't fit the way as it is."""
    project = db.create_project(conn, "Toy")
    db.create_part(conn, project, "system", SYSTEM, kind="module")
    db.create_part(conn, project, "gutter", GUTTER)
    db.create_part(conn, project, "tray", TRAY)
    saved = json.loads(mcp_server.dispatch(conn, "write_part_source", {"project_id": project, "part_name": "toy", "source": TOY}, BASE).content[0].text)
    assert saved["status"] == "ok" and saved["job"]["state"] == "running", saved
    part = next(one for one in db.parts_of(conn, project) if one["name"] == "toy")
    for _ in range(4):
        trying.wait(part["id"])
    told = trying.brief(trying.looked(conn, part))
    assert told["state"] == "done" and told["jobs"][0]["holds"] == "yes", told
    assert told["jobs"][0]["this design"]["worked"] == 0 and told["better_sizes"]["system.SLOT"] > 16 and "in the file named before it" in told["next"]
    assert [one["which"] for one in trying.watched(conn, part)] == ["failed"]
    film = trying.film(conn, part, trying.key_of(conn, part), "rolls_into_the_tray", "failed")
    assert film["frames"] > 3 and film["things"][0]["called"] == "ball"
