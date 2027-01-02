"""A test never touches somebody's own settings, printers or slicers, however it was started."""

import os
import pathlib
import subprocess
import sys

import pytest

from nurb import bambu_discovery, only_a_test, slicing

STRAY = """
from test_serve import *

def test_in_this_process():
    from nurb import workshop
    workshop.add_workshop_printer("bambu_a1")
"""


@pytest.mark.parametrize("named", [False, True])
def test_a_file_without_our_conftest_leaves_the_workshop_alone(tmp_path, named):
    """A file from elsewhere imports a test, and its engine opens the usual settings folder."""
    config = tmp_path / "home" / ".config"
    mine = config / "nurb" / "config.toml"
    mine.parent.mkdir(parents=True)
    mine.write_text('printers = ["bambu_h2c"]\nprofile = "bambu_h2c"\n', encoding="utf-8")
    stray = tmp_path / "elsewhere" / "test_stray.py"
    stray.parent.mkdir()
    stray.write_text(STRAY, encoding="utf-8")
    env = {k: v for k, v in os.environ.items() if k not in ("XDG_CONFIG_HOME", "NURB_HOME", "APPDATA", "PYTEST_CURRENT_TEST", "PYTEST_ADDOPTS") and not k.startswith("PYTEST_XDIST")}
    env |= {"HOME": str(tmp_path / "home"), "USERPROFILE": str(tmp_path / "home"), "PYTHONPATH": str(pathlib.Path(__file__).parent)}
    if named:
        env["XDG_CONFIG_HOME"] = str(config)
    done = subprocess.run(
        [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", f"--rootdir={stray.parent}", str(stray), "-k", "in_this_process or custom_printers_bed"],
        env=env, cwd=stray.parent, capture_output=True, text=True, timeout=120)
    assert "2 failed" in done.stdout and "A test may not use the settings in" in done.stdout, done.stdout[-3000:] + done.stderr
    assert [f.name for f in mine.parent.iterdir()] == ["config.toml"]
    assert mine.read_text(encoding="utf-8") == 'printers = ["bambu_h2c"]\nprofile = "bambu_h2c"\n'


def test_no_printer_on_the_network():
    with pytest.raises(only_a_test.Refused):
        only_a_test.printer("192.168.1.40")
    with pytest.raises(only_a_test.Refused):
        bambu_discovery.discover(seconds=0)


def test_no_slicer_somebody_installed(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing.subprocess, "run", lambda *a, **k: pytest.fail("it was started"))
    with pytest.raises(only_a_test.Refused):
        slicing._start(["/Applications/BambuStudio.app/Contents/MacOS/BambuStudio", "--slice"], "BambuStudio", tmp_path, 1)
    only_a_test.slicer([str(tmp_path / "slicer")])
    monkeypatch.setenv("NURB_INSTALLED_SLICERS", "1")
    only_a_test.slicer(["/Applications/BambuStudio.app"])
