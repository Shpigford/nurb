import json
import locale
import os
import shutil
import sys
import tempfile

import pytest

# Test modules that import build123d at collection time need nurb's Windows
# font guard before build123d 0.11.1 scans the system font folders.
if os.name == "nt":
    import nurb  # noqa: F401


def pytest_ignore_collect(collection_path):
    """What Windows leaves out isn't even read there."""
    if os.environ.get("NURB_TEST_SHARD") and sys.platform == "win32":
        import shares

        return collection_path.name in shares.SAME_ON_WINDOWS or None


def pytest_collection_modifyitems(config, items):
    """NURB_TEST_ONLY=<file> keeps the tests it names, in its order, and those nobody has written down yet (scripts/changed.py).
    NURB_TEST_SHARD=i/n keeps one machine's share of the suite (tests/shares.py)."""
    if file := os.environ.get("NURB_TEST_ONLY"):
        with open(file, encoding="utf-8") as said:
            only, known = json.load(said)
        place, known = {test: i for i, test in enumerate(only)}, set(known)
        rank = lambda item: place.get(f"engine/{item.nodeid}", place.get(f"engine/{item.nodeid.split('::')[0]}", None if f"engine/{item.nodeid}" in known else len(place)))  # noqa: E731
        config.hook.pytest_deselected(items=[item for item in items if rank(item) is None])
        items[:] = sorted((item for item in items if rank(item) is not None), key=rank)
    if shard := os.environ.get("NURB_TEST_SHARD"):
        import shares

        keep = shares.mine(items, shard)
        left = set(map(id, keep))
        config.hook.pytest_deselected(items=[item for item in items if id(item) not in left])
        items[:] = keep


def pytest_configure(config):
    """A folder for the builds that all test processes share (tests/once.py)."""
    if "NURB_TEST_ONCE" not in os.environ:  # the processes of xdist have it from the first one
        os.environ["NURB_TEST_ONCE"] = tempfile.mkdtemp(prefix="nurb-once-")
        # What a whole file shares is made before `hermetic_global_config` gives each test its own.
        os.environ["XDG_CONFIG_HOME"] = os.path.join(os.environ["NURB_TEST_ONCE"], "settings")
        os.environ.pop("NURB_HOME", None)
        config.add_cleanup(lambda: shutil.rmtree(os.environ.pop("NURB_TEST_ONCE"), ignore_errors=True))
        import once

        config.add_cleanup(once.tidy)
    if (folder := os.environ.get("NURB_TEST_TOUCHED")) and (hasattr(config, "workerinput") or not config.getoption("numprocesses", None)):
        import touched

        config.pluginmanager.register(touched.Recorder(folder))


@pytest.hookimpl(tryfirst=True)
def pytest_cmdline_main(config):
    """More than a minute of tests, as one process would take, have their turn in this computer's queue (scripts/queue.sh). Few start at once."""
    if "PYTEST_XDIST_WORKER" in os.environ or os.environ.get("CI") or os.environ.get("NURB_QUEUED") or os.environ.get("SLOT_HELD") or config.option.collectonly:
        return
    import shares

    if shares.expected(config.args, config.option.keyword) > 60:
        sys.path.append(os.path.join(os.path.dirname(__file__), "..", "..", "scripts"))
        import queued

        sys.path.pop()
        config.pluginmanager.getplugin("capturemanager").stop_global_capturing()  # or what runs then would write where pytest listens
        queued.again()


def pytest_xdist_auto_num_workers(config):
    """`-n auto` is what this computer has free (tests/places.py)."""
    import places

    return places.take()


def pytest_runtest_logreport(report):
    """NURB_TEST_TIMES=<file> keeps what each step of each test took."""
    file = os.environ.get("NURB_TEST_TIMES")
    if file and "PYTEST_XDIST_WORKER" not in os.environ:
        with open(file, "a", encoding="utf-8") as out:
            out.write(json.dumps([report.nodeid, report.when, round(report.duration, 3), getattr(report, "worker_id", ""), round(report.start, 2), report.outcome]) + "\n")


@pytest.fixture(autouse=True)
def the_language_stays():
    """A test that writes a 3MF with lib3mf itself leaves the process in "C", where files are ASCII. See `builder.write_3mf`."""
    language = locale.setlocale(locale.LC_ALL)
    yield
    locale.setlocale(locale.LC_ALL, language)


@pytest.fixture(autouse=True)
def nothing_asks_before_building(monkeypatch):
    """An imported or shared part waits for the person before it builds, and the suite
    imports and lands parts everywhere. test_approval.py turns the question back on to test it."""
    from nurb import engine_run

    monkeypatch.setattr(engine_run, "needs_approval", lambda conn, project_id: False)


@pytest.fixture(autouse=True)
def every_build_is_quick(monkeypatch):
    """nurb makes a picture by itself only of a design that builds fast, and a slow machine of GitHub's takes longer than that for a tile."""
    from nurb import saved_sizes

    monkeypatch.setattr(saved_sizes, "QUICK", 120)


@pytest.fixture(autouse=True)
def workers_start_at_once(monkeypatch, request):
    """See tests/forked.py."""
    if sys.platform == "linux":
        import forked
        from nurb import engine_run

        if request.module.__name__ not in forked.STARTED:
            monkeypatch.setattr(engine_run, "_Alone", forked.Worker)


@pytest.fixture(autouse=True)
def hermetic_global_config(monkeypatch, tmp_path_factory):
    """The developer's real ~/.config/nurb/config.toml must never leak into the
    suite: it names their printer, and every default-context assertion would
    quietly become an assertion about their workshop."""
    config = tmp_path_factory.mktemp("xdg")
    monkeypatch.setenv("XDG_CONFIG_HOME", str(config))
    # Every test is someone with a connected printer. The Mac's build worker may not read this
    # file, and 1.43.0 shipped a build that tried, because no test had one.
    (config / "nurb").mkdir()
    (config / "nurb" / "printer-connections.toml").write_text("[test]\n", encoding="utf-8")
    # Same for the v2 database: NURB_HOME would point the suite at the developer's own.
    monkeypatch.delenv("NURB_HOME", raising=False)


@pytest.fixture(autouse=True)
def no_real_boards(monkeypatch):
    """A board on the developer's desk is theirs. No test may even look for one."""
    from nurb import board_finding

    monkeypatch.setattr(board_finding, "ports", list)


@pytest.fixture(autouse=True)
def a_pretend_drive_has_nothing_to_wait_for(monkeypatch):
    """nurb waits until each file is really on a board's drive. In a test that drive is a folder, and the disk of a busy machine of
    GitHub's once took so long over hundreds of them that the test was ended after four minutes."""
    monkeypatch.setattr(os, "fsync", lambda file: None)


@pytest.fixture(autouse=True)
def no_board_runs_on():
    """What a pretend board runs can go on until somebody stops it, like a real one that waits for its computer. Those of a test
    that is over took the time of all the others, until a round on Windows never came to its end."""
    yield
    if "pretend_board" in sys.modules:
        assert not sys.modules["pretend_board"].end(), "a pretend board runs on after its test"


@pytest.fixture(autouse=True)
def no_real_shops(monkeypatch, request):
    """A list with a part nurb knows has its page read. In the suite nobody is online, and everybody lives in the US."""
    from nurb import costs, pages, products, region

    if request.module.__name__ != "test_region":
        monkeypatch.setattr(region, "country", lambda: "US")
    monkeypatch.setattr(products, "_held_back", {})
    monkeypatch.setattr(costs, "OWN_SECONDS", 2)
    if request.module.__name__ != "test_products":
        def offline(link):
            raise pages.Later(link)

        monkeypatch.setattr(products, "_read", offline)


@pytest.fixture(autouse=True)
def no_real_pages(monkeypatch, request):
    """A design names the pages its numbers come from, and nurb opens them. The suite never goes online:
    test_quotes.py tries the opening itself and test_read_page.py the reading, against names and pages of their own."""
    from nurb import pages

    def offline(url, seconds=None):
        raise pages.Later(url)

    if request.module.__name__ not in ("test_quotes", "test_read_page"):
        monkeypatch.setattr(pages, "read", offline)


def pytest_addoption(parser):
    parser.addoption("--installed-slicers", action="store_true", help="Run integration tests that launch installed slicers")


@pytest.fixture(autouse=True)
def no_installed_slicers(monkeypatch, tmp_path, request):
    """The slicers in the developer's /Applications must not answer for the ones a
    test lays out: a real PrusaSlicer or Bambu Studio turns up in every discovery
    assertion on a Mac that has one."""
    from nurb import slicing

    if request.config.getoption("--installed-slicers") and "installed_slicer" in request.fixturenames:
        return
    # A spawned engine or serve imports slicing again, outside this monkeypatch.
    empty = tmp_path / "empty-applications"
    monkeypatch.setenv("NURB_SLICER_APPLICATIONS", str(empty))
    monkeypatch.setattr(slicing, "APPLICATIONS", empty)


@pytest.fixture
def systems_open(monkeypatch):
    """Systems are on for this test, and so they are in its build workers: a spare one from another test was started while they were
    off, and then no part says where it uses a fit."""
    from nurb import engine_run, systems

    monkeypatch.setattr(systems, "OPEN", True)
    monkeypatch.setenv("NURB_SYSTEMS", "1")
    monkeypatch.setattr(engine_run, "_WORKER", engine_run._EngineWorker())
    monkeypatch.setattr(engine_run, "_PARKED", type(engine_run._PARKED)())
    yield
    for one in (engine_run._WORKER, *engine_run._PARKED.values()):
        one._stop()


@pytest.fixture
def installed_slicer(request, monkeypatch):
    if not request.config.getoption("--installed-slicers"):
        pytest.skip("use --installed-slicers to launch a local slicer")
    from nurb import engine_run, slicing

    exe = slicing.app(**request.param)
    if not exe:
        pytest.skip("no compatible slicer installed")
    # A warm worker from an ordinary test still has its isolated environment.
    monkeypatch.setenv("NURB_INSTALLED_SLICERS", "1")
    worker = engine_run._EngineWorker()
    monkeypatch.setattr(engine_run, "_WORKER", worker)
    try:
        yield exe
    finally:
        worker._stop()
