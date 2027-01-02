"""For Python that keeps a computer busy: many designs, many renders, a pool of processes.

A script that calls `again()` first starts itself anew in this computer's queue (scripts/queue.sh). Without a queue it runs as it
is. In a queue it gets 10 minutes, so what takes longer has to be started in parts, or carry on where it stopped. `results()` does that
for a measurement over many designs or cases, and `each()` for a plain loop. A pool takes `workers()`: four in a queue, because others
work on that computer too, and otherwise what it has."""

import json
import multiprocessing
import multiprocessing.connection
import os
import pathlib
import subprocess
import sys
import time
import traceback

NEXT = 99  # this part is over, and there is more to do


def again():
    if os.name != "nt" and not os.environ.get("NURB_QUEUED"):
        sys.stdout.flush()
        os.execv(pathlib.Path(__file__).with_name("queue.sh"), ["queue.sh", "test", sys.executable, *sys.orig_argv[1:]])


def engine():
    """The engine's environment as the checkout wants it now, its compiled part too. Takes 30 ms when nothing changed."""
    subprocess.run(["uv", "sync", "--locked", "--inexact", "--quiet", "--project", pathlib.Path(__file__).resolve().parents[1] / "engine"], check=True)


def workers():
    return int(os.environ.get("JOBS") or os.cpu_count() or 2)


def each(items, minutes=4):
    """Goes through them in parts, so that others get a turn in between. Only `npm run py` starts the next part."""
    kept = pathlib.Path(os.environ.get("NURB_PARTS") or os.devnull)
    done, began, first = set(kept.read_text().splitlines()), time.monotonic(), True
    for item in items:
        if str(item) in done:
            continue
        if "NURB_PARTS" in os.environ and not first and time.monotonic() - began > minutes * 60:
            sys.exit(NEXT)
        first = False
        yield item
        with kept.open("a") as file:
            file.write(f"{item}\n")


def _works(work, pipe):
    for item in iter(pipe.recv, None):
        try:
            pipe.send(json.loads(json.dumps(work(item), default=str)))
        except BaseException as exc:  # one that fails says so, and the others go on
            pipe.send({"error": "".join(traceback.format_exception(exc)[-3:])})


def results(work, items, minutes=1, turn=4):
    """{item: what work(item) says} for many designs or cases, `workers()` at a time, each in a process that has loaded everything already.

        import queued

        def look(name):
            from nurb import builder
            ...
            return {"ms": 12, "faces": 40}

        if __name__ == "__main__":
            for name, said in queued.results(look, names).items():
                print(name, said)

    Each result is kept as it comes, in a .jsonl beside the script. One that takes longer than `minutes` is ended and says so, and holds
    nobody up. After `turn` minutes `npm run py` lets the others have a turn and goes on with the rest, and only the last part gets past
    this call. So one round is one start of the script, however many cases it has."""
    kept, parts = pathlib.Path(sys.argv[0]).resolve().with_suffix(".jsonl"), os.environ.get("NURB_PARTS")
    if not (parts and pathlib.Path(parts).read_text()):
        kept.write_text("")
        if parts:
            pathlib.Path(parts).write_text("begun\n")
    done = {item: said for item, said in map(json.loads, kept.read_text("utf-8").splitlines())}
    todo = [item for item in dict.fromkeys(map(str, items)) if item not in done]
    spawn, began, running, idle = multiprocessing.get_context("spawn"), time.monotonic(), {}, []
    over = lambda: parts and time.monotonic() - began > turn * 60  # noqa: E731

    def finished(item, said, since):
        done[item] = said
        with kept.open("a", encoding="utf-8") as file:
            file.write(json.dumps([item, said]) + "\n")
        print(f"{len(done)} of {len(done) + len(todo) + len(running)}  {item}  {time.monotonic() - since:.1f} s{'  ' + said['error'].splitlines()[-1] if isinstance(said, dict) and said.get('error') else ''}", file=sys.stderr, flush=True)

    try:
        while running or todo and not over():
            while todo and not over() and len(running) < workers():
                if not idle:
                    ours, theirs = spawn.Pipe()
                    process = spawn.Process(target=_works, args=(work, theirs), daemon=True)
                    process.start()
                    theirs.close()
                    idle.append((ours, process))
                pipe, process = idle.pop()
                pipe.send(todo[0])
                running[pipe] = todo.pop(0), process, time.monotonic()
            for pipe in multiprocessing.connection.wait(list(running), 0.5):
                item, process, since = running.pop(pipe)
                try:
                    said = pipe.recv()
                    idle.append((pipe, process))
                except EOFError:
                    process.join()
                    said = {"error": f"its process ended with {process.exitcode}"}
                finished(item, said, since)
            for pipe, (item, process, since) in list(running.items()):
                if time.monotonic() - since > minutes * 60:
                    process.kill()
                    del running[pipe]
                    finished(item, {"error": f"not done after {minutes:g} min"}, since)
    finally:
        for process in [process for _, process in idle] + [process for _, process, _ in running.values()]:
            process.kill()
    if todo:
        sys.exit(NEXT)
    return done
