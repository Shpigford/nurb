"""A measurement that is missing has to fail loudly.

The whole point of the file is that an invented dimension produces a part that builds,
checks clean and prints, so nothing downstream catches it. Every test here is about a
refusal to guess.
"""

import pathlib

import pytest

from nurb.measurements import MeasurementError, load, measured

REAL = pathlib.Path(__file__).parents[1] / "examples" / "notch"


def write(tmp_path, body):
    (tmp_path / "measurements.toml").write_text(body)
    return tmp_path


def test_a_value_is_read(tmp_path):
    root = write(tmp_path, '[shelf_depth]\nvalue = 340\nunit = "mm"\nhow = "tape measure"\n')
    assert measured("shelf_depth", start=root) == 340


def test_found_from_a_subdirectory(tmp_path):
    root = write(tmp_path, '[pitch]\nvalue = 25.16\nhow = "calipers"\n')
    deep = root / "parts"
    deep.mkdir()
    assert measured("pitch", start=deep) == 25.16


def test_an_unknown_name_says_what_is_on_file(tmp_path):
    root = write(tmp_path, '[pitch]\nvalue = 25.16\nhow = "calipers"\n')
    with pytest.raises(MeasurementError, match="pitch"):
        measured("burrito_width", start=root)


def test_no_file_at_all_says_how_to_start_one(tmp_path):
    with pytest.raises(MeasurementError, match="measurements.toml"):
        measured("anything", start=tmp_path)


def test_a_value_without_provenance_is_a_guess(tmp_path):
    root = write(tmp_path, "[pitch]\nvalue = 25.16\n")
    with pytest.raises(MeasurementError, match="how it was measured"):
        measured("pitch", start=root)


def test_the_wrong_unit_is_an_error_not_a_conversion(tmp_path):
    root = write(tmp_path, '[pitch]\nvalue = 1.0\nunit = "in"\nhow = "ruler"\n')
    with pytest.raises(MeasurementError, match="mm"):
        measured("pitch", start=root)


def test_no_file_means_nothing_measured_rather_than_an_error(tmp_path):
    assert load(start=tmp_path) == {}


def test_the_search_does_not_leave_the_project(tmp_path):
    """An ancestor's measurements are not this project's.

    Without the stop at the project root the walk runs to the filesystem root and can
    answer with a file from somewhere else entirely, which is a wrong dimension that looks
    right: exactly what this module exists to prevent.
    """
    write(tmp_path, '[pitch]\nvalue = 99.0\nhow = "somebody else\'s wall"\n')
    project = tmp_path / "project"
    (project / "parts").mkdir(parents=True)
    with pytest.raises(MeasurementError, match="no measurements.toml"):
        measured("pitch", start=project / "parts")


def test_broken_toml_says_which_file(tmp_path):
    root = write(tmp_path, "[pitch\nvalue = 1\n")
    with pytest.raises(MeasurementError, match="measurements.toml"):
        measured("pitch", start=root)


def test_the_real_measurements_carry_provenance():
    """Every value in the worked example says where it came from."""
    book = load(start=REAL)
    assert book, "examples/notch should have measurements"
    for name, entry in book.items():
        assert entry.get("how"), f"{name} has no provenance"
        assert entry.get("unit", "mm") == "mm", name


def test_the_bracket_pitch_is_what_the_library_was_built_on():
    assert measured("bracket_pitch", start=REAL) == 25.16


def _stepped(tmp_path, body, value=0.2):
    from nurb import builder

    write(tmp_path, f'[slot_fit]\nvalue = {value}\nhow = "snug, fit table"\nprovisional = true\n[gap]\nvalue = 0.3\nhow = "x"\n')
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "slot_fit_test.py"
    path.write_text(f"from nurb import *\n\n@part\ndef slot_fit_test():\n{body}\n")
    return builder.build(path)[0]


def test_fit_steps_bracket_the_start_and_ride_on_the_build(tmp_path):
    shape = _stepped(tmp_path, '    return Part() + [Pos(i * 12, 0, 0) * Box(10, 10, 1 + c) for i, c in enumerate(fit_steps("slot_fit"))]', 0.3)
    assert shape._nurb_fit_steps == {"slot_fit": [0.1, 0.2, 0.3, 0.4, 0.5]}


def test_fit_steps_never_go_under_a_tenth(tmp_path):
    shape = _stepped(tmp_path, '    return Box(1, 1, 1 + sum(fit_steps("slot_fit", by=0.05, count=4)))', 0.1)
    assert shape._nurb_fit_steps == {"slot_fit": [0.1, 0.15, 0.2, 0.25]}


def test_one_fit_test_steps_one_measurement(tmp_path):
    with pytest.raises(MeasurementError, match="make a second fit test for 'gap'"):
        _stepped(tmp_path, '    fit_steps("slot_fit")\n    fit_steps("gap")\n    return Box(1, 1, 1)')


def test_fit_steps_at_the_top_of_the_file_are_recorded_too(tmp_path):
    from nurb import builder

    write(tmp_path, '[slot_fit]\nvalue = 0.2\nhow = "snug"\nprovisional = true\n')
    (tmp_path / "parts").mkdir()
    path = tmp_path / "parts" / "slot_fit_test.py"
    path.write_text('from nurb import *\n\nSTEPS = fit_steps("slot_fit")\n\n@part\ndef slot_fit_test():\n    return Box(1, 1, 1 + sum(STEPS))\n')
    assert builder.build(path)[0]._nurb_fit_steps == {"slot_fit": [0.1, 0.2, 0.3, 0.4, 0.5]}
