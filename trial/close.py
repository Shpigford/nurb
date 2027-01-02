"""1 and 2: closed while it builds, and the settings folder as a link. close.py <the new nurb>"""
from common import *
import pretend
login()
if W: pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
put(sys.argv[1]); start(); ready("nurb runs"); say(version()); i, ok = closed_while_building("Slow one"); start(); ready("the next start", 300); shot("after"); came_back(i, "CLOSED WHILE BUILDING"); shot("after-2")
# The same once more, but the whole program is ended at once, as when a computer shuts down.
if not W:
    close(); real = HOME / "dotfiles/config"; real.parent.mkdir(exist_ok=True); shutil.move(HOME / ".config", real); (HOME / ".config").symlink_to(real); say(run("ls", "-ld", HOME / ".config")); start(); ready("with the settings folder as a link", 300)
    k = project("Linked"); save(k, "hook", box(33.0)); b = built(k); say("SETTINGS FOLDER IS A LINK:", b and b["status"], b and b.get("error"), "->", "GOOD" if b and b["status"] == "ok" else "LOOK"); m = project("Linked two"); save(m, "cabinet", PANELS); b = built(m); say("an assembly:", b and b["status"], "->", "GOOD" if b and b["status"] == "ok" else "LOOK"); shot("linked")
stop(); say("DONE")
