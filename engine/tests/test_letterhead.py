"""Every page nurb prints has its mark and a link to nurb.app in the corner, and every letter of a name."""

import ctypes
import math

import pypdfium2
import pypdfium2.raw as raw
import pytest
import trimesh

from nurb import cutlist, document, letterhead, making, outlines, published, published_plan, sheets, true_size
from test_sheets import panel


def plan(*names, corner=0):
    cut = []
    for n, name in enumerate(names):
        p = {**panel(n, 400 + 20 * n, 200, 1), "letter": making.LETTERS[n], "name": name, "holes": [], "openings": [], "grooves": [], "slants": [], "eased": False}
        length, width = p["size"]
        cut.append({**p, "outline": [[0, 0], [length, 0], [length, width - corner], [length * 0.4, width], [0, width]] if corner else [[0, 0], [length, 0], [length, width], [0, width]]})
    return sheets.plan(cut, {}, {"units": "mm", "tools": [], "materials": []})


def steps(text="Put it together.", title="Tote"):
    box = trimesh.creation.box((40, 30, 20)).export(file_type="glb")
    return document.pdf([document.page(str(n), text, [(box, "iso", "Box")], (title, f"{n} / 2")) for n in (1, 2)])


def on_paper(paper="letter"):
    row = {"name": "Plate"}
    outer = [[0, 0], [500, 0], [500, 80], [0, 80]]
    return true_size.pdf(row, outer, [outlines.ring([40, 40, 7])], "Tote", "", paper)


def links(data):
    """For each page, [(where it goes, its box)] of its links."""
    out = []
    with pypdfium2.PdfDocument(data) as doc:
        for page in doc:
            here = []
            for k in range(raw.FPDFPage_GetAnnotCount(page)):
                note, box, words = raw.FPDFPage_GetAnnot(page, k), raw.FS_RECTF(), ctypes.create_string_buffer(100)
                raw.FPDFAnnot_GetRect(note, box)
                raw.FPDFAction_GetURIPath(doc, raw.FPDFLink_GetAction(raw.FPDFAnnot_GetLink(note)), words, 100)
                here.append((words.value, (box.left, box.bottom, box.right, box.top)))
                raw.FPDFPage_CloseAnnot(note)
            out.append(here)
    return out


@pytest.mark.parametrize("paper", cutlist.PAPERS)
def test_every_page_links_to_nurb_also_in_a_joined_file(paper):
    cut = cutlist.pdf(plan("Side", "End", corner=60), "Tote", paper)
    for data, pages in ((cut, 3), (steps(), 2), (on_paper(paper), 3 if paper == "letter" else 2), (cutlist.before(cut, steps()), 5), (cutlist.before(on_paper(paper), cut), None)):
        found = links(data)
        assert pages is None or len(found) == pages
        assert all([where for where, _ in page] == [b"https://nurb.app"] for page in found)


def test_a_long_pdf_of_steps_has_room_for_500_and_stays_plain_enough_to_publish():
    pages = [document.page(str(n), "Put it together. " * 12, [(trimesh.creation.icosphere(radius=n).export(file_type="glb"), "iso", "Ball")] * 6, ("Tote", f"{n} / 2")) for n in (1, 2)]
    short, long = document.pdf(pages), document.pdf(iter(pages), published_plan.STEPS)
    published.look("steps", "files/building-steps.pdf", long)
    assert len(long) < 0.75 * len(short) and len(long) / 2 * published_plan.STEPS < published.FILE
    with pypdfium2.PdfDocument(long) as doc:
        assert next(doc[0].get_objects()).get_px_size() == document.PAGE


@pytest.mark.parametrize("make", [lambda: cutlist.pdf(plan("Side"), "Tote"), steps, on_paper], ids=["cut list", "steps", "true size"])
def test_the_mark_is_black_on_white_inside_its_link(make):
    data = make()
    for at, [(_, (left, bottom, right, top))] in enumerate(links(data)):
        with pypdfium2.PdfDocument(data) as doc:
            image, high = doc[at].render(scale=4).to_pil().convert("L"), doc[at].get_height()
        corner = image.crop([round(v * 4) for v in (left, high - top, right, high - bottom)])
        assert corner.getextrema()[0] < 5
        # The dots a printer with one ink prints: enough for the mark and its words, and none around them.
        black = corner.point(lambda v: 255 * (v < 128))
        assert 0.15 < black.histogram()[255] / (black.width * black.height) < 0.5
        x0, y0, x1, y1 = black.getbbox()
        assert x0 > 0 and y0 > 0 and x1 < black.width and y1 < black.height


def test_a_name_prints_in_the_script_it_was_typed_in():
    names = ["Långsida", "Półka", "Полка", "Ράφι", "Đèn trái", "棚板", "Tür “links”"]
    with pypdfium2.PdfDocument(cutlist.pdf(plan(*names), "Книжная полка")) as doc:
        words = doc[0].get_textpage().get_text_bounded()
    assert all(name in words for name in [*names, "Книжная полка"])
    # A name with letters no font here has is not printed with some of them gone.
    # A count at the end is left out, and the x of a word never is.
    assert [cutlist.printable(name, "Panel") for name in ("Shelf ×2", "Shelf x 2", "Shelf x4", "Box 2", "Toolbox 3", "Planter 4x8")] == ["Shelf", "Shelf", "Shelf", "Box 2", "Toolbox 3", "Planter 4x8"]
    assert cutlist.printable("선반", "Panel") == cutlist.printable("מדף", "Panel") == "Panel"


def test_a_fraction_keeps_its_size_and_a_sign_is_never_a_box():
    said = lambda text: "".join(part for _, part in letterhead.runs(text, letterhead.REGULAR))  # noqa: E731
    assert said("½ in, 1½ in and 2 ¾ in") == "1/2 in, 1-1/2 in and 2 3/4 in"
    assert all(font for font, _ in letterhead.runs("5 ± 0.2 mm, 25 µm, 3 m², 90° − 1…", letterhead.REGULAR))
    assert letterhead.runs("11-3/16 × 9", letterhead.BOLD) == [(letterhead.BOLD, "11-3/16 × 9")]


def test_a_long_name_stops_before_the_page_number():
    long = "A shelf with a name that goes on and on " * 5
    assert cutlist.pdf(plan(long, long, corner=60), long) and steps(title=long)
    for data in (cutlist.pdf(plan(long, corner=60), long), true_size.pdf({"name": long}, [[0, 0], [90, 0], [90, 80], [0, 80]], [], long, "", "letter")):
        with pypdfium2.PdfDocument(data) as doc:
            for page in doc:
                boxes = [obj.get_bounds() for obj in page.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT])]
                assert not [1 for n, a in enumerate(boxes) for b in boxes[n + 1 :] if min(a[2], b[2]) - max(a[0], b[0]) > 1 and min(a[3], b[3]) - max(a[1], b[1]) > 1]


def test_a_corner_number_stands_off_a_slanted_side():
    # The End of the tool tote, as its page draws it.
    ring = [(0, 260), (137, 260), (297, 186), (297, 92), (137, 17), (0, 17)]
    slopes = [(ring[1], ring[2]), (ring[3], ring[4])]
    spots = cutlist._beside(ring, [4.5] * 6, (0, 17, 297, 260), (), slopes)
    assert not [1 for spot in spots for line in slopes if cutlist._on(spot, 4.5, line)]
    assert all(math.dist(spot, corner) < 16 for spot, corner in zip(spots, ring))
