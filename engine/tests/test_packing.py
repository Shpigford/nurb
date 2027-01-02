"""A design packed as a published project, what the person is shown of it first, and the way to the pretend site and back."""

import base64
import contextlib
import dataclasses
import io
import json
import pathlib
import re
import threading
import types

import numpy as np
import people_site
import pytest
from PIL import Image
from test_sync import both_ways, computers, folder, pair  # noqa: F401  -- two computers with one library

from nurb import db, document, engine_run, owned, packing, project_files, published, published_plan, share, starters
from nurb import folder as importing

ENGINE = pathlib.Path(__file__).resolve().parents[1]
HOST = "https://people.test"
SAID = {"title": "Coat hook", "license": "CC-BY-4.0"}
HOOK = '''from nurb import *

# Anna's hall, call 555 010 2030
@part
def coat_hook(width=24.0, height=70.0):
    """For Anna.

    width: from side to side
    """
    return Box(width, 8, height) + Pos(0, 20, -31) * Box(width, 40, 8)  # she likes it wide
'''


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect()) as conn:
        yield conn


def built(conn, part_id):
    run, told = engine_run.run_build(conn, part_id)
    assert told["error"] is None, told["error"]
    return conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone(), conn.execute("SELECT * FROM build_runs WHERE id = ?", (run,)).fetchone()


def hook(conn, source=HOOK, card=None):
    return built(conn, db.create_part(conn, db.create_project(conn, "Hook"), "coat_hook", source, card_md=card))


def packed(conn, part, run, said=SAID, **more):
    """(what the site gets, what the person is shown)"""
    gathered = packing.gather(conn, part, run)
    out = packing.pack(gathered, said, app="1.49.0", **more)
    # What the site does with it first.
    assert published.check(out.raw, out.files).mark == out.mark and not published.check(out.raw, out.files).ignored
    return out, gathered.told()


def test_a_print_is_packed_with_its_notes_left_at_home(conn):
    card = "# coat_hook\n\n## Design notes\n\n- Anna measured the coat.\n\n```toml\n[part]\nmin_wall = 1.0\n\n[variants.annas_desk.params]\nwidth = 30.0\n```\n"
    out, told = packed(conn, *hook(conn, card=card), {**SAID, "about": "Holds a coat.", "built": True})
    said = published.read(out.raw).said
    assert (said["kind"], said["built"], said["tools"], told["lost"], told["fixed"], told["asks"]) == ("whole", True, ["3D printer"], [], None, [])
    assert said["pieces"] == [{"name": "Coat hook", "how": "print", "count": 1}]
    assert [one["path"] for one in said["files"]] == ["design.json", "view.glb", "picture.png", "social.png", "files/print.3mf", "files/coat-hook.stl", "plan.json", "steps/print-1.png"]
    assert {(one["what"], one["where"]) for one in told["notes"]} == {("comment", "coat_hook"), ("card", "coat_hook"), ("sizes", "coat_hook")}
    assert "# Anna's hall, call 555 010 2030" in [one["text"] for one in told["notes"]]
    # The line about the width goes along, so it isn't called a note.
    assert "For Anna." in [one["text"] for one in told["notes"]] and not any("side to side" in one["text"] for one in told["notes"])
    assert next(one["text"] for one in told["notes"] if one["what"] == "sizes") == "annas desk"
    # Nothing of hers is in the design, so there is nothing in it to ask about.
    assert b"Anna" not in out.files["design.json"] and b"annas" not in out.files["design.json"] and "Anna" not in json.dumps(told["design"])
    assert told["exposed"] == []
    # And it opens as the same shape.
    project, name = share.land(conn, json.loads(out.files["design.json"]))
    _, run = built(conn, next(row["id"] for row in db.parts_of(conn, project) if row["name"] == name))
    assert json.loads(run["stats"])["bbox"] == said["size_mm"]


def test_a_stool_has_its_pieces_and_what_to_buy(conn):
    owned.add(tools=[{"name": "Circular saw", "blade": "1/8 in"}], materials=[{"name": "3/4 in plywood", "sheet": "4 x 8 ft", "thickness": "0.719 in"}])
    project = db.create_project(conn, "Stool", folder=True)
    for part, title, source in [*starters.placed("step_stool"), ("step_stool", "Step stool", starters.source("step_stool"))]:
        last = db.create_part(conn, project, part, source)
        conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, last))
    part, run = built(conn, last)
    out, _ = packed(conn, part, run, {**SAID, "title": "Step stool"})
    # Made again they are the same files, and none of them says when it was made.
    assert {entry["path"]: data for entry, data in packing.gather(conn, part, run).entries}.items() <= out.files.items()
    assert not any(re.search(rb"\(D:20(?!0001)", data) for path, data in out.files.items() if path.endswith(".pdf"))
    said = published.read(out.raw).said
    assert said["tools"][:2] == ["Saw", "3D printer"] and "Circular saw" not in said["tools"], "what it takes, and not what the person has"
    by = {piece["name"]: piece for piece in said["pieces"]}
    assert by["Side"]["count"] == 2 and by["Side"]["how"] == "sheet" and by["Side"]["thick"] and len(by["Side"]["size"]) == 2
    assert next(piece for piece in said["pieces"] if piece["how"] == "print")["count"] == 4
    assert any("wood screw" in row["name"].lower() for row in said["buy"])
    kinds = {one["kind"] for one in said["files"]}
    assert {"cut-list", "steps", "shopping", "3mf", "stl"} <= kinds


def test_leather_is_published_with_its_pattern_and_opens_again(conn):
    owned.add(tools=[{"name": "Glowforge Pro"}, {"name": "Cricut Maker 3"}])
    source = (ENGINE / "examples/leather/parts/knife_sheath.py").read_text(encoding="utf-8")
    out, told = packed(conn, *built(conn, db.create_part(conn, db.create_project(conn, "Sheath"), "knife_sheath", source)), {**SAID, "title": "Knife sheath"})
    said, design = published.read(out.raw).said, json.loads(out.files["design.json"])
    assert design["format"] == share.LEATHER and told["lost"] == []
    pieces = {piece["name"]: piece for piece in said["pieces"]}
    assert pieces.keys() == {"Sheath", "Welt"} and all(piece["how"] == "leather" and piece["thick"] and len(piece["size"]) == 2 for piece in pieces.values())
    # Flat, and not as wide as it is once it's folded.
    assert max(pieces["Sheath"]["size"]) == pytest.approx(126, abs=0.1) and min(pieces["Sheath"]["size"]) > 2 * 39
    made = {(one["kind"], one.get("paper"), tuple(one.get("for", ()))) for one in said["files"]}
    both = ("Sheath", "Welt")
    assert {("true-size", "letter", both), ("true-size", "a4", both), ("dxf", None, ("Sheath",)), ("dxf", None, ("Welt",))} <= made
    assert {path.split("-")[0] for path in out.files if path.endswith(".svg")} == {"files/laser"}, "the leather is too thick for the Cricut, and nothing is missing without it"
    # The steps are for somebody with a knife and a printer, whoever published it, and nobody is told to have a laser.
    plan = json.loads(out.files["plan.json"])
    assert "cuts" not in plan, "the page takes the pieces from the list"
    first = plan["steps"][0]
    assert first["title"] == "Cut out the sheath and the welt with the paper pattern" and first["say"].endswith("With a laser, use the laser file, smooth side down, and skip the next step.")
    assert [row["name"] for row in plan["need"]] == ["Sharp knife", "Cutting mat", "Metal ruler", "Awl or stitching chisels", "Mallet", "Board to hit on", "Fine sandpaper", "Edge slicker or smooth wooden dowel"]
    assert plan["steps"][1]["title"].startswith("Make the holes") and "laser" not in json.dumps(plan["steps"][1:]) and "laser" not in json.dumps([plan["need"], said.get("tools")]).lower()
    project, name = share.land(conn, published.whole(out.files))
    again, run = built(conn, db.parts_of(conn, project)[0]["id"])
    assert name == "knife_sheath" and json.loads(run["stats"])["bbox"] == said["size_mm"]


def test_thin_leather_gets_a_file_for_a_cutting_machine_too(conn):
    owned.add(tools=[{"name": "Cricut Maker 3"}])
    source = (ENGINE / "examples/leather/parts/key_fob.py").read_text(encoding="utf-8")
    design = project_files.read(conn, *built(conn, db.create_part(conn, db.create_project(conn, "Fob"), "key_fob", source)))
    files, lost = project_files.make(design)
    (cut,) = [one for one in files if one.kind == "svg"]
    assert lost == [] and cut.note.startswith("It has no stitching holes: punch those through the paper pattern.")
    # Without a laser file, nothing online speaks of a laser.
    assert "laser" not in json.dumps([step["text"] + step.get("more", "") for step in project_files.for_anybody(design).steps() if step["heading"].isdigit()])


def test_a_large_design_with_leather_keeps_its_own_number(monkeypatch):
    monkeypatch.setattr(packing, "BESIDE", 10)
    stl = np.random.default_rng(1).bytes(2000)
    whole = {"format": share.LEATHER, "files": [{"path": "objects/phone.stl", "content": base64.b64encode(stl).decode()}]}
    monkeypatch.setattr(published, "DESIGN", 500)
    data, entries = packing._beside(whole)
    assert json.loads(data)["format"] == share.LEATHER and [entry["path"] for entry, _ in entries] == ["design/1.stl.gz"]


def test_a_missing_machine_is_said_with_the_way_to_pick_it(conn):
    source = starters.source("pencil_cup")
    _, told = packed(conn, *built(conn, db.create_part(conn, db.create_project(conn, "Cup"), "pencil_cup", source)))
    (lost,) = told["lost"]
    assert lost["what"] == "Laser files" and lost["in_make"] and "which laser" in lost["why"]
    assert not [one for one in told["files"] if one["kind"] == "svg"] and {piece["how"] for piece in told["pieces"]} == {"laser"}


def test_nothing_that_goes_up_has_a_price(conn, monkeypatch):
    """A price is for one day and one country. The list of what to buy and the steps come from the same functions as at home, so a
    price there would go up with them, and nobody would see it happen."""
    from nurb import costs, known_parts, needed, products, serve

    project, _ = importing.import_folder(conn, ENGINE / "examples" / "electronics" / "pico_plant")
    part, run = built(conn, next(row["id"] for row in db.parts_of(conn, project) if row["name"] == "thirsty_plant"))
    link = "https://shop.example/tube"
    for page in (link, *known_parts.PAGES.values()):
        products.change(page, name="A thing 7731", price={"amount": 77.31, "currency": "USD", "for": 1, "stock": "in"}, read=1.0)
    db.add_message(conn, project, "assistant", None, {"tool": needed.TOOL, "for_part": part["id"], "things": [{"name": "Soft tube", "note": "6 mm inside", "where": "get", "pages": [link]}]})
    at_home = serve._page_stats(conn, part, json.loads(run["stats"]))["making"]["rows"]
    assert sum(bool(row.get("price")) for row in at_home) > 3 and "77.31" in costs.on_paper(at_home)["text"], "at home it has them"

    def asked(*_, **__):
        raise AssertionError("something that goes up asked for a price")

    for name in ("record", "shown", "told", "of_rows", "on_paper", "money"):
        monkeypatch.setattr(costs, name, asked)
    out, told = packed(conn, part, run, {**SAID, "title": "Thirsty plant"})
    assert {"files/shopping-list.pdf", "plan.json"} <= set(out.files), sorted(out.files)
    exposed, told = told["exposed"], json.dumps(told, default=str)
    for path, data in {**out.files, "the list": out.raw, "what the person is shown": told.encode()}.items():
        text = data
        if path.endswith(".pdf"):
            import pypdfium2

            with pypdfium2.PdfDocument(data) as pdf:
                text = "".join(pdf[n].get_textpage().get_text_range() for n in range(len(pdf))).encode()
        assert not re.search(rb"77[.,]31|shop\.example|What it costs|without shipping", text), path
    # And a wired thing carries its code without comments. It is the same build, which takes a while.
    code = {path for path in out.files if path.startswith("code/")}
    assert {"code/code.py", "code/thirsty.py", "code/watering.py", "code/wiring.py"} <= code and "files/wiring.pdf" in out.files
    source = (ENGINE / "examples/electronics/pico_plant/code/watering.py").read_text(encoding="utf-8")
    assert out.files["code/watering.py"].decode() == published.quiet(source) != source
    assert exposed == []


def test_a_design_that_can_not_come_along_whole_goes_as_its_shape(conn):
    source = 'import importlib\n\nfrom nurb import *\n\n\n@part\ndef coat_hook():\n    importlib.import_module("math")\n    return Box(24, 8, 70)\n'
    out, told = packed(conn, *hook(conn, source))
    assert told["asks"] == [], "a shape needs no question, whatever made it"
    # The person hears what it means, and nurb's agent which piece of code it is about.
    assert "importlib" not in told["fixed"] and "not change it" in told["fixed"] and "importlib.import_module('math')" in told["help"]
    assert told["fixed"] and published.read(out.raw).said["kind"] == "fixed" and "importlib" not in out.files["design.json"].decode()
    share.land(conn, json.loads(out.files["design.json"]))


def test_nothing_is_packed_from_sizes_nobody_saved_or_an_old_build(conn):
    part, run = hook(conn)
    db.add_revision(conn, part["id"], HOOK.replace("24.0", "26.0"))
    with pytest.raises(packing.Refused, match="changed since"):
        packing.gather(conn, conn.execute("SELECT * FROM parts WHERE id = ?", (part["id"],)).fetchone(), run)


def test_what_would_ask_others_first_is_said_before_the_yes(conn):
    part, run = hook(conn, "import os\n\nfrom nurb import *\n\n\n@part\ndef coat_hook():\n    return Box(24, 8, len(os.sep) * 70)\n")
    assert packing.gather(conn, part, run).told()["asks"] == [{"where": "coat_hook", "what": "It uses os, which can do more than draw."}]


def test_the_whole_license_of_somebody_elses_code_comes_along_once():
    screen = (ENGINE / "src/nurb/ready/screen/screen.py").read_text(encoding="utf-8")
    mine = {"name": "main", "source": "import screen\n"}
    text = packing._licenses([{"name": "screen", "source": published.quiet(screen)}, mine])
    assert text.startswith("screen.py\n\n") and text.count("Permission is hereby granted") == 1 and "Scott Shawcroft" in text
    assert "Scott Shawcroft" in published.quiet(screen) and packing._licenses([mine]) == ""


def test_the_words_can_change_without_making_the_files_again(conn):
    part, run = hook(conn)
    gathered = packing.gather(conn, part, run)
    one, two = (packing.pack(gathered, {**SAID, "title": title}, app="1.49.0") for title in ("Hook", "Coat hook"))
    assert one.mark != two.mark and one.files["files/print.3mf"] is two.files["files/print.3mf"]
    with pytest.raises(published.Refused, match="Choose one of the two licenses"):
        packing.pack(gathered, {"title": "Hook"}, app="1.49.0")
    with pytest.raises(published.Refused, match="Give it a title"):
        packing.pack(gathered, {"license": "CC-BY-4.0"}, app="1.49.0")
    assert packing.unchanged(conn, gathered)
    db.add_revision(conn, part["id"], HOOK.replace("24.0", "26.0"))
    assert not packing.unchanged(conn, gathered)


# --- photos ---


def shot(size=(4000, 3000), kind="JPEG", mode="RGB", **more):
    out = io.BytesIO()
    Image.linear_gradient("L").resize(size).convert(mode).save(out, kind, **more)
    return out.getvalue()


def test_a_photo_loses_its_place_and_its_size_and_stands_upright():
    exif = Image.Exif()
    exif[0x0112] = 6  # turned by a quarter
    exif[0x010F] = "Anna's phone"
    exif.get_ifd(0x8825)[2] = (52.0, 31.0, 12.0)
    small = packing.photo(shot(exif=exif, comment=b"at Anna's", quality=95))
    published.look("photo", "photos/1.jpg", small)
    assert b"Anna" not in small and b"Exif" not in small
    with Image.open(io.BytesIO(small)) as seen:
        assert seen.size == (1800, 2400) and not seen.getexif() and "comment" not in seen.info


@pytest.mark.parametrize("data", [b"", b"hello", shot()[:3000], shot((64, 64), "GIF")], ids=["empty", "text", "cut off", "gif"])
def test_a_picture_nurb_cannot_use_says_what_to_do(data):
    with pytest.raises(packing.Refused, match="Save it as a JPEG first"):
        packing.photo(data)


def test_a_see_through_picture_stands_on_white():
    with Image.open(io.BytesIO(packing.photo(shot((90, 60), "PNG", "LA")))) as seen:
        assert (seen.mode, seen.size) == ("RGB", (90, 60))


# --- what somebody may not want to show ---


@pytest.mark.parametrize("text, found", [
    ("Write to anna.b@mail.example.com", ["anna.b@mail.example.com"]), ("Questions? 555-0134", ["555-0134"]), ("(555) 010-2030 or +49 171 2345678", ["(555) 010-2030", "+49 171 2345678"]),
    ("0171 234 5678", ["0171 234 5678"]), ("The wifi password is hunter2", ["hunter2"]), ("/Users/anna/hook.stl", ["/Users/anna"]),
    ("On 2026-12-28, 700 x 280 x 420 mm, 1-1/2 in, 0.719 in, SEN-17374, M3 x 12, 19/32 to 13/16 in", []), ("CC BY-NC 4.0, 100 200 300, 1998-2027", []), ("nurb.app/@anna", []),
])
def test_what_is_pointed_out_and_what_is_not(text, found):
    assert sorted(one["text"] for one in packing.exposed(text, "about")) == sorted(found)


def test_a_password_in_the_code_is_pointed_out():
    source = 'WIFI_PASSWORD = "hunter2"\nset(api_key="abc")\nd = {"password": "x1"}\npassword = ""\nkey = "left"\nx = 555-1340\n'
    assert {one["text"] for one in packing._exposed_code(source, "main")} == {"hunter2", "x1", "abc"}


def test_no_example_of_nurbs_own_is_pointed_at():
    for path in [*(ENGINE / "examples").rglob("*.py"), *(ENGINE / "src/nurb/starter_parts").glob("*.py"), *(ENGINE / "src/nurb/ready").rglob("*.py")]:
        assert packing._exposed_code(published.quiet(path.read_text(encoding="utf-8")), path.name) == [], path


TOM = {"host": "people.test", "id": "k3F9xQ2mPa", "version": 2, "title": "Shelf", "name": "Tom", "license": "CC-BY-NC-4.0"}


def test_a_changed_copy_never_goes_without_its_credit(conn):
    project, name = share.land(conn, {"format": 1, "name": "coat_hook", "source": HOOK}, TOM)
    db.approve_project(conn, project)
    part, run = built(conn, db.parts_of(conn, project)[0]["id"])
    gathered = packing.gather(conn, part, run)
    assert gathered.told()["sources"] == [TOM]
    # Nobody may sell what it was made from, so nobody may sell this.
    with pytest.raises(packing.Refused, match="nobody may sell"):
        packing.pack(gathered, SAID, app="1.49.0")
    out = packing.pack(gathered, {**SAID, "license": "CC-BY-NC-4.0"}, app="1.49.0")
    assert published.read(out.raw).said["from"] == [{"id": TOM["id"], "version": 2}]


def test_what_came_from_a_link_is_not_published_unless_the_link_is_ones_own(conn):
    project, _ = share.land(conn, {"format": 1, "name": "coat_hook", "source": HOOK, "title": "Hook"}, {"host": "nurb.app", "id": TOM["id"]})
    db.approve_project(conn, project)
    part, run = built(conn, db.parts_of(conn, project)[0]["id"])
    with pytest.raises(packing.Refused, match="“Hook” came from a link"):
        packing.gather(conn, part, run)
    shared, _ = hook(conn)
    conn.execute("INSERT INTO shares (part_id, share_id, token, run_id, shared_at) VALUES (?, ?, 't', ?, '2026')", (shared["id"], TOM["id"], run["id"]))
    assert packing.gather(conn, part, run).sources == []


# --- the way to the site and back ---


class Line:
    """The pretend site as `ask`, from one signed-in computer. `lose` drops that many answers after the site has done its part."""

    def __init__(self, site, session, lose=0):
        self.site, self.session, self.lose, self.asked = site, session, lose, []

    def __call__(self, method, path, body, key):
        self.asked.append(f"{method} {path}")
        said = self.site.ask(self.session, f"{method} {path}" + (f"{'&' if '?' in path else '?'}key={key}" if key else ""), body if body is not None else b"")
        if self.lose:
            self.lose -= 1
            raise OSError("no answer")
        return said


@pytest.fixture
def site():
    site = people_site.Site()
    site.person("ann", "laptop", "studio")
    return site


def patiently(what):
    """Again and again, as the app does without an answer."""
    for _ in range(40):
        with contextlib.suppress(OSError):
            return what()
    raise AssertionError("never got an answer")


def test_published_with_every_answer_lost_once(conn, site):
    part, run = hook(conn)
    out, _ = packed(conn, part, run)

    class Lossy(Line):
        def __call__(self, *request):
            self.lose = 0 if request in seen else 1
            seen.append(request)
            return super().__call__(*request)

    seen = []
    ask = Lossy(site, "laptop")
    project = patiently(lambda: packing.project_of(conn, ask, HOST, part["id"]))
    told = patiently(lambda: packing.offer(conn, ask, HOST, part["id"], out, project["id"], project["latest"]))
    assert (told["version"], told["mark"]) == (1, out.mark) and told["missing"]
    patiently(lambda: packing.send(ask, out, project["id"], 1, threading.Event()))
    assert patiently(lambda: packing.publish(conn, ask, HOST, part["id"], project["id"], 1, out.mark))["state"] == "checking"
    site.look(project["id"], 1, "fine")
    now = patiently(lambda: packing.project_of(conn, ask, HOST, part["id"]))
    assert (now["id"], now["shown"], now["latest"]) == (project["id"], True, 1) and len(site.projects) == 1
    assert patiently(lambda: packing.take_down(conn, ask, HOST, part["id"], project["id"]))["state"] == "down"
    assert db.publication_of(conn, part["id"], HOST) is None
    assert patiently(lambda: packing.project_of(conn, ask, HOST, part["id"]))["id"] != project["id"], "down is final, so it's a new one"


def test_an_update_sends_only_what_is_new_and_a_held_one_is_replaced(conn, site):
    part, run = hook(conn)
    ask = Line(site, "laptop")
    first, _ = packed(conn, part, run, photos=[packing.photo(shot((300, 200)))])
    project = packing.project_of(conn, ask, HOST, part["id"])["id"]
    packing.offer(conn, ask, HOST, part["id"], first, project, 0)
    packing.send(ask, first, project, 1, threading.Event())
    packing.publish(conn, ask, HOST, part["id"], project, 1, first.mark)
    site.look(project, 1, "hold", {"code": "child", "where": "photos/1.jpg"})
    second, _ = packed(conn, part, run)
    with pytest.raises(packing.No) as why:
        packing.offer(conn, ask, HOST, part["id"], second, project, 0)
    assert why.value.code == "waiting"
    packing.call_off(conn, ask, HOST, part["id"], project, 1)
    ask.asked.clear()
    told = packing.offer(conn, ask, HOST, part["id"], second, project, 0)
    # The files were made anew, and none of them is another one.
    assert (told["version"], told["missing"]) == (2, [])


def test_called_off_on_the_other_computer_is_not_sent_again_by_itself(conn, site):
    part, run = hook(conn)
    (out, _), laptop = packed(conn, part, run), Line(site, "laptop")
    project = packing.project_of(conn, laptop, HOST, part["id"])["id"]
    packing.offer(conn, laptop, HOST, part["id"], out, project, 0)
    site.ask("studio", f"DELETE /projects/{project}/versions/1")
    with pytest.raises(packing.No, match="called off on another computer"):
        packing.offer(conn, laptop, HOST, part["id"], out, project, 0)
    assert packing.offer(conn, laptop, HOST, part["id"], out, project, 0)["version"] == 2, "the next press is a new one"


def test_both_computers_know_the_project_and_neither_the_press(pair, site):  # noqa: F811
    studio, laptop, _ = pair
    part = db.create_part(studio.conn, db.create_project(studio.conn, "Hook"), "coat_hook", HOOK)
    both_ways(studio, laptop)
    one = packing.project_of(studio.conn, Line(site, "studio"), HOST, part)["id"]
    two = packing.project_of(laptop.conn, Line(site, "laptop"), HOST, part)["id"]
    db.press_of(studio.conn, part, HOST, "m", 0, "key")
    both_ways(studio, laptop)
    assert one == two == db.publication_of(laptop.conn, part, HOST) == db.publication_of(studio.conn, part, HOST)
    assert laptop.conn.execute("SELECT COUNT(*) FROM publications").fetchone()[0] == 1
    assert laptop.conn.execute("SELECT COUNT(*) FROM publish_presses").fetchone()[0] == 0


def test_an_old_link_goes_along(conn, site):
    site.link("oldLink234", "secret")
    part, _ = hook(conn)
    told = packing.project_of(conn, Line(site, "laptop"), HOST, part["id"], {"id": "oldLink234", "token": "secret"})
    assert site.projects[told["id"]]["old_link"] == "oldLink234"


def test_a_design_that_is_too_big_says_how_big_and_what_takes_the_most(conn, monkeypatch):
    monkeypatch.setattr(published, "DESIGN", published.MB)
    monkeypatch.setattr(published, "MESHES_OPEN", 2 * published.MB)
    part, run = hook(conn)
    real = share.bundle
    big = [("objects/mini-pc.stl", 4 * published.MB), ("small.csv", 100)]
    monkeypatch.setattr(share, "bundle", lambda *of: real(*of) | {"files": [{"path": path, "content": "A" * size, "executable": False} for path, size in big]})
    with pytest.raises(packing.TooBig) as why:
        packing.gather(conn, part, run)
    assert str(why.value) == "This design is 3 MB, and nurb.app takes up to 2 MB. The largest thing in it is the file “mini-pc.stl”, with 3 MB."
    assert "- objects/mini-pc.stl: 3 MB" in why.value.ask


def test_the_meshes_of_a_large_design_lie_beside_it_once_and_come_back(conn, monkeypatch):
    part, run = hook(conn)
    real, step = share.bundle, b"ISO-10303-21;\n" + b"#1=CARTESIAN_POINT('',(0.,1.,2.));\n" * 9000 + b"END-ISO-10303-21;\n"
    stl = bytes(80) + (8000).to_bytes(4, "little") + bytes(range(250)) * 1600
    inside = {"objects/pc.stl": stl, "objects/pc_two.STL": stl, "meshes/switch.step": step, "small.csv": b"1,2"}
    files = [{"path": path, "content": base64.b64encode(data).decode(), "executable": False} for path, data in inside.items()]
    monkeypatch.setattr(share, "bundle", lambda *of: real(*of) | {"files": files})
    small, _ = packed(conn, part, run)
    assert not [path for path in small.files if path.startswith("design/")] and json.loads(small.files["design.json"])["format"] == 1, "as before, for every nurb"
    monkeypatch.setattr(published, "DESIGN", 100_000)
    out, told = packed(conn, part, run)
    assert [path for path in out.files if path.startswith("design/")] == ["design/1.stl.gz", "design/2.step.gz"] and told["asks"] == []
    design = json.loads(out.files["design.json"])
    assert design["format"] == share.LARGE and design["files"][1] == {"path": "objects/pc_two.STL", "executable": False, "file": "design/1.stl.gz", "bytes": len(stl)}
    # Whoever opens it has the very files.
    project, _ = share.land(conn, published.whole(out.files))
    assert {row["path"]: row["content"] for row in db.project_files_of(conn, project)} == inside
    # One that is missing, another one than it says, and one that would fill the memory.
    for path, data, code in (("design/2.step.gz", None, "design"), ("design/1.stl.gz", published.packed(stl[:-50]), "type"), ("design/2.step.gz", published.packed(step + b" "), "design")):
        with pytest.raises(published.Refused) as why:
            published.look("mesh", path, data) if data else None
            published.whole({name: data if name == path else was for name, was in out.files.items() if name != path or data})
        assert why.value.code == code
    monkeypatch.setattr(published, "MESH_OPEN", 1000)
    with pytest.raises(published.Refused, match="too big"):
        published.unpacked("design/1.stl.gz", out.files["design/1.stl.gz"])


BESIDE = {
    # what the design shows: (its line, whether the page draws it)
    "a plain solid": ("show_with(tray, ball)", True),
    "one with a color": ("show_with(tray, add_color(ball, '#336699'))", True),
    "a scan": ("show_with(tray, scanned('mug'))", False),
    "a plain obstacle": ("[tray, obstacle(ball, 'Mug')]", True),
    "an obstacle with a color": ("[tray, obstacle(add_color(ball, '#336699'), 'Mug')]", True),
    "a wall": ("[tray, obstacle(add_color(ball, '#336699'), 'Your wall')]", False),
    "a scan read as a mesh": ("show_with(tray, load_mesh('objects/mug.stl', units='mm'))", False),
}


@pytest.mark.parametrize("line, drawn", BESIDE.values(), ids=BESIDE)
def test_the_3d_view_holds_what_the_page_draws_and_nothing_else(conn, line, drawn):
    import trimesh

    project = db.create_project(conn, "Tray")
    db.set_project_file(conn, project, "objects/mug.stl", trimesh.creation.icosphere(2, 10).export(file_type="stl"))
    db.set_project_file(conn, project, "references/mug.jpg", b"\xff\xd8a photo of the mug")
    kind = "assembly" if line.startswith("[") else "part"
    source = f"from nurb import *\n@{kind}\ndef tray():\n    tray = Box(60, 40, 6)\n    ball = Pos(0, 0, 40) * Sphere(10)\n    return {line}\n"
    part, run = built(conn, db.create_part(conn, project, "tray", source))
    out, _ = packed(conn, part, run)
    whole, view = (trimesh.load(io.BytesIO(glb), file_type="glb") for glb in (run["glb"], out.files["view.glb"]))
    beside = lambda scene: {name for name in scene.geometry if name.startswith("context")}  # noqa: E731
    assert beside(whole) and bool(beside(view)) == drawn
    assert view.bounds[1][2] == pytest.approx(50 if drawn else 3, abs=0.2)
    assert all(view.geometry[name].metadata["look"]["color"] in ("#336699", "#a8b2c0") for name in beside(view))
    # The thing itself is exactly as it was.
    for name in set(view.geometry) & set(whole.geometry):
        assert np.array_equal(view.geometry[name].triangles, whole.geometry[name].triangles)
    assert not any(b"a photo of the mug" in data or "references" in path for path, data in out.files.items())


def test_a_view_of_a_million_triangles_gets_lighter_and_looks_the_same():
    import trimesh

    from nurb import light_view, raster

    ball = trimesh.creation.icosphere(subdivisions=7, radius=20)
    glb = trimesh.Scene(ball).export(file_type="glb")
    light = light_view.lighter(glb, len(glb) // 8)
    assert len(light) < len(glb) // 8 and light_view.lighter(glb, len(glb)) is glb
    published.look("view", "view.glb", light)
    one, two = (np.asarray(Image.open(io.BytesIO(raster.render(data, 300, 300, view="iso"))).convert("RGB")).astype(int) for data in (glb, light))
    assert np.abs(one - two).mean() < 3


def test_a_file_that_broke_off_is_sent_again_until_nobody_waits(monkeypatch):
    monkeypatch.setattr(packing, "PAUSE", 0)
    data = {"a": b"one", "b": b"three"}
    names, tries, told = {published.fingerprint(one): one for one in data.values()}, [], []

    def ask(method, path, body, key):
        if method == "GET":
            return 200, {"waiting": {"version": 1, "state": "draft", "missing": [published.fingerprint(b"three")]}}
        tries.append(path)
        told.append(packing.private_line._asking.far)
        if len(tries) < 4:
            raise OSError("asleep")
        return 200, {}

    send = lambda stop: packing.send(ask, packing.Packed(b"", data), "p", 1, stop)  # noqa: E731
    send(threading.Event())
    assert len(tries) == 4 and len(set(tries)) == 1 and names
    assert (told[0]["before"], told[0]["all"]) == (3, 8), "what was there before counts too"
    tries.clear()
    stop = threading.Event()
    stop.set()
    send(stop)
    assert not tries
    monkeypatch.setattr(packing, "TRIES", 3)
    with pytest.raises(OSError):
        send(threading.Event())


def test_what_is_worth_most_goes_first_and_what_has_no_room_is_said_once(conn, monkeypatch):
    part, run = hook(conn)
    real = packing._side_by_side

    def many(design, glb):
        picture, page, (made, lost) = real(design, glb)
        piece = next(one for one in made if one.kind == "stl")
        again = [dataclasses.replace(piece, path=f"files/key-{n}.stl", label=f"Key {n}") for n in range(20)]
        steps = dataclasses.replace(piece, path="files/building-steps.pdf", kind="steps", label="Building steps", data=PDF)
        return picture, page, ([*made, *again, steps], lost)

    PDF = document.pdf([Image.new("RGB", document.PAGE, "white")])
    monkeypatch.setattr(packing, "_side_by_side", many)
    monkeypatch.setattr(published, "MOST", 20)
    _, told = packed(conn, part, run)
    kinds = [one["kind"] for one in told["files"]]
    assert "steps" in kinds and "3mf" in kinds and 0 < kinds.count("stl") < 21
    (lost,) = told["lost"]
    assert lost["what"] == f"{21 - kinds.count('stl')} of the pieces by themselves" and lost["why"].endswith("All of them are in the print files.")


def test_steps_that_cannot_go_along_are_named_the_way_the_page_looks_for_them(monkeypatch):
    # PublishScreen.tsx finds "Building steps" by this name, and says why at the button.
    file = project_files.File("files/building-steps.pdf", "steps", "Building steps", "", b"", {})
    assert packing._bare([(file, 48 * published.MB)], True) == [("Building steps", "It’s 48 MB, and nurb.app takes files of up to 40 MB.")]
    lost, step = [], {"heading": "1", "text": "Put it on. " * 400, "pictures": [(b"", "iso", "")], "hardware": []}
    project_files._steps(types.SimpleNamespace(steps=lambda: [step], title="Tower"), None, lost.append)
    assert lost == ["One of its steps can’t be drawn on a page."]


def test_a_page_without_room_loses_dark_pictures_first_and_never_a_step(monkeypatch):
    step = lambda n: {"title": f"{n}", "picture": f"step-{n}"}  # noqa: E731
    plan = lambda: {"prints": {"rows": [{"name": "a", "count": 1, "picture": "print-1"}, {"name": "b", "count": 1, "picture": "print-2"}]}, "steps": [step(1), step(2)], "pictures": {name: {"size": [1, 1], "dark": True} for name in ("step-1", "step-2", "print-1", "print-2")}}  # noqa: E731
    pictures = {f"{name}{end}": b"x" for name in plan()["pictures"] for end in ("", "-dark")}
    monkeypatch.setattr(published_plan, "PICTURES", 8)
    assert packing._with_room(plan(), pictures) == (plan(), 0)
    monkeypatch.setattr(published_plan, "PICTURES", 4)
    light, bare = packing._with_room(plan(), pictures)
    assert bare == 0 and len(light["pictures"]) == 4 and not any("dark" in one for one in light["pictures"].values())
    monkeypatch.setattr(published_plan, "PICTURES", 1)
    less, bare = packing._with_room(plan(), pictures)
    assert bare == 3 and set(less["pictures"]) == {"step-1"} and [one["title"] for one in less["steps"]] == ["1", "2"]
