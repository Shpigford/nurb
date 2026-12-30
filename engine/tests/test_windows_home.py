"""Windows library upgrades, entirely inside a temporary user profile."""

import os

import pytest

from nurb import checks, db, only_a_test, platform_support

pytestmark = pytest.mark.skipif(os.name != "nt", reason="Windows profile and rename semantics")


@pytest.fixture
def homes(tmp_path, monkeypatch):
    monkeypatch.setenv("USERPROFILE", str(tmp_path))
    monkeypatch.setenv("APPDATA", str(tmp_path / "Redirected Roaming"))
    monkeypatch.delenv("XDG_CONFIG_HOME", raising=False)
    monkeypatch.setattr(only_a_test, "running", lambda: False)  # this profile is the test's own
    return tmp_path / ".config" / "nurb", tmp_path / "Redirected Roaming" / "nurb"


def test_windows_fresh_install(homes, tmp_path, monkeypatch):
    legacy, roaming = homes
    platform_support.migrate_windows_home()
    assert checks.global_file() == roaming / "config.toml"
    assert db.home() == roaming
    assert not legacy.exists()
    monkeypatch.delenv("APPDATA")
    assert db.home() == tmp_path / "AppData" / "Roaming" / "nurb"


def test_move_the_library_once_with_all_its_settings(homes):
    legacy, roaming = homes
    legacy.mkdir(parents=True)
    conn = db.connect(legacy / "nurb.db")
    try:
        project = db.create_project(conn, "Shelf")
        db.create_part(conn, project, "bracket", "width = 25")
    finally:
        conn.close()
    (legacy / "config.toml").write_text('profile = "bambu_a1_mini"')
    (legacy / "sync.json").write_text('{"device":"desktop"}')
    (legacy / "connect.json").write_text('{"port":7379}')
    for _ in range(2):
        platform_support.migrate_windows_home()
        assert not legacy.exists()
        assert db.home() == roaming
        assert checks.global_file().read_text() == 'profile = "bambu_a1_mini"'
        assert (roaming / "sync.json").read_text() == '{"device":"desktop"}'
        assert (roaming / "connect.json").read_text() == '{"port":7379}'
        conn = db.connect()
        try:
            assert db.parts_of(conn, project)[0]["source"] == "width = 25"
        finally:
            conn.close()


def test_overrides_never_move_the_default_library(homes, tmp_path, monkeypatch):
    legacy, roaming = homes
    legacy.mkdir(parents=True)
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "state"))
    platform_support.migrate_windows_home()
    assert db.home() == tmp_path / "state"
    assert legacy.exists() and not roaming.exists()
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "custom"))
    assert db.home() == tmp_path / "state"
    assert checks.global_file() == tmp_path / "custom" / "nurb" / "config.toml"
    monkeypatch.delenv("NURB_HOME")
    platform_support.migrate_windows_home()
    assert db.home() == tmp_path / "custom" / "nurb"
    assert legacy.exists() and not roaming.exists()


def test_existing_directories_never_merge_or_overwrite(homes):
    legacy, roaming = homes
    for directory in homes:
        directory.mkdir(parents=True)
        (directory / "config.toml").write_text(directory.parent.name)
    (legacy / "nurb.db").write_bytes(b"old")
    platform_support.migrate_windows_home()
    assert db.home() == legacy
    (roaming / "nurb.db").write_bytes(b"new")
    platform_support.migrate_windows_home()
    assert db.home() == roaming
    assert (legacy / "nurb.db").read_bytes() == b"old"
    assert (roaming / "nurb.db").read_bytes() == b"new"
    for directory in homes:
        assert (directory / "config.toml").read_text() == directory.parent.name


def test_busy_library_stays_usable_until_the_next_launch(homes):
    legacy, roaming = homes
    legacy.mkdir(parents=True)
    fd = platform_support.take_lock(legacy / "serve.lock")
    try:
        platform_support.migrate_windows_home()
        assert db.home() == legacy
        assert not roaming.exists()
    finally:
        os.close(fd)
    platform_support.migrate_windows_home()
    assert db.home() == roaming
