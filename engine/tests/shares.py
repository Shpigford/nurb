"""Which tests each of GitHub's machines runs, so that all of them are done at about the same time.

NURB_TEST_SHARD=i/n keeps one share. It goes by `times.json`, what each file and each slow test took the last time somebody wrote it
down (.github/scripts/test_times.py), and longest first. Nothing breaks when that is old, the shares only get uneven."""

import collections
import json
import math
import os
import pathlib
import re
import sys

FILE = pathlib.Path(__file__).with_name("times.json")
NEW = 0.5  # seconds for a test nobody has measured

# Drawing and arithmetic, with nothing of the system in it: the same on Windows, which GitHub's machines are slow at, so there only
# `uv run pytest` runs these. Whatever starts a program, writes a file somebody keeps, holds a wall or talks to a board runs on both,
# and so does every new file until somebody puts it here.
SAME_ON_WINDOWS = {f"test_{name}.py" for name in """
    bearings bending board_files board_kicad board_listen board_makers board_page board_story board_traces board_versions
    cable_channel_fit callouts can_do chains chamfer_errors circuit clashes clearance cnc compartments contacts convexity crown
    cutter designs facing family feet fine fit_history footprints gears glue going_online gridfinity grille grip grip_lid hand
    hinges holes in_place_motion inplace inside instructions joints known_parts labels lamps laser looks magnets making
    motion_clearance mounts moving needed next_steps not_saved notch_fit object_fit opening_diagrams ordered orient orings
    own_board own_words pegboards pico_example pico_plant pieces plate pocket polish_report print_together probe qr reach reading
    ready_online ready_parts ready_plant reduce relationships review revision_compare robot_example robot_stand rooms sdf seat
    sheets show_with showing side_nut snaps soldering span_memo springs stand_in_motion standing starters step_tools text threads
    ties tower unfinished units variants views week_network wheels_in_a_room wifi_words wiring_picture
""".split()}

# Of the hundred tests that start a serve, ten seconds each there, those about its start, its files and locks, and what other
# programs and computers may ask of it. The rest is what a route answers.
SERVE_ON_WINDOWS = re.compile("serve|server|port|token|engine|health|refusal_arrives|hangs_up|url|lock|held|file|folder|import|photo|attached|bytes|websocket|web_may|message_stored|deleting|connections|newer_nurb")

# Files that stay on one machine, spread over its processes: they build the same designs, which `once` then makes only once.
TOGETHER = {"test_robot_example.py"}

# The first machine alone builds the page that the engine serves.
FIRST = "test_serve_read_only.py"
PAGE = 100.0  # what that takes, for four processes


def of(item):
    return item.nodeid.split("::")[0].rsplit("/", 1)[-1]


def split(items, n, times, busy=0):
    """`items` as n lists, where the first machine is `busy` with something else for so many of its seconds. Those with the same `xdist_group` stay together, because what they share takes longest to make."""
    slow, files = times.get("tests", {}), times.get("files", {})
    units = collections.defaultdict(list)
    for item in items:
        group = item.get_closest_marker("xdist_group")
        units[f"@{group.args[0]}" if group else of(item) if of(item) in TOGETHER else item.nodeid].append(item)
    takes = lambda item: slow.get(item.nodeid.removeprefix("tests/"), files.get(of(item), NEW))  # noqa: E731
    shares, full = [[] for _ in range(n)], [busy] + [0.0] * (n - 1)
    for name, unit in sorted(units.items(), key=lambda u: (of(u[1][0]) != FIRST, -sum(map(takes, u[1])), u[0])):
        i = 0 if of(unit[0]) == FIRST else full.index(min(full))
        shares[i] += unit
        full[i] += sum(map(takes, unit))
    return shares


QUICK = 700.0  # seconds of tests for one machine in a quick run, all four processes together: about five minutes
UNKNOWN = 3.0  # a test that nobody has measured, in a file nobody has either


def machines(only, known, most=6):
    """How many machines the quick run takes for the tests that `picked.fit` chose: one, unless a change touches very much."""
    times = json.loads(FILE.read_text("utf-8"))["linux"]
    inside = collections.defaultdict(list)
    for test in known:
        inside[test.split("::")[0]].append(test)

    def takes(test):
        file = test.split("::")[0]
        if "::" not in test:
            path = FILE.parents[2] / file
            written = len(re.findall(r"^def test_", path.read_text("utf-8"), re.M)) if path.exists() else 0
            return max(sum(takes(one) for one in inside[file] if "::" in one), written * UNKNOWN if file.rsplit("/", 1)[-1] not in times["files"] else 0)
        return times["tests"].get(test.removeprefix("engine/tests/"), times["files"].get(file.rsplit("/", 1)[-1], UNKNOWN))

    return max(1, min(most, math.ceil(sum(map(takes, dict.fromkeys(only))) / QUICK)))


def expected(args, keyword=""):
    """Seconds that one process takes for what somebody asked pytest for: files, and tests in them. About, because of `-k` only the words count."""
    times = json.loads(FILE.read_text("utf-8"))["linux"]
    words = [word for word in re.findall(r"\w+", keyword or "") if word not in ("and", "or", "not")]
    total = 0.0
    for arg in args:
        file, _, test = arg.partition("::")
        name = os.path.basename(file)
        if not name.endswith(".py"):
            return math.inf  # the whole folder
        named = {one: took for one, took in times["tests"].items() if one.startswith(f"{name}::{test}") and (not words or any(word in one for word in words))}
        total += sum(named.values())
        if not test and not words and os.path.exists(file):
            written = len(re.findall(r"^def test_", pathlib.Path(file).read_text("utf-8"), re.M))
            total += times["files"].get(name, NEW) * max(written - len({one.split("[")[0] for one in named}), 0)
    return total


def mine(items, shard):
    i, n = map(int, shard.split("/"))
    if sys.platform == "win32":
        items = [item for item in items if of(item) not in SAME_ON_WINDOWS and (of(item) != "test_serve.py" or SERVE_ON_WINDOWS.search(item.nodeid.split("::")[1]))]
    times = json.loads(FILE.read_text("utf-8")) if FILE.exists() else {}
    return split(items, n, times.get(sys.platform, times.get("linux", {})), PAGE if sys.platform == "linux" and not os.environ.get("NURB_TEST_ONLY") else 0)[i]
