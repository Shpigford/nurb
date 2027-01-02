"""A library that the published 1.61.0 filled opens in the new one unchanged, a system among it, and 1.61.0 opens it again afterwards with what the new one saved. old161.py <the new nurb>"""
from common import *
import pretend
login(); new = sys.argv[1]; IT = pathlib.Path(os.environ["IT"]).resolve(); bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
def put_old():
    if W: pathlib.Path("old.exe").exists() or urllib.request.urlretrieve(OLD + "nurb-windows-x64-setup.exe", "old.exe"); say("old installer:", subprocess.run(["old.exe", "/S"]).returncode); time.sleep(3)
    elif M: pathlib.Path("old.dmg").exists() or run("curl", "-fsSL", "-o", "old.dmg", OLD + "nurb.dmg"); run("hdiutil", "attach", "-nobrowse", "-readonly", "-mountpoint", "/tmp/old", "old.dmg"); put("/tmp/old/nurb.app"); run("hdiutil", "detach", "/tmp/old")
    else: pathlib.Path("old.AppImage").exists() or urllib.request.urlretrieve(OLD + "nurb-linux-x86_64.AppImage", "old.AppImage"); put("old.AppImage")
subprocess.run("git fetch -q --depth=1 origin tag v1.61.0 && git archive -o old.zip v1.61.0 engine/examples/notch engine/examples/cobble engine/tests/systems/panel", shell=True, check=True); shutil.unpack_archive("old.zip", "old-examples")
put_old(); start(); ready("the published 1.61.0 runs", 1200, hooked=W); say(version())
for n in ("examples/notch", "examples/cobble", "tests/systems/panel"): api("/api/import", {"path": str(pathlib.Path("old-examples/engine", n).resolve())})
h = project("Plain hook"); save(h, "hook", box(33.0)); T = (IT / "engine/tests/test_step_order.py").read_text("utf-8"); grab = lambda v: T.split(f"\n{v} = '''", 1)[1].split("'''", 1)[0]; stool = project("Small stool"); save(stool, "small_stool", (grab("WOOD") + grab("CIRCLE")).replace("def thing", "def small_stool"))
[quietly(api, f"/api/projects/{p['id']}/approve", {}) for p in api("/api/projects")["projects"]]
wait("all of it is built", lambda: all((x["build"] or {}).get("finished_at") for x in api("/api/parts")["parts"]), 900); time.sleep(5)
def kept():
    c = sqlite3.connect(f"file:{(LIB / 'nurb.db').as_posix()}?mode=ro", uri=True, timeout=20)
    try: return {"layout": c.execute("PRAGMA user_version").fetchone()[0], "projects": sorted(map(tuple, c.execute("SELECT id,name,folder FROM projects"))), "parts": sorted(map(tuple, c.execute("SELECT id,name,title,current_revision_id FROM parts"))), "revisions": c.execute("SELECT count(*) FROM part_revisions").fetchone()[0], "messages": c.execute("SELECT count(*) FROM messages").fetchone()[0]}
    finally: c.close()
look = lambda: {p["project_name"] + "/" + p["name"]: ((p["build"] or {}).get("status"), [round(x, 2) for x in ((p["build"] or {}).get("stats") or {}).get("bbox") or []]) for p in api("/api/parts")["parts"]}
was, sizes = kept(), look(); say("1.61 kept:", {k: len(v) if isinstance(v, list) else v for k, v in was.items()}); told("1.61.0 built all of it", all(s == "ok" for s, _ in sizes.values()), {k: v for k, v in sizes.items() if v[0] != "ok"}); close()
if W: pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
put(new); start(); ready("the new nurb runs", 900); say(version()); time.sleep(20); shot("library"); now = kept(); told("projects, parts, revisions and chats are the same", now == was, {k: (was[k], now[k]) for k in was if was[k] != now[k]}); told("sizes and builds too", look() == sizes, {k: (sizes.get(k), v) for k, v in look().items() if v != sizes.get(k)})
told("its systems are there", {"cobble", "panel"} <= {l.strip().lower() for l in page("document.body.innerText").split("\n")})
steps = lambda: "get a screwdriver to the screws" in json.dumps(quietly(api, f"/api/parts/{part(stool)['id']}/steps", {}), ensure_ascii=False); say("an old stool's steps warn right after the update:", steps())
if not W: hook("open:Small stool"); time.sleep(4); hook("part:small_stool"); told("an old design warns once it is opened", bool(wait("  its steps warn", steps, 90, 3))); shot("stool"); press("Library")
save(h, "hook", box(41.0)); built(h); n = project("Made with the new one"); save(n, "peg", box(12.0).replace("def hook", "def peg")); built(n); newer = kept(); told("the new one saved two things", part(h)["build"]["stats"]["bbox"][0] == 41.0 and newer["revisions"] == was["revisions"] + 2); told("the library's layout is the same", newer["layout"] == was["layout"], was["layout"], newer["layout"]); close()
if W: [(pathlib.Path.home() / f).unlink(missing_ok=True) for f in (".curlrc", "_curlrc")]
if W: u = exe().parent / "uninstall.exe"; say("uninstalled:", subprocess.run([str(u), "/S"]).returncode); time.sleep(12); say("the library after it:", sorted(x.name for x in LIB.iterdir())[:20])
put_old(); say("installed:", version()) if W else None; start()
try: ready("1.61.0 opens it again", 240 if W else 900, hooked=W); up = True
except SystemExit: up = False
assert up or W
if W and not up:
    say("details:", press("Show details")); time.sleep(3); say("it says:", page("document.body.innerText").replace("\n", " | ")[:3000]); R_ = pathlib.Path(os.environ["APPDATA"]) / "dev.nurb.desktop"; L_ = pathlib.Path(os.environ["LOCALAPPDATA"])
    for d in (R_, L_ / "dev.nurb.desktop", L_ / "nurb"): say(str(d), sorted((x.name, x.is_dir()) for x in d.iterdir())[:40] if d.exists() else "not there")
    say("curl settings:", [(f, (pathlib.Path.home() / f).exists()) for f in (".curlrc", "_curlrc")], "programs:", ps("Get-CimInstance Win32_Process | ? { $_.CommandLine -like '*nurb*' } | % { \"$($_.ProcessId) $($_.Name) $($_.CommandLine)\" }")[:1500]); say("github:", run("curl", "-sIL", "-o", "NUL", "-w", "%{http_code} %{size_header}", OLD + "nurb-windows-x64-runtime.zip")); raise SystemExit("no 1.58")
say(version()); time.sleep(15); shot("back"); said = quietly(look) or {}; told("1.61.0 shows all of it, with what the new one saved", kept() == newer and all(said.get(k) == v for k, v in sizes.items() if k != "Plain hook/hook") and said.get("Plain hook/hook", (0, [0]))[1][0] == 41.0 and any(k.endswith("/peg") for k in said), {k: v for k, v in said.items() if sizes.get(k) != v}); save(h, "hook", box(45.0)); built(h); told("and it can go on with it", part(h)["build"]["stats"]["bbox"][0] == 45.0); last = quietly(kept); close(); put(new)
if W: [(pathlib.Path.home() / f).unlink(missing_ok=True) for f in (".curlrc", "_curlrc")]; pretend.engine(os.environ["RUNTIME"], str(OUT / "engine2.log")) if False else [(pathlib.Path.home() / f).write_text('connect-to = "github.com:443:127.0.0.1:21943"\ninsecure\n') for f in (".curlrc", "_curlrc")]
start(); ready("the new nurb again", 900); say(version()); time.sleep(10); told("the new one opens it once more", kept() == last and part(h)["build"]["stats"]["bbox"][0] == 45.0); save(h, "hook", box(47.0)); built(h); told("and goes on with it", part(h)["build"]["stats"]["bbox"][0] == 47.0); say("RESULT:", "all good" if not bad else bad); stop()
