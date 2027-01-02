"""The country the system is set to, on each of the three."""

import sys

import pytest

from nurb import region


def test_this_system_answers():
    """On GitHub's Macs and Windows this is the real call."""
    said = {"darwin": region._mac, "win32": region._windows}.get(sys.platform, region._linux)()
    assert said is None if sys.platform.startswith("linux") and not said else len(said) == 2 and said.isupper()


@pytest.mark.parametrize(("env", "country"), [({"LANG": "de_DE.UTF-8"}, "DE"), ({"LANG": "en_US.UTF-8", "LC_MONETARY": "de_AT.UTF-8"}, "AT"), ({"LANG": "C.UTF-8"}, None), ({}, None)])
def test_linux_goes_by_its_formats(monkeypatch, env, country):
    for name in ("LC_ALL", "LC_MONETARY", "LANG"):
        monkeypatch.delenv(name, raising=False)
    for name, value in env.items():
        monkeypatch.setenv(name, value)
    assert region._linux() == country


def test_a_system_that_says_nothing_or_fails_is_no_country(monkeypatch):
    def broken():
        raise OSError

    for kind in ("_mac", "_windows", "_linux"):
        monkeypatch.setattr(region, kind, broken)
    region.country.cache_clear()
    assert region.country() is None and region.currency() is None
    region.country.cache_clear()
