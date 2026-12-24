"""One run of the nesting solver, in a process of its own.

The solver cannot be interrupted, so `nest` runs this file as a program and kills it
once a layout is good enough or the person presses Stop. It imports nothing from nurb:
the package brings the CAD kernel with it, which is seconds before the first layout.

One JSON request on stdin; one line of JSON per better layout on stdout.
"""

import json
import sys
import threading

import spyrrow

# The others are steps on the way to a layout, with copies still overlapping.
CLEAR = (spyrrow.ReportType.ExplFeas, spyrrow.ReportType.CmprFeas, spyrrow.ReportType.Final)


def main():
    ask = json.loads(sys.stdin.readline())
    strip = spyrrow.StripPackingInstance(
        "plate",
        strip_height=ask["height"],
        items=[
            # One count for every outline and any angle, or a count for each and the angles it may lie at.
            spyrrow.Item(str(i), [tuple(p) for p in outline], demand=ask["counts"][i] if "counts" in ask else ask["copies"], allowed_orientations=ask.get("turns"))
            for i, outline in enumerate(ask["outlines"])
        ],
    )
    config = spyrrow.StripPackingConfig(
        min_items_separation=ask["gap"],
        total_computation_time=ask["seconds"],
        num_workers=ask["workers"],
        seed=ask["seed"],
    )
    progress = spyrrow.ProgressQueue()

    def say(layout):
        placed = [[int(p.id), p.rotation, *p.translation] for p in layout.placed_items]
        print(json.dumps({"width": layout.width, "placed": placed}), flush=True)

    done, failed = threading.Event(), []

    def solve():
        try:
            say(strip.solve(config, progress))
        except Exception as exc:
            failed.append(exc)
        finally:
            done.set()

    threading.Thread(target=solve, daemon=True).start()
    while not done.wait(0.15):
        clear = [layout for kind, layout in progress.drain() if kind in CLEAR]
        if clear:
            say(clear[-1])
    if failed:
        sys.exit(str(failed[0]))


if __name__ == "__main__":
    main()
