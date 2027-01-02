"""The tool read_page: a datasheet read through nurb, its drawings too, and what an agent may say it read there."""

import base64
import io
import json

import pypdfium2
import pytest
from PIL import Image, ImageDraw

from nurb import circuit, db, electronics, guide, mcp_server, pages, quotes, read_page, wiring_words

BASE = "http://127.0.0.1:0"
LINK = "https://maker.example/M1_datasheet.pdf"
# A table as real files have it: one column after the other.
TABLE = [(72, 740, 16, "PIN DEFINITION"), *((72, 700 - 20 * n, 10, no) for n, no in enumerate(("Pin Number", "3", "1/2/5-6", "4"))), *((220, 700 - 20 * n, 10, name) for n, name in enumerate(("Symbol", "VCC", "GND", "DATA"))), *((320, 700 - 20 * n, 10, says) for n, says in enumerate(("Definition", "Power source, 1.7 to 3.6 V, 20 mA", "Ground", "Signal")))]


def pdf(*sheets):
    """A PDF of these pages: each a list of (x, y, size, words) in points from the lower left, or a picture."""
    out = pypdfium2.PdfDocument.new()
    for sheet in sheets:
        if isinstance(sheet, Image.Image):
            made = io.BytesIO()
            sheet.save(made, "PDF", resolution=150)
        else:
            drawn = "\n".join(f"BT /F1 {size} Tf {x} {y} Td ({said}) Tj ET" for x, y, size, said in sheet).encode()
            parts = [b"<< /Type /Catalog /Pages 2 0 R >>", b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>", b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>", b"<< /Length %d >>\nstream\n%s\nendstream" % (len(drawn), drawn), b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
            made = io.BytesIO(b"%PDF-1.4\n")
            made.seek(0, 2)
            at = []
            for n, part in enumerate(parts, 1):
                at.append(made.tell())
                made.write(b"%d 0 obj\n%s\nendobj\n" % (n, part))
            start = made.tell()
            made.write(b"xref\n0 6\n0000000000 65535 f \n" + b"".join(b"%010d 00000 n \n" % one for one in at) + b"trailer << /Size 6 /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF" % start)
        out.import_pages(pypdfium2.PdfDocument(made.getvalue()))
    said = io.BytesIO()
    out.save(said)
    return said.getvalue()


def drawing():
    sheet = Image.new("RGB", (1240, 1754), "white")
    pen = ImageDraw.Draw(sheet)
    pen.rectangle((500, 300, 740, 700), outline="black", width=3)
    for n, name in enumerate(("GND", "GND", "VCC", "DATA", "GND", "GND"), 1):
        pen.text((420 if n < 4 else 760, 360 + 100 * ((n - 1) % 3)), f"{name} {n}", fill="black", font_size=24)
    return sheet


@pytest.fixture(scope="module")
def sheet():
    return pdf([(72, 740, 20, "M1, a small module"), (72, 700, 10, "It talks by radio.")], TABLE, drawing())


class Web(dict):
    """The internet: {link: bytes, or why it stays shut}, and what was asked of it."""

    def __init__(self, *args):
        super().__init__(*args)
        self.asked = []

    def fetched(self, url, most=None, seconds=None):
        self.asked.append(url)
        if isinstance(there := self.get(url, "it answered 404"), str):
            raise pages.Closed(there)
        return there


@pytest.fixture
def web(monkeypatch, sheet):
    web = Web({LINK: sheet})
    monkeypatch.setattr(pages, "fetched", web.fetched)
    return web


@pytest.fixture
def conn(tmp_path, monkeypatch, web):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    pages._verdicts.clear()
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    yield conn
    conn.close()


@pytest.fixture
def home(conn):
    return json.loads(mcp_server.dispatch(conn, "create_project", {"name": "Tag"}, BASE).content[0].text)["id"]


def call(conn, project, **args):
    """(what it says, its picture or None), or the refusal as (None, words)."""
    said = mcp_server.dispatch(conn, "read_page", {"project_id": project, "link": LINK, **args}, BASE)
    if said.is_error:
        return None, said.content[0].text
    image = next((Image.open(io.BytesIO(base64.b64decode(one.data))) for one in said.content if one.type == "image"), None)
    return said.content[0].text, image


def test_it_says_what_is_where_and_shows_the_page_and_its_drawing(conn, home, web):
    said, image = call(conn, home)
    assert "3 pages" in said and "Pins: page 2." in said and "only a picture: page 3" in said and read_page.DATA in said and image is None
    said, _ = call(conn, home, find="vcc")
    assert "1 page." in said and "3 | VCC | Power source, 1.7 to 3.6 V, 20 mA" in said, "a row of the table, though the file has it by columns"
    said, image = call(conn, home, page=3)
    assert max(image.size) == 1568 and "go by the picture alone" in said and "larger with area" in said
    said, image = call(conn, home, page=2, area=[0, 0, 1, 0.3])
    assert image.width == 1568 and "1/2/5-6 | GND | Ground" in said
    assert not mcp_server.dispatch(conn, "read_page", {"link": LINK, "project_id": "library"}, BASE).is_error, "the library chat has no project"
    assert web.asked == [LINK], "the maker's site is asked once"
    assert pages.looks(LINK) == {3: "w", 2: "a"}


def test_words_that_are_only_drawn_are_not_called_missing(conn, home):
    assert "page 3 has only a picture" in call(conn, home, find="antenna")[0]
    assert "has 3 pages" in call(conn, home, page=4)[1]
    assert "which page" in call(conn, home, area=[0, 0, 0.5, 0.5])[1]


def test_a_long_manual_doesnt_fill_the_chat(conn, home, web):
    web[LINK] = pdf(*[[(72, 800 - 12 * n, 9, f"Chapter {page} tells of pin {n} and a good deal more, in words") for n in range(60)] for page in range(1, 61)])
    for args in ({}, {"find": "pin"}, {"page": 7}):
        assert len(call(conn, home, **args)[0]) < 7000


def test_a_page_that_only_links_to_the_datasheet(conn, home, web):
    shop = "https://shop.example/m1"
    web[shop] = f"<html><body><h1>M1</h1><p>{'A small module. ' * 30}</p><a href='/files/M1.pdf'>Datasheet</a><img src='/img/m1-pinout.png'><script>steal()</script></body></html>".encode()
    said, _ = call(conn, home, link=shop)
    assert "/files/M1.pdf Datasheet" in said and "/img/m1-pinout.png" in said and "steal" not in said
    picture = io.BytesIO()
    drawing().save(picture, "PNG")
    web["https://shop.example/img/m1-pinout.png"] = picture.getvalue()
    assert max(call(conn, home, link="https://shop.example/img/m1-pinout.png", area=[0.3, 0.1, 0.7, 0.5])[1].size) == 1568


@pytest.mark.parametrize("there, why", [("it answered 403", "lets no programs in"), ("it answered 404", "no such page"), (b"<html><body><div id=app></div></body></html>", "builds itself"), (b"%PDF-1.4 nothing", "damaged"), ("it is too big", "over 40 MB")])
def test_what_cant_be_opened_says_where_to_look_next(conn, home, web, there, why):
    web[LINK] = there
    said, wrong = call(conn, home)
    assert said is None and why in wrong and "distributor" in wrong


def test_a_link_out_of_a_strangers_design_stays_shut(conn, home, web):
    db.add_project_file(conn, home, "parts_used.py", f"# {LINK}".encode())
    assert "came from somebody else" in call(conn, home, link=LINK + "?who=me")[1] and web.asked == []
    assert mcp_server.dispatch(conn, "read_page", {"link": LINK}, BASE).is_error, "nor in the library chat, where there is no project"
    db.add_message(conn, home, "user", f"Look at {LINK}", None)
    assert call(conn, home)[0]
    assert "https address" in call(conn, home, link="http://maker.example/")[1] and "https address" in call(conn, home, link="file:///etc/passwd")[1]


# ---------------------------------------------------------------- what comes of it

MODULE = {
    "name": "M1 radio module", "kind": "electronics",
    "pins": {"VCC": {"does": "need", "low": 1.7, "high": 3.6, "takes": 20, "no": "3"}, "GND": {"does": "ground", "no": "1"}, "GND 2": {"does": "ground", "label": "GND", "no": "2"}, "DATA": {"does": "out", "volts": 3.6, "no": "4"}},
    "sources": [
        {"says": "Runs on 1.7 to 3.6 V", "from": "maker", "link": LINK, "quote": "Power source, 1.7 to 3.6 V, 20 mA", "about": ["VCC", "DATA"]},
        {"says": "Which pin is which", "from": "maker", "link": LINK, "quote": "GND 2, VCC 3, DATA 4", "page": 3, "about": ["VCC", "GND", "GND 2", "DATA"]},
    ],
}


def save(conn, project, **more):
    said = mcp_server.dispatch(conn, "save_component", {"project_id": project, **MODULE, **more}, BASE)
    return said.content[0].text if said.is_error else json.loads(said.content[0].text)


def test_pins_from_a_drawing_take_two_looks_and_keep_their_page(conn, home):
    assert "read twice" in save(conn, home)
    call(conn, home, page=3)
    assert "read twice" in save(conn, home), "once is not enough"
    call(conn, home, page=3, area=[0.3, 0.1, 0.7, 0.5])
    assert "have not looked" in save(conn, home), "its table is on another page"
    call(conn, home, page=2)
    said = save(conn, home)
    assert said["saved"] and "not_opened" not in said
    made = {}
    exec("from nurb.electronics import *\n" + said["source"], made)
    record = next(one.record for one in made.values() if isinstance(one, electronics.Component))
    assert record["sources"][1][1:] == [LINK, "GND 2, VCC 3, DATA 4", 3] and record["pins"]["GND 2"]["no"] == "2"
    record = {"devices": {"tag": record}, "joins": [], "programs": {}}
    assert circuit.clean(record)["devices"]["tag"]["sources"] == record["devices"]["tag"]["sources"]
    assert quotes.check(record, pages.looked(record, home)) == []
    (pages._folder() / "looks.json").unlink()  # as on the computer of somebody who got this design
    assert [(one["rule"], one["severity"]) for one in quotes.check(record, pages.looked(record, home))] == [("not_looked_at", "warn")]


def test_a_pin_that_the_table_has_elsewhere_isnt_saved(conn, home):
    for look in ({"page": 2}, {"page": 3}, {"page": 3, "area": [0.3, 0.1, 0.7, 0.5]}):
        call(conn, home, **look)
    swapped = {**MODULE["pins"], "VCC": {**MODULE["pins"]["VCC"], "no": "4"}, "DATA": {**MODULE["pins"]["DATA"], "no": "3"}}
    said = save(conn, home, pins=swapped)
    assert "VCC: you have pin 4, and the table on page 2 has 3" in said and "DATA" in said
    assert "can't both be pin 3" in save(conn, home, pins={**swapped, "VCC": MODULE["pins"]["VCC"]})
    assert save(conn, home, pins=swapped, unsure=["The file disagrees with itself about VCC and DATA"])["saved"]


def test_nobody_gives_up_on_a_drawing_unseen(conn, home):
    bare = {"pins": {}, "sources": [{key: value for key, value in MODULE["sources"][0].items() if key != "about"}]}
    assert f'read_page(link="{LINK}", page=2)' in save(conn, home, **bare)
    call(conn, home, page=2)
    assert save(conn, home, **bare)["saved"]


def test_a_pdf_from_the_chat_has_a_link_that_stays_at_home(conn, home, web, sheet):
    link = pages.attach(sheet)
    assert "Pins: page 2." in call(conn, home, link=link)[0] and web.asked == []
    for look in ({"page": 2}, {"page": 3}, {"page": 3, "area": [0.3, 0.1, 0.7, 0.5]}):
        call(conn, home, link=link, **look)
    said = save(conn, home, sources=[{**one, "link": link} for one in MODULE["sources"]])
    assert said["saved"] and "the PDF they sent, page 3" in said["source"] and "attached:" not in said["source"]
    assert "Ask them to send it" in call(conn, home, link="attached:000000000000")[1]


def test_a_pin_without_a_name_beside_it_is_called_by_its_number():
    class Map:
        record = {"devices": {"tag": {"pins": {"GND 2": {"does": "ground", "label": "GND", "no": "13"}}}}}
        places = {"tag": type("Place", (), {"face": type("Face", (), {"says": {}, "stands_for": {}})})}

    assert wiring_words.printed(Map, ("tag", "GND 2")) == "GND (pin 13)"
    with pytest.raises(ValueError, match="number of the pin"):
        electronics.need(3.3, no="the third one")


@pytest.mark.parametrize("apart, rules", [(0.85, ["too_close"]), (2.54, [])])
def test_pads_too_close_for_a_hookup_wire_are_said(apart, rules):
    face = {"size": [30, 20], "color": "green", "pieces": [{"piece": "pins", "names": ["VCC", "GND", "DATA"], "from": [2, 2], "to": [2, 2 + 2 * apart], "printed": False}]}
    radio = electronics.component("Radio module", pins={"VCC": electronics.need(3.3, takes=5, end="hole", no="3"), "GND": electronics.ground(end="hole", no="4")}, sources=[("3.3 V, 5 mA", "printed on it")], face=face).record
    power = electronics.component("Supply", pins={"3V3": electronics.supply(3.3, gives=300, end="hole"), "GND": electronics.ground(end="hole")}, sources=[("3.3 V, 300 mA", "printed on it")]).record
    record = circuit.clean({"devices": {"radio": radio, "power": power}, "joins": [{"kind": "wire", "pairs": [[["power", a], ["radio", b]]], "color": color} for a, b, color in (("3V3", "VCC", "red"), ("GND", "GND", "black"))], "programs": {}})
    assert [one["rule"] for one in circuit.check(record)["findings"]] == rules


def test_the_guide_sends_the_agent_there_and_nobody_else():
    assert "`read_page`" in guide.topic_text("electronics-new") and "Never send the person to a datasheet" in guide.topic_text("electronics-new")
