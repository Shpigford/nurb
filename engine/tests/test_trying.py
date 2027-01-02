"""When nurb plays out a job, which sizes it tries and what an agent hears, with a pretend kind that knows its answer at once."""

import json
import threading
import time
import types

import pytest

from nurb import carrying, db, engine_run, job_runs, trying

SOURCE = "from nurb.jobs import *  # a design\nhigh = {high}"


class Kind(types.ModuleType):
    """It works when `right(sizes)` says so. `sag` is a number that is best small."""

    VERSION = 1

    def __init__(self):
        super().__init__("pretend")
        self.right, self.sag, self.asked, self.vary, self.why, self.state, self.late = lambda sizes: True, None, [], {"high": [0.0, 100.0], "wide": [0.0, 50.0]}, None, "cant", lambda sizes: True
        self.runs, self.shows, self.may_say = ("worked", "failed"), "level", "number"

    def cases(self, plan, when):
        return [{}] * {"first": 12, "search": 12, "last": 40}[when]

    def judge(self, plan, cases, first, chosen=None):
        one = lambda outcomes: {"holds": all(out["goals"][0]["ok"] for out in outcomes), "worked": sum(out["goals"][0]["ok"] for out in outcomes), "of": len(outcomes), "wrong": [], "runs": [[self.runs[0], 0]]}  # noqa: E731
        said = {"may_say": self.may_say, "first": one(first), **({"chosen": {**one(chosen), "runs": [[self.runs[chosen is not None and self.may_say == "compare"], 0]]}} if chosen else {})}
        return {**said, "holds": said["chosen" if chosen else "first"]["holds"], "search": self.sag is not None or not said["first"]["holds"]}


@pytest.fixture
def kind(monkeypatch):
    pretend, real = Kind(), job_runs.kind_of

    def answer(request, timeout):
        sizes = {"high": 20.0, "wide": 25.0, **(request["overrides"] or {})}
        pretend.asked.append((request["when"], sizes))
        cases = pretend.cases(None, request["when"])
        cases = [cases[n] for n in request["pick"] if n < len(cases)] if request.get("pick") else cases
        if pretend.why:
            return {"jobs": [{"name": "lands", "goal": "It has to land.", "vary": {}, "state": pretend.state, "why": pretend.why}], "sizes": sizes}
        ok = pretend.right(sizes) and (request["when"] != "last" or pretend.late(sizes))
        goals = [{"kind": "must", "ok": ok, "off": 0 if ok else abs(sizes["high"] - 80) + 1, "name": "lands"}]
        if pretend.sag:
            goals.append({"kind": "least", "ok": True, "off": 0, "number": pretend.sag(sizes), "name": "sag"})
        return {"jobs": [{"name": "lands", "goal": "It has to land.", "kind": "pretend", "version": 1, "vary": pretend.vary, "state": "ran", "plan": {}, "outcomes": [{"goals": goals, **({"show": {pretend.shows: {"at": sizes}}} if request.get("show") else {})} for _ in cases]}], "sizes": sizes}

    monkeypatch.setattr(trying, "OPEN", True)
    monkeypatch.setattr(job_runs, "kind_of", lambda name: pretend if name == "pretend" else real(name))
    monkeypatch.setattr(engine_run, "_on_worker", answer)
    monkeypatch.setattr(trying._Round, "_prints", lambda self, winner: True)
    monkeypatch.setattr(trying.crew, "size", lambda: 0)
    return pretend


@pytest.fixture
def design(tmp_path, monkeypatch):
    """`design(high)` saves and builds it at that size, and gives the connection and the part."""
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    pid = db.create_project(conn, "Ramp")
    made = []

    def save(high, source=SOURCE):
        text = source.format(high=high)
        if not made:
            made.append(db.create_part(conn, pid, "ramp", text))
        else:
            db.add_revision(conn, made[0]["id"] if not isinstance(made[0], str) else made[0], text)
        part = next(one for one in db.parts_of(conn, pid) if one["name"] == "ramp")
        with db.transaction(conn):
            conn.execute("INSERT INTO build_runs (id, revision_id, status, findings, inspect_report, params, stats, glb, started_at, finished_at) VALUES (?, ?, 'ok', '[]', '[]', '[]', '{}', x'00', ?, 'now')",
                         (db.new_id(), part["current_revision_id"], db.now()))
        return conn, part

    yield save
    for now in list(trying._jobs.values()):
        now["stop"].set()
    if trying._worker:
        trying._worker.join(10)
    conn.close()


def done(conn, part, **how):
    said = trying.looked(conn, part, **how)
    if said and said["state"] == "running":
        trying.wait(part["id"])
        said = trying.looked(conn, part)
    return said


def test_an_ordinary_design_is_never_asked_and_neither_is_any_while_this_is_closed(kind, design, monkeypatch):
    conn, part = design(20, "from nurb import *\nhigh = {high}")
    monkeypatch.setattr(trying, "key_of", lambda *_: pytest.fail("looked at for nothing"))
    assert trying.looked(conn, part, search=True) is None
    monkeypatch.setattr(trying, "OPEN", False)
    assert trying.looked(conn, {**dict(part), "source": "nurb.jobs"}, search=True) is None
    assert trying.brief(None) is None and kind.asked == []


def test_one_that_works_is_tested_once_and_never_searched(kind, design):
    said = done(*design(20), search=True)
    assert [when for when, _ in kind.asked] == ["first", "last"]
    assert said["jobs"][0]["judged"]["holds"] and not said["could_search"]
    assert trying.brief(said)["jobs"][0]["holds"] == "yes"


def test_sizes_that_work_are_found_and_the_nearest_of_them_is_taken(kind, design):
    kind.right = lambda sizes: sizes["high"] > 55
    said = done(*design(20), search=True)
    assert 55.5 <= said["better"]["high"] <= 75 and said["better"].get("wide", 25) == pytest.approx(25, abs=12)
    assert said["jobs"][0]["judged"]["first"]["worked"] == 0 and said["jobs"][0]["judged"]["chosen"]["worked"] == 40
    told = trying.brief(said)
    assert told["better_sizes"] == said["better"] and "edit_part_source" in told["next"] and told["jobs"][0]["goal"] == "It has to land."


def test_a_size_that_only_just_works_is_not_taken(kind, design):
    """A printer makes it two tenths larger or smaller."""
    kind.right = lambda sizes: sizes["high"] == 60 or sizes["high"] > 85
    assert done(*design(20), search=True)["better"]["high"] > 85


def test_a_wish_is_looked_for_even_when_everything_works(kind, design):
    kind.sag = lambda sizes: 1 + (sizes["high"] - 70) ** 2 / 1000
    assert done(*design(20), search=True)["better"]["high"] == pytest.approx(70, abs=6)


def test_when_no_size_works_it_says_so_with_the_nearest_miss(kind, design):
    kind.right = lambda sizes: False
    said = done(*design(20), search=True)
    assert "better" not in said and said["searched"] and said["nearest"]["sizes"]["high"] == pytest.approx(80, abs=5)
    assert "change the shape" in trying.brief(said)["next"]
    before = len(kind.asked)
    assert done(*design(20), search=True)["searched"] and len(kind.asked) == before  # the same design again


def test_a_page_that_looks_starts_no_search_and_an_agent_later_does(kind, design):
    kind.right = lambda sizes: sizes["high"] > 55
    conn, part = design(20)
    said = done(conn, part)
    assert said["could_search"] and "better" not in said and {when for when, _ in kind.asked} == {"first"}
    assert "better" in done(conn, part, search=True)


def test_a_changed_design_is_played_anew_and_a_restored_one_has_its_own(kind, design, monkeypatch):
    kind.right = lambda sizes: True
    first = done(*design(20))
    kind.right, kind.vary = lambda sizes: False, {}
    second = done(*design(30))
    assert first["jobs"][0]["judged"]["holds"] and not second["jobs"][0]["judged"]["holds"]
    asked = len(kind.asked)
    assert done(*design(20)) == first and len(kind.asked) == asked
    monkeypatch.setattr(kind, "VERSION", 2, raising=False)
    done(*design(20))
    assert len(kind.asked) > asked  # another kind of playing plays everything again


def test_it_ends_when_the_design_changes_and_says_nothing_of_the_old_one(kind, design, monkeypatch):
    inside, go = threading.Event(), threading.Event()
    before = engine_run._on_worker

    def slow(request, timeout):
        inside.set()
        go.wait(10)
        return before(request, timeout)

    monkeypatch.setattr(engine_run, "_on_worker", slow)
    conn, part = design(20)
    old = trying.key_of(conn, part)
    assert trying.looked(conn, part, search=True)["state"] == "running"
    assert inside.wait(10)
    conn, part = design(30)
    assert trying.looked(conn, part)["state"] == "running"
    go.set()
    trying.wait(part["id"])
    end = time.monotonic() + 10
    while trying._worker and time.monotonic() < end:
        time.sleep(0.01)
    assert not trying._file(old).exists() and trying._file(trying.key_of(conn, part)).exists()


def test_why_a_job_was_not_played_reaches_the_agent(kind, design):
    kind.why = "no piece called 'flap' is on a hinge()"
    told = trying.brief(done(*design(20), search=True))
    assert told["jobs"] == [{"goal": "It has to land.", "state": "not played", "why": kind.why}]
    json.dumps(told)


def test_what_is_far_on_the_safe_side_is_never_played(kind, design):
    kind.why, kind.state = "a book is too light to bend it", "safe"
    said = done(*design(20), search=True)
    assert [when for when, _ in kind.asked] == ["first"] and trying.brief(said)["jobs"] == [{"goal": "It has to land.", "holds": "yes"}]


RAMP = '''from nurb import *
from system import SLOT

@part
def ramp(high=20.0, count=3):
    return Box(40, SLOT, high)
'''
WHOLE = '''from nurb import *
from nurb.jobs import *

@assembly
def toy(turn=0.0):
    return [use("ramp")]
'''


@pytest.fixture
def toy(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    pid = db.create_project(conn, "Toy")
    db.create_part(conn, pid, "system", "SLOT = 12.0  # how wide the way is\n", kind="module")
    db.create_part(conn, pid, "ramp", RAMP)
    db.create_part(conn, pid, "toy", WHOLE)
    part = next(one for one in db.parts_of(conn, pid) if one["name"] == "toy")
    one = trying._Round({"path": str(tmp_path / "x.db"), "part": dict(part), "stop": threading.Event(), "search": True, "stage": "playing", "tried": 0, "first": None})
    with one.folders:
        yield one
    conn.close()


def test_the_sizes_of_an_assembly_are_tried_in_a_copy_of_its_parts_and_shared_files(toy):
    import pathlib

    assert (toy._now("ramp.high", {}), toy._now("system.SLOT", {}), toy._now("turn", {"turn": 0.0})) == (20.0, 12.0, 0.0)
    tried, plain = pathlib.Path(toy._copy((("ramp.high", 44.0), ("system.SLOT", 15.0)))), pathlib.Path(toy._copy())
    assert "high=44.0, count=3" in (tried / "parts/ramp.py").read_text() and "SLOT = 15.0  # how wide" in (tried / "system.py").read_text()
    assert (plain / "parts/ramp.py").read_text() == RAMP
    for name, says in (("ramp.wide", "no size called wide"), ("lid.high", "no part or shared file called lid"), ("system.slot", "no size called slot")):
        with pytest.raises(ValueError, match=says):
            toy._now(name, {})


def test_each_part_that_changed_is_checked_before_a_size_is_offered(toy, monkeypatch):
    """A shared size reaches every part in the assembly, a part's own only that one."""
    looked = []

    def built(root, name, values, *_, **__):
        looked.append(name)
        bad = name == "ramp" and "high=99.0" in open(f"{root}/parts/ramp.py", encoding="utf-8").read()
        return {"glb_bytes": b"x", "findings": [{"rule": "overhang", "severity": "fail"}] if bad else []}

    monkeypatch.setattr(engine_run, "trial_build", built)
    assert toy._prints((("system.SLOT", 15.0),)) and set(looked) == {"toy", "ramp"}
    looked.clear()
    assert toy._prints((("turn", 5.0),)) and set(looked) == {"toy"}
    assert not toy._prints((("ramp.high", 99.0),))


def test_a_size_that_is_not_there_is_said_and_nothing_is_searched(kind, design):
    kind.right, kind.vary = lambda sizes: False, {"lid.high": [1.0, 9.0]}
    told = trying.brief(done(*design(20), search=True))
    assert "no part or shared file called lid" in told["next"] and {when for when, _ in kind.asked} == {"first"}


def test_sizes_that_fall_through_the_long_test_are_named_with_what_they_came_to(kind, design):
    kind.right, kind.late = lambda sizes: sizes["high"] > 55, lambda sizes: False
    said = done(*design(20), search=True)
    assert "better" not in said and said["nearest"]["sizes"]["high"] > 55 and said["nearest"]["jobs"][0]["of"] == 40


def test_a_search_ends_soon_when_nothing_works_anywhere(kind, design):
    kind.right = lambda sizes: False
    assert done(*design(20), search=True)["tried"] < 45


def test_a_design_that_gets_the_sizes_nurb_found_is_known_already_and_any_other_change_is_played(kind, design):
    kind.right = lambda sizes: sizes["high"] > 55
    source = SOURCE + "\n@part\ndef ramp(high={high}, wide=25.0):\n    pass"
    said = done(*design(20.0, source), search=True)
    found = SOURCE + f"  # as nurb found it\n@part\ndef ramp(high={said['better']['high']}, wide={said['better'].get('wide', 25.0)}):\n    pass"
    asked = len(kind.asked)
    now = done(*design(20.0, found.replace("= {high}", "= 20.0", 1)), search=True)
    assert len(kind.asked) == asked and now["now"] == "chosen" and "better" not in now
    told = trying.brief(now)
    assert told["jobs"][0]["this design"]["worked"] == 40 and told["jobs"][0]["before"]["worked"] == 0 and "better_sizes" not in told
    done(*design(20.0, found.replace("pass", "return 1")), search=True)
    assert len(kind.asked) > asked


def test_a_wish_that_a_run_could_not_grant_any_better_is_not_played_and_not_claimed(kind, design):
    kind.why, kind.state = "it bends by nothing", "enough"
    told = trying.brief(done(*design(20), search=True))
    assert told["jobs"] == [{"goal": "It has to land.", "state": "not worth a run", "why": "it bends by nothing"}] and len(kind.asked) == 1


def test_the_runs_of_the_design_as_it_is_can_be_watched_with_how_many_went_that_way(kind, design):
    conn, part = design(20)
    done(conn, part)
    (one,) = trying.watched(conn, part)
    key = one["url"].split("/")[-3]
    told = trying.film(conn, part, key, one["job"], one["which"])
    assert (told["which"], told["count"], told["water"]["at"]["high"]) == ("worked", 40, 20.0)
    assert trying.film(conn, part, key, "lands", "failed") is None and trying.film(conn, part, "old", "lands", "worked") is None


def test_what_only_compares_shows_the_first_design_and_the_chosen_one_before_and_after_the_sizes_are_in(kind, design):
    kind.runs, kind.may_say, kind.shows = ("first", "chosen"), "compare", "corners"
    kind.sag = lambda sizes: 1 + (sizes["high"] - 70) ** 2 / 1000
    source = SOURCE + "\n@part\ndef ramp(high={high}, wide=25.0):\n    pass"
    conn, part = design(20.0, source)
    better = done(conn, part, search=True)["better"]

    def seen(conn, part):
        return {one["which"]: trying.film(conn, part, one["url"].split("/")[-3], one["job"], one["which"])["bent"]["at"].get("high") for one in trying.watched(conn, part)}

    assert seen(conn, part) == {"first": 20.0, "chosen": better["high"]}
    conn, part = design(20.0, source.replace("(high={high}, wide=25.0)", f"(high={better['high']}, wide={better.get('wide', 25.0)})"))
    assert done(conn, part)["now"] == "chosen"
    # The pretend worker knows only what it is asked, and the design's own sizes aren't named.
    assert seen(conn, part) == {"chosen": 20.0, "first": 20.0} and kind.asked[-1][1]["high"] == 20.0


def test_the_first_handful_is_there_while_nurb_still_looks_for_better_sizes(kind, design, monkeypatch):
    kind.right = lambda sizes: sizes["high"] > 55
    go, before = threading.Event(), engine_run._on_worker

    def slow(request, timeout):
        if request.get("few"):
            go.wait(10)
        return before(request, timeout)

    monkeypatch.setattr(engine_run, "_on_worker", slow)
    conn, part = design(20)
    trying.looked(conn, part, search=True)
    end = time.monotonic() + 10
    while not trying.watched(conn, part) and time.monotonic() < end:
        time.sleep(0.01)
    told = trying.brief(trying.looked(conn, part))
    assert told["state"] == "running" and told["this design"][0]["worked"] == 0 and [one["which"] for one in trying.watched(conn, part)] == ["worked"]
    go.set()
    trying.wait(part["id"])
    assert "better" in trying.looked(conn, part)


@pytest.mark.parametrize("many, looks", [(8, 1), (200, 2)])
def test_the_long_test_has_every_case_once_and_builds_no_size_again_for_nothing(kind, design, monkeypatch, many, looks):
    monkeypatch.setattr(kind, "cases", lambda plan, when: [{}] * {"first": 12, "search": 12, "last": many}[when], raising=False)
    kind.right = lambda sizes: sizes["high"] > 55
    said = done(*design(20), search=True)
    assert said["jobs"][0]["judged"]["chosen"]["of"] == many
    winner = {"high": 20.0, "wide": 25.0, **said["better"]}
    assert [sizes for when, sizes in kind.asked if when == "last"].count(winner) == looks


class Weights:
    """A job of weight, where the design bends less the larger `high` is, and takes as much plastic as both sizes together say."""

    def __init__(self, design, monkeypatch, gains, light=False):
        plan = {"loads": [{"what": "the bag", "force": [0, 0, -50], "place": []}], "held": [], "least": "sag", "no_more": ["plastic"]}

        def answer(request, timeout):
            sizes = {"high": 20.0, "wide": 25.0, **(request["overrides"] or {})}
            plastic = sizes["high"] + sizes["wide"]
            sag = 1 / sizes["high"] if gains else 1.0
            goals = [{"name": "sag", "kind": "least", "ok": True, "off": 0.0, "number": sag, "at": [1, 2, 3]}, {"name": "plastic", "kind": "no_more", "ok": True, "off": 0.0, "number": plastic}]
            outcomes = [{"goals": goals, "bows": [50.0]} for _ in carrying.cases(plan, request["when"])]
            outcomes = [outcomes[n] for n in request["pick"] if n < len(outcomes)] if request.get("pick") else outcomes
            job = {"name": "holds", "goal": "It bends little.", "kind": "carrying", "version": 1, "vary": {"high": [10, 40], "wide": [5, 40]}, "state": "ran", "plan": plan, "outcomes": outcomes}
            key = {**job, "name": "key", "goal": "A key hangs there too.", "why": "it hardly bends", "settled": True}
            if not request["overrides"]:
                key = {k: v for k, v in key.items() if k not in ("outcomes", "settled")} | {"state": "enough"}
            return {"jobs": [job, key] if light else [job], "sizes": sizes}

        monkeypatch.setattr(engine_run, "_on_worker", answer)
        self.told = trying.brief(done(*design(20), search=True))


def test_what_takes_all_the_plastic_it_may_still_stands(kind, design, monkeypatch):
    """A little larger it would take a little more, which is no fault of a size."""
    told = Weights(design, monkeypatch, True).told
    better = {"high": 20, "wide": 25, **told["better_sizes"]}
    assert better["high"] > 30 and better["high"] + better["wide"] <= 45 * 1.011
    assert told["jobs"][0]["with the better sizes"]["say"]


def test_when_nothing_is_better_nobody_is_told_that_it_does_not_work(kind, design, monkeypatch):
    told = Weights(design, monkeypatch, False).told
    assert "better_sizes" not in told and "holds" not in told["jobs"][0]
    assert "leave it" in told["next"] and "doesn't work" not in json.dumps(told)


def test_a_second_job_that_was_never_worth_a_run_holds_up_nothing(kind, design, monkeypatch):
    told = Weights(design, monkeypatch, True, light=True).told
    assert told["better_sizes"]["high"] > 30 and told["jobs"][0]["holds"] == "yes"
    assert told["jobs"][1] == {"goal": "A key hangs there too.", "state": "not worth a run", "why": "it hardly bends"}
