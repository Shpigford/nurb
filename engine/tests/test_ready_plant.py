"""The plant that the guide hands an agent whole: its design builds as it stands there, and its program keeps the soil moist."""

import json
import pathlib
import re

import numpy as np
import once
import pytest
from test_weeks import job

from nurb import circuit, db, engine_run, guide, inside, instructions, mcp_server, programs, weeks, wiring_steps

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
    (folder / "parts" / "basil_waterer.py").write_text(code("electronics-plant"))
    (folder / "parts" / "box.py").write_text(BOX.format(name="box", high=44, color="#f2b632", less=" - Pos(0, 0, 2.4) * extrude(RectangleRounded(width - 4.8, depth - 4.8, 11.6), 44) - Pos(-14, 33, 8) * Box(15, 12, 12) - Pos(18, 33, 34) * Box(16, 12, 24)"))
    (folder / "parts" / "lid.py").write_text(BOX.format(name="lid", high=2.4, color="#f7efe0", less=""))
    found = engine_run._build_in_process(folder, "basil_waterer", {}, defer_render=True)
    assert found["error"] is None, found["error"]
    return found, circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))


def test_nothing_is_open_and_the_steps_name_the_things_on_the_table(built):
    found, record = built
    assert [f for f in found["findings"] if f["severity"] == "fail" and f["rule"] != "held"] == [], "the box here has no seats, the topic asks for them"
    assert {f["rule"] for f in circuit.check(record)["findings"]} <= {"peak"}
    assert "not_ready" not in circuit.brief(circuit.told(record))
    steps = instructions.assembly_plan(found["glb_bytes"], "Waterer", str.capitalize, hardware=[], wired=wiring_steps.of(record))
    said = [s["text"] for s in steps]
    for words in ("Put the motor driver into the box.", "Stand your pot on your saucer, and the box and a drinking glass next to it.", "Push the soil sensor into the soil.", "Push the tube onto the pump, then put the pump into the drinking glass."):
        assert words in said, said
    close = said.index("Close it with the lid.")
    assert said.index("Put the motor driver into the box.") < close
    lie = steps[said.index("Lay the wires as in the picture.")]
    assert lie["more"].startswith("Lead both cables out through the opening first.") and "Lead both" not in steps[close]["more"], "said once, where one sees it"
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


@pytest.mark.parametrize("name, board, then", [("waterer", "raspberry_pi_pico", "power"), ("thirsty", "clue_nrf52840_express", "button")])
def test_a_plant_goes_on_once_its_empty_glass_is_filled_again(name, board, then):
    files = {path.stem: path.read_text(encoding="utf-8") for path in (READY / name).glob("*.py")}
    ran = []
    for case in ("empty", "refilled"):
        this = job({name: files[name], **files}, case=case, days=2, board=board)
        if name == "waterer":
            del this["pins"]["GP27"]["held_low"]
        ran.append(weeks.run(this))
    said = weeks.ran_dry(ran, 20)
    assert (said["tries"], said["then"]) == (3, then) and 500 < said["first"] < 900
    assert max(one["motors"]["pump"]["most_times_a_day"] for one in ran) <= 6


def test_a_beginner_hears_of_pins_and_water_before_the_first_of_each(built):
    found, record = built
    plan = lambda **more: instructions.assembly_plan(found["glb_bytes"], "Waterer", str.capitalize, hardware=[], wired=wiring_steps.of({**record, **more}))  # noqa: E731
    steps = plan(ran_dry={"tries": 3, "seconds": 6.0, "first": 660, "then": "power"})
    said = [s["text"] for s in steps]
    joint, know = said.index("How one joint is made."), said.index("Good to know before you plug it in.")
    assert said[joint - 2] == "Red and black wires of the cable for the motor driver: into the Pico." and said[joint + 1] == "Turn the Pico over and solder the 3 wires." and said[know + 1].startswith("Plug in USB")
    assert not any("check" in s or "code" in s for s in steps[:know]) and {one for one in said if said.count(one) > 1} == {"Unplug USB.", "Turn the Pico over and solder the 3 wires."}
    notes = " ".join(n["text"] for n in steps[know]["notes"])
    for words in ("The pump and the tube belong in the water.", "up to its white line", "The Pico, the motor driver and all plugs stay dry", "up at the wall outlet", "after three short tries that bring no water, 6 seconds in all", "unplug USB and plug it in again", "Pull out the USB cable."):
        assert words in notes, notes
    # What nobody saw the code do isn't said of it.
    unknown = " ".join(n["text"] for s in plan() for n in s.get("notes", ()))
    assert "by itself" not in unknown
    assert steps[-3]["text"] == "Watch the first drink." and "the first drink comes after about 11 minutes." in steps[-3]["on_paper"]
    assert "Cut the three black sockets off first" in steps[joint - 2]["more"] and "lay it with its chips down" in steps[joint - 2]["more"]
    # The pump is in its cup, although the driver is in between.
    cup = steps[said.index("Try the pump in a cup of water.")]
    assert cup["pictures"][0][0].small.stand == "pump"
    names = {record["devices"][d]["name"].split(",")[0] for d in ("driver",)} | {record["devices"]["driver"]["face"]["name"]}
    assert names == {"Motor driver"}


def test_the_ready_programs_are_the_plants_own():
    for ready, plant, names in (("waterer", "pico_plant", ("watering", "memory")), ("thirsty", "plant", ("thirsty", "watering", "memory"))):
        for name in names:
            assert (READY / ready / f"{name}.py").read_text(encoding="utf-8") == (EXAMPLES / plant / "code" / f"{name}.py").read_text(encoding="utf-8").replace("UPSIDE_DOWN = True ", "UPSIDE_DOWN = False"), (ready, name)


@pytest.mark.parametrize("name, board", [("waterer", "raspberry_pi_pico"), ("thirsty", "clue_nrf52840_express")])
def test_nurb_refuses_nothing_in_its_own_programs(name, board):
    files = {path.stem: path.read_text(encoding="utf-8") for path in (READY / name).glob("*.py")}
    signals = {"soil": "board.GP26" if name == "waterer" else "board.P1", "pump": "board.GP15" if name == "waterer" else "board.P2"}
    assert [row for row in programs.check(name, files, signals, board) if row["severity"] == "fail"] == []


def test_an_agent_takes_a_program_with_all_it_needs(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect()
    project = db.create_project(conn, "Plant", folder=True)
    write = lambda name, source="ready": mcp_server.dispatch(conn, "save_code", {"project_id": project, "name": name, "source": source}, "http://x")  # noqa: E731
    assert not write("waterer").is_error
    assert {row["name"] for row in db.programs_of(conn, project)} == {"waterer", "watering", "memory"}
    assert not write("waterer").is_error, "the same again changes nothing"
    assert not write("watering", "PULSE = 1\n").is_error
    said = write("waterer")
    assert said.is_error and "its own watering" in said.content[0].text
    assert "thirsty, waterer" in write("robot").content[0].text
    conn.close()


def test_what_is_missing_is_said_after_every_build():
    found = once.build(pathlib.Path(__file__).parent / "wired" / "boxed", "waterer")
    said = circuit.brief(circuit.told(circuit.clean(json.loads(json.dumps(found["stats"]["_circuit"])))))
    assert any("potted_plant" in line for line in said["not_ready"]) and any("no color" in line for line in said["not_ready"]) and "before_you_answer" in said


def test_the_wires_in_the_box_are_shown_and_leave_by_their_own_opening(built):
    found, record = built
    lies = inside.in_the_box(record, found["glb_bytes"])
    assert len(lies) == 8, "three to the driver, three to the sensor and two to the pump"
    # The window for the plug is at x -14 and the opening for the cables at 18, both in the wall at y 33.
    out = [points[-1] for _, points, *_ in lies if points[-1][1] > 30]
    assert len(out) == 5 and all(point[0] > 8 for point in out), out
    # Those through the driver's cable end at the driver, although the design doesn't show that cable.
    assert sum(points[-1][0] > 0 and points[-1][1] < 15 or points[0][0] > 0 and points[0][1] < 15 and points[-1][1] < 30 for _, points, *_ in lies) == 3
    steps = instructions.assembly_plan(found["glb_bytes"], "Waterer", str.capitalize, hardware=[], wired=wiring_steps.of(record))
    at = {s["text"]: n for n, s in enumerate(steps)}
    lie = steps[at["Lay the wires as in the picture."]]
    # All that are connected by then: also the ones to the sensor and the pump, up to the opening they leave by.
    drawn = [mesh.bounds for _, mesh in lie["pictures"][0][0].meshes if mesh.metadata.get("wire")]
    assert len(drawn) == 8 and sum(bounds[1][1] > 30 for bounds in drawn) == 5 and all(bounds[1][1] < 45 for bounds in drawn), drawn
    assert len(lie["pictures"]) == 1 and at["Lay the wires as in the picture."] < at["Close it with the lid."], "large, and while the box is still open"
    # And everything on the first page has its picture, also what the design doesn't show.
    assert {name.split(",")[0] for _, _, name in steps[0]["things"]} >= {"Raspberry Pi Pico", "Motor driver", "Cable for the motor driver", "USB charger", "Solder"}
    assert not any("screwdriver" in name.lower() for _, _, name in steps[0]["things"]), "the driver has tabs"
    assert all(np.ptp(np.asarray(instructions.picture(steps[0], n, 240, 180))) > 100 for n in range(len(steps[0]["pictures"]), len(steps[0]["pictures"]) + len(steps[0]["things"])))
