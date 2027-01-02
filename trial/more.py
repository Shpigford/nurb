"""Systems, the rest: "New part" beside "New system", sixty parts at once, a finished print marks its parts, and the photo on "Is this the one?". more.py <the new nurb>. The printer and the AI are pretend ones."""
from common import *
import pretend
IT = pathlib.Path(os.environ["IT"]).resolve(); HERE = pathlib.Path("trial").resolve(); target = HERE / "target.txt"; bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV); JOB = HERE / "printer.json"
def job(state, name): JOB.write_text(json.dumps({"gcode_state": state, "mc_percent": 100 if state == "FINISH" else 50, "gcode_file": "/data/Metadata/plate_1.gcode", "subtask_name": name}))
job("IDLE", ""); subprocess.Popen(["uv", "run", "--no-project", "--with", "cryptography", "python", str(HERE / "pretend_printer.py")], stdout=open(OUT / "printer.log", "w"), stderr=subprocess.STDOUT)
put(sys.argv[1]); before = set(everyone()); start(); ready("nurb runs"); say(version())
if W: tab_ = tab(); cdp(tab_, "Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
images = lambda alt: page("[...document.querySelectorAll('img')].filter(i=>i.offsetParent&&i.naturalWidth>50&&(i.alt||'').startsWith(%s)).map(i=>[i.alt.slice(0,60),i.naturalWidth,i.naturalHeight])" % json.dumps(alt))
full = lambda i: api(f"/api/projects/{i}")
def to(name):
    if W: press("Library"); time.sleep(3); page("(()=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent).find(e=>(e.getAttribute('aria-label')||'').toLowerCase()===%s);b&&b.click();return 1})()" % json.dumps("open " + name.lower())); time.sleep(6)
    else: press("Library"); time.sleep(2); hook("open:" + name); time.sleep(6)
def bring(folder):
    had = {p["id"] for p in api("/api/projects")["projects"]}; api("/api/import", {"path": str(folder)}); p = [p for p in api("/api/projects")["projects"] if p["id"] not in had][0]; quietly(api, f"/api/projects/{p['id']}/approve", {}); return p["id"], p["name"]
def done(i, sec): return wait("  all parts are built", lambda: (p := [x for x in api("/api/parts")["parts"] if x["project_id"] == i]) and all((x["build"] or {}).get("finished_at") for x in p), sec)
b = page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim())"); told("New part and New system", "New part" in b and "New system" in b); shot("1-library")
# Sixty parts.
d = HERE / "Sixty"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(IT / "engine/examples/cobble", d); src = (d / "parts/tray.py").read_text()
for k in range(56): (d / f"parts/tray_{k + 1}.py").write_text(src.replace("def tray(", f"def tray_{k + 1}(").replace("height=26.0", f"height={16.0 + (k * 7) % 40}").replace("across=4", f"across={2 + k % 4}").replace("along=2", f"along={1 + (k // 4) % 3}"))
t = time.time(); i, name = bring(d); ok = done(i, 900); took = time.time() - t; f = [x["name"] for x in full(i)["parts"] if (x["build"] or {}).get("status") != "ok" or any(y["severity"] == "fail" for y in x["build"]["findings"])]; told("sixty parts of one system", ok and not f, f"{took:.0f} s", f[:5]); t = time.time(); to(name); wait("  its picture", lambda: images("All of it together"), 300, 1); shot("2-sixty"); told("  and their picture", bool(images("All of it together")), f"{time.time() - t:.0f} s")
# A finished print.
wait("the pretend printer is there", lambda: socket.create_connection(("127.0.0.1", 8883), 2).close() or True, 90); say("printer:", str(quietly(api, "/api/printers/new/connect", {"profile": "bambu_p1s", "host": "127.0.0.1", "serial": "01P00A000000001", "code": "12345678"}))[:160]); time.sleep(3)
d = HERE / "Garage tiles"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(IT / "engine/examples/cobble", d); i, name = bring(d); done(i, 300); to(name); printed = lambda: sorted(n for n, p in ((x["name"], x["id"]) for x in full(i)["parts"]) if full(i)["system"]["parts"].get(p, {}).get("printed")); say("printed at first:", printed()); say("Print plate:", press("Print plate")); time.sleep(10); shot("3-plate"); had = set(DOWN.iterdir()) if DOWN.exists() else set()
label = wait("  the button for the files", lambda: page("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled&&/^(Download|Save)/.test(b.innerText.trim())).at(-1);if(!b)return null;b.click();return b.innerText})()"), 120, 2); time.sleep(12); new = sorted(x for x in (set(DOWN.iterdir()) - had) if x.suffix == ".3mf") if DOWN.exists() else []; say("  pressed:", label, "files:", [(x.name, x.stat().st_size) for x in new]); shot("4-files")
for x in new: job("RUNNING", x.stem); time.sleep(4); job("FINISH", x.stem); time.sleep(6); say("  finished:", x.stem, "->", printed())
told("a finished print marks its parts", bool(new) and set(printed()) >= {"tile", "tray", "pen_cup"}, printed()); to(name); time.sleep(4); shot("5-printed"); say("  the overview:", page("(document.querySelector('section[aria-label=\"What to print\"]')?.innerText||[...document.querySelectorAll('h2')].map(h=>h.innerText).join(' | ')).slice(0,200)"))
ok = close(); rest = left(before, 8); told("nothing is left running after closing", ok and not rest, rest); say("RESULT:", "all good" if not bad else bad); stop()
