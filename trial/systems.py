"""Systems in the built app: one of somebody's own from three ways, its test print, all parts follow, one on a wall, an old project beside it. systems.py <the new nurb>. The AI is a pretend one."""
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
# An old project first, so that systems stand beside it.
old = project("Old hook"); save(old, "hook", box(30.0)); built(old); before = part(old)["build"]["id"]
# 1. A system of one's own.
press("Library"); time.sleep(3); had = {p["id"] for p in api("/api/projects")["projects"]}; target.unlink(missing_ok=True); shot("1-library"); say("New system:", press("New system")); time.sleep(4); shot("2-new-system"); say(seen()[:400]); say("sent:", write("Tiles for my desk that lock together, for pens and paper clips. TRY:ways"))
new = wait("the new project", lambda: [p for p in api("/api/projects")["projects"] if p["id"] not in had], 90)
if not new: say(seen()); shot("no-project"); stop(); raise SystemExit
i = new[-1]["id"]; target.write_text(i); t = time.time(); wait("  the first names or pictures", lambda: "Loose key" in page("document.body.innerText"), 120, .5); shot("3-names"); all3 = wait("  all three can be picked", lambda: there("Use this one") == 3, 240, 1); time.sleep(2); shot("4-three-ways"); pics = page("[...document.querySelectorAll('img')].filter(i=>['Puzzle edge','Small edge','Loose key'].includes(i.alt)).map(i=>[i.alt,i.naturalWidth])"); told("three ways with their pictures", all3 and len(pics) == 3 and all(w > 50 for _, w in pics), pics, f"{time.time() - t:.0f} s"); wait("  the turn is over", quiet, 60)
say("Use this one:", page("(()=>{const l=[...document.querySelectorAll('li')].find(l=>l.innerText.includes('Puzzle edge'));l.querySelector('button').click();return 1})()")); time.sleep(3); mods = wait("  the shared file is there", lambda: [p for p in api(f"/api/projects/{i}")["shared"]], 30); wait("  the turn is over", quiet, 60); shot("5-picked")
turn("Call it Trial tiles. TRY:first", 400); done(i); time.sleep(4); shot("6-first-set"); f = fails(i); name = next(p["name"] for p in api("/api/projects")["projects"] if p["id"] == i); told("the first set is there and goes together", name == "Trial tiles" and {"fit_test", "tile", "pen_cup"} <= set(f) and not any(f.values()), name, f)
# 2. The test print, and which one fits.
turn("I printed the test. TRY:ask", 60); time.sleep(3); shot("7-which"); nums = page("[...document.querySelectorAll('section[aria-label=\"Which one fits?\"] button[aria-pressed]')].map(b=>b.innerText.trim().split('\\n')[0])"); runs = {n: p["build"]["id"] for n, p in full(i).items()}; gap = lambda: {n: [(x["fit"], x.get("room")) for x in (p["build"]["stats"].get("fits") or [])][:2] for n, p in full(i).items()}; say("  numbers:", nums, "rooms:", gap())
page("(()=>{const b=[...document.querySelectorAll('section[aria-label=\"Which one fits?\"] button[aria-pressed]')].find(b=>b.innerText.trim().startsWith('4'));b&&b.click();return 1})()"); said = wait("  nurb says it", lambda: page("(document.body.innerText.match(/\\d+ parts? (has|have) the new fit/)||[null])[0]"), 60, .5); shot("8-answered"); time.sleep(5); done(i); after = {n: p["build"]["id"] for n, p in full(i).items()}; told("one answer, and the parts are built anew", nums == ["1", "2", "3", "4", "5"] and said and after["tile"] != runs["tile"], said, [n for n in runs if after[n] != runs[n]], gap()); f = fails(i); told("  and still go together", not any(f.values()), f)
# 3. A change for all of them, with prints that somebody has.
turn("The things are too tight in the small holes. TRY:change", 240); time.sleep(3); done(i); shot("9-change"); s = page("document.body.innerText"); f = fails(i); told("a change goes to all parts, with Undo", there("Undo") > 0 and not any(f.values()), f, [l for l in s.split("\n") if "print" in l.lower()][-6:])
# 4. All of it in one picture, and what is left to print.
to("Trial tiles"); shot("10-again"); told("it says what to print again", "Print this one again" in page("document.body.innerText")); say("Print it:", press("Print it")); time.sleep(12); shot("10-print-it"); told("the one to print again goes on the plate", "Something went wrong" not in page("document.body.innerText") and bool(page("[...document.querySelectorAll('button')].some(b=>b.offsetParent&&!b.disabled&&/^(Download|Open in)/.test(b.innerText.trim()))"))); to("Trial tiles"); say("Show all parts:", press("Show all parts")); wait("  the picture of all of it", lambda: images("All of it together"), 120, 1); shot("10-whole"); told("the whole on the desk", bool(images("All of it together")), images("All of it together"), page("(document.querySelector('section[aria-label=\"What to print\"]')?.innerText||'').replace(/\\n/g,' | ')"))
told("with all printed there is no Print plate, and it says which no longer fits", press("Print plate") == "none" and "no longer fits" in page("document.body.innerText") and "Everything is printed" in page("document.body.innerText")); shot("11-plate")
turn_ = None
for name, folder in (("notch", "engine/examples/notch"), ("cobble", "engine/examples/cobble"), ("drawer", "engine/tests/systems/drawer")):
    k = bring(IT / folder, name); to(next(p["name"] for p in api("/api/projects")["projects"] if p["id"] == k)); wait(f"  the picture of {name}", lambda: images("All of it together"), 240, 1); time.sleep(1); shot("12-" + name); told(f"the whole of {name}", bool(images("All of it together")) and not any(fails(k).values()), images("All of it together"), {n: v for n, v in fails(k).items() if v})
# 5. The project without a system.
to("Old hook") if not W else opened("Old hook", "hook"); shot("13-old"); s = seen(); told("an old project is as it was", part(old)["build"]["id"] == before and "All of it" not in s and "system" not in s.lower(), s[:300])
# 6. Closed and opened again.
ok = close(); start(); ready("the next start", 300); to("Trial tiles"); wait("  the picture after a new start", lambda: images("All of it together"), 60, 1); told("all of it is there after a new start", ok and bool(images("All of it together")) and not any(fails(i).values()))
say("the AI heard:", [l[:160] for l in (OUT / "server.log").read_text(errors="replace").splitlines() if l.startswith("ANSWER") and ("rror" in l or "efused" in l)][:8]); say("RESULT:", "all good" if not bad else bad); stop()
