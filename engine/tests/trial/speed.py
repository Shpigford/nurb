"""How long big designs take in the tree this is run from: each on a new worker, and then with one size changed.
speed.py <examples> <variant> appends a line of JSON to times.jsonl, and speed.py sum compares them."""
import json, os, pathlib, statistics, sys, tempfile, time

BIG = {"notch": ["shelf_gridfinity"], "gearbox": ["gearbox"], "organic": ["tentacle_hook", "stone_pot"], "lamps": ["table_lamp_shade"]}
TIMES = pathlib.Path(tempfile.gettempdir(), "times.jsonl")


def once(examples, variant):
    os.environ["XDG_CONFIG_HOME"] = tempfile.mkdtemp()
    from nurb import db, engine_run, folder

    conn, said = db.connect(), {}
    for name, parts in BIG.items():
        project, _ = folder.import_folder(conn, pathlib.Path(examples, name))
        db.approve_project(conn, project)
        for part in db.parts_of(conn, project):
            if part["name"] not in parts:
                continue
            engine_run._stop_all()
            for what, change in (("new", 0), ("changed", 1)):
                over = {}
                if change:
                    size = next(p for p in result["params"] if type(p["default"]) is float)
                    over = {size["name"]: size["default"] * 1.01}
                t = time.monotonic()
                _, result = engine_run.run_build(conn, part["id"], overrides=over)
                said[f"{part['name']} {what}"] = time.monotonic() - t
                assert what == "changed" or result["error"] is None, (part["name"], result["error"])
    engine_run._stop_all()
    with open(TIMES, "a") as out:
        out.write(json.dumps([variant, said]) + "\n")
    print(variant, round(sum(said.values()), 1), "s", flush=True)


def compare():
    rows = [json.loads(line) for line in open(TIMES)]
    of = {v: {k: statistics.median(s[k] for w, s in rows if w == v) for k in rows[0][1]} for v in dict.fromkeys(w for w, _ in rows)}
    for k in rows[0][1]:
        print(f"{k:28}", *(f"{v}: {t[k]:6.2f}" for v, t in of.items()))
    print(f"{'all':28}", *(f"{v}: {sum(t.values()):6.2f}" for v, t in of.items()))


if __name__ == "__main__":
    compare() if sys.argv[1] == "sum" else once(*sys.argv[1:])
