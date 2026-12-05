"""A build only ever sees its own project's shared files."""

from nurb import builder

# Imports its project's shared file while the part function runs, after load() has
# already cleaned up: the shape a helper that runs a sibling part's file takes.
LATE = '''
import pathlib, sys
from nurb import *

ROOT = str(pathlib.Path(__file__).parent.parent)

@part
def a():
    sys.path.insert(0, ROOT)
    try:
        import system
    finally:
        sys.path.remove(ROOT)
    return system.WIDTH
'''

PLAIN = '''
from nurb import *
from system import HEIGHT

@part
def b():
    return HEIGHT
'''


def test_a_shared_file_imported_while_a_part_runs_does_not_reach_another_project(tmp_path):
    for project, shared, name, source in (
        ("project_a", "WIDTH = 10.0\n", "a", LATE),
        ("project_b", "HEIGHT = 20.0\n", "b", PLAIN),
    ):
        (tmp_path / project / "parts").mkdir(parents=True)
        (tmp_path / project / "system.py").write_text(shared)
        (tmp_path / project / "parts" / f"{name}.py").write_text(source)

    assert builder.load(tmp_path / "project_a" / "parts" / "a.py")() == 10.0
    assert builder.load(tmp_path / "project_b" / "parts" / "b.py")() == 20.0
