"""New in 1.57: a mount shown with its object in Design, Assemble, the film and the publish preview, cards that show the main thing, and a project that opens on it. uses.py <the new nurb>"""
from common import *
import uuid
IT = pathlib.Path(os.environ.get("IT", ".")).resolve(); SITE = "http://127.0.0.1:21998"
def web(path, sent=None): return json.loads(urllib.request.urlopen(urllib.request.Request(SITE + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}), timeout=30).read())
if not W:
    subprocess.Popen(["uv", "run", "--project", str(IT / "engine"), "python", str(IT / "engine/tests/people_server.py"), "21998", "full", "mine"], cwd=IT / "engine", env={**os.environ, "PYTHONPATH": str(IT / "engine/tests")}, stdout=open(OUT / "site.log", "w"), stderr=subprocess.STDOUT); wait("the stand-in is there", lambda: web("/api/v1/hello")["open"], 180); web("/api/v1/sign-in/code", {"email": "maya@example.com"}); time.sleep(1); me = web("/api/v1/sign-in", {"email": "maya@example.com", "code": str(web("/codes/maya@example.com")["code"])})
    DATA.mkdir(parents=True, exist_ok=True); (DATA / "people-signed-in").write_text(""); (DATA / "people-key.json").write_text(json.dumps({"host": SITE, "session": me["session"], "email": "maya@example.com", "name": "maya", "shown": "Maya Okafor"})); ENV["NURB_PEOPLE_HOST"] = SITE
begin(); keep = with_motion()
MOUNT = 'from nurb import *\n\nIN_USE = {"up": "+Y", "on": "wall"}\n\n@part\ndef hammer_hook(width=60.0):\n    plate = Box(width, 90, 6, align=(Align.CENTER, Align.CENTER, Align.MIN))\n    arms = Pos(-16, -10, 0) * Box(10, 12, 46, align=(Align.CENTER, Align.CENTER, Align.MIN)) + Pos(16, -10, 0) * Box(10, 12, 46, align=(Align.CENTER, Align.CENTER, Align.MIN))\n    body = plate + arms\n    body -= wall_screw_hole(Pos(0, 32, 6) * Rot(180, 0, 0), depth=6)\n    body -= wall_screw_hole(Pos(0, -34, 6) * Rot(180, 0, 0), depth=6)\n    tool = Pos(0, 12, 28) * Box(100, 24, 24) + Pos(0, -110, 28) * Rot(90, 0, 0) * Cylinder(10, 220)\n    tool.label = "Your hammer"\n    return show_with(body, tool)\n'
one = lambda n: f"from nurb import *\n\n@part\ndef {n}(size={20.0 + len(n) * 3}):\n    return Box(size, 20, 14)\n"
two = lambda n, *parts: f"from nurb import *\n\n@assembly\ndef {n}():\n    return [" + ", ".join(f"Pos(0, 0, {k * 14}) * use('{p}')" for k, p in enumerate(parts)) + "]\n"
i = project("Hammer hook"); save(i, "hammer_hook", MOUNT); b = built(i); say("the mount:", b["status"], b["stats"]["bbox"], [f["rule"] for f in b["findings"]], "assembles", b["stats"].get("assembles"))
a = project("Whole and spares"); save(a, "spare", one("spare")); save(a, "tester", one("tester")); [save(a, n, one(n)) for n in ("base", "post")]; save(a, "stand", two("stand", "base", "post")); l = project("Loose things"); [save(l, n, one(n)) for n in ("cup", "saucer", "spoonrest")]; t = project("Two things"); [save(t, n, one(n)) for n in ("seat", "legs", "shade", "foot")]; save(t, "chair", two("chair", "seat", "legs")); save(t, "lamp", two("lamp", "shade", "foot")); time.sleep(12)
wait("all are built", lambda: all((p["build"] or {}).get("finished_at") for p in api("/api/parts")["parts"]), 200)
[api(f"/api/projects/{k}", {"name": v, "folder": True}, method="PATCH") for k, v in ((a, "Whole and spares"), (l, "Loose things"), (t, "Two things"))]
press("Library"); time.sleep(10); shot("cards"); card = "(n=>{const b=[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='Open '+n);const c=b&&(b.closest('.group')||b.parentElement);return c?{pictures:[...c.querySelectorAll('img')].filter(i=>i.naturalWidth).length,says:c.innerText.replace(/\\n+/g,' | ').slice(0,80)}:null})"
cards = {n: page(f"{card}({json.dumps(n)})") for n in ("Whole and spares", "Loose things", "Two things")}; say("CARDS:", cards, "->", "GOOD" if [cards[n] and cards[n]["pictures"] for n in cards] == [1, 3, 2] else "LOOK")
for n, want in (("Whole and spares", "stand"), ("Loose things", "Overview"), ("Two things", "either")):
    press("Library"); time.sleep(3); say("open", n, press("Open " + n)); time.sleep(7); say("  lands on:", page("({tab:[...document.querySelectorAll('[role=tab][aria-selected=true]')].map(e=>e.innerText.trim()),here:[...document.querySelectorAll('[aria-current]:not([aria-current=false])')].map(e=>(e.getAttribute('aria-label')||e.innerText).trim()).slice(0,4),box:[...document.querySelectorAll('textarea')].filter(e=>e.offsetParent).map(e=>e.placeholder)})"), "wanted:", want); shot("opens-" + n.split()[0])
press("Library"); time.sleep(3)
if W: say(press("Open Hammer hook"), press("Open Hammer hook")); time.sleep(8)
else: hook("open:Hammer hook"); time.sleep(5); hook("part:hammer_hook"); time.sleep(8)
shot("mount-design"); say("Assemble:", press("Assemble")); time.sleep(12); press("Start over")
for k in range(9):
    time.sleep(2); say("  step:", page("(document.querySelector('h1,h2,h3')||{}).innerText"), "|", page("(document.body.innerText.match(/Put your[^\\n]*/)||[''])[0]")); last = page("(document.body.innerText.match(/Put your[^\\n]*/)||[''])[0]")
    if last: shot("mount-last-step")
    if press("Next") != "pressed": break
say("THE STEPS END WITH IT:", "GOOD" if last or page("/Put your hammer/.test(document.body.innerText)") else "LOOK"); shot("mount-end"); film("Hammer hook", 200); say("in the lists:", page("/Your hammer|your hammer/.test((document.body.innerText.match(/You.ll also need[^]*/)||[''])[0])"))
p = api(f"/api/parts/{part(i)['id']}/print", {}); say("ON THE PLATE:", [(x["name"], [round(v) for v in x.get("size") or []]) for x in p["pieces"]], "GOOD" if len(p["pieces"]) == 1 else "LOOK")
say("Design:", press("Design")); time.sleep(3); say("Publish:", press("Publish\u2026")); ok = wait("its video is there", lambda: page("document.body.innerText.includes('People can play it on the page')"), 900 if W else 240); time.sleep(4); shot("mount-publish"); say("play:", press("Watch it go together")); time.sleep(9); shot("mount-publish-film"); stop(); say("DONE")
