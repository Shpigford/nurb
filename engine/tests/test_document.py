"""export_document: pages with pictures of parts, as a PDF or one PNG per page."""

import json
import re

import pytest

from nurb import db, mcp_server

BASE = "http://127.0.0.1:7373"

PARTS = {
    "base": """from nurb import *


@part
def base(size=40.0):
    return Box(size, size, 6)
""",
    "peg": """from nurb import *


@part
def peg():
    return Pos(0, 0, 13) * Box(10, 10, 20)
""",
    "kit": """from nurb import *


@assembly
def kit(step: int = 2):
    placed = [use("base")]
    if step >= 2:
        placed.append(Pos(0, 0, 25 if step == 2 else 0) * use("peg"))
    return placed
""",
}


@pytest.fixture
def project(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    conn = db.connect(tmp_path / "x.db", check_same_thread=False)
    project_id = db.create_project(conn, "Kit")
    for name, source in PARTS.items():
        result = mcp_server.dispatch(conn, "write_part_source", {"project_id": project_id, "part_name": name, "source": source}, BASE)
        assert result.is_error is False, result.content[0].text
    yield conn, project_id
    conn.close()


def pages():
    return [
        {"heading": "Parts", "pictures": [{"part_name": "base", "label": "1 x base"}, {"part_name": "peg", "label": "1 x peg"}]},
        {"text": "Lay the base flat.", "pictures": [{"part_name": "kit", "values": {"step": 1}}]},
        {"text": "Push the peg into the middle of the base.", "pictures": [{"part_name": "kit", "view": "1,-1,0.3"}]},
    ]


def export(conn, project_id, out, **extra):
    args = {"project_id": project_id, "title": "Kit assembly", "pages": pages(), "folder": str(out), **extra}
    return mcp_server.dispatch(conn, "export_document", args, BASE)


def test_writes_a_pdf_of_every_page_and_shows_them(project, tmp_path):
    conn, project_id = project
    runs = conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0]

    result = export(conn, project_id, tmp_path)
    assert result.is_error is False, result.content[0].text
    answer = json.loads(result.content[0].text)
    assert answer["files"] == [str(tmp_path / "Kit assembly.pdf")] and answer["pages"] == 3
    data = (tmp_path / "Kit assembly.pdf").read_bytes()
    assert data.startswith(b"%PDF") and len(re.findall(rb"/Type\s*/Page\b(?!s)", data)) == 3
    assert any(c.type == "image" for c in result.content)
    # A step drawn at other values is a picture, not the build the app shows.
    assert conn.execute("SELECT COUNT(*) FROM build_runs").fetchone()[0] == runs

    again = json.loads(export(conn, project_id, tmp_path).content[0].text)
    assert again["files"] == [str(tmp_path / "Kit assembly 2.pdf")]  # never over the first


def test_writes_one_png_per_page(project, tmp_path):
    conn, project_id = project
    result = export(conn, project_id, tmp_path, format="png")
    assert result.is_error is False, result.content[0].text
    files = json.loads(result.content[0].text)["files"]
    assert files == [str(tmp_path / f"Kit assembly {n}.png") for n in (1, 2, 3)]
    assert all((tmp_path / f"Kit assembly {n}.png").read_bytes().startswith(b"\x89PNG") for n in (1, 2, 3))


@pytest.mark.parametrize(
    "page, said",
    [
        ({"pictures": [{"part_name": "lid"}]}, "no part called lid"),
        ({"pictures": [{"part_name": "base", "view": "sideways"}]}, "no view called 'sideways'"),
        ({"pictures": [{"part_name": "base", "values": {"size": -5.0}}]}, "base at {'size': -5.0} did not build"),
        ({"heading": "WWWWWWWWWWWWWWWW", "pictures": [{"part_name": "base"}]}, "too wide for the page"),
    ],
)
def test_refuses_a_page_it_cannot_draw(project, tmp_path, page, said):
    conn, project_id = project
    args = {"project_id": project_id, "title": "Kit", "pages": [page], "folder": str(tmp_path)}
    result = mcp_server.dispatch(conn, "export_document", args, BASE)
    assert result.is_error is True and said in result.content[0].text
    assert not list(tmp_path.glob("Kit*"))


def test_a_label_wider_than_its_picture_is_fitted_rather_than_refused(project, tmp_path):
    """A parts page labels each picture with a part's own name, which nobody chose to fit a page."""
    conn, project_id = project
    crowded = {"pictures": [{"part_name": "base", "label": "W" * 30}] * 6}
    args = {"project_id": project_id, "title": "Kit", "pages": [crowded], "folder": str(tmp_path)}
    result = mcp_server.dispatch(conn, "export_document", args, BASE)
    assert result.is_error is False, result.content[0].text
    assert (tmp_path / "Kit.pdf").exists()


def test_labels_share_one_size_and_shrink_or_wrap_before_they_are_cut():
    from PIL import Image, ImageDraw

    from nurb import document

    draw = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    fits = lambda font, lines, width: all(draw.textlength(line, font=font) <= width for line in lines)

    # The parts page of an eight-part assembly: four pictures across.
    width = (document.PAGE[0] - 2 * document.MARGIN - 3 * document.GUTTER) // 4
    names = ["1 x Chore board name strip", "6 x Star coin", ""]
    font, labels = document._fit_labels(draw, names, width)
    assert " ".join(labels[0]) == names[0] and labels[1] == [names[1]] and labels[2] == []
    assert all(fits(font, lines, width) for lines in labels)

    # Six across, with a name that has no space to break at: cut short, but still inside its picture.
    narrow = (document.PAGE[0] - 2 * document.MARGIN - 5 * document.GUTTER) // 6
    font, (cut,) = document._fit_labels(draw, ["W" * 30], narrow)
    assert font.size == 20 and cut[-1].endswith("…") and fits(font, cut, narrow)


def test_a_long_document_still_says_where_it_is_and_shows_every_page(project, tmp_path):
    """The sheet of pages is sized to fit the result, so its words are never dropped."""
    conn, project_id = project
    step = {"text": "Push the peg into the middle of the base.", "pictures": [{"part_name": "kit"}, {"part_name": "base", "view": "top"}]}
    args = {"project_id": project_id, "title": "Kit", "pages": [step] * 24, "folder": str(tmp_path)}
    result = mcp_server.dispatch(conn, "export_document", args, BASE)
    assert result.is_error is False, result.content[0].text
    assert json.loads(result.content[0].text)["files"] == [str(tmp_path / "Kit.pdf")]
    assert any(c.type == "image" for c in result.content)


def test_a_title_a_file_name_cannot_hold_is_tidied(project, tmp_path):
    conn, project_id = project
    args = {"project_id": project_id, "title": "Kit\x00 2/3: lid", "pages": [{"pictures": [{"part_name": "base"}]}], "folder": str(tmp_path)}
    result = mcp_server.dispatch(conn, "export_document", args, BASE)
    assert json.loads(result.content[0].text)["files"] == [str(tmp_path / "Kit 2-3- lid.pdf")]


def test_the_strip_button_draws_an_assemblys_instructions_without_an_agent(project):
    """Parts first, then one step per part bottom up, then the finished thing."""
    import threading

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import serve

    conn, project_id = project
    ids = dict(conn.execute("SELECT name, id FROM parts WHERE project_id = ?", (project_id,)).fetchall())
    kit = ids["kit"]
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if "/api/" in getattr(r, "path", "")]))

    answer = client.post(f"/api/parts/{kit}/instructions", json={})
    assert answer.status_code == 200, answer.text
    assert answer.headers["content-disposition"] == 'attachment; filename="Kit instructions.pdf"'
    # Parts, base (lowest), peg, done.
    assert answer.content.startswith(b"%PDF") and len(re.findall(rb"/Type\s*/Page\b(?!s)", answer.content)) == 4

    refused = client.post(f"/api/parts/{ids['base']}/instructions", json={})
    assert refused.status_code == 409 and "no steps" in refused.json()["error"]
