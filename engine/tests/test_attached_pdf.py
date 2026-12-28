"""PDFs made here, one like a datasheet and one like a drawing, because no maker's file belongs in the repository."""

import base64
import json
import urllib.error

import pytest
from nurb import attached_pdf, callouts
from test_callouts import BORE
from test_serve import free_port, home, post, serving  # noqa: F401


def pdf(*pages):
    """Each page is a list of lines."""
    objects, kids = ["<</Type/Catalog/Pages 2 0 R>>", "", "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"], []
    for lines in pages:
        said = "BT /F1 9 Tf 12 TL 30 800 Td " + " ".join(f"({line}) Tj T*" for line in lines) + " ET"
        objects.append(f"<</Length {len(said)}>>stream\n{said}\nendstream")
        objects.append(f"<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents {len(objects)} 0 R/Resources<</Font<</F1 3 0 R>>>>>>")
        kids.append(f"{len(objects)} 0 R")
    objects[1] = f"<</Type/Pages/Kids[{' '.join(kids)}]/Count {len(kids)}>>"
    body = "%PDF-1.4\n" + "".join(f"{n} 0 obj{it} endobj\n" for n, it in enumerate(objects, 1))
    return (body + f"trailer<</Size {len(objects) + 1}/Root 1 0 R>>\n%%EOF").encode()


PROSE = ["The sensor talks over two wires and wants three volts and little current all day long"] * 12


def test_a_datasheet_shows_the_page_with_its_sizes():
    contents = ["Contents", "Physical Dimensions 7"]
    read = attached_pdf.read(pdf(contents, *[PROSE] * 5, ["Physical Dimensions", "18.0", "25.5", "3.1", "1.27", "0.9"], PROSE))
    assert read["pages"] == 8 and not read["sheet"]
    assert [(page["page"], page["drawn"]) for page in read["shown"]] == [(7, True)]
    assert base64.b64decode(read["shown"][0]["jpeg"]).startswith(b"\xff\xd8")
    assert "Page 7:\nPhysical Dimensions" in read["text"] and "Page 2:\nThe sensor talks" in read["text"]


def test_a_drawing_is_one_sheet_and_a_long_text_keeps_the_shown_page(monkeypatch):
    sheet = attached_pdf.read(pdf(["Bracket", "41.5", "20.0"]))
    assert sheet["sheet"] and sheet["shown"][0]["drawn"]
    monkeypatch.setattr(attached_pdf, "MOST_LETTERS", 120)
    said = attached_pdf._said(["a" * 100, "b" * 100, "the size"], {2})
    assert "Page 1:" in said and "Page 3:\nthe size" in said and "Left out: page 2." in said


def test_what_is_no_pdf_is_refused(home):  # noqa: F811
    with serving(home, free_port()) as url:
        send = lambda data: json.loads(post(f"{url}/api/pdf", {"data": base64.b64encode(data).decode()})[2])  # noqa: E731
        assert send(pdf(["Bracket", "41.5"]))["pages"] == 1
        for broken in (b"no pdf", b"%PDF-1.4 and nothing"):
            with pytest.raises(urllib.error.HTTPError) as refused:
                send(broken)
            assert refused.value.code == 400


def test_a_datasheet_leaves_out_what_is_unclear():
    unclear = [BORE, dict(BORE, value=0.625), dict(BORE, feature="width", value=2)]
    assert callouts.resolve(unclear, 2)[1]
    sizes, question = callouts.resolve(unclear, 2, ask=False)
    assert question is None and [size["name"] for size in sizes] == ["width"]
