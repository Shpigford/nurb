"""A project's card opens its Overview, and the AI edits a shared file although another part had an old failure. fresh.py <the new nurb>. The AI is a pretend one."""
from common import *
import pretend
IT = pathlib.Path(os.environ["IT"]).resolve(); HERE = pathlib.Path("trial"); target = HERE / "target.txt"; bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV)
put(sys.argv[1]); start(); ready("nurb runs"); say(version())
if W: tab_ = tab(); cdp(tab_, "Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
BOX = "[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent&&!t.closest('[hidden]')).at(-1)"
def write(words): return page("(()=>{const b=%s;if(!b)return 'no box';Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(b,%s);b.dispatchEvent(new Event('input',{bubbles:true}));b.form.requestSubmit();return 'sent'})()" % (BOX, json.dumps(words)))
quiet = lambda: not page("[...document.querySelectorAll('button')].some(b=>b.offsetParent&&/^Stop$/.test(b.innerText.trim()||b.getAttribute('aria-label')||''))")
def turn(words, sec=240): say("say:", words[:60], write(words)); time.sleep(4); return wait("  the turn is over", quiet, sec)
def there(label): return page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled&&b.innerText.trim()===%s).length" % json.dumps(label))
def images(alt): return page("[...document.querySelectorAll('img')].filter(i=>i.offsetParent&&i.naturalWidth>50&&(i.alt||'').startsWith(%s)).map(i=>[i.alt.slice(0,90),i.naturalWidth,i.naturalHeight])" % json.dumps(alt))
def parts(i): return {p["name"]: p for p in api("/api/parts")["parts"] if p["project_id"] == i}
def full(i): return {p["name"]: p for p in api(f"/api/projects/{i}")["parts"]}
def fails(i): return {n: [f["message"][:120] for f in (p["build"] or {}).get("findings") or [] if f["severity"] == "fail"] + ([p["build"]["error"][:200]] if (p["build"] or {}).get("error") else []) for n, p in full(i).items()}
def done(i, sec=300): return wait("  all parts are built", lambda: (p := parts(i)) and all((x["build"] or {}).get("finished_at") for x in p.values()), sec)
def bring(folder, name):
    api("/api/import", {"path": str(folder)}); i = [p for p in api("/api/projects")["projects"] if p["name"].lower().replace(" ", "") == name.lower()][-1]["id"]; quietly(api, f"/api/projects/{i}/approve", {}); done(i, 600); return i
def to(name):
    if W: press("Library"); time.sleep(3); page("(()=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent).find(e=>(e.getAttribute('aria-label')||'').toLowerCase()===%s);b&&b.click();return 1})()" % json.dumps("open " + name.lower())); time.sleep(6)
    else: press("Library"); time.sleep(2); hook("open:" + name); time.sleep(6)
# 1. A click on a project's card opens its Overview, with an assembly and without.
def folder(name, files):
    d = pathlib.Path("trial") / name; (d / "parts").mkdir(parents=True, exist_ok=True)
    for f, text in files.items(): (d / f).write_text(text, "utf-8")
    return bring(d.resolve(), name)
RAIL = "PITCH = 20.0\n"
GOOD_ = "from nurb import *\nfrom rail import PITCH\n\n@part\ndef shelf():\n    return Box(60, PITCH, 5)\n"
LOOSE = "from nurb import *\nfrom rail import PITCH\n\n@part\ndef loose():\n    if PITCH > 23:\n        raise ValueError('Too wide for the shelf')\n    return Box(10, 10, 10) + Pos(PITCH, 0, 0) * Box(10, 10, 10)\n"
rails = folder("Rails", {"rail.py": RAIL, "parts/shelf.py": GOOD_, "parts/loose.py": LOOSE})
FRAME = "from nurb import *\n\n@part\ndef frame():\n    return Box(60, 40, 6)\n"; KNOB = "from nurb import *\n\n@part\ndef knob():\n    return Cylinder(8, 14)\n"
WIND = "from nurb import *\n\n@assembly\ndef winder():\n    return use('frame'), Pos(0, 0, 10) * use('knob')\n"
winder = folder("Winder", {"parts/frame.py": FRAME, "parts/knob.py": KNOB, "parts/winder.py": WIND})
over = lambda: page("[...document.querySelectorAll('h1,h2,h3')].some(h=>h.offsetParent&&h.innerText.trim()==='Make this project')")
card = lambda name: page("(()=>{const b=[...document.querySelectorAll('[data-screen=library] button')].filter(b=>b.offsetParent).find(b=>b.getAttribute('aria-label')==='Open '+%s);if(!b)return 'none';b.click();return 'pressed'})()" % json.dumps(name))
strip = lambda name: page("(()=>{const b=[...document.querySelectorAll('[data-screen=workspace] button')].filter(b=>b.offsetParent).find(b=>(b.getAttribute('aria-label')||'')==='Open '+%s);if(!b)return 'none';b.click();return 'pressed'})()" % json.dumps(name))
for name, other in (("Winder", "Winder"), ("Rails", "Shelf")):
    press("Library"); time.sleep(3); p = card(name); told(f"{name}: its card opens the Overview", bool(wait("  the Overview", over, 20, .5)), p); shot("1-" + name)
    q = strip(other); time.sleep(4); gone = not over(); press("Library"); time.sleep(3); card(name); told(f"{name}: and again after a part was open", bool(wait("  the Overview", over, 20, .5)) and gone, q, gone)
# 2. The AI edits the shared file: an old failure lets it through, a new one doesn't.
target.write_text(rails); shared_ = lambda: next(p["source"] for p in api(f"/api/projects/{rails}")["parts"] if p["name"] == "rail") if any(p["name"] == "rail" for p in api(f"/api/projects/{rails}")["parts"]) else sqlite3.connect(f"file:{(LIB / 'nurb.db').as_posix()}?mode=ro", uri=True).execute("SELECT r.source FROM parts p JOIN part_revisions r ON r.id=p.current_revision_id WHERE p.project_id=? AND p.name='rail'", (rails,)).fetchone()[0]
say("before:", repr(shared_()), fails(rails)); turn("Make the rails a bit wider. TRY:railok"); time.sleep(2); now = shared_(); told("an old failure doesn't stop the edit", "22.0" in now, repr(now)); done(rails)
turn("And wider still. TRY:railbad"); time.sleep(2); now = shared_(); told("a new failure does", "22.0" in now and "24.0" not in now, repr(now)); shot("2-shared")
[say("  the tool said:", l[:700]) for l in (OUT / "server.log").read_text(errors="replace").splitlines() if l.startswith("ANSWER rail")]
say("RESULT:", "all good" if not bad else bad); stop()
