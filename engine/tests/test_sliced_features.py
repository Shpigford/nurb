"""Path probes for Bambu's A1 0.4 mm profile. They cannot prove physical fit or strength."""

import re

import pytest
from build123d import Box, Pos, export_stl

from nurb import slicing, stand

pytestmark = [
    pytest.mark.parametrize("installed_slicer", [{"search": ("BambuStudio",)}], indirect=True),
    pytest.mark.parametrize("mode", ["classic", "arachne"]),
]


def paths(layer):
    """Only the XY moves used on these coupons, in Bambu's relative extrusion mode."""
    feature = width = previous = None
    for line in layer.splitlines():
        if line.startswith("; FEATURE: "):
            feature = line[11:]
        if line.startswith("; LINE_WIDTH: "):
            width = float(line.split()[-1])
        if match := re.match(r"G[01] X([\d.-]+) Y([\d.-]+)(.*)", line):
            point = float(match[1]), float(match[2])
            amount = re.search(r" E([.\d]+)", match[3])
            if previous and amount and float(amount[1]) > 0:
                yield *previous, *point, feature, width
            previous = point


def sliced(folder, exe, mode, shape, tuned=True):
    machine = slicing.machine(slicing.vendors(exe), "Bambu Lab A1")
    model, target = folder / "sample.stl", folder / "sample.gcode"
    export_stl(shape, str(model))
    settings = slicing.tuned(shape)[0] if tuned else {}
    slicing.run(model, target, machine, *slicing.profiles_for(machine), exe=exe,
                settings={**settings, "wall_generator": mode}, timeout=60)
    layers = target.read_text().split("; Z_HEIGHT: ")[1:]
    return {float(layer.split()[0]): list(paths(layer)) for layer in layers}


def across(layer, x, outer=False):
    # Stock placement centers the part at (128, 128). Count the long strokes.
    return [width for a, b, c, d, feature, width in layer
            if abs(a - c) < 0.01 and abs(c - x) < 1 and (b - 128) * (d - 128) < 0
            and (not outer or feature == "Outer wall")]


def test_raised_strips(installed_slicer, tmp_path, mode):
    part = Box(66, 20, 2)
    widths = [.15, .2, .25, .3, .35, .4, .45, .5, .6, .8, 1]
    for i, w in enumerate(widths):
        part += Pos(6 * (i - 5), 0, 2) * Box(w, 14, 2)
    layers = sliced(tmp_path, installed_slicer, mode, part, tuned=False)
    for step in range(11, 21):
        layer = layers[step / 5]
        assert not across(layer, 101)  # empty space between strips
        for i, w in enumerate(widths):
            lines = across(layer, 98 + 6 * i)
            assert bool(lines) == (mode == "arachne" or w >= .4)
            if mode == "arachne" and w < .4:
                assert len(lines) == 1 and lines[0] > w


def test_through_slots(installed_slicer, tmp_path, mode):
    part = Box(66, 20, 4)
    for i, w in enumerate([.05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .6]):
        part -= Pos(6 * (i - 5), 0, 0) * Box(w, 14, 6)
    layers = sliced(tmp_path, installed_slicer, mode, part)
    for step in range(1, 21):
        layer = layers[step / 5]
        assert [len(across(layer, 98 + 6 * i, outer=True)) for i in range(11)] == [0] + [2] * 10


def test_each_breakaway_tine_crosses_the_gap(installed_slicer, tmp_path, mode):
    layers = sliced(tmp_path, installed_slicer, mode, stand(Box(4, 30, 80)))
    for x, z in [(105.49, 3.2), (109.09, 6.8), (115.57, 13.2), (127.24, 25)]:
        for y in (113.5, 142.5):
            def crosses(height):
                return any(abs(b - y) < .1 and abs(d - y) < .1 and min(a, c) <= x <= max(a, c)
                           for a, b, c, d, _, _ in layers[height])

            assert crosses(z), (x, y, z)
            assert not crosses(round(z + .4, 1)), (x, y, z)
