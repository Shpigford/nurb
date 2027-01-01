"""Export saves a whole project through the same routes as the buttons in Make and Assemble. So a
file saved there is the file those buttons give, as long as a route answers the same twice."""

import io
import re
import threading
import zipfile

import pytest
from starlette.applications import Starlette
from starlette.testclient import TestClient

from nurb import db, serve

pytestmark = pytest.mark.xdist_group("make_export")  # one process, because `shop` takes long to make

# What the libraries write anew each time: when a file was made, its own id, and how many things the
# kernel has numbered since it started. Everything else has to be the same, byte for byte.
STAMPS = (
    rb"/ID\[<\w+><\w+>\]", rb"/(Creation|Mod)Date ?\(D:[^)]*\)",
    rb"\$(FINGERPRINT|VERSION)GUID\s+2\s+\{[-0-9A-F]+\}", rb"\$TD(CREATE|UPDATE)\s+40\s+[\d.]+", rb"@ \d{4}-\d\d-\d\dT[-:.+\d]+",
    rb'UUID="[^"]*"', rb"FILE_NAME\(.*?\);", rb"NEXT_ASSEMBLY_USAGE_OCCURRENCE\('\d+'",
)


def same(body):
    """A file without its stamps, for comparing two of them."""
    if body.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(body)) as archive:
            return {name: same(archive.read(name)) for name in archive.namelist()}
    if body.startswith(b"ISO-10303"):
        body = re.sub(rb"\s+", b"", body)  # a longer number wraps its line in another place
    for stamp in STAMPS:
        body = re.sub(stamp, b"", body, flags=re.S)
    return body


PLATE = '''from nurb import *

@part
def vise_plate():
    plate = Box(120, 80, 4.7625) - Pos(40, 20, 0) * Cylinder(4, 10)
    return made(plate, "ordered", "Vise plate", material="3/16 in mild steel")
'''


@pytest.fixture(scope="module")
def shop(tmp_path_factory):
    """One project with something for every tool, as the starters make it."""
    conn = db.connect(tmp_path_factory.mktemp("export") / "nurb.db", check_same_thread=False)
    _, routes, _ = serve._routes(conn, threading.Lock(), None, "t", 0)
    client = TestClient(Starlette(routes=[r for r in routes if getattr(r, "path", "").startswith("/api/")]))
    project = db.create_project(conn, "Shop", folder=True)
    for name in ("step_stool", "coasters", "jar_labels", "catch_all_tray"):
        assert client.post(f"/api/projects/{project}/starters", json={"name": name}).status_code == 200
    db.create_part(conn, project, "vise_plate", PLATE)
    yield client, project, {row["name"]: (row["id"], row["current_revision_id"]) for row in db.parts_of(conn, project)}
    conn.close()


@pytest.mark.parametrize("part, tail, sent", [
    ("step_stool", "sheets/pdf", {"paper": "letter"}),
    ("step_stool", "sheets/pdf", {"paper": "a4"}),
    ("step_stool", "instructions", {}),
    ("coasters", "laser/file", {"sheet": 1}),
    ("coasters", "instructions", {}),
    ("jar_labels", "cutter/file", {"sheet": 1}),
    ("catch_all_tray", "cnc/file", {"sheet": 1}),
    ("vise_plate", "order/file", {"name": "Vise plate"}),
])
def test_make_gives_the_same_file_twice(shop, part, tail, sent):
    client, _, parts = shop
    one, two = (client.post(f"/api/parts/{parts[part][0]}/{tail}", json={"values": {}, **sent}) for _ in range(2))
    assert one.status_code == 200, one.text
    assert same(one.content) == same(two.content)
    assert one.headers["content-disposition"] == two.headers["content-disposition"]


@pytest.mark.parametrize("fmt", ["3mf", "stl", "step"])
def test_the_print_and_3d_files_hold_the_same_model_twice(shop, fmt):
    client, project, parts = shop
    part, revision = parts["step_stool"]
    one, two = (client.post(f"/api/projects/{project}/export", json={"format": fmt, "parts": [{"id": part, "revision": revision}]}) for _ in range(2))
    assert one.status_code == 200, one.text
    assert same(one.content) == same(two.content)
