"""6: the published 1.55.0 becomes the new one, keeps what's in it, and then saves a video. update.py <the new nurb>"""
from common import *
import pretend
login(); new = sys.argv[1]
if W: urllib.request.urlretrieve(OLD + "nurb-windows-x64-setup.exe", "old.exe"); say("old installer:", subprocess.run(["old.exe", "/S"]).returncode); time.sleep(3)
elif M: run("curl", "-fsSL", "-o", "old.dmg", OLD + "nurb.dmg"); run("hdiutil", "attach", "-nobrowse", "-readonly", "-mountpoint", "/tmp/old", "old.dmg"); put("/tmp/old/nurb.app"); run("hdiutil", "detach", "/tmp/old")
else: urllib.request.urlretrieve(OLD + "nurb-linux-x86_64.AppImage", "old.AppImage"); put("old.AppImage")
start(); ready("the published one runs", 1200, hooked=W); say(version()); kept = project("Kept"); save(kept, "hook", box(30.0)); save(kept, "hook", box(37.0)); built(kept); size = lambda: (part(kept)["build"]["stats"]["bbox"][0], part(kept)["build"]["status"]); say("a part with its size:", size())
two = project("Chest"); save(two, "cabinet", PANELS); built(two)
try: api(f"/api/parts/{part(two)['id']}/steps", {})
except Exception as e: say("steps:", e)
api("/api/tools", {"kind": "setup", "tools": [{"name": "Shaper Origin", "bit": "8 mm"}, "Drill", {"name": "Shapeoko 4 XL"}], "other": "band saw", "shown_in": "mm"}); say("tools saved by the old one:", [(x["name"], x.get("is")) for x in api("/api/tools")["tools"]])
i, _ = closed_while_building("Slow one", 30, hooked=W); stop() if family() else None; before = rows(i)
if W: pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
put(new); t = time.time(); start(); ready("the new nurb runs", 900); time.sleep(10); say(f"NEW: {version()} after {time.time() - t:.0f} s; the size is kept:", size()); save(kept, "hook", box(44.0)); built(kept); say("and can be changed:", size()); shot("after")
say("a build that the old one was closed in:", before); came_back(i, "THE OLD ONE'S UNFINISHED BUILD")
say("the tools now:", [(x["name"], x.get("is"), x.get("bit")) for x in api("/api/tools")["tools"]]); press("Library"); time.sleep(3); say("the dialog:", press("Add or change tools")); time.sleep(3); shot("tools"); T = "[...document.querySelectorAll('dialog label')].filter(l=>l.querySelector('input[type=checkbox]')).map(l=>[l.innerText.trim(),l.querySelector('input').checked])"; tiles = dict(page(T)); say("TOOLS OF 1.55 IN THE DIALOG:", tiles, page("[...document.querySelectorAll('dialog input[type=text]')].map(i=>[i.getAttribute('aria-label'),i.value])"), "->", "GOOD" if all(tiles.get(x) for x in ("Shaper Origin", "Drill", "CNC machine", "Other")) and len(tiles) == 12 else "LOOK"); say("Done:", press("Done", "dialog"), press("Save", "dialog")); time.sleep(3); say("still the same:", [(x["name"], x.get("bit")) for x in api("/api/tools")["tools"]]); page("(()=>{document.querySelector('dialog[open] [aria-label=Close]')?.click();return 1})()"); time.sleep(1)
b = part(two)["build"]; say("the chest:", b["status"], b["stats"].get("assembles")); saved_video("Cabinet", ("Upright", "Wide") if not W else ("Upright",))
close(); start(); ready("the next start", 300); say("RESULT:", version(), size()); shot("next"); stop(); say("DATABASES:", sorted((x.name, x.stat().st_size) for x in LIB.glob("*.db*"))); say("DONE")
