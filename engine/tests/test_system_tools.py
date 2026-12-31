"""What an agent gets for systems while the switch is on, and that it gets nothing while it is off."""

import contextlib
import json
import pathlib
import re

import pytest

from nurb import db, engine_run, fit_versions, guide, mcp_server, share, systems

COBBLE = pathlib.Path(__file__).parents[1] / "examples" / "cobble"
SYSTEM = (COBBLE / "system.py").read_text(encoding="utf-8")
CUP = (COBBLE / "parts" / "pen_cup.py").read_text(encoding="utf-8")


@pytest.fixture
def opened(monkeypatch):
    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    # A build worker of its own: a spare one from another test was started while it was closed.
    worker = engine_run._EngineWorker()
    monkeypatch.setattr(engine_run, "_WORKER", worker)
    monkeypatch.setattr(engine_run, "_PARKED", type(engine_run._PARKED)())
    yield
    for one in (engine_run._WORKER, *engine_run._PARKED.values()):
        one.end()


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def call(conn, tool, **args):
    return json.loads(mcp_server._text_of(mcp_server.HANDLERS[tool](conn, args, "http://127.0.0.1:0")))


def test_closed_an_agent_hears_nothing_of_it(conn):
    assert not systems.OPEN  # until the pull request that opens it
    assert mcp_server.offered() == [*(mcp_server.message_offer.with_argument(mcp_server.TOOLS) if mcp_server.going_online.OPEN else mcp_server.TOOLS)]
    assert "systems" not in guide.topics() and "fit_at" not in guide.text() and "[" + "systems]" not in guide.topic_text("shared-files")
    assert "A system is extracted, never scaffolded." in guide.topic_text("shared-files")
    project = db.create_project(conn, "Cobble", folder=True)
    call(conn, "write_shared_source", project_id=project, name="system", source=SYSTEM.replace('"nurb": 1', '"nurb": 9'))
    assert "fits" not in call(conn, "get_project", project_id=project)


def test_open_it_has_a_tool_and_a_page(opened):
    names = sorted(tool.name for tool in mcp_server.offered())
    assert "check_fit" in names and names[names.index("sketch_part") + 1 :] == ["slice_part", "write_part_source", "write_shared_source"]
    page = guide.topic_text("systems")
    assert len(page) < 15000 and page in guide.topic_text("systems")
    assert "somebody may" in guide.topic_text("shared-files") and "never scaffolded" not in guide.topic_text("shared-files")
    assert set(re.findall(r"`(\w+)`", page)) >= systems.FIT - {"says"}  # every field is explained


def test_the_system_on_the_page_works(opened, conn):
    text = re.search(r"```python\n(.*?)```", guide.topic_text("systems"), re.S).group(1)
    project = db.create_project(conn, "Mine", folder=True)
    told = call(conn, "write_shared_source", project_id=project, name="system", source=text)
    assert told["system"] == {"foot": {"fits": True}}


def test_from_the_shared_file_to_a_part_that_goes_on(opened, conn):
    project = db.create_project(conn, "Cobble", folder=True)
    told = call(conn, "write_shared_source", project_id=project, name="system", source=SYSTEM)
    assert told["system"] == {"edge": {"fits": True}, "foot": {"fits": True}}
    built = call(conn, "write_part_source", project_id=project, part_name="pen_cup", source=CUP)
    assert built["status"] == "ok" and not built["findings"]
    fits = call(conn, "get_project", project_id=project)["fits"]["fits"]
    assert fits["foot"]["parts"] == {"gives": ["pen_cup"]} and fits["foot"]["steps_mm"] == [20, 20] and fits["edge"]["parts"] == {}
    # A foot in the wrong place: the person reads one sentence, and the agent gets the place and the move.
    wrong = CUP.replace("return stand(body, squares, squares)", "return Pos(0, 0, 0) * stand(body, squares, squares) + Pos(20, 20, 3) * Box(3, 3, 9)")
    built = call(conn, "write_part_source", project_id=project, part_name="pen_cup", source=wrong)
    assert built["findings"][0]["rule"] == "fit_blocked" and "systems" in str(built["guides"])
    assert "what is round the hole" in built["inspect"]


@pytest.mark.parametrize("change, words", [
    (('"nurb": 1', '"nurb": 9'), "newer nurb"),
    (('"steps": {"x": "TILE", "y": 40}', '"steps": {"x": "tile_width", "y": 40}'), "no measurement"),
    (('"version": 1', '"version": 4'), "nurb counts it"),
    (("def tab():\n", "def tab():\n    return None\n"), "tab\\(\\) in system.py has to return"),
])
def test_a_system_that_cannot_be_used_is_not_saved(opened, conn, change, words):
    project = db.create_project(conn, "Cobble", folder=True)
    assert change[0] in SYSTEM
    with pytest.raises(mcp_server.Refused, match=words):
        call(conn, "write_shared_source", project_id=project, name="system", source=SYSTEM.replace(*change, 1))
    assert not [row for row in db.parts_of(conn, project) if row["kind"] == "module"]


def test_two_shapes_that_do_not_go_together(opened, conn):
    project = db.create_project(conn, "Cobble", folder=True)
    told = call(conn, "write_shared_source", project_id=project, name="system", source=SYSTEM.replace("Box(PEG - 2 * room(\"foot\"), PEG", "Box(PEG + 2 * room(\"foot\"), PEG"))
    assert told["system"]["edge"] == {"fits": True} and "doesn't go on" in told["system"]["foot"]["wrong"][0]
    told = call(conn, "check_fit", project_id=project)["fits"]
    assert told["edge"]["fits"] is True and told["foot"]["fits"] is False
    turned = SYSTEM.replace('"steps": {"x": "TILE", "y": 40}, ', '"steps": {"x": "TILE", "y": 40}, "turns": 4, ')
    told = call(conn, "write_shared_source", project_id=project, name="system", source=turned)
    assert "turned by 90 degrees" in told["system"]["edge"]["wrong"][0]


def test_the_number_grows_after_a_change_to_something_that_went_out(opened, conn):
    """All the way: built, handed out, changed, built, and shared."""
    project = db.create_project(conn, "Cobble", folder=True)
    call(conn, "write_shared_source", project_id=project, name="system", source=SYSTEM)
    call(conn, "write_part_source", project_id=project, part_name="pen_cup", source=CUP)
    part = next(row for row in db.parts_of(conn, project) if row["name"] == "pen_cup")
    version = lambda: call(conn, "get_project", project_id=project)["fits"]["fits"]["foot"]["version"]  # noqa: E731
    call(conn, "edit_shared_source", project_id=project, name="system", old_string="PEG = 9.0", new_string="PEG = 9.5")
    assert version() == 1
    fit_versions.handed_out(conn, project, [part["id"]])
    call(conn, "edit_shared_source", project_id=project, name="system", old_string="PEG = 9.5", new_string="PEG = 10.0")
    assert version() == 2
    part = next(row for row in db.parts_of(conn, project) if row["name"] == "pen_cup")
    sent = share.bundle(conn, part, db.latest_ok_run(conn, part["id"]), {})
    fits = systems.read({"system": sent["modules"][0]["source"]}, {})["fits"]
    assert (fits["foot"]["version"], fits["edge"]["version"]) == (2, 1)
    call(conn, "edit_shared_source", project_id=project, name="system", old_string="PEG = 10.0", new_string="PEG = 9.5")
    assert version() == 1
