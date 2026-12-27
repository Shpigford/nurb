"""The plant that the guide hands an agent whole: its design builds as it stands there, and its program keeps the soil moist."""

import json
import pathlib
import re

import pytest
from test_weeks import job

from nurb import circuit, db, engine_run, guide, instructions, mcp_server, weeks, wiring_steps

READY = pathlib.Path(guide.__file__).parent / "ready"
EXAMPLES = pathlib.Path(__file__).parents[1] / "examples" / "electronics"
BOX = '''from nurb import *


@part
def {name}(width=84.0, depth=66.0):
    outer = extrude(RectangleRounded(width, depth, 14), {high})
    return add_color(outer{less}, "{color}")
'''


def code(topic):
    return re.search(r"```python\n(.*?)```", (guide.TOPICS / f"{topic}.md").read_text(encoding="utf-8"), re.S)[1]


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    folder = tmp_path_factory.mktemp("plant")
    (folder / "parts").mkdir()
    (folder / "parts_used.py").write_text(code("electronics-parts"))
    (folder / "parts" / "basil_waterer.py").write_text(code("electronics-plant"))
    (folder / "parts" / "box.py").write_text(BOX.format(name="box", high=44, color="#f2b632", less=" - Pos(0, 0, 2.4) * extrude(RectangleRounded(width - 4.8, depth - 4.8, 11.6), 44) - Pos(-14, 33, 8) * Box(15, 12, 12) - Pos(18, 33, 34) * Box(16, 12, 24)"))
    (folder / "parts" / "lid.py").write_text(BOX.format(name="lid", high=2.4, color="#f7efe0", less=""))
    found = engine_run._build_in_process(folder, "basil_waterer", {}, defer_render=True)
    assert found["error"] is None, found["error"]
    return found, circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


def test_nothing_is_open_and_the_steps_name_the_things_on_the_table(built):
    found, record = built
    assert [f for f in found["findings"] if f["severity"] == "fail"] == []
    assert {f["rule"] for f in circuit.check(record)["findings"]} <= {"peak"}
    assert "not_ready" not in circuit.brief(circuit.told(record))
    steps = instructions.assembly_plan(found["glb_bytes"], "Waterer", str.capitalize, hardware=[], wired=wiring_steps.of(record))
    said = [s["text"] for s in steps]
    for words in ("Put the motor driver into the box.", "Stand your pot on your saucer, and the box and a drinking glass next to it.", "Push the soil sensor into the soil.", "Push the tube onto the pump, then put the pump into the drinking glass."):
        assert words in said, said
    close = said.index("Close it with the lid.")
    assert said.index("Put the motor driver into the box.") < close
    assert steps[close]["more"].startswith("Lead both cables out through the opening first.")
    # The sensor's cable is there once the sensor is, and the last plug is seen at the closed box.
    assert not hasattr(steps[-2]["pictures"][0][0], "pixels"), "the plug is drawn at the box and not at bare boards"


@pytest.mark.parametrize("case", ["dry", "power", "empty", "fallen"])
def test_the_ready_waterer_waters_and_never_floods(case):
    files = {path.stem: path.read_text(encoding="utf-8") for path in (READY / "waterer").glob("*.py")}
    this = job({"waterer": files.pop("waterer"), **files}, case=case, days=5, board="raspberry_pi_pico")
    del this["pins"]["GP27"]["held_low"]
    said = weeks.run(this)
    pump = said["motors"]["pump"]
    assert said["ended"] == "over" and said["stops"] == [] and 2 <= pump["longest"] < 2.01 and 0 < pump["most_times_a_day"] <= 6
    if case in ("dry", "power"):
        assert min(wet for wet, _ in said["soil"]) > 0.15, "the soil stays moist"
    if case == "empty":
        assert pump["times"] <= 4, "it stops and asks"


def test_the_ready_programs_are_the_plants_own():
    for ready, plant, names in (("waterer", "pico_plant", ("watering", "memory")), ("thirsty", "plant", ("thirsty", "watering", "memory"))):
        for name in names:
            assert (READY / ready / f"{name}.py").read_text(encoding="utf-8") == (EXAMPLES / plant / "code" / f"{name}.py").read_text(encoding="utf-8"), (ready, name)


def test_an_agent_takes_a_program_with_all_it_needs(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("NURB_ELECTRONICS", "1")
    conn = db.connect()
    project = db.create_project(conn, "Plant", folder=True)
    write = lambda name, source="ready": mcp_server.dispatch(conn, "write_code", {"project_id": project, "name": name, "source": source}, "http://x")  # noqa: E731
    assert not write("waterer").is_error
    assert {row["name"] for row in db.programs_of(conn, project)} == {"waterer", "watering", "memory"}
    assert not write("waterer").is_error, "the same again changes nothing"
    assert not write("watering", "PULSE = 1\n").is_error
    said = write("waterer")
    assert said.is_error and "its own watering" in said.content[0].text
    assert "thirsty and waterer" in write("robot").content[0].text
    conn.close()


def test_what_is_missing_is_said_after_every_build():
    found = engine_run._build_in_process(pathlib.Path(__file__).parent / "wired" / "boxed", "waterer", {}, defer_render=True)
    said = circuit.brief(circuit.told(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))))
    assert any("potted_plant" in line for line in said["not_ready"]) and any("no color" in line for line in said["not_ready"]) and "before_you_answer" in said
