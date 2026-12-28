"""KiCad's own check of the boards nurb makes, and its own files for them held against ours. It runs on GitHub, where NURB_KICAD_CLI
names its program: `.github/workflows/kicad.yml`. KiCad is never on a person's computer because of nurb."""

import json
import os
import subprocess

import kicad_board
import pytest
from test_board_traces import design
from test_own_board import night_light, record

from nurb import board_files, board_read, own_board

CLI = os.environ.get("NURB_KICAD_CLI")
pytestmark = pytest.mark.skipif(not CLI, reason="needs KiCad: NURB_KICAD_CLI")


def waving():
    """A hand that waves: the only one here with a plug whose wires are in a servo's order."""
    from nurb import Box, Pos, assembly, circuit
    from nurb.electronics import device, known, own_board as board, wire

    @assembly
    def hand():
        pico, servo = device(known("pico"), Pos(0, 0, 20) * Box(21, 51, 1), called="pico", front="+Z", top="+Y"), device(known("servo"), called="wave")
        for pin, to, color in (("red", "VSYS", "red"), ("brown", "GND", "black"), ("orange", "GP16", "white")):
            wire((pico, to), (servo, pin), color)
        return [pico, board(pico, servo, size=(60, 46))]

    return circuit.clean(hand()._nurb_scene.circuit)


BOARDS = {
    "waving": waving,
    "soldered in": night_light,
    "plant": lambda: record(size=(60, 46)),
    "four": lambda: design(("one", 30, ["GP2"]), ("two", 200, ["GP7"]), ("three", 20, ["GP22"]), ("four", 150, ["GP16"]), size=(80, 50)),
    "sensors": lambda: design(("a", 5, ["GP26"]), ("b", 5, ["GP27"]), ("c", 400, ["GP28"]), ("d", 5, ["GP0", "GP1"]), size=(90, 46)),
}


@pytest.fixture(autouse=True)
def _open(monkeypatch):
    monkeypatch.setattr(own_board, "OPEN", True)


def checked(folder, one, made=None):
    board, rules = kicad_board.written(one, made)
    (folder / "board.kicad_pcb").write_text(board, encoding="utf-8")
    (folder / "board.kicad_pro").write_text(rules, encoding="utf-8")
    done = subprocess.run([CLI, "pcb", "drc", "--format", "json", "--severity-all", "--output", str(folder / "said.json"), str(folder / "board.kicad_pcb")], capture_output=True, text=True, timeout=120)
    assert done.returncode == 0, done.stdout + done.stderr
    said = json.loads((folder / "said.json").read_text(encoding="utf-8"))
    return [(row["type"], row["description"], [item["description"] for item in row["items"]]) for row in (*said["violations"], *said["unconnected_items"])]


@pytest.mark.parametrize("name", BOARDS)
def test_kicad_finds_nothing(name, tmp_path):
    assert checked(tmp_path, BOARDS[name]()) == []


def test_kicad_finds_what_is_wrong(tmp_path):
    """Or the test above would say nothing."""
    import dataclasses

    from nurb.board_traces import Trace

    one = BOARDS["plant"]()
    made = own_board.made(one)
    assert any(kind == "unconnected_items" for kind, *_ in checked(tmp_path, one, dataclasses.replace(made, traces=made.traces[1:])))
    net = made.traces[0].net
    x, y = next(hole.at for hole in made.laid.holes if hole.name == "GP0")
    short = dataclasses.replace(made, traces=(*made.traces, Trace(net, 0, ((x - 1, y), (x + 1, y)), 0.3)))
    assert {"shorting_items", "clearance"} & {kind for kind, *_ in checked(tmp_path, one, short)}


@pytest.mark.parametrize("name", BOARDS)
def test_kicads_own_files_are_ours(name, tmp_path):
    """The same board written by KiCad: the same copper to a hundredth of a mm, and the same holes."""
    from shapely.geometry import LineString, Point
    from shapely.ops import unary_union

    one = BOARDS[name]()
    ours = board_files.write(own_board.made(one), "Test", 1)
    board, rules = kicad_board.written(one)
    (tmp_path / "board.kicad_pcb").write_text(board, encoding="utf-8")
    (tmp_path / "board.kicad_pro").write_text(rules, encoding="utf-8")
    out = tmp_path / "out"
    out.mkdir()
    for what in (["gerbers", "--layers", "F.Cu,B.Cu", "--no-x2", "--no-netlist"], ["drill", "--excellon-units", "mm"]):
        done = subprocess.run([CLI, "pcb", "export", *what, "--output", f"{out}/", str(tmp_path / "board.kicad_pcb")], capture_output=True, text=True, timeout=120)
        assert done.returncode == 0, done.stdout + done.stderr
    h = one["own_board"]["size"][1]  # KiCad counts down from the upper edge

    def metal(text, up=0.0):
        lines, areas = board_read._gerber(text)
        assert not areas
        return unary_union([(LineString([(a, b + up), (c, d + up)]) if (a, b) != (c, d) else Point(a, b + up)).buffer(wide / 2) for a, b, c, d, wide in lines])

    for theirs, mine in (("F_Cu", "GTL"), ("B_Cu", "GBL")):
        a, b = metal(next(out.glob(f"*{theirs}.*")).read_text(encoding="utf-8"), h), metal(ours[f"board.{mine}"])
        assert a.symmetric_difference(b).area < 0.01 * b.length, theirs
    holes = lambda text, up=0.0: sorted((round(x, 2), round(y + up, 2), wide) for x, y, wide in board_read._drills(text))  # noqa: E731
    assert holes(next(out.glob("*.drl")).read_text(encoding="utf-8"), h) == holes(ours["board.drl"])


@pytest.mark.parametrize("name", BOARDS)
def test_another_reader_sees_the_same(name, tmp_path):
    """gerbonara opens the finished ZIP as a manufacturer's page would, by nothing but the names in it."""
    layers = pytest.importorskip("gerbonara").LayerStack
    from gerbonara.utils import MM

    one = BOARDS[name]()
    (tmp_path / "board.zip").write_bytes(board_files.saved(one, "Test", 1))
    stack = layers.open(tmp_path / "board.zip")
    assert {(side, use) for side, use in stack.graphic_layers} == {("top", "copper"), ("bottom", "copper"), ("top", "mask"), ("bottom", "mask"), ("top", "silk"), ("bottom", "silk"), ("mechanical", "outline")}
    (x0, y0), (x1, y1) = stack.outline.bounding_box(MM)
    assert (round(x1 - x0 - 0.1, 1), round(y1 - y0 - 0.1, 1)) == tuple(one["own_board"]["size"])
    texts = board_files.write(own_board.made(one), "Test", 1)
    [drills] = stack.drill_layers
    assert len(drills.objects) == len(board_read._drills(texts["board.drl"]))
    for side, mine in (("top", "GTL"), ("bottom", "GBL")):
        assert len(stack[side, "copper"].objects) == len(board_read._gerber(texts[f"board.{mine}"])[0])
