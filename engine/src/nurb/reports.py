"""Faults in nurb or the kernel that the desktop app sends as crash reports.

The engine holds no Sentry client. The desktop shell owns the DSN and the person's
switch, and reads the serve's stderr, which the build worker shares. A line that
starts with MARK is one report, as JSON. A report names nurb's and build123d's own
functions and counts, and never anything of the person's: no part names, source,
parameters or geometry.

A failure the person's own code caused is not a fault and is never reported. These
are: the build worker dying, the kernel failing inside one of nurb's helpers, a
plain bug in nurb, the computer refusing nurb a file, and how a library came
through a kernel upgrade.
"""

import json
import linecache
import pathlib
import sys

from . import db

MARK = "nurb-report: "
NURB = pathlib.Path(__file__).resolve().parent

# One report per fault per process. A slider dragged across a broken range would
# otherwise send the same fault on every step.
_sent = set()
_said = set()

# The build worker's reports, while it holds them for the serve. Windows starts the
# worker without the serve's stderr, so the worker hands them back with each result.
held = None


def report(kind, **tags):
    key = (kind, *sorted(tags.items()))
    if key in _sent:
        return
    _sent.add(key)
    line = json.dumps({"kind": kind, "kernel": kernel(), "tags": {k: v for k, v in tags.items() if v is not None}})
    if held is not None:
        held.append(line)
    else:
        say(line)


def say(line):
    # Every project's worker has a memory of its own, and one fault is one report.
    if line in _said:
        return
    _said.add(line)
    print(MARK + line, file=sys.stderr, flush=True)


def kernel():
    from importlib.metadata import version

    try:
        return f"build123d {version('build123d')}, nanocct {version('nanocct')}"
    except Exception:
        return None


def _module(frame):
    return frame.f_globals.get("__name__", "?")


def _ours(filename):
    path = pathlib.Path(filename).resolve()
    return path.is_relative_to(NURB) and path.name != "when_used.py"  # that only hands a call on to build123d


def _hands_on(filename):
    """recall.py stands round build123d's own functions, so that a design's `fillet` runs through it: what fails below it is the design's."""
    return _ours(filename) and pathlib.Path(filename).name == "recall.py"


def _stack(exc, part_path):
    """(frames, their lines, the index of the person's own last one or None)."""
    part = pathlib.Path(part_path).resolve()
    # The person's code is every file in the project, not only this part: a sibling
    # that use() builds, and the shared modules any part imports, are theirs too.
    project = part.parent.parent if part.parent.name == "parts" else part.parent

    def mine(filename):
        path = pathlib.Path(filename)
        return path.is_absolute() and path.resolve().is_relative_to(project) and not _ours(filename)

    frames, tb_lines = [], []
    tb = exc.__traceback__
    while tb is not None:
        frames.append(tb.tb_frame)
        tb_lines.append(tb.tb_lineno)
        tb = tb.tb_next
    return frames, tb_lines, max((i for i, f in enumerate(frames) if mine(f.f_code.co_filename)), default=None)


def system_failed(exc, part_path):
    """Whether the computer refused nurb a file of nurb's own, and if so report it.

    With none of the person's code running, any such error is nurb's. Below a helper their
    code called, only a refusal is: a file that is missing there is one the part named.
    """
    if not isinstance(exc, OSError):
        return False
    frames, tb_lines, last_part = _stack(exc, part_path)
    if last_part is not None and not isinstance(exc, PermissionError):
        return False
    below = range(0 if last_part is None else last_part + 1, len(frames))
    at = max((i for i in below if _ours(frames[i].f_code.co_filename)), default=None)
    if at is None or linecache.getline(frames[at].f_code.co_filename, tb_lines[at]).strip().startswith("raise"):
        return False
    report(
        "helper_failed",
        reason="system",
        helper=f"{_module(frames[at])}.{frames[at].f_code.co_name}",
        failed_in=f"{_module(frames[-1])}.{frames[-1].f_code.co_name}",
        error=type(exc).__name__,
    )
    return True


def build_failed(exc, part_path):
    """Report a build failure that is nurb's fault, not the part's.

    Two shapes count. A part called one of nurb's helpers, and the failure came from
    below it, in build123d or the kernel: OCCT refusing geometry a helper made. Or
    nurb's own code raised the kind of error that is a bug, not a refusal.
    """
    # Only what ran after the person's own last line: the helper it called, and below.
    frames, tb_lines, last_part = _stack(exc, part_path)
    # `system_failed` has the refused files. nurb's own code has no syntax errors, so one is in a file that the part uses.
    if last_part is None or isinstance(exc, (PermissionError, SyntaxError)):
        return
    below = frames[last_part + 1 :]
    helper = next((f for f in below if _ours(f.f_code.co_filename) and (f is below[-1] or not _hands_on(f.f_code.co_filename))), None)
    if helper is None:
        return
    innermost = below[-1]
    if _ours(innermost.f_code.co_filename):
        # A `raise` in nurb is a refusal written for the person, whatever its type.
        # Python itself raising one of these inside nurb is a bug.
        said = linecache.getline(innermost.f_code.co_filename, tb_lines[-1]).strip()
        if said.startswith("raise") or not isinstance(exc, (TypeError, AttributeError, IndexError, KeyError, NameError, SystemError)):
            return
        reason = "bug"
    else:
        reason = "kernel"
    report(
        "helper_failed",
        reason=reason,
        helper=f"{_module(helper)}.{helper.f_code.co_name}",
        failed_in=f"{_module(innermost)}.{innermost.f_code.co_name}",
        error=type(exc).__name__,
    )


def crash_site(dump, scratch):
    """Where the build worker died: the innermost nurb and build123d functions in the faulthandler
    dump that ran above the part's own code, and that code's own line, which never goes in a report.

    The dump lists the most recent call first, and the person's files all live under
    `scratch`, so the scan stops at the first of them: below it is nurb's builder,
    which is on every stack and says nothing about the crash."""
    scratch = pathlib.Path(scratch).resolve()
    found = {"nurb": None, "build123d": None, "part": None}
    for line in dump.splitlines():
        line = line.strip()
        if not line.startswith('File "'):
            continue
        filename, _, rest = line[6:].partition('"')
        name = rest.rpartition(" in ")[2]
        path = pathlib.Path(filename).resolve()
        if path.is_relative_to(scratch):
            found["part"] = f"{rest.rpartition(' in ')[0].strip(', ')} of {path.name}"
            break
        if found["nurb"] is None and path.is_relative_to(NURB) and not _hands_on(path):
            found["nurb"] = ".".join(["nurb", *path.relative_to(NURB).with_suffix("").parts, name])
        if found["build123d"] is None and "build123d" in path.parts:
            found["build123d"] = f"{path.stem}.{name}"
    return found


def worker_crashed(found, exitcode):
    """Report the build worker dying, with what `crash_site` found."""
    report("worker_crashed", exitcode=exitcode, nurb_frame=found["nurb"], build123d_frame=found["build123d"])


def kernel_rebuild(conn):
    """Once the library has rebuilt on a new kernel, report how many parts that built
    before still build, how many broke, and how many changed size, then forget them.

    Called when the background builder runs out of work, so a part still unbuilt is
    waiting for the person to approve it, and is counted as that."""
    if conn.execute("SELECT 1 FROM kernel_rebuild LIMIT 1").fetchone() is None:
        return
    rows = conn.execute(
        "SELECT kernel_rebuild.volume AS before, kernel_rebuild.findings AS findings_before, run.status,"
        " json_extract(run.stats, '$.volume') AS after, json_array_length(run.findings) AS findings_after"
        " FROM kernel_rebuild JOIN parts ON parts.current_revision_id = kernel_rebuild.revision_id AND parts.archived = 0"
        " LEFT JOIN build_runs AS run ON run.id = ("
        "   SELECT id FROM build_runs WHERE revision_id = kernel_rebuild.revision_id AND overrides = '{}'"
        "   ORDER BY started_at DESC LIMIT 1)"
    ).fetchall()
    if rows:
        built = [row for row in rows if row["status"] is not None]
        report(
            "kernel_rebuild",
            parts=len(rows),
            broke=sum(row["status"] != "ok" for row in built),
            # A dropped chamfer moved the gridfinity shelf by 0.08%, so the bar sits below that.
            changed_volume=sum(
                row["status"] == "ok" and bool(row["before"]) and row["after"] is not None
                and abs(row["after"] - row["before"]) > 5e-4 * abs(row["before"])
                for row in built
            ),
            changed_findings=sum(row["status"] == "ok" and row["findings_after"] != row["findings_before"] for row in built),
            unbuilt=len(rows) - len(built),
        )
    with db.transaction(conn):
        conn.execute("DELETE FROM kernel_rebuild")
