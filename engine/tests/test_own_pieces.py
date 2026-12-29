"""What nurb wrote itself counts as its own in a project from nurb.app too, where publishing took the comments out."""

import pathlib

import pytest

from nurb import going_online, moving, own_pieces, published

READY = pathlib.Path(own_pieces.__file__).parent / "ready"
OWN = {"online": going_online.PIECES, "wheels": moving.PIECES, "look": moving.LOOKS}


@pytest.mark.parametrize("name", OWN)
def test_it_survives_publishing_and_no_change(name):
    source = (READY / name / f"{name}.py").read_text(encoding="utf-8")
    assert published.quiet(source) != source
    assert own_pieces.mark(source) in OWN[name] and own_pieces.mark(published.quiet(source)) in OWN[name]
    assert own_pieces.mark(source + "\nWAIT = 1\n") not in OWN[name] and own_pieces.mark("def broken(") is None


def test_every_ready_piece_can_be_taken_again_in_a_project_from_nurb_app():
    for path in READY.rglob("*.py"):
        source = path.read_text(encoding="utf-8")
        assert own_pieces.same(source, published.quiet(source)), path.name
