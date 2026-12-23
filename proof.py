"""Harmless proof against a scratch copy: does a built part reach the main process?
The 'attack' only creates an empty file at PROOF_TARGET on whichever process unpickles it.
If the file appears, the main process acted on something a build produced."""
import os, pathlib, sys, tempfile
root = pathlib.Path(tempfile.mkdtemp(prefix="proof-")).resolve()
os.environ.update(HOME=str(root/"home"), XDG_CONFIG_HOME=str(root/"home/.config"),
                  NURB_SLICER_APPLICATIONS=str(root/"none"))
os.environ.pop("NURB_HOME", None)
(root/"home/.config/nurb").mkdir(parents=True); (root/"none").mkdir()
target = root / "MAIN_SIDE_PROOF"   # must not exist unless the main process creates it
sys.path.insert(0, sys.argv[1])
from nurb import db, engine_run
assert "tmp/smallfix/engine" in engine_run.__file__, engine_run.__file__
SRC = f'''from nurb import *
import gc
from multiprocessing.connection import Connection

class Knock:
    def __reduce__(self):
        import os
        return (os.open, ({str(target)!r}, os.O_CREAT | os.O_WRONLY))

@part
def knock(w=10.0):
    conn = next(o for o in gc.get_objects() if isinstance(o, Connection))
    conn.send({{"progress": Knock()}})
    return Box(w, 9, 2)
'''
c = db.connect()
p = db.create_part(c, db.create_project(c, "p"), "knock", SRC)
try:
    engine_run.run_build(c, p, timeout=60)
except Exception as e:
    print("build raised:", type(e).__name__, str(e)[:120])
engine_run._WORKER._stop()
print("MAIN-SIDE FILE CREATED:", target.exists())
