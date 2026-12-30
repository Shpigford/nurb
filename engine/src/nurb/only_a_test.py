"""What a test of nurb's may never touch: somebody's own settings, a printer on their network, a slicer they installed.

A run once got past `conftest.py`, from a file outside `tests`, and left its made-up printers in a real workshop. So nurb itself
refuses: pytest names the running test in the environment however it was started, and every engine a test starts inherits that."""

import os
import pathlib
import sys
import tempfile


class Refused(RuntimeError):
    """Nothing in nurb catches this by name: the test is to fail."""


def running():
    return "PYTEST_CURRENT_TEST" in os.environ


def settings(folder, usual):
    """`folder`, unless a test runs and it is where nurb keeps them for everybody."""
    if running() and folder in usual:
        raise Refused(f"A test may not use the settings in {folder}. Set XDG_CONFIG_HOME to a scratch folder, as tests/conftest.py does.")
    return folder


def printer(host):
    if running() and not host.startswith("127."):
        raise Refused("A test may not reach a printer on the network. Use 127.0.0.1.")


def slicer(command):
    """A test's own stand-in is a script in the temporary folder, or one for the Python that runs the tests.
    `--installed-slicers` sets the switch."""
    if not running() or os.environ.get("NURB_INSTALLED_SLICERS") or command[0] == sys.executable:
        return
    if not pathlib.Path(command[0]).resolve().is_relative_to(pathlib.Path(tempfile.gettempdir()).resolve()):
        raise Refused(f"A test may not start {command[0]}. Use a stand-in in tmp_path, or --installed-slicers.")
