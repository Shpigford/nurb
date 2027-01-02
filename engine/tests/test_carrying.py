"""What a job of weight comes to: two designs in the same cases, and only what is true in all of them."""

import base64

import numpy as np
import pytest

manifold3d = pytest.importorskip("manifold3d")

from nurb import carrying  # noqa: E402


def box(low, high):
    sides = np.eye(3).tolist()
    return [[*[-x for x in sides[k]], -low[k]] for k in range(3)] + [[*sides[k], high[k]] for k in range(3)]


def shape(solid, cells=130, up=(0, 0, 1)):
    mesh = solid.to_mesh64()
    return carrying.Shape(np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts), up, cells)


def arm(root, tip, wide=20):
    """An arm 80 mm long that is thick at one end and thin at the other, with its top level."""
    return manifold3d.CrossSection([[(0, 0), (0, -root), (80, -tip), (80, 0)]]).extrude(wide).rotate((90, 0, 0)).translate((0, wide, 0))


def plan(newtons=30.0, **said):
    bag = {"what": "the bag", "kg": newtons / 9.81, "way": None, "place": box((60, 0, -1), (80, 20, 1))}
    return carrying.plain({"loads": [bag], "held": [{"how": "clamped", "place": box((-1, -1, -50), (0, 21, 1))}], "least": "sag", "no_more": ["pull", "plastic"], "down": [0, 0, -1]} | said)


def ran(solid, when="search", fine=False, **said):
    job = plan(**said)
    return carrying.run(shape(solid), job, carrying.cases(job, when), fine)


def test_the_same_plastic_where_it_bends_most_is_better_in_every_case():
    job, first, chosen = plan(), ran(arm(8, 8), "last"), ran(arm(11, 5), "last")
    judged = carrying.judge(job, carrying.cases(job, "last"), first, chosen)
    assert judged["holds"] is True and judged["may_say"] == "compare"
    assert judged["chosen"]["say"] == ["bends about two thirds as much", "its plastic is pulled about two thirds as much"]
    assert not any(character.isdigit() for character in "".join(judged["chosen"]["say"]))
    first_at, chosen_at = judged["first"]["pulled_most_at"], judged["chosen"]["pulled_most_at"]
    assert judged["first"]["wrong"] == judged["chosen"]["wrong"] == []
    assert first_at[0] < 15 and chosen_at[2] > -1


def test_what_bends_less_only_with_more_plastic_or_hardly_less_is_no_better():
    job = plan()
    cases = carrying.cases(job, "search")
    first = ran(arm(8, 8))
    assert carrying.judge(job, cases, first, ran(arm(12, 12)))["holds"] is False
    assert carrying.judge(job, cases, first, ran(arm(8.3, 7.7)))["holds"] is False
    alone = carrying.judge(job, cases, first)
    assert alone["holds"] is None and alone["search"] and "chosen" not in alone


def test_one_case_that_says_something_else_is_enough_to_say_nothing():
    job, first, chosen = plan(), ran(arm(8, 8), "last"), ran(arm(11, 5), "last")
    chosen[7]["goals"][0]["number"] = first[7]["goals"][0]["number"]
    judged = carrying.judge(job, carrying.cases(job, "last"), first, chosen)
    assert judged["holds"] is False and "say" not in judged["chosen"]


def test_what_hardly_bends_is_left_alone_and_what_bends_too_far_is_not_worked_out():
    thick = shape(arm(8, 8))
    assert carrying.worth(plan(0.5), thick)["state"] == "enough"
    assert carrying.worth(plan(30.0), thick)["state"] == "run"
    assert carrying.worth(plan(900.0), thick)["state"] == "cant"


def test_its_own_checks_find_nothing_wrong_and_name_what_is():
    assert carrying.known(shape(arm(8, 8)), plan()) is None
    with pytest.raises(ValueError, match="no surface in the place where the bag sits"):
        nowhere = {"what": "the bag", "kg": 0.5, "way": None, "place": box((200, 0, 0), (210, 9, 9))}
        carrying.known(shape(arm(8, 8)), plan(loads=[nowhere]))
    with pytest.raises(ValueError, match="within 4.5 mm of the screw"):
        carrying.known(shape(arm(8, 8)), plan(held=[{"how": "screw", "at": [40, 10, 60], "head": 9}]))
    with pytest.raises(ValueError, match="comes off what it rests on"):
        carrying.known(shape(arm(8, 8)), plan(held=[{"how": "wall", "place": box((-1, -1, -50), (0.1, 21, 1))}]))
    with pytest.raises(ValueError, match="least="):
        plan(least="strength")


def test_a_thin_leg_that_bows_out_is_out():
    top = manifold3d.Manifold.cube((60, 30, 3)).translate((0, 0, 90))
    job = plan(loads=[{"what": "the pot", "kg": 2.5, "way": None, "place": box((0, 0, 92), (60, 30, 94))}], held=[{"how": "table", "place": box((-1, -1, -1), (61, 31, 0.1))}])
    outcomes = []
    for thick in (1.0, 5.0):
        foot = manifold3d.Manifold.cube((60, 30, 3)) + manifold3d.Manifold.cube((60, thick, 90)).translate((0, 15 - thick / 2, 1))
        outcomes.append(carrying.run(shape(foot + top), job, carrying.cases(job, "search"), False))
    thin, sturdy = outcomes
    assert "bows out" in thin[0]["out"] and "out" not in sturdy[0]
    assert carrying.judge(job, carrying.cases(job, "search"), sturdy, thin)["holds"] is False
    alone = carrying.judge(job, carrying.cases(job, "search"), thin)
    assert alone["holds"] is False and "bows out" in alone["first"]["wrong"][0]["why"]


def test_somebody_who_pushes_a_stand_does_it_with_the_pot_on_it():
    stand = manifold3d.Manifold.cube((60, 60, 100))
    pot = {"what": "the pot", "kg": 4, "way": None, "place": box((0, 0, 99), (60, 60, 101))}
    push = {"what": "a push", "kg": 0.5, "way": [1, 0, 0], "place": box((0, 0, 99), (60, 60, 101))}
    held = [{"how": "table", "place": box((-1, -1, -1), (61, 61, 0.1))}]
    assert carrying.known(shape(stand), plan(loads=[pot, push], held=held)) is None
    with pytest.raises(ValueError, match="tips over"):
        carrying.known(shape(stand), plan(loads=[{**push, "kg": 5}], held=held))


def test_each_load_counts_by_itself_and_a_stopped_run_says_nothing():
    down, side = ({"what": what, "kg": kg, "way": way, "place": box((60, -1, -9), (81, 21, 1))} for what, kg, way in (("the bag", 2, None), ("a pull", 1.5, [0, 3, 0])))
    job = plan(loads=[down, side])
    outcome, = carrying.run(shape(arm(8, 8)), job, carrying.cases(job, "search"), False)
    assert [(goal["name"], goal.get("load")) for goal in outcome["goals"]] == [("sag", 0), ("sag", 1), ("pull", 0), ("pull", 1), ("plastic", None), ("plastic", None)]
    assert outcome["goals"][0]["number"] > outcome["goals"][1]["number"] > 0
    assert carrying.run(shape(arm(8, 8)), job, carrying.cases(job, "last"), False, stop=lambda: True) is None


def test_it_can_be_drawn_bent():
    job = plan()
    outcome, = carrying.run(shape(arm(8, 8)), job, carrying.cases(job, "search"), False, show=True)
    drawn = outcome["show"]["corners"]
    points, faces, shift, pull = (np.frombuffer(base64.b64decode(one), kind) for one, kind in (
        (drawn["points"], np.float32), (drawn["faces"], np.uint32), (drawn["loads"][0]["shift"], np.float32), (drawn["loads"][0]["pull"], np.float32)))
    points, shift, faces = points.reshape(-1, 3), shift.reshape(-1, 3), faces.reshape(-1, 3)
    assert len(points) == len(shift) == len(pull) and faces.max() == len(points) - 1
    tip, root = points[:, 0] > 79.9, points[:, 0] < 0.1
    assert shift[tip, 2].max() < -outcome["goals"][0]["number"] and abs(shift[root]).max() < 0.1
    over, under = (pull[(abs(points[:, 0] - 20) < 8) & (abs(points[:, 2] - z) < 0.01)].mean() for z in (0, -8))
    assert over > 5 * under and np.isfinite(pull).all()
    corners = points[faces]
    assert abs(np.einsum("ij,ij->i", corners[:, 0], np.cross(corners[:, 1], corners[:, 2])).sum() / 6) == pytest.approx(80 * 20 * 8, rel=1e-3)


@pytest.mark.parametrize("low,high,words", [
    (0.44, 0.49, "about half as much"), (0.3, 0.36, "about a third as much"), (0.34, 0.6, "at most two thirds as much"), (0.2, 0.5, "at most half as much"), (0.5, 0.84, "a little less"),
])
def test_a_range_in_everyday_words(low, high, words):
    assert carrying._said(low, high) == words
