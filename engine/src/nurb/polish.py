"""The polish pass: chamfer as much of a set as the kernel will take.

`chamfer` is all or nothing. One edge that cannot land takes the whole call down, and
the natural response is to shrink the set by hand until it builds. That is how a part
with ninety exposed edges ends up with three chamfered ones, and it is why the same
doctrine produces far more chamfers in a GUI, where a human adds them one feature at a
time and works around each collision individually.

The doctrine describes this algorithm and used to leave every project to write it. It
was 35 lines in one `system.py`, which meant the next project would write it again or,
far more likely, skip it and hand-narrow the set, which is exactly what the rule exists
to prevent.
"""

import collections
import collections.abc
import contextvars
import functools
import hashlib

from build123d import chamfer as _chamfer

# What OCCT says when a chamfer will not land. The same strings the verification
# matches on, because both are asking the same question: did the kernel refuse, or did
# the part refuse in its own words.
KERNEL = ("Failed creating a chamfer", "BRep_API")

# What each polish() call in the running build kept and dropped, so the build can say
# which edges were left sharp. A context the builder opens around the part function,
# like `meshpart.ROOT`, rather than an attribute on the returned shape: a part goes on
# to fuse, cut and color what polish hands back, and every one of those makes a new
# shape that would drop the attribute. None outside a build, where nothing listens.
LOG = contextvars.ContextVar("nurb_polish", default=None)

# The kernel died on an edge of this build, which no `except` can catch. So it runs once more with every edge left as it is.
SHARP = False


# The viewer draws each dropped edge, so a list past this is a part where polish mostly
# failed, and the count says that better than two hundred lines on screen.
SHOWN = 200


def sharp_edges(shape):
    """(asked, kept, placed) across every polish() call in the build of `shape`, or None
    when the part never called polish.

    `placed` is the dropped edges that still sit on `shape`, in the part's own
    coordinates, the same ones inspect and the findings use. An edge is recorded where
    polish saw it, and a part that stands, moves or repeats what polish returned leaves
    that place behind, and drawing it there would point at empty air. So an edge is
    placed only when its start, middle or end still touches `shape`: any one, because a
    chamfer that did land can eat into a dropped neighbor and leave only its foot.
    The rest count toward `asked - kept` and are never placed.
    """
    log = getattr(shape, "_nurb_polish", None)
    if not log:
        return None
    cached = getattr(shape, "_nurb_sharp", None)
    if cached is not None:
        return cached
    dropped = [edge for _, _, gone in log for edge in gone]
    # About half a millisecond a point on the notch parts, against builds of seconds.
    placed = [
        e for e in dropped[:SHOWN]
        if any(shape.distance_to(e.position_at(t)) < 0.01 for t in (0.5, 0.0, 1.0))
    ]
    report = (sum(asked for asked, _, _ in log), sum(kept for _, kept, _ in log), placed)
    shape._nurb_sharp = report
    return report


def stats(shape):
    """The build stats entry: the counts, and each dropped edge's midpoint and path."""
    report = sharp_edges(shape)
    if report is None:
        return None
    asked, kept, placed = report
    sharp = []
    for edge in placed:
        straight = edge.geom_type.name == "LINE"
        steps = 1 if straight else 16
        path = [edge.position_at(i / steps) for i in range(steps + 1)]
        mid = edge.position_at(0.5)
        sharp.append(
            {
                "at": [round(mid.X, 2), round(mid.Y, 2), round(mid.Z, 2)],
                "length": round(edge.length, 2),
                "line": [round(c, 3) for v in path for c in (v.X, v.Y, v.Z)],
            }
        )
    return {"asked": asked, "kept": kept, "sharp": sharp}


def _advice(count, size, word):
    """What the doctrine knows about this failure, said at the moment it happens.

    The kernel's own message is "try a smaller length value(s)", and the doctrine is
    explicit that following it would never have found the real rule: a chamfer fails
    for room, not for length. Shrinking it is the one response that makes a part quietly
    worse, because a 0.4mm chamfer lands and then reads as a defect on the print.

    So the rule goes here rather than only in the design rules. This is the most common way
    a part stops building, and an error is the one place a reader is guaranteed to be
    looking.
    """
    lines = [
        "",
        f"  A {word} fails for room, not for length, and shrinking it is usually the",
        f"  wrong fix. Two {word}ed convex edges need more than {2 * size:g}mm of face between",
        f"  them, and a single one needs more than {size:g}mm.",
    ]
    if count > 1:
        lines += [
            "",
            f"  This call passed {count} edges as one batch, and a batch is all or nothing:",
            "  one edge that cannot land takes the whole call down. Every edge in it very",
            "  likely chamfers fine on its own, so testing them one at a time will report",
            "  that nothing is wrong.",
            "",
            # `!r` not `:g`: a size is a measurement, and this codebase reads a bare `1`
            # as a count. Suggested code has to echo back the float the caller passed.
            f"  polish(shape, edges, {size!r}) bisects the set for you and keeps the halves that",
            "  build, which is what the doctrine prescribes instead of narrowing by hand.",
        ]
    else:
        lines += [
            "",
            "  A single edge that fails at every length is the other case: its end lands on",
            "  a vertex with four faces and only three edges between them, and OCCT has no",
            "  cap for that corner. Chamfer in two passes and reselect from the result.",
        ]
    lines += ["", '  More on it: read_guide(topic="kernel-failures").']
    return "\n".join(lines)


def _count(objects):
    try:
        return len(list(objects))
    except TypeError:  # a single Edge or Vertex, which is not iterable
        return 1


def _guarded(fn, word, objects, size, *args, **kwargs):
    # A generator would be exhausted by the failing call, so the count in the message
    # would read zero and the advice would describe the wrong case. Lists, ShapeLists
    # and a single Edge are all left alone.
    if isinstance(objects, collections.abc.Iterator):
        objects = list(objects)
    try:
        return fn(objects, size, *args, **kwargs)
    except Exception as exc:
        if not any(k in str(exc) for k in KERNEL):
            raise
        # Same type and same opening line, so the kernel matching and any
        # caller catching ValueError still work. `from None` because the original adds
        # nothing a reader wants: it is the same sentence again under a C++ frame.
        raise type(exc)(f"{exc}\n{_advice(_count(objects), size, word)}") from None


@functools.wraps(_chamfer)
def chamfer(objects, length, *args, **kwargs):
    """build123d's `chamfer`, with the doctrine's guidance on failure."""
    return _guarded(_chamfer, "chamfer", objects, length, *args, **kwargs)


# Which edges landed, for a body already polished once in this process. A slider that
# leaves a body alone would otherwise pay for every failed half of the same bisect again.
# Only the choice is kept: the chamfer itself runs every time, so the answer is the one
# the search gives.
_LANDED = collections.OrderedDict()
LANDED_LIMIT = 256


def _key(shape, edges, size):
    """The body to the byte, and the edges asked for, by where each sits in it. None for
    edges of some other body, and for a list of solids, which is no one body to write out."""
    from build123d import Shape
    from nanocct.BinTools import BinTools, BinTools_FormatVersion

    place = {e: i for i, e in enumerate(shape.edges())}
    if not edges or not isinstance(shape, Shape) or any(e not in place for e in edges):
        return None
    body = BinTools.Write_s(shape.wrapped, False, False, BinTools_FormatVersion.BinTools_FormatVersion_CURRENT)
    return hashlib.blake2b(body, digest_size=16).digest(), tuple(place[e] for e in edges), size


def polish(shape, edges, size):
    """Chamfer as much of `edges` as will land, and stop there.

    Try the set; where it fails, bisect and keep the halves that build.

    **A batch is refused if it makes a face smaller than a corner triangle.** Three
    chamfers meeting at a convex corner leave about `0.866 * size ** 2`, which the
    doctrine allows outright; anything smaller is chamfers colliding, and that is what
    "keep chamfering until it stops working" would otherwise walk straight into.
    Counted as a delta, so geometry that was already small before the pass does not
    veto every candidate.

    Edges are taken longest first with ties broken on position, so the result does not
    depend on the order they arrived in.

    Every attempt chamfers the original solid with the whole accepted set at once, never
    the result of the last attempt. An edge belongs to the shape it was selected from
    and `chamfer` reads its target off that shape, so applying batches in sequence would
    quietly keep re-chamfering the first body and hand it back.

    This does not choose what to polish. Deciding which edges are exposed, which are
    mating geometry and which are concave is the part's judgement and stays in the part.
    """
    floor = 0.8 * size**2

    def tiny(solid):
        return len([f for f in solid.faces() if f.area < floor])

    allowance = tiny(shape)
    kept, best = [], shape

    def lands(candidate):
        try:
            # The raw kernel call, not the guarded one: bisecting expects failures and
            # discards them, so building the guidance text here would be advice nobody
            # reads, once per attempt.
            out = _chamfer(candidate, size)
        except Exception:
            return None
        return out if tiny(out) <= allowance else None

    def take(batch):
        nonlocal kept, best
        out = lands(kept + batch)
        if out is not None:
            kept, best = kept + batch, out
            return
        if len(batch) == 1:
            return  # this one cannot land beside what is already there
        half = len(batch) // 2
        take(batch[:half])
        take(batch[half:])

    ordered = sorted(edges, key=lambda e: (-e.length, e.center().X, e.center().Y, e.center().Z))
    key = _key(shape, ordered, size)
    if key in _LANDED:
        kept = [ordered[i] for i in _LANDED[key]]
        best = _chamfer(kept, size) if kept else shape
        _LANDED.move_to_end(key)
    elif not SHARP:
        take(ordered)
        if key is not None:
            _LANDED[key] = tuple(i for e in kept for i, o in enumerate(ordered) if o is e)
        if len(_LANDED) > LANDED_LIMIT:
            _LANDED.popitem(last=False)
    log = LOG.get()
    if log is not None:
        # Identity, not equality: two distinct edges can compare equal in build123d.
        landed = {id(e) for e in kept}
        log.append((len(ordered), len(kept), [e for e in ordered if id(e) not in landed]))
    return best
