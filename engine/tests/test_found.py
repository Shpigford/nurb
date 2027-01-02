"""The card that asks "Is this the one?": what a yes writes down, what it asks for, and the photo."""

import io
import pathlib
import socket

import pytest
from PIL import Image
from test_asks import call, conn, kept, project  # noqa: F401

from nurb import db, found, found_photo, found_reader, mcp_server, pages, serve
from nurb import spec as spec_module

FETCH = found_photo.fetch
PAGE = "https://maker.example/calipers"


def size(name, label, *found, **more):
    return {"name": name, "label": label, "measure": f"Across the {name}.", "found": [{"value_mm": mm, "from": of, "link": f"https://{of.replace('_', '')}.example/{name}", "quote": f"The {name} is {mm} mm"} for mm, of in found], **more}


CALIPERS = {
    "name": "Digital calipers", "about": "150 mm", "link": PAGE, "from": "maker",
    "sizes": [
        size("length", "Whole length", (236, "shop"), (236.2, "shop")),
        size("display", "Thickness at the display", (14, "shop"), (16, "shop")),
        size("slider", "Slider, across", (34, "maker_drawing"), decides_fit=True),
        size("jaw", "Jaw", guess_mm=40),
    ],
}


@pytest.fixture(autouse=True)
def no_internet(monkeypatch):
    monkeypatch.setattr(found_photo, "fetch", lambda *_: None)
    monkeypatch.setattr(pages, "look", lambda rows, _: dict.fromkeys(rows, "found"))


def ask(conn, project, *given):  # noqa: F811
    call(conn, "ask_found", project_id=project, products=list(given or [CALIPERS]))
    return found._cards(conn, project, mcp_server.ALL_CHATS)[-1][0]["id"]


def card(conn, message_id):  # noqa: F811
    return serve._message(conn, conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone())


def test_a_yes_writes_down_what_was_found_and_asks_only_for_what_has_to_be_measured(conn, project):  # noqa: F811
    asked = ask(conn, project)
    shown = card(conn, asked)
    assert [(row["mm"], row["note"]) for row in shown["payload"]["products"][0]["sizes"]] == [
        ([236], "From two shops"), ([14, 16], "Shops disagree, so please measure it"),
        ([34], "From the maker's drawing. The fit depends on it"), ([], "I didn't find it, so please measure it"),
    ]
    assert "Thickness at the display: 14 or 16 mm" in shown["content"], "a phone has the words"
    assert not kept(conn, project), "nothing is written down before the yes"

    assert found.answer(conn, project, asked, "a", 0) == {"say": None}
    assert kept(conn, project)["length"] == (236, "mm", "Found: two shops, https://shop.example/length", False)
    assert kept(conn, project)["slider"][3] and kept(conn, project)["display"][3], "found, and not measured"
    asks = {row["name"]: at for at, row, _ in mcp_server._asks(conn, project)}
    assert list(asks) == ["display", "slider", "jaw"]
    mcp_server.answer_ask(conn, project, asks["display"], "b", "15.4")
    mcp_server.answer_ask(conn, project, asks["slider"], "c")
    said = mcp_server.answer_ask(conn, project, asks["jaw"], "d", skip=True)["say"]
    assert said == "Yes, that's it.\nThickness at the display: 15.4 mm, measured.\nSlider, across: I don't know. Use 34 mm for now."
    assert kept(conn, project)["slider"] == (34, "mm", "Found: the maker's drawing, https://makerdrawing.example/slider", True)
    assert [row["note"] for row in card(conn, asked)["payload"]["products"][0]["sizes"]] == [
        "Found, and you said it's this one", "You measured it", "Found, not measured yet", "Not measured yet"]

    call(conn, "record_measurement", project_id=project, name="slider", value_mm=34.4, how="test print", provisional=False)
    tested = card(conn, asked)["payload"]["products"][0]["sizes"][2]
    assert (tested["mm"], tested["note"]) == ([34.4], "Tested. The maker's drawing says 34 mm")
    assert mcp_server.dispatch(conn, "ask_found", {"project_id": project, "products": [CALIPERS]}, "").is_error, "never twice"


def test_a_measured_size_stays_whatever_a_page_says(conn, project):  # noqa: F811
    call(conn, "record_measurement", project_id=project, name="slider", value_mm=33.8, how="calipers", provisional=False)
    call(conn, "ask_found", project_id=project, products=[{**CALIPERS, "sizes": CALIPERS["sizes"][2:3]}])
    assert found.answer(conn, project, found._cards(conn, project, mcp_server.ALL_CHATS)[-1][0]["id"], "a", 0)["say"] == "Yes, that's it."
    assert kept(conn, project)["slider"][:3] == (33.8, "mm", "calipers")


def test_the_other_one_what_is_different_and_a_yes_in_words(conn, project):  # noqa: F811
    small = {**CALIPERS, "sizes": CALIPERS["sizes"][:1]}
    big = {**small, "name": "Long calipers", "sizes": [size("length", "Whole length", (290, "maker"))]}
    asked = ask(conn, project, small, big)
    assert found.answer(conn, project, asked, "a", different="mine is older") == {"say": "Something's different: mine is older"}
    assert not kept(conn, project)
    with pytest.raises(LookupError):
        found.answer(conn, project, asked, "b", 0)
    assert mcp_server.dispatch(conn, "ask_found", {"project_id": project, "products": [small]}, "").is_error, "they said it isn't"
    old = {**small, "name": "Old calipers"}
    ask(conn, project, old, {**big, "name": "Older calipers"})
    assert call(conn, "ask_found", project_id=project, confirmed="old calipers")["asked"] == []
    assert kept(conn, project)["length"][0] == 236


@pytest.mark.parametrize("quote, mm, right", [
    ("Depth of drawer (inside): 52 cm", 520, True), ('Overall length 3.9"', 99.06, True), ("3 7/8 in long, closed", 98.4, True), ("about 1½ inch wide", 38.1, True),
    ("8,5 mm dick, ohne Kamera", 8.5, True), ("Width 36 cm outside", 290, False), ("no number in here", 40, False),
])
def test_a_quote_has_to_have_the_number(quote, mm, right):
    assert found._says(quote, mm) is right


def test_a_number_that_is_not_on_its_page_is_never_shown(conn, project, monkeypatch):  # noqa: F811
    monkeypatch.setattr(pages, "look", lambda rows, _: {row: "missing" for row in rows if "slider" in row[0]})
    said = mcp_server.dispatch(conn, "ask_found", {"project_id": project, "products": [CALIPERS]}, "")
    assert said.is_error and "The slider is 34 mm" in said.content[0].text and "display" not in said.content[0].text
    assert not found._cards(conn, project, mcp_server.ALL_CHATS)


def test_a_plan_is_not_locked_by_a_size_nobody_confirmed(conn, project):  # noqa: F811
    found.answer(conn, project, ask(conn, project), "a", 0)
    for name, locked in (("slider", []), ("length", ["length"])):
        call(conn, "pin_spec", project_id=project, part_name=f"holder_{name}", summary="A holder.",
             params=[{"name": name, "kind": "float", "default": kept(conn, project)[name][0], "description": "x"}],
             dimensions=[{"name": name, "value_mm": kept(conn, project)[name][0], "how": "the page", "source": "standard", "provisional": False}],
             acceptance=[{"criterion": "fits", "check": "min_wall"}], conventions={"expose_params": True, "parameter_style": "plain"})
        assert spec_module.locked(spec_module.current(conn, project, f"holder_{name}")) == locked


# ---------------------------------------------------------------- the photo


def picture(kind, size=(1600, 900), **more):
    out = io.BytesIO()
    Image.new("RGB", size, "red").save(out, kind, **more)
    return out.getvalue()


def test_a_photo_is_drawn_anew_with_nothing_else_in_it():
    exif = Image.Exif()
    exif[0x010E] = "somebody's words"
    jpeg, *_ = found_photo._drawn(picture("JPEG", exif=exif) + b"<script>")
    with Image.open(io.BytesIO(jpeg)) as image:
        assert image.size == (1000, 563) and not image.getexif()
    assert b"somebody" not in jpeg and b"script" not in jpeg
    for bad in (picture("PNG", (40, 40)), picture("BMP"), b"<svg xmlns='http://www.w3.org/2000/svg'/>", b"%PDF-1.4"):
        with pytest.raises((pages.Closed, AssertionError)):
            jpeg, _, more = found_photo._drawn(bad)
            assert jpeg or any(more)


def test_a_page_names_its_own_photo(monkeypatch):
    html = b"""<!doctype html><html><head><meta property="og:image" content="/big.jpg?a=1&amp;b=2">
    <script type="application/ld+json">{"@graph": [{"@type": "Product", "image": ["https://cdn.example/two.png"]}]}</script></head></html>"""
    assert found_reader.answer(html) == b"https://cdn.example/two.png\n/big.jpg?a=1&b=2"
    there, opened = {PAGE: html, "https://cdn.example/two.png": picture("PNG", (200, 200)), "https://maker.example/big.jpg?a=1&b=2": picture("PNG")}, []

    def fetched(url, *_):
        opened.append(url)
        if url not in there:
            raise pages.Closed("it answered 404")
        return there[url]

    monkeypatch.setattr(pages, "fetched", fetched)
    with Image.open(io.BytesIO(FETCH(None, PAGE))) as image:
        assert image.size == (1000, 563), "a small one only when there is no other"
    assert opened == [PAGE, "https://cdn.example/two.png", "https://maker.example/big.jpg?a=1&b=2"]


@pytest.mark.parametrize("address", ["127.0.0.1", "192.168.1.4", "169.254.169.254", "::1"])
def test_a_photo_never_comes_from_this_computer_or_its_network(monkeypatch, address):
    monkeypatch.setattr(socket, "getaddrinfo", lambda *_, **__: [(0, 0, 0, "", (address, 443))])
    assert FETCH("https://photo.example/a.jpg", "http://plain.example/") is None


def test_neither_the_photo_nor_what_was_found_leaves(conn, project):  # noqa: F811
    asked = ask(conn, project)
    found.answer(conn, project, asked, "a", 0)
    found_photo.keep(conn, asked, [b"\xff\xd8\xffphoto"])
    assert found_photo.of(asked, 0) == b"\xff\xd8\xffphoto"
    assert card(conn, asked)["payload"]["products"][0]["photo"] == f"/api/projects/{project}/found/{asked}/0.jpg"
    assert {name: row["state"] for name, row in found.of(conn, project).items()} == {"length": "yes", "display": "found", "slider": "found"}
    call(conn, "record_measurement", project_id=project, name="slider", value_mm=34.4, how="calipers", provisional=False)
    assert found.of(conn, project)["slider"]["state"] == "measured"
    assert "found" not in db.SYNCED and "photo" not in found.kept({**CALIPERS, "photo": PAGE})
    src = pathlib.Path(found.__file__).parent
    assert {file.name for file in src.glob("*.py") if "found_photo" in file.read_text(encoding="utf-8")} == {"found.py", "serve.py"}
    conn.execute("DELETE FROM messages WHERE id = ?", (asked,))
    found_photo.keep(conn, asked, [])
    assert found_photo.of(asked, 0) is None
