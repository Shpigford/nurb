"""Going back to a size, and the shape that goes out ahead of its checks."""

import json

import pytest

from nurb import checks, db, engine_run, serve

BOX = """from nurb import *
from system import EXTRA


@part
def tray(width=40.0, wall=2.0):
    return Box(width + EXTRA, 30, 10) - Pos(0, 0, 2) * Box(width - 2 * wall, 20, 10)
"""


@pytest.fixture
def conn(tmp_path, monkeypatch):
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    conn = db.connect(tmp_path / "x.db")
    yield conn
    conn.close()


@pytest.fixture
def tray(conn):
    project = db.create_project(conn, "shop")
    db.create_part(conn, project, "system", "EXTRA = 0\n", kind="module")
    return db.create_part(conn, project, "tray", BOX)


@pytest.fixture
def built(monkeypatch):
    """The sizes the kernel was really asked for."""
    asked, real = [], engine_run._build_project

    def record(*args, **kwargs):
        asked.append(args[3])
        return real(*args, **kwargs)

    monkeypatch.setattr(engine_run, "_build_project", record)
    return asked


def project_of(conn, part):
    return conn.execute("SELECT project_id FROM parts WHERE id = ?", (part,)).fetchone()[0]


def test_going_back_to_a_size_builds_nothing(conn, tray, built):
    first, was = engine_run.run_build(conn, tray, {"width": 42.0})
    engine_run.run_build(conn, tray, {"width": 44.0})
    again, now = engine_run.run_build(conn, tray, {"width": 42.0})
    assert built == [{"width": 42.0}, {"width": 44.0}]
    assert again != first and db.latest_run(conn, tray)["id"] == again
    assert now["glb_bytes"] == was["glb_bytes"] and now["findings"] == was["findings"]
    assert not engine_run.SHAPES


def test_a_shared_module_a_measurement_and_the_printer_each_build_again(conn, tray, built):
    project = project_of(conn, tray)
    size = {"width": 42.0}
    engine_run.run_build(conn, tray, size)
    module = conn.execute("SELECT id FROM parts WHERE name = 'system'").fetchone()[0]
    db.add_revision(conn, module, "EXTRA = 5\n")
    _, wider = engine_run.run_build(conn, tray, size)
    assert len(built) == 2 and wider["stats"]["bbox"][0] == 47
    db.set_measurement(conn, project, "phone", 71.5, "calipers")
    engine_run.run_build(conn, tray, size)
    assert len(built) == 3
    db.set_printer(conn, project, "nozzle = 0.6\n")
    engine_run.run_build(conn, tray, size)
    assert len(built) == 4
    # The hardware and printer defaults saved in Settings are outside the project.
    settings = checks.global_file().parent
    settings.mkdir(parents=True, exist_ok=True)
    (settings / "hardware.toml").write_text("[insert]\n")
    engine_run.run_build(conn, tray, size)
    assert len(built) == 5
    engine_run.run_build(conn, tray, size)
    assert len(built) == 5


def test_an_edit_while_it_builds_is_never_filed_as_the_old_contents(conn, tray, monkeypatch):
    module = conn.execute("SELECT id FROM parts WHERE name = 'system'").fetchone()[0]
    real = engine_run._build_project

    def edited(*args, **kwargs):
        db.add_revision(conn, module, "EXTRA = 5\n")
        return real(*args, **kwargs)

    with monkeypatch.context() as patch:
        patch.setattr(engine_run, "_build_project", edited)
        _, result = engine_run.run_build(conn, tray)
    assert result["stats"]["bbox"][0] == 45
    db.add_revision(conn, module, "EXTRA = 0\n")
    assert engine_run.run_build(conn, tray)[1]["stats"]["bbox"][0] == 40


def test_the_shape_goes_out_before_its_checks(conn, tray, monkeypatch):
    seen = []

    def listen(kind, row_id, project_id):
        if kind in ("shape", "build"):
            shape = serve._early_shape(row_id)
            stored = conn.execute("SELECT 1 FROM build_runs WHERE id = ?", (row_id,)).fetchone()
            seen.append((kind, row_id, shape, bool(stored), serve._run_glb(conn, project_id, "tray", row_id)))

    monkeypatch.setattr(db, "listeners", [listen])
    run, result = engine_run.run_build(conn, tray, {"width": 42.0})
    (first, first_id, shape, stored, glb), (last, last_id, *_) = seen
    assert (first, first_id, stored) == ("shape", run, False) and (last, last_id) == ("build", run)
    # The same address before and after, so the page loads the geometry once.
    assert shape["glb_url"].endswith(f"run={run}") and glb == result["glb_bytes"]
    assert shape["overrides"] == {"width": 42.0} and shape["stats"]["bbox"][0] == 42
    assert not any(k.startswith("_") for k in shape["stats"])
    json.dumps(shape)
    assert not engine_run.SHAPES


def test_a_shape_whose_run_is_never_stored_is_taken_back(conn, tray, monkeypatch):
    seen = []
    monkeypatch.setattr(db, "listeners", [lambda kind, row_id, _: kind == "shape" and seen.append((kind, serve._early_shape(row_id)))])

    def refuse(*_, **__):
        raise ValueError("deleted while it built")

    monkeypatch.setattr(engine_run, "record_build", refuse)
    with pytest.raises(ValueError):
        engine_run.run_build(conn, tray)
    assert [kind for kind, _ in seen] == ["shape", "shape"]
    assert seen[0][1] and seen[1][1] is None


def test_a_failed_build_is_tried_again(conn, built):
    project = db.create_project(conn, "shop")
    part = db.create_part(conn, project, "bad", "from nurb import *\n\n\n@part\ndef bad(w=1.0):\n    raise ValueError('no')\n")
    engine_run.run_build(conn, part)
    engine_run.run_build(conn, part)
    assert len(built) == 2




def test_a_build_that_read_outside_its_project_is_never_kept(conn, built, tmp_path):
    import trimesh

    project = db.create_project(conn, "shop")
    scan = tmp_path / "scan.stl"
    sources = {
        "scanned": f"load_mesh({str(scan)!r}, units='mm')",
        "opened": f"Box(float(open({str(tmp_path / 'size.txt')!r}).read()), 10, 10)",
        "lettered": "add_text(Box(60, 20, 4), 'AB', font='No Such Font')",
    }
    for size in (20, 40):
        trimesh.creation.box((size, 10, 10)).export(scan)
        (tmp_path / "size.txt").write_text(str(size))
        for name, shape in sources.items():
            row = conn.execute("SELECT id FROM parts WHERE name = ?", (name,)).fetchone()
            part = row["id"] if row else db.create_part(
                conn, project, name, f"from nurb import *\n\n\n@part\ndef {name}():\n    return {shape}\n")
            _, result = engine_run.run_build(conn, part)
            # Never cached: the file it read is not in the key, so a later build cannot
            # be served a stale copy of it.
            assert "_build_key" not in result["stats"], name
            if result["error"]:
                # Where the worker is sealed (macOS), a read outside the project is
                # refused outright rather than read and left uncached.
                assert "can only read files in its own project" in result["error"], name
            elif name != "lettered":
                assert result["stats"]["bbox"][0] == size, name
    assert len(built) == 6
