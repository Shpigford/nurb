"""Playing out the jobs of a design: when, at which sizes, and what it came to. It runs in the serve, beside everything else.

The frame knows nothing of marbles or hooks. A kind of job (`job_runs.KINDS`) has seven functions: `plain`, `shape`, `worth`, `known`,
`cases`, `run` and `judge`. Six of them are called in the build worker by `job_runs`, and `judge` in here, on plain numbers. An outcome
is a list of goals, each with `ok`, `off` and perhaps a `number`, and that is all the search needs.

A design without a job costs one look for a word in its source. One with a job is built and shown as always, and only then it is
played, after whatever a person asks for. What it came to is kept under everything it came from, so a version that is restored
has its own, and a design that changed has none until it is played again.
"""

import ast
import collections
import contextlib
import hashlib
import json
import math
import os
import queue
import threading
import time
import traceback

from . import crew, db, edit, engine_run, job_runs, materialize, saved_sizes, shared

# The one switch for all of it. While it is closed, no design is played, and neither a person nor an agent hears of it.
# NURB_PLAY=1 opens it for one run, to try it.
OPEN = os.environ.get("NURB_PLAY") == "1"
VERSION = 2  # of how it is searched and judged
KEPT = 300  # results on disk
SETTLED = "safe", "enough"  # what `worth` says when a run can't show anything new
WAIT = 50.0  # seconds an agent's question waits: some of them give up on a tool after a minute
PATIENCE = 240  # seconds for one size, like a build
SPREAD, ROUNDS = 12, 4  # sizes for each size that varies, and how often it looks closer
MOST = 8  # sizes at once. Each is a process with a CAD kernel of its own, and their runs take the other cores
FEW = 4  # cases after which a size is left when more than one of them went wrong
BEGIN = 40  # cases of the long test in which the best sizes are held against each other
MOST_CASES = 10_000  # more than any kind has
TRADES, CLOSER = 4, 12  # how often it draws a curve through what it has tried, and how many sizes it then tries
ROOM = 0.15  # of a range. A size that is so far from all that fail is in the middle of what works
OURS = ("runs", "holds", "when")  # what an agent doesn't need of a design's runs
_found = {}  # part: the sizes that were found for it, until they are in the design or it is another one
_lock, _jobs, _worker = threading.Condition(), collections.OrderedDict(), None


class Over(Exception):
    """The design has changed, or nobody wants it any more."""


# ---------------------------------------------------------------- what is known already


def key_of(conn, part):
    said = [VERSION, part["name"], saved_sizes._files(conn, part["project_id"], part["name"])]
    return hashlib.blake2b(json.dumps(said).encode(), digest_size=16).hexdigest()


def _file(key):
    return db.home() / "jobs" / f"{key}.json"


def _read(key):
    """What was kept, when the kinds it is of still play the same way."""
    try:
        said = json.loads(_file(key).read_text(encoding="utf-8"))
        return said if all(job_runs.kind_of(job["kind"]).VERSION == job["version"] for job in said["jobs"] if "kind" in job) else None
    except (OSError, ValueError, KeyError, TypeError):
        return None


def _keep(key, said):
    from .weeks import _write

    try:
        _write(_file(key), said)
        for old in sorted(_file(key).parent.glob("*.json"), key=lambda one: -one.stat().st_mtime)[KEPT:]:
            old.unlink(missing_ok=True)
    except OSError as exc:  # a full disk: it is played again the next time somebody looks
        print(f"  could not keep a played job: {exc}", flush=True)


def looked(conn, part, search=False):
    """What the jobs of this design came to, None for a design without one, and how far it is while it runs. `search` is for an
    agent that is at work on it: then nurb also looks for better sizes."""
    if not OPEN or not job_runs.has(part["source"]) or engine_run.needs_approval(conn, part["project_id"]):
        return None
    run = db.latest_run(conn, part["id"], part["current_revision_id"])
    if run is None or run["status"] != "ok":
        return None  # its shape comes first
    global _worker
    key = key_of(conn, part)
    with _lock:
        now = _jobs.get(part["id"])
        if now and now["key"] != key:
            now["stop"].set()  # the design has changed since
            now = None
        if now is None or now["stop"].is_set():
            said = _read(key) or _put_in(conn, part, key)
            if said and not (search and said.get("could_search")):
                return said
            path = conn.execute("PRAGMA database_list").fetchone()["file"]
            now = _jobs[part["id"]] = {"key": key, "path": path, "part": dict(part), "stop": threading.Event(), "search": search, "stage": "playing", "tried": 0, "first": said}
            _jobs.move_to_end(part["id"])
        now["search"] |= search
        if _worker is None:
            _worker = threading.Thread(target=_work, name="jobs", daemon=True)
            _worker.start()
        return {"state": "running", "stage": now["stage"], "tried": now["tried"], "first": now["first"]}


def _settled(job, first):
    """Whether there is nothing to hold against the first design: it is on the safe side, and so was that one, or this kind has nothing to compare."""
    return job["state"] in SETTLED or (first["state"] in SETTLED and job.get("settled", False))


def _written(source, module, size, value):
    """This source with another number for one of its sizes."""
    if module:
        return shared.set_setting(source, size, value)
    source, _, skipped = edit.apply_to_source(source, {size: value})
    if skipped:
        raise ValueError(f"{size} {skipped[0][1]}")
    return source


def _sources(conn, part):
    return {one["name"]: (one["kind"] == "module", one["source"] or "") for one in db.parts_of(conn, part["project_id"])}


def _put_in(conn, part, key):
    """What is known of a design that is the last one with the sizes nurb found for it and nothing else: everything, so it isn't played again."""
    if part["id"] not in _found:
        return None
    before, said = _found[part["id"]]
    before = dict(before)
    try:
        for name, value in said["better"].items():
            file, dot, size = name.partition(".")
            file, size = (file, size) if dot else (part["name"], name)
            before[file] = before[file][0], _written(*reversed(before[file]), size, value)
        now = _sources(conn, part)
        if now.keys() != before.keys() or any(ast.dump(ast.parse(now[name][1])) != ast.dump(ast.parse(before[name][1])) for name in now):
            return None
    except (KeyError, ValueError, SyntaxError, edit.EditError):
        return None
    said = {**{k: v for k, v in said.items() if k != "better"}, "now": "chosen"}
    _keep(key, said)
    return said


def looking(part_id):
    return part_id in _jobs


def wait(part_id):
    with _lock:
        _lock.wait_for(lambda: part_id not in _jobs, WAIT)


def stop(part_id):
    with _lock:
        if now := _jobs.get(part_id):
            now["stop"].set()


# ---------------------------------------------------------------- the work


def _work():
    """What changed last comes first."""
    global _worker
    while True:
        with _lock:
            if not _jobs:
                _worker = None
                return
            part_id, now = next(reversed(_jobs.items()))
        try:
            with (one := _Round(now)).folders, contextlib.closing(one):
                said = one.go()
        except Over:
            said = None
        except Exception:
            traceback.print_exc()
            said = {"state": "done", "jobs": [], "why": "nurb failed while it played this. That is a fault in nurb and says nothing about the design"}
        if said and not now["stop"].is_set():
            _keep(now["key"], said)
        with _lock:
            if _jobs.get(part_id) is now:
                del _jobs[part_id]
            _lock.notify_all()
        db.changed("project", now["part"]["project_id"], now["part"]["project_id"])


def _nice(value, lo, hi, whole):
    """A size somebody would write down."""
    if whole:
        return int(min(max(round(value), math.ceil(lo)), math.floor(hi)))
    step = 10.0 ** math.floor(math.log10((hi - lo) / 20))
    step *= 5 if (hi - lo) / 20 >= 5 * step else 2 if (hi - lo) / 20 >= 2 * step else 1
    return round(min(max(round(value / step) * step, lo), hi), 4)


class _Round:
    """One design, from its first run to what there is to say."""

    def __init__(self, now):
        self.now, self.part, self.ran, self.ranges, self.first = now, now["part"], {}, {}, {}
        self.seen = set()  # every size that was tried
        self.missed = {}  # the sizes that looked good and fell through the long test, with what they came to there
        self.begun = {}  # what came out of the beginning of it
        self.long = {}  # what came out of the long test, by size
        self.crew, self.wanted = [], queue.SimpleQueue()
        self.folders, self.copies, self.copying = contextlib.ExitStack(), {}, threading.Lock()

    # ------------------------------------------------ asking a worker

    def ask(self, values, when, hands=1, **more):
        """What the jobs did at these sizes. Asked again when somebody's own build went first."""
        while True:
            if self.now["stop"].is_set():
                raise Over
            request = {"op": "job", "scratch_root": None, "database_path": self.now["path"], "project_id": self.part["project_id"], "revision_id": self.part["current_revision_id"],
                       "part_name": self.part["name"], "overrides": {name: value for name, value in values if "." not in name} or None, "attempt": f"job-{id(self.now)}", "quiet": not self.now["search"], "when": when, "hands": hands, **more}
            if others := tuple((name, value) for name, value in values if "." in name):
                request |= {"scratch_root": self._copy(others), "database_path": None, "revision_id": None}
            try:
                said = engine_run._on_worker(request, PATIENCE)
            except engine_run.TooLong:
                return {"out": "this size took too long to build"}
            except engine_run.Unwanted:
                said = {"unwanted": True}
            if not said.get("unwanted"):
                return said if "jobs" in said or "out" in said else {"out": str(said.get("error") or "this size didn't build")[:300]}
            self.now["stop"].wait(0.2)

    def _copy(self, others=()):
        """A folder with the project in which these sizes of other parts and shared files are what they are tried at."""
        with self.copying:
            if others not in self.copies:
                folder = self.folders.enter_context(materialize.trial_folder(self.part["project_id"]))
                with contextlib.closing(db.connect(self.now["path"])) as conn:
                    root = materialize.materialize(conn, self.part["project_id"], into=folder, revision_id=self.part["current_revision_id"])
                for name, value in others:
                    file, _, size = name.partition(".")
                    at = root / "parts" / f"{file}.py"
                    module = not at.exists()
                    at = root / f"{file}.py" if module else at
                    at.write_text(_written(at.read_text(encoding="utf-8"), module, size, value), encoding="utf-8")
                self.copies[others] = str(root)
            return self.copies[others]

    def _now(self, name, sizes):
        """What a size is in the design as it stands."""
        file, dot, size = name.partition(".")
        if not dot:
            return sizes[name]
        with contextlib.closing(db.connect(self.now["path"])) as conn:
            row = next((one for one in db.parts_of(conn, self.part["project_id"]) if one["name"] == file), None)
        if row is None:
            raise ValueError(f"{name} can't vary, because this project has no part or shared file called {file}")
        numbers = {one["name"]: one["value"] for one in shared.settings(row["source"])} if row["kind"] == "module" else edit.numbers(row["source"])
        if size not in numbers:
            raise ValueError(f"{name} can't vary, because {file} has no size called {size} that is written as a plain number. It has {', '.join(numbers) or 'none'}")
        return numbers[size]

    def alone(self, values, when, **more):
        """On the project's own worker, which has the design already, on nearly every core. What somebody builds goes before it. While
        nobody waits for the answer it is quiet too, which on a Mac means the slow cores."""
        with engine_run.own_work():
            return self.ask(values, when, hands=max(1, ((os.cpu_count() or 1) - 1) // (1 if self.now["search"] else 2)), **more)

    def many(self, sizes, when, **more):
        """Several sizes side by side. The project's own worker takes its share, and as many helpers as this computer has room for. They
        stay until the search is over, because one takes as long to start as several sizes to try."""
        sizes, answers, left = list(sizes), {}, threading.Semaphore(0)
        for n in range(len(self.crew), min(len(sizes), crew.size() + 1, MOST)):
            self.crew.append(threading.Thread(target=self._help, args=(n > 0,), name=f"jobs-{n}", daemon=True))
            self.crew[-1].start()
        # What runs without Python takes the cores that are left.
        more["hands"] = max(1, ((os.cpu_count() or 1) - 1) // max(1, min(len(sizes), len(self.crew))))
        for values in sizes:
            self.wanted.put((values, when, more, answers, left))
        for _ in sizes:
            left.acquire()
        if self.now["stop"].is_set():
            raise Over
        for values in sizes:
            if isinstance(answers[values], Exception):
                raise answers[values]
        return answers

    def _help(self, beside):
        with engine_run.beside() if beside else engine_run.own_work():
            while (one := self.wanted.get()) is not None:
                values, when, more, answers, left = one
                try:
                    answers[values] = self.ask(values, when, **more)
                    self.seen.add(values)
                    self.now["tried"] = len(self.seen - {()})
                except Exception as exc:  # Over, or a fault that whoever waits has to hear of
                    answers[values] = exc
                finally:
                    left.release()

    def close(self):
        """Lets the helpers go, and waits for none of them."""
        for _ in self.crew:
            self.wanted.put(None)

    # ------------------------------------------------ the whole way

    def go(self):
        said = self.now["first"]
        if said is None:
            first = self.alone((), "first", check=True)
            if "out" in first:
                return None  # the build of it says what is wrong
            said = self._first(first)
        if self.now["search"] and said.get("could_search"):
            if said is not self.now["first"]:  # the page shows these while nurb looks for better ones
                _keep(self.now["key"], said)
                db.changed("project", self.part["project_id"], self.part["project_id"])
            self.now["first"] = said
            said = self._search(said)
            if "better" in said:
                with contextlib.closing(db.connect(self.now["path"])) as conn:
                    _found[self.part["id"]] = _sources(conn, self.part), said
        return said

    def _first(self, first):
        """The handful, and the long test when that looks well."""
        kinds = {job["name"]: job for job in first["jobs"]}
        judged = {name: self._judged(job, "first", job["outcomes"]) for name, job in kinds.items() if job["state"] == "ran"}
        told = all(job["state"] != "cant" for job in kinds.values())
        if judged and told and all(one["holds"] for one in judged.values()):
            self.now["stage"] = "testing"
            last = self.long[()] = self.alone((), "last", fine=True)
            for job in last.get("jobs", []):
                if job["state"] == "ran":
                    kinds[job["name"]], judged[job["name"]] = job, self._judged(job, "last", job["outcomes"])
        jobs = [self._row(job, judged.get(name)) for name, job in kinds.items()]
        can = told and any(one["search"] for one in judged.values())
        return {"state": "done", "jobs": jobs, "sizes": first["sizes"], "could_search": can and any(job["vary"] for job in kinds.values()), "searched": False}

    def _judged(self, job, when, first, chosen=None):
        kind = job_runs.kind_of(job["kind"])
        said = kind.judge(job["plan"], kind.cases(job["plan"], when), first, chosen)
        return {**said, **{half: {**said[half], "when": when} for half in ("first", "chosen") if half in said}}

    @staticmethod
    def _row(job, judged):
        row = {k: job[k] for k in ("name", "goal", "kind", "version", "vary", "state", "why") if k in job}
        return {**row, **({"judged": judged} if judged else {})}

    # ------------------------------------------------ the search

    def _search(self, said):
        for job in said["jobs"]:
            for name, (lo, hi) in job["vary"].items():
                old = self.ranges.get(name, (lo, hi))
                self.ranges[name] = max(lo, old[0]), min(hi, old[1])
        try:
            self.base = {name: self._now(name, said["sizes"]) for name in self.ranges}
        except ValueError as exc:
            return {**said, "could_search": False, "not_searched": str(exc)}
        # The design as it is lies within, whatever was written.
        self.ranges = {name: (min(lo, self.base[name]), max(hi, self.base[name])) for name, (lo, hi) in self.ranges.items() if lo < hi}
        self.now["stage"] = "searching"
        self.ran[()] = self.first = self.alone((), "search")
        if "out" in self.first:
            return {**said, "could_search": False}
        self.spread = list(dict.fromkeys(map(self._size, self._evenly(min(SPREAD * len(self.ranges), 36)))))
        turned_down = set()
        for again in range(2):
            self.now["stage"] = "searching"
            winner = self._winner(turned_down)
            if winner is None:
                break
            self.now["stage"] = "testing"
            tested = self._tested(winner, said)
            if tested:
                return tested
            turned_down.add(winner)
        left = {**said, "could_search": False, "searched": True, "tried": self.now["tried"]}
        if self.missed:  # good in a few runs, and not good enough in many
            sizes = max(self.missed, key=lambda one: sum(row["judged"]["chosen"].get("worked", 0) for row in self.missed[one]))
            jobs = [{"goal": row["goal"], **row["judged"]["chosen"]} for row in self.missed[sizes]]
        else:
            sizes = next(iter(self._ranked([one for one in self.ran if one and "jobs" in self.ran[one]])), ())
            jobs = [{"goal": job["goal"], **self._judged(job, "search", job["outcomes"])["first"]} for job in self.ran[sizes].get("jobs", []) if job["state"] == "ran"]
        if sizes:  # the nearest miss says more of what is wrong with the shape than the first design does
            left["nearest"] = {"sizes": dict(sizes), "jobs": [{k: v for k, v in job.items() if k not in OURS} for job in jobs]}
        return left

    def _size(self, parts):
        """Numbers from 0 to 1 as sizes, without those that stay as they are."""
        out = []
        for part, (name, (lo, hi)) in zip(parts, self.ranges.items()):
            value = _nice(lo + part * (hi - lo), lo, hi, type(self.base[name]) is int)
            if value != self.base[name]:
                out.append((name, value))
        return tuple(out)

    def _parts(self, values):
        values = {**self.base, **dict(values)}
        return [(values[name] - lo) / (hi - lo) for name, (lo, hi) in self.ranges.items()]

    def _far(self, values):
        now = self._parts(())
        return sum(abs(a - b) for a, b in zip(self._parts(values), now))

    def _try(self, sizes):
        """Each of these in all cases, or only in a few when more than one of those went wrong."""
        self.ran.update(self.many([one for one in dict.fromkeys(sizes) if one not in self.ran], "search", few=FEW))

    def _rank(self, values, musts=False):
        """Smaller is better: out, how many cases fail, how far off, the wishes, and how far from the first design. With `musts` nothing fails
        for being a little more of what may not get more."""
        said = self.ran[values]
        if "out" in said:
            return 1, 0, 0, 0, self._far(values)
        failed = many = off = 0
        wish = 0.0
        for job, first in zip(said["jobs"], self.first["jobs"]):
            if _settled(job, first):
                continue
            # A limit holds or not by itself. Only what has to be better than before needs the first design.
            if job["state"] != "ran" or first["state"] not in ("ran", *SETTLED):
                return 1, 0, 0, 0, self._far(values)
            for outcome, before in zip(job["outcomes"], first.get("outcomes") or [{"goals": [{}] * len(one["goals"])} for one in job["outcomes"]]):
                if outcome.get("out"):
                    return 1, 0, 0, 0, self._far(values)
                many += 1
                well = True
                for goal, was in zip(outcome["goals"], before["goals"]):
                    if goal["kind"] in ("least", "most") and was.get("number"):
                        ratio = goal["number"] / was["number"]
                        wish = max(wish, ratio if goal["kind"] == "least" else 1 / max(ratio, 1e-9))
                    elif goal["kind"] == "no_more":
                        over = goal["number"] / was["number"] - 1.01 if was.get("number") else 0
                        well &= musts or over <= 0
                        off += max(over, 0)
                    elif not goal["ok"]:
                        well = False
                        off += goal["off"]
                failed += not well
        return 0, round(failed / max(many, 1), 4), round(off / max(many, 1), 4), round(wish, 2), self._far(values)

    def _ranked(self, sizes):
        return sorted((one for one in sizes if one in self.ran), key=self._rank)

    def _well(self, values):
        out, failed, *_ = self._rank(values)
        return not out and failed == 0

    def _wishes(self, *kinds):
        return any(goal["kind"] in (kinds or ("least", "most", "no_more")) for job in self.first["jobs"] if job["state"] == "ran" for goal in job["outcomes"][0]["goals"])

    def _good(self, turned_down):
        """The sizes that did it every time, best first: what grants a wish best, then what has room to everything that fails, then the
        nearest to the first design. One at the edge of what works falls through the long test."""
        failed = [self._parts(one) for one in self.ran if not self._well(one)]

        def room(one):
            at = self._parts(one)
            return min([ROOM, *(max(abs(a - b) for a, b in zip(at, other)) for other in failed)])

        good = [one for one in self.ran if one and one not in turned_down and self._well(one)]
        return sorted(good, key=lambda one: (self._rank(one)[3], -round(room(one), 2), self._far(one)))

    def _winner(self, turned_down):
        """The size to test, or None. First spread over the ranges until some do it, then closer and closer around the best."""
        wishes, trades = self._wishes(), self.spread and self._wishes("no_more")
        while self.spread and (wishes or not self._good(turned_down)):
            self._try([self.spread.pop(0) for _ in self.spread[:SPREAD]])
        if trades:
            self._trade()
        for near in range(ROUNDS):
            if self._good(turned_down) and not (wishes and near < 2):
                for _ in range(3):
                    if not (good := self._good(turned_down)):
                        break
                    one = good[0] if wishes else self._inward(good[0], turned_down)
                    if self._stands(one):
                        return one
                    turned_down.add(one)
            centers = [one for one in self._ranked(self.ran) if one not in turned_down and "jobs" in self.ran[one]][:3]
            reach, new = 0.25 / 2**near, []
            for center in centers:
                new += self._around(center, reach)
            if len(centers) > 1:
                new.append(self._size([sum(pair) / 2 for pair in zip(self._parts(centers[0]), self._parts(centers[1]))]))
            self._try(new)
            if all(self._rank(one)[1] == 1 for one in self.ran if "jobs" in self.ran[one]):
                break  # not one case works anywhere, so it isn't the sizes
        return next((one for one in self._good(turned_down)[:3] if self._stands(one)), None)

    def _around(self, values, reach):
        """One size after the other a little smaller and larger."""
        at = self._parts(values)
        return [self._size([min(max(x + way * (m == n), 0), 1) for m, x in enumerate(at)]) for n in range(len(at)) for way in (-reach, reach)]

    def _inward(self, one, turned_down):
        """From a size that works to one beside it that works more often. What does it in twelve runs of twelve at the edge of what works
        fails too often in two hundred, so the best three are held against each other in the first runs of the long test."""
        for _ in range(2):
            self._try(self._around(one, ROOM * 2 / 3))
            self._begin(self._good(turned_down)[:3])
            best = min((each for each in self._good(turned_down) if each in self.begun), key=self._fails)
            if best == one or not self._fails(best):
                return best
            one = best
        return one

    def _begin(self, sizes):
        self.begun |= self.many([one for one in sizes if one not in self.begun], "last", fine=True, pick=list(range(BEGIN)))

    def _fails(self, one):
        """In how many of the first runs of the long test it didn't do it."""
        jobs = [job["outcomes"] for job in self.begun[one].get("jobs", []) if job["state"] == "ran"]
        return sum(any(goal["ok"] is False for job in run for goal in job["goals"]) for run in zip(*jobs)) if "jobs" in self.begun[one] else BEGIN

    def _evenly(self, many):
        """Spread evenly however many of them are tried, the same way each time."""
        steps = [1 / (1 + phi) for phi in (0.6180339887, 1.3247179572, 1.2207440846, 1.1673039783)[: len(self.ranges)]]
        return [[(0.5 + n * step) % 1 for step in steps] for n in range(1, many + 1)]

    def _trade(self):
        """When something may not get more, what one size takes has to come from another, and no step of a single size finds that. So it draws a smooth
        curve through what it has tried, runs the sizes that would be best by it, and draws it again."""
        import numpy as np

        def curve(parts):
            parts = np.asarray(parts)
            n = parts.shape[1]
            return np.column_stack([np.ones(len(parts)), parts, *(parts[:, i] * parts[:, j] for i in range(n) for j in range(i, n))])

        everywhere = np.clip((np.array(self._evenly(6000)) - 0.5) * 1.3 + 0.5, 0, 1)
        for _ in range(TRADES):
            tried = [(self._parts(one), shares) for one in self.ran if (shares := self._shares(one))]
            at, shares = [parts for parts, _ in tried], np.log([list(share) for _, share in tried])
            (wish, more) = np.exp(curve(everywhere) @ np.linalg.lstsq(curve(at), shares, rcond=None)[0]).T
            better = np.argsort(np.where(more <= 1.005, wish, 1e3 * more), kind="stable")
            new = [one for one in dict.fromkeys(self._size(everywhere[n].tolist()) for n in better[:400]) if one not in self.ran]
            if not new:
                return
            self._try(new[:CLOSER])

    def _shares(self, values):
        """(the wish, the most that got more) of these sizes as shares of the first design, or None when nothing came of them."""
        said, wish, more = self.ran[values], 1e-6, 1e-6
        if "jobs" not in said or self._rank(values)[0]:
            return None
        for job, first in zip(said["jobs"], self.first["jobs"]):
            for outcome, before in zip(job.get("outcomes", ()), first.get("outcomes", ())):
                for goal, was in zip(outcome["goals"], before["goals"]):
                    if goal["kind"] not in ("least", "most", "no_more") or not was.get("number") or not goal["number"]:
                        continue
                    share = goal["number"] / was["number"]
                    if goal["kind"] == "no_more":
                        more = max(more, share)
                    else:
                        wish = max(wish, share if goal["kind"] == "least" else 1 / share)
        return wish, more

    def _stands(self, values):
        """Whether it still works a little larger and smaller, as a printer makes it. That it then takes a little more plastic is no fault."""
        around = []
        for name, (lo, hi) in self.ranges.items():
            now = {**self.base, **dict(values)}[name]
            if type(now) is int:
                continue
            for way in (-1, 1):
                around.append(tuple(sorted({**dict(values), name: round(now + way * max(0.2, (hi - lo) / 100), 4)}.items())))
        self._try(around)
        failed = [self._rank(one, musts=True)[:2] for one in around]
        return all(out == 0 and share <= 0.1 for out, share in failed)

    def _tested(self, winner, said):
        """What to say of the first design and this one after the long test, or None when it doesn't hold or doesn't print."""
        # Of a first design that clearly fails, the handful says enough, unless the two are compared.
        fails = not self._wishes() and self._rank(())[1] > 0.25
        todo = [one for one in ((), winner)[fails:] if one not in self.long]
        if hopeless := winner in self.begun and self._fails(winner) > BEGIN / 10:
            self.long[winner] = self.begun[winner]
        else:
            self._begin(todo)
            # A kind with fewer cases than that has had them all.
            self.long |= {one: self.begun[one] for one in todo}
            more = [one for one in todo if any(len(job.get("outcomes", ())) >= BEGIN for job in self.begun[one].get("jobs", ()))]
            for one, rest in self.many(more, "last", fine=True, pick=list(range(BEGIN, MOST_CASES))).items():
                self.long[one] = {**rest, "jobs": [{**job, "outcomes": before["outcomes"] + job["outcomes"]} if job["state"] == "ran" else job for before, job in zip(self.begun[one]["jobs"], rest["jobs"])]} if "jobs" in rest else rest
        first, chosen = self.first if fails or hopeless else self.long.get((), {}), self.long.get(winner, {})
        if "jobs" not in first or "jobs" not in chosen:
            return None
        rows = []
        for before, after, old in zip(first["jobs"], chosen["jobs"], said["jobs"]):
            if _settled(after, before):
                rows.append(self._row({**after, "state": before["state"] if after["state"] == "ran" else after["state"]}, None))
                continue
            if after["state"] != "ran" or before["state"] not in ("ran", *SETTLED):
                return None
            alone = fails or hopeless or before["state"] != "ran"
            judged = self._judged(after, "last", *(one["outcomes"] for one in (before, after)[alone:]))
            if alone:
                judged["chosen"] = judged.pop("first")
                judged |= {"first": old["judged"]["first"]} if "judged" in old else {}
            rows.append(self._row(after, judged))
        rows, safe = [row for row in rows if "judged" in row], [row for row in rows if "judged" not in row]
        if not all(row["judged"]["holds"] for row in rows):
            self.missed[winner] = rows
            return None
        if not self._prints(winner):
            return None
        return {**said, "jobs": [*rows, *safe], "could_search": False, "searched": True, "tried": self.now["tried"], "better": dict(winner), "was": {name: self.base[name] for name, _ in winner}}

    def _prints(self, winner):
        """nurb's own checks: nothing may be wrong with it that isn't wrong with the first design. Of an assembly each part that was
        changed is looked at too."""
        own = {name: value for name, value in winner if "." not in name}
        others = tuple((name, value) for name, value in winner if "." in name)
        names = {self.part["name"]}
        if others:
            with contextlib.closing(db.connect(self.now["path"])) as conn:
                parts = {one["name"]: one["source"] for one in db.parts_of(conn, self.part["project_id"]) if one["kind"] == "part"}
            names |= {name.partition(".")[0] for name, _ in others} & set(parts)
            if any(name.partition(".")[0] not in parts for name, _ in others):  # a shared file reaches every part in it
                todo = [self.part["name"]]
                while todo:
                    for name in set(shared.placed(parts[todo.pop()])) & set(parts) - names:
                        names.add(name)
                        todo.append(name)

        def known(name):
            """What is wrong with a part as it is, which its build has said."""
            with contextlib.closing(db.connect(self.now["path"])) as conn:
                part = next(one for one in db.parts_of(conn, self.part["project_id"]) if one["name"] == name)
                run = db.latest_run(conn, part["id"], part["current_revision_id"])
            if run is None or run["status"] != "ok" or json.loads(run["overrides"] or "{}"):
                return wrong(self._copy(), name, None)
            return {one["rule"] for one in json.loads(run["findings"]) if one["severity"] == "fail"}

        def wrong(root, name, values):
            while True:
                with engine_run.own_work():
                    made = engine_run.trial_build(root, name, values, False, time.monotonic() + PATIENCE, self.now["stop"].is_set, project_id=self.part["project_id"])
                if self.now["stop"].is_set():
                    raise Over
                if not (made and made.get("unwanted")):
                    break
                self.now["stop"].wait(0.2)
            if made is None or made["glb_bytes"] is None:
                return {"build"}
            return {one["rule"] for one in made["findings"] if one["severity"] == "fail"}

        return all(wrong(self._copy(others), name, own if name == self.part["name"] else None) <= known(name) for name in sorted(names))


# ---------------------------------------------------------------- what a person can watch


def _whole(conn, part):
    """This part with its source, which a page's row doesn't have."""
    return next((one for one in db.parts_of(conn, part["project_id"]) if one["id"] == part["id"]), None)


def _runs(said):
    """(the job's row, which run, its case, what it came to, the sizes it is at) for each run worth looking at. What only compares has one
    of the first design and one of the chosen one; of anything else those of the design as it is are enough."""
    better, was = said.get("better"), said.get("was")
    now = said.get("now", "first")
    for row in said["jobs"]:
        judged = row.get("judged", {})
        for half in ("chosen", "first") if judged.get("may_say") == "compare" else (now,):
            at = {} if half == now else better if half == "chosen" else was
            for name, case in judged.get(half, {}).get("runs", ()):
                yield row, name, case, judged[half], tuple((at or {}).items())


def watched(conn, part):
    """[{job, which, url}] of the runs of this design, for the page to play under Move."""
    if not OPEN:
        return []
    part = _whole(conn, part)
    said = part and looked(conn, part)
    if not said:
        return []
    key = key_of(conn, part)
    if said["state"] != "done" and (said := _read(key)) is None:
        return []
    return [{"job": row["name"], "which": name, "url": f"/api/parts/{part['id']}/played/{key}/{row['name']}/{name}"} for row, name, *_ in _runs(said)]


def film(conn, part, key, job, which):
    """One of those runs, recorded. It is played once more for that, exactly as it went, and then kept."""
    part = _whole(conn, part)
    said = _read(key) if part and key == key_of(conn, part) else None
    row, _, case, came, sizes = next((one for one in _runs(said or {"jobs": []}) if (one[0]["name"], one[1]) == (job, which)), [None] * 5)
    if row is None:
        return None
    kept = _file(key).parent / "ways" / f"{key}-{hashlib.sha256(f'{job} {which}'.encode()).hexdigest()[:8]}.json"
    try:
        return json.loads(kept.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        pass
    now = {"key": key, "path": conn.execute("PRAGMA database_list").fetchone()["file"], "part": dict(part), "stop": threading.Event(), "search": True, "stage": "playing", "tried": 0, "first": None}
    with engine_run.store_released(), (one := _Round(now)).folders:
        ran = one.ask(sizes, came["when"], fine=came["when"] == "last", only=[job], pick=[case], show=True)
    shown = next((one["outcomes"][0].get("show") for one in ran.get("jobs", []) if one["state"] == "ran"), None)
    if not shown:
        return None
    # Water that stands somewhere and a shape that bends have no time of their own. The page lets them come within a second.
    ways = shown.get("ways") or {"a_second": 30, "count": 31, "things": [], "pieces": [], "rows": ""}
    count = {"worked": came.get("worked"), "failed": came.get("of", 0) - came.get("worked", 0)}.get(which)
    told = {"job": job, "goal": row["goal"], "which": which, "count": count, **({"average": came["average"]} if "average" in came else {}), "a_second": ways["a_second"], "frames": ways["count"], "things": ways["things"], "pieces": ways["pieces"], "rows": ways["rows"],
            **{name: ways[name] for name in ("trail", "marks") if name in ways}, **{name: shown[was] for name, was in (("water", "level"), ("bent", "corners")) if was in shown}}
    from .weeks import _write

    try:
        _write(kept, told)
        for old in sorted(kept.parent.glob("*.json"), key=lambda one: -one.stat().st_mtime)[KEPT:]:
            old.unlink(missing_ok=True)
    except OSError:
        pass  # it is played again the next time
    return told


# ---------------------------------------------------------------- what an agent hears

BEFORE = (
    "Tell the person in one or two everyday sentences what this showed, with before and after, and say the word simulated once. That word is the whole caveat: don't add that it still needs a real test. Never that a print will work, "
    "never what it holds, and nothing about friction, runs of a kind or settings."
)


def brief(said):
    """The same for an agent, or None when there is nothing to hear."""
    if said is None:
        return None
    if said["state"] == "running":
        stage = {"playing": "nurb is playing out the job in the background", "searching": "nurb is trying other sizes", "testing": "nurb is testing it in many more runs"}[said["stage"]]
        so_far = [{"goal": job["goal"], **{k: v for k, v in job["judged"]["first"].items() if k not in OURS}} for job in (said.get("first") or {"jobs": ()})["jobs"] if "judged" in job]
        return {"state": "running", **({"this design": so_far} if so_far else {}), "say": f"{stage}{f', {said['tried']} so far' if said['tried'] else ''}. Show the person the shape, then call read_findings: it waits for the answer."}
    if "why" in said:
        return {"state": "failed", "why": said["why"]}
    jobs = []
    for job in said["jobs"]:
        row = {"goal": job["goal"]}
        if "judged" not in job:
            # Far on the safe side is nothing to talk about, and neither is a wish that is as good as granted.
            jobs.append({**row, "holds": "yes"} if job["state"] == "safe" else {**row, "state": "not worth a run", "why": job["why"]} if job["state"] == "enough" else {**row, "state": "not played", "why": job["why"]})
            continue
        judged = job["judged"]
        for name in ("first", "chosen"):
            if name in judged:
                one = {k: v for k, v in judged[name].items() if k not in OURS}
                row[("this design" if name == said.get("now", "first") else "before") if "now" in said else "this design" if name == "first" else "with the better sizes"] = one
        if judged["holds"] is not None or judged["may_say"] != "compare":  # alone, a design that is only compared is neither
            row["holds"] = {True: "yes", False: "no", None: "nurb can't tell"}[judged["holds"]]
        jobs.append(row)
    out, judged = {"state": "done", "jobs": jobs}, [job["judged"] for job in said["jobs"] if "judged" in job]
    if "better" in said:
        where = " One with a dot is in the file named before it." if any("." in name for name in said["better"]) else ""
        out |= {"better_sizes": said["better"], "sizes_tried": said["tried"], "next": f"Put the better sizes in as the defaults with edit_part_source, unless they spoil something the person asked for.{where} " + BEFORE}
    elif "now" in said:
        out["next"] = "These are the sizes nurb found and tested, so nothing is played again. " + BEFORE
    elif "not_searched" in said:
        out["next"] = f"It doesn't work as it is, and nurb couldn't try other sizes: {said['not_searched']}."
    elif said.get("searched") and all(one["may_say"] == "compare" and one["holds"] is None for one in judged):
        out |= {"sizes_tried": said["tried"], "next": "No size in the ranges is clearly better in every case. The plastic is pulled most at pulled_most_at, in mm of the design, so another shape there may help: thicker or rounder there, and thinner where nothing pulls. Otherwise leave it, and say nothing of this to the person."}
    elif said.get("searched"):
        out |= {"sizes_tried": said["tried"], "nearest": said.get("nearest"), "next": "No size in the ranges works well enough. Read why and where, in mm of the design, change the shape itself there, and save: the job runs again. Don't only widen the ranges. The nearest sizes are better than the ones in the design, so put them in with that change, and also when you leave it at that."}
    elif any(job["holds"] == "no" for job in jobs if "holds" in job):
        out["next"] = "It doesn't work as it is, and no size was free to vary. Read why and where, and change the shape or give job() sizes to vary."
    elif any("judged" in job for job in said["jobs"]) and all(job.get("holds") == "yes" for job in jobs):
        out["next"] = "It works as it is. " + BEFORE
    return out
