"""How long real builds take in the tree this is run from: a cold worker, and then a changed size on a warm one."""
import os, statistics, sys, tempfile, time
os.environ["XDG_CONFIG_HOME"] = tempfile.mkdtemp()
from nurb import db, engine_run, starters
conn, cold, warm = db.connect(), [], []
for name in ["name_tag", *[s["name"] if isinstance(s, dict) else s for s in starters.listed()][:5]] if hasattr(starters, "listed") else ["name_tag"]:
    part = db.create_part(conn, db.create_project(conn, name), name, starters.source(name))
    engine_run._stop_all()
    t = time.monotonic(); _, said = engine_run.run_build(conn, part); cold.append(time.monotonic() - t)
    assert said["error"] is None, said["error"]
    size = next(p for p in said["params"] if isinstance(p["default"], float))
    for n in range(4):
        t = time.monotonic(); engine_run.run_build(conn, part, overrides={size["name"]: size["default"] * (1 + 0.01 * (n + 1))}); warm.append(time.monotonic() - t)
print(sys.argv[1], "cold", [round(c, 2) for c in cold], "warm", round(statistics.median(warm), 3), "sum", round(sum(warm), 2))
engine_run._stop_all()
