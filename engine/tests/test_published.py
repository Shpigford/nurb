"""docs/people/PROTOCOL.md, held to its own test projects: what is taken, what is refused and why, and who wins."""

import base64
import contextlib
import io
import json
import pathlib
import re
import zipfile

import people_site
import pytest

from nurb import db, published, published_plan, published_system, share

DOCS = pathlib.Path(__file__).resolve().parents[2] / "docs" / "people"
FIXTURES = DOCS / "fixtures"
PROJECTS = sorted(folder.name for folder in FIXTURES.iterdir() if folder.is_dir())
CASES = json.loads((FIXTURES / "refused.json").read_text(encoding="utf-8"))
RACES = json.loads((FIXTURES / "races.json").read_text(encoding="utf-8"))


def project(name):
    raw = (FIXTURES / name / "list.json").read_bytes()
    return raw, {one["path"]: (FIXTURES / name / one["path"]).read_bytes() for one in json.loads(raw)["files"]}


def put(into, path, value):
    *way, last = [int(step) if step.isdecimal() else step for step in re.findall(r"[^.\[\]]+", path)]
    for step in way:
        into = into[step]
    into[last] = value


def spoiled(case):
    """One case of refused.json as (list, files). fixtures/README.md says what each word in it does."""
    if "raw" in case:
        return case["raw"].encode(), {}
    raw, files = project(case["of"])
    said = json.loads(raw)
    for path, value in case.get("set", {}).items():
        put(said, path, value)
    for key in case.get("drop", ()):
        del said[key]
    said["files"] = [one for one in said["files"] if one["path"] != case.get("without")]
    while len(said["files"]) < case.get("repeat", 0):
        said["files"].append({**said["files"][4], "path": f"files/more-{len(said['files'])}.stl"})
    new = {}
    for path, body in case.get("put", {}).items():
        if "unpacks_to" in body and path.endswith(".gz"):
            new[path] = published.packed(b" " * body["unpacks_to"])
        elif "unpacks_to" in body:
            out = io.BytesIO()
            with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
                archive.writestr("3D/3dmodel.model", b" " * body["unpacks_to"])
            new[path] = out.getvalue()
        else:
            new[path] = body["text"].encode() if "text" in body else base64.b64decode(body["base64"])
    for path, (at, body) in case.get("bytes", {}).items():
        data = bytearray(files[path])
        at += data.index(b"mdat") + 5 if at < 0 else 0
        data[at : at + len(body) // 2] = bytes.fromhex(body)
        new[path] = bytes(data)
    for part in ("design", "plan"):
        if part in case:
            inner = json.loads(files[f"{part}.json"])
            for path, value in case[part].items():
                put(inner, path, value)
            new[f"{part}.json"] = json.dumps(inner).encode()
    for path, data in new.items():
        one = next(one for one in said["files"] if one["path"] == path)
        one |= {"bytes": len(data), "sha256": published.fingerprint(data)}
    # Escaped, so that half of an emoji can be sent at all.
    return json.dumps(said).encode(), {path: data for path, data in (files | new).items() if any(one["path"] == path for one in said["files"])}


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


@pytest.mark.parametrize("name", PROJECTS)
def test_a_test_project_is_taken_and_opens(name, conn):
    raw, files = project(name)
    read = published.check(raw, files)
    assert not read.ignored and read.mark == published.fingerprint(raw)
    assert published.read(raw).said == read.said
    # Written again from what was read, it says the same, so nothing gets lost on the way.
    said = {key: value for key, value in read.said.items() if key not in ("nurb", "files")}
    again = published.write(said, [({key: value for key, value in one.items() if key not in ("bytes", "sha256")}, files[one["path"]]) for one in read.said["files"]])
    assert published.read(again).said == read.said
    if (read.said.get("system") or {}).get("whole") == published_system.SET:  # its designs are projects of their own, see test_many_designs
        with pytest.raises(share.ShareError, match="many designs"):
            share.land(conn, published.whole(files))
        return
    project_id, part = share.land(conn, published.whole(files))
    assert part in {row["name"] for row in db.parts_of(conn, project_id)}


def test_the_test_projects_have_every_kind_of_file_and_nothing_personal():
    kinds = {one["kind"] for name in PROJECTS for one in json.loads(project(name)[0])["files"]}
    assert set(published.FILES) - kinds == {"wiring"}  # its picture is made by the piece that collects the files
    for path in FIXTURES.rglob("*"):
        if path.is_file():
            assert not re.search(rb"/Users/|/home/|C:\\\\Users", path.read_bytes()), path


@pytest.mark.parametrize("case", CASES, ids=[case["about"] for case in CASES])
def test_what_is_refused_and_why(case):
    raw, files = spoiled(case)
    if case["code"] is None:
        assert list(published.check(raw, files).ignored) == case.get("ignored", [])
        return
    with pytest.raises(published.Refused) as why:
        published.check(raw, files)
    assert why.value.code == case["code"]


def test_a_video_stands_beside_steps_and_the_dark_one_is_as_long():
    raw, files = project("bench")
    said = json.loads(raw)
    published.agree(said, files)
    assert published.film(files["film.mp4"], "film.mp4") == published.film(files["film-dark.mp4"], "film-dark.mp4")
    plan = json.loads(files["plan.json"])
    plan |= {"steps": [], "pictures": {"sheet-1": plan["pictures"]["sheet-1"]}}
    with pytest.raises(published.Refused, match="video"):
        published.agree(said, files | {"plan.json": json.dumps(plan).encode()})


def test_the_video_of_any_system_says_its_size_and_its_colors():
    """What the page made of the parameters that the encoders of a Mac, of Windows and of Linux wrote (`colored` in mp4.ts), and one as an encoder leaves it."""
    said = {
        "2764001fac56240b416e9a80868081": 1, "67640c1fac18d01682dd35010d0607844235": 6,
        "67640c28ac191a80b416e9a80868083c2211a8": 1, "6764001facb405a0b7602d40434050000003001000000303c8f1832a": 1,
    }
    for sps, matrix in said.items():
        assert published._pictures(bytes.fromhex(sps)) == (720, 720, (0, 1, 13, matrix))
    assert published._pictures(bytes.fromhex("67640c20ac18d0088044f2cb3506060607844235")) == (1080, 1080, (0, 6, 6, 6))


def test_every_reason_is_tried_and_written_down():
    told = (DOCS / "PROTOCOL.md").read_text(encoding="utf-8")
    assert {case["code"] for case in CASES} - {None} == set(published.CODES)
    assert not [code for code in published.CODES if f"| `{code}` |" not in told]
    site = pathlib.Path(people_site.__file__).read_text(encoding="utf-8")
    assert not [code for code in re.findall(r'no\(\d+, "(\w+)"', site) if f"`{code}`" not in told]
    assert not [kind for kind in published.FILES if f"`{kind}`" not in told]


def test_a_list_from_a_newer_site_is_still_read():
    """New kinds of files and new ways to make a piece are left out, and a picture the site hid is no fault."""
    said = json.loads(project("hook")[0])
    said["files"] = [one for one in said["files"] if one["kind"] != "picture"] + [{"path": "files/a.step", "kind": "cad", "bytes": 1, "sha256": "0" * 64}]
    said["pieces"][0]["how"] = "cast"
    read = published.read(json.dumps(said).encode())
    assert "cad" not in {one["kind"] for one in read.said["files"]} and "how" not in read.said["pieces"][0]
    assert read.ignored == ("/files/7",)


def test_a_system_from_the_site_without_a_hidden_picture_or_of_a_kind_that_came_later():
    said = json.loads(project("tiles")[0])
    said["files"] = [one for one in said["files"] if one["path"] != "steps/tile.png"]
    first = published.read(json.dumps(said).encode()).said["system"]["first"]
    assert "picture" not in first[1] and first[1]["file"] == "files/tile.3mf" and first[0]["picture"] == "fit-test"
    said["system"]["whole"] = "ceiling"
    read = published.read(json.dumps(said).encode())
    assert "system" not in read.said and read.ignored == ("/system/whole",)


def replaced(value, names):
    if isinstance(value, str):
        return re.sub(r"\{(\w+)\}", lambda found: names[found[1]], value)
    if isinstance(value, dict):
        return {key: replaced(one, names) for key, one in value.items()}
    return [replaced(one, names) for one in value] if isinstance(value, list) else value


def within(wanted, got):
    if isinstance(wanted, dict) and isinstance(got, dict):
        return all(key in got and within(one, got[key]) for key, one in wanted.items())
    if isinstance(wanted, list) and isinstance(got, list):
        return len(wanted) == len(got) and all(map(within, wanted, got))
    return wanted == got or wanted == "https://" and str(got).startswith(wanted)


@pytest.mark.parametrize("race", RACES, ids=[race["race"] for race in RACES])
def test_who_wins(race):
    site = people_site.Site()
    site.person("ann", "laptop", "studio")
    site.person("tom", "friend")
    site.link("oldLink234", "secret")
    names = {}
    for n, step in enumerate(race["steps"]):
        step = replaced(step, names)
        body = step.get("send", b"")
        if name := step.get("list") or step.get("yes_to"):
            body, _ = people_site.listed(FIXTURES, name, **step.get("change", {}))
            if "as" in step:
                said = json.loads(body)
                said["files"] = [one | step["as"].get(one["path"], {}) for one in said["files"]]
                body = json.dumps(said).encode()
            if "yes_to" in step:
                body = {"mark": published.fingerprint(body)}
        if "ask" in step:
            key = f"{'&' if '?' in step['ask'] else '?'}key={step['key']}" if "key" in step else ""
            status, got = site.ask(step["by"], step["ask"] + key, body)
            assert status == step["answer"] and within(step.get("has", {}), got), (n, step, status, got)
            if "keep" in step:
                names[step["keep"]] = got["id"]
            if "keep_picture" in step:
                names[step["keep_picture"]] = got["picture"]
            if "without" in step:
                assert step["without"] not in [one["path"] for one in got["list"]["files"]]
        elif "upload" in step:
            for sha256, data in people_site.listed(FIXTURES, step["upload"])[1].items():
                assert site.ask(step["by"], f"PUT /projects/{step['to']}/files/{sha256}", data)[0] == 200
        elif "photo" in step:
            entry = next(one for one in json.loads(project(step["of"])[0])["files"] if one["path"] == step["photo"])
            assert site.ask(step["by"], f"PUT /builds/{step['to']}/files/{entry['sha256']}", (FIXTURES / step["of"] / step["photo"]).read_bytes())[0] == 200
        elif "my_picture" in step:
            status, got = site.ask(step["by"], "PUT /me/picture", (FIXTURES / step["of"] / step["my_picture"]).read_bytes())
            assert status == step["answer"] and within(step["has"], got), (n, step, status, got)
        elif "file" in step and "by" in step:
            entry = next(one for one in json.loads(project(step["of"])[0])["files"] if one["path"] == step["file"])
            assert site.ask(step["by"], f"GET /files/{step['from']}/{entry['sha256']}")[0] == step["answer"], (n, step)
        elif "same" in step:
            assert (step["same"][0] == step["same"][1]) is step["is"]
        elif step["site"] == "look":
            site.look(step["project"], step["version"], step["came_to"], step.get("reason"), step.get("look"))
        elif step["site"] == "look at build":
            site.look_at_build(step["build"], step["edit"], step["came_to"], step.get("reason"), step.get("look"))
        elif step["site"] == "look at picture":
            site.look_at_picture(step["person"], step["sent"], step["came_to"], step.get("reason"))
        elif step["site"] == "back":
            site.stop(step["person"], "fine")
        elif step["site"] == "desk":
            site.desk(step["project"], step["does"], step.get("reason"))
        elif step["site"] == "hide picture":
            entry = next(one for one in json.loads(project(step["of"])[0])["files"] if one["path"] == step["file"])
            site.hide_picture(step["project"], entry["sha256"])
        elif step["site"] == "stop":
            site.stop(step["person"])
        elif step["site"] == "pause":
            site.open = False
        else:
            assert step["site"] == "a day passes"
            site.a_day_passes()


def test_notes_stay_at_home_and_the_design_builds_the_same():
    source = '''"""For the gap beside Anna's bed."""
from nurb import *  # as always

# Josh measured this on Sunday.
GAP = "# no note"  # 82 mm


@part
def shelf(width=82.0, thick=4.0, draft=False):
    """A shelf for Anna.

    width: how wide, from wall to bed
        and a little more
    nobody: knows this
    """
    "Ask her about the color."
    # 3 mm was too thin
    body = Box(width, 20, thick)  # é, and so on
    return (
        body  # the end
    )


def spare():
    """Never used."""
'''
    out = published.quiet(source)
    assert out == '''from nurb import *

GAP = "# no note"


@part
def shelf(width=82.0, thick=4.0, draft=False):
    """width: how wide, from wall to bed and a little more"""
    body = Box(width, 20, thick)
    return (
        body
    )


def spare():
    pass
'''
    assert published.quiet(out) == out
    card = "# Shelf\n\nFor Anna, 12 Elm Street.\n\n```toml\n[part]\nmin_wall = 1.0 # hers\nmaterial = \"petg\"\nwhy = \"she asked\"\n\n[variants.annas_desk.params]\nwidth = 90.0\n```\n\n## Don't\n"
    design = {"format": 1, "name": "shelf", "source": source, "card_md": card, "measurements": [{"name": "gap", "value": 82.0, "unit": "mm", "how": "Anna held the tape"}]}
    kept = published.without_notes(design)
    assert kept["card_md"] == '```toml\n[part]\nmin_wall = 1.0\nmaterial = "petg"\n```\n'
    assert not re.search("Anna|Josh|Elm|desk", json.dumps(kept).replace("from wall to bed", ""))
    assert design["card_md"] == card
    with pytest.raises(published.Refused) as why:
        published.look("design", "design.json", json.dumps(design).encode())
    assert why.value.code == "notes"
    published.look("design", "design.json", json.dumps(kept).encode())


@pytest.mark.parametrize("note", ['f"private memo"', 'b"private memo"', '"private " + "memo"', '("private", "memo")', "'draft: private memo'"])
def test_a_note_is_one_however_it_is_put(note):
    assert published.quiet(f"def a():\n    {note}\n    return 1\n") == "def a():\n    return 1\n"
    doc = 'from nurb import *\n\n\n@part\ndef a(draft=False):\n    """draft: private memo"""\n    return Box(1, 1, 1)\n'
    assert "memo" not in published.quiet(doc)


def test_code_that_reads_its_own_explanations_is_not_published():
    source = 'import inspect\n\n\ndef spec():\n    """42"""\n    pass\n\n\nwidth = int(inspect.getdoc(spec) or "24")\n'
    with pytest.raises(published.Refused) as why:
        published.quiet(source)
    assert why.value.code == "notes"


def test_every_design_nurb_ships_can_be_published_without_its_notes():
    """And each still builds the same, as far as its code can say: `quiet` compares what is left to run."""
    engine = pathlib.Path(__file__).resolve().parents[1]
    for path in [*(engine / "examples").rglob("*.py"), *(engine / "src/nurb/starter_parts").glob("*.py"), *(engine / "src/nurb/ready").rglob("*.py")]:
        out = published.quiet(path.read_text(encoding="utf-8"))
        assert published.quiet(out) == out, path


def test_a_field_that_comes_later_is_left_out_here_and_no_trouble_to_open(conn):
    design = json.loads(project("riser")[1]["design.json"])
    later = {**design, "mood": "happy", "parts": [{**design["parts"][0], "memo": "call Anna"}]}
    dropped = []
    assert published.known(later, dropped) == design == published.without_notes(later) and sorted(dropped) == ["/mood", "/parts/0/memo"]
    assert share.land(conn, later)[1] == "desk_riser"
    with pytest.raises(published.Refused) as why:
        published.look("design", "design.json", json.dumps(later).encode())
    assert why.value.code == "design" and why.value.where in dropped


def test_what_is_shown_as_a_note_is_what_stays_at_home():
    source = 'from nurb import *\n\n\n@part\ndef a(width=1.0):\n    """width: from side to side"""\n    # one\n    # two\n\n    # three\n    return Box(width, 1, 1)  # four\n'
    assert published._taken(source) == ["# one\n# two", "# three", "# four"]
    assert published._taken(source.replace('"""width', '"""For Anna.\n\n    width')) == ["For Anna.", "# one\n# two", "# three", "# four"]
    for path in (pathlib.Path(__file__).resolve().parents[1] / "src/nurb/starter_parts").glob("*.py"):
        text = path.read_text(encoding="utf-8")
        assert bool(published._taken(text)) >= (published.quiet(text).count("#") < text.count("#")), path


def test_whose_code_it_is_and_its_license_stay():
    theirs = "# START is from Adafruit's driver: MIT license,\n# Copyright (c) 2019 Scott Shawcroft for Adafruit Industries.\n# https://github.com/adafruit/a\n"
    bundle = "# SPDX-FileCopyrightText: 2019 Somebody\n#\n# SPDX-License-Identifier: MIT\n"
    source = f"{bundle}\n# Anna's screen\nimport board  # hers\n\n{theirs}START = b'1'\n\n\ndef a():\n    # Copyright of the license is mine\n    return 1\n"
    out = published.quiet(source)
    assert out == f"{bundle}\nimport board\n\n{theirs}START = b'1'\n\n\ndef a():\n    return 1\n" == published.quiet(out)
    assert published.quiet("# Copyright by Anna\nX = 1\n") == published.quiet("# the license\n\n# (c) Anna\nX = 1\n") == "X = 1\n"


def test_a_plan_from_a_newer_site_is_read_past_what_is_new():
    raw = project("bench")[1]["plan.json"]
    plan = published_plan.check(raw)
    later = json.loads(raw) | {"mood": "happy"}
    later["steps"][0]["memo"] = "new"
    assert published_plan.read(json.dumps(later).encode()) == plan and "mood" not in plan
    with pytest.raises(published.Refused, match="newer nurb"):
        published_plan.read(json.dumps({"nurb": 2}).encode())


def test_what_the_engine_makes_as_a_plan_is_taken():
    """The three with a plan come from `project_files.as_page`: wood, a print and wires, with dark pictures for those."""
    for name, has in (("bench", {"cuts", "steps"}), ("hook", {"prints"}), ("gadget", {"wiring", "prints", "steps"})):
        raw, files = project(name)
        plan = published_plan.check(files["plan.json"])
        assert has <= set(plan) and "buy" not in plan and published_plan.files(plan) == {path for path in files if path.startswith("steps/")}
        assert published.read(raw).said["buy"] or name == "hook"


def test_what_is_shown_as_a_note_is_what_stays_at_home():
    source = 'from nurb import *\n\n\n@part\ndef a(width=1.0):\n    """width: from side to side"""\n    # one\n    # two\n\n    # three\n    return Box(width, 1, 1)  # four\n'
    assert published._taken(source) == ["# one\n# two", "# three", "# four"]
    assert published._taken(source.replace('"""width', '"""For Anna.\n\n    width')) == ["For Anna.", "# one\n# two", "# three", "# four"]
    for path in (pathlib.Path(__file__).resolve().parents[1] / "src/nurb/starter_parts").glob("*.py"):
        text = path.read_text(encoding="utf-8")
        assert bool(published._taken(text)) >= (published.quiet(text).count("#") < text.count("#")), path
