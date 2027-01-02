"""A project with designs that don't fit one another goes up with one yes, stands in Find as one thing and comes down again. Against the repository's pretend nurb.app: nothing can go anywhere. many.py <a debug build>"""
from common import *
import common, pretend
IT = pathlib.Path(os.environ["IT"]).resolve(); SITE = "http://127.0.0.1:21998"; target = pathlib.Path("trial/target.txt"); bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
def web(path, sent=None): return json.loads(urllib.request.urlopen(urllib.request.Request(SITE + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}), timeout=30).read())
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV)
subprocess.Popen(["uv", "run", "--project", str(IT / "engine"), "python", str(IT / "engine/tests/people_server.py"), "21998", "full", "mine"], cwd=IT / "engine", env={**os.environ, "PYTHONPATH": str(IT / "engine/tests")}, stdout=open(OUT / "site.log", "w"), stderr=subprocess.STDOUT)
wait("the pretend site is there", lambda: web("/api/v1/hello")["open"], 240)
mine_too, every = set(family()), family; family = common.family = lambda: [p for p in every() if p not in mine_too]  # the pretend site has nurb in its folder too
D = DATA or pathlib.Path(os.environ["LOCALAPPDATA"]) / "dev.nurb.desktop"; places = [D] if not W else [pathlib.Path(os.environ[k]) / n for k in ("LOCALAPPDATA", "APPDATA") for n in ("dev.nurb.desktop", "dev.nurb.desktop.debug.nurb")]
def signed_in(mail, name, shown):
    web("/api/v1/sign-in/code", {"email": mail}); time.sleep(1); me = web("/api/v1/sign-in", {"email": mail, "code": str(web("/codes/" + mail)["code"])})
    for d in places: d.mkdir(parents=True, exist_ok=True); (d / "people-signed-in").write_text(""); (d / "people-key.json").write_text(json.dumps({"host": SITE, "session": me["session"], "email": mail, "name": name, "shown": shown}))
put(sys.argv[1]); ENV["NURB_PEOPLE_HOST"] = SITE
signed_in("maya@example.com", "maya", "Maya Okafor"); lie = lambda: [(str(d), sorted(x.name for x in d.iterdir())[:20]) for d in places if d.exists()]; say("files before:", lie()); start(); ready("nurb runs"); say("files after:", lie()); W and say("the program:", exe(), "APPDATA", os.environ["APPDATA"], quietly(page, "window.__TAURI_INTERNALS__.invoke('plugin:path|resolve_directory',{directory:14})")); say(version(), "signed in:", page("window.__TAURI_INTERNALS__.invoke('people_state').then(p=>[p.name,p.systems])"))
# The debug build answers on the hook everywhere, Windows too, and the app's own window for the yes only there.
def mine(js, sec=15):
    if W: # the second page of the debugging port
        import websocket
        t = [x for x in json.loads(urllib.request.urlopen("http://127.0.0.1:9222/json", timeout=5).read()) if x["type"] == "page" and "private" in x["url"]]
        if not t: raise OSError("no window")
        ws = websocket.create_connection(t[0]["webSocketDebuggerUrl"], timeout=30)
        try: return cdp(ws, "Runtime.evaluate", expression=js, returnByValue=True, awaitPromise=True, userGesture=True)["result"].get("value")
        finally: ws.close()
    common.n += 1; tag = f"#p{common.n}#{time.time()}#"; hook(f"eval-private:(async () => '{tag}' + JSON.stringify((await ({js})) ?? null))()"); end = time.time() + sec
    while time.time() < end:
        for l in LOG.read_text(errors="replace").splitlines():
            if tag in l: return json.loads(l.split(tag, 1)[1])
        time.sleep(.1)
    raise OSError("no window")
def yes(name):
    if not wait("  nurb's own window asks", lambda: mine("document.querySelector('footer button')!==null&&document.querySelector('h1').innerText"), 90, 1): say(seen()); return False
    time.sleep(1.5); say("  it says:", mine("document.body.innerText.replace(/\\n+/g,' | ').slice(0,500)")); shot(name); say("  pressed:", quietly(mine, "(()=>{const b=[...document.querySelectorAll('footer button')].filter(b=>!b.disabled).at(-1);if(!b)return 'none';const t=b.innerText;setTimeout(()=>b.click(),50);return t})()")); return True
def full(i): return {p["name"]: p for p in api(f"/api/projects/{i}")["parts"]}
def done(i): return wait("  all parts are built", lambda: (p := [x for x in api("/api/parts")["parts"] if x["project_id"] == i]) and all((x["build"] or {}).get("finished_at") for x in p), 600)
def to(name):
    if W: press("Library"); time.sleep(3); page("(()=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent).find(e=>(e.getAttribute('aria-label')||'').toLowerCase()===%s);b&&b.click();return 1})()" % json.dumps("open " + name.lower())); time.sleep(6)
    else: press("Library"); time.sleep(2); hook("open:" + name); time.sleep(6)
starts = lambda t: page("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled&&b.innerText.trim().startsWith(%s)).at(-1);if(!b)return null;b.click();return b.innerText.replace(/\\n/g,' ')})()" % json.dumps(t))
d = pathlib.Path("trial/Garden bits"); (d / "parts").mkdir(parents=True, exist_ok=True); P_ = lambda n, body: (d / "parts" / f"{n}.py").write_text("from nurb import *\n\n" + body, "utf-8")
P_("plant_label", "@part\ndef plant_label(width=30.0, height=90.0, thick=3.0):\n    return Box(width, height, thick)\n"); P_("hose_hook", "@part\ndef hose_hook(wide=60.0, deep=40.0):\n    return Box(wide, deep, 8) + Pos(0, 0, 14) * Box(wide, 8, 20)\n"); P_("frame", "@part\ndef frame():\n    return Box(60, 40, 6)\n"); P_("knob", "@part\ndef knob():\n    return Cylinder(8, 14)\n"); P_("string_winder", "@assembly\ndef string_winder():\n    return use('frame'), Pos(0, 0, 10) * use('knob')\n")
had = {p["id"] for p in api("/api/projects")["projects"]}; api("/api/import", {"path": str(d.resolve())}); P = next(p for p in api("/api/projects")["projects"] if p["id"] not in had); i, name = P["id"], P["name"]; quietly(api, f"/api/projects/{i}/approve", {}); done(i); say("project:", name)
to(name); time.sleep(3); card_ = page("(()=>{const b=[...document.querySelectorAll('[data-screen=library] button')].filter(b=>b.offsetParent).find(b=>b.getAttribute('aria-label')==='Open '+%s);b&&b.click();return !!b})()" % json.dumps(name)); time.sleep(3); told("the Overview has Publish", bool(wait("  Publish", lambda: starts("Publish"), 90))); time.sleep(6); shot("1-publish"); listed = page("[...document.querySelectorAll('section[aria-label=Publish] input[type=checkbox],section input[type=checkbox]')].map(b=>[(b.closest('label')||b.parentElement).innerText.replace(/\\n/g,' ').slice(0,60),b.checked])"); say("the list:", listed); say(seen()[:700])
page("(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].filter(b=>b.offsetParent&&b.innerText.trim().startsWith('Anything, also selling it')).at(-1);b&&b.click();return 1})()"); press("Not yet"); page("(()=>{const t=[...document.querySelectorAll('section textarea')].filter(e=>e.offsetParent)[0];if(!t)return 0;Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'Small things for the garden.');t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
orange = "(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');const b=s&&[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1);return b?{says:b.innerText.replace(/\\n/g,' '),on:!b.disabled}:null})()"; push = lambda: page("(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1).click();return 1})()")
wait("  ready to go", lambda: page(orange)["on"], 600); say("  button:", page(orange)); shot("2-ready"); push()
if wait("  the texts come first", lambda: page("!!document.querySelector('[data-open=texts]')"), 30):
    page("(()=>{[...document.querySelectorAll('[data-open=texts] textarea')].forEach((e,k)=>{Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'A made-up text, number '+(k+1)+'.');e.dispatchEvent(new Event('input',{bubbles:true}))});return 1})()"); time.sleep(3); shot("3-texts"); wait("  ready again", lambda: page(orange)["on"], 120); push()
told("nurb's own window asks once", yes("4-yes")); find = lambda: [p for p in web("/api/v1/projects")["projects"] if p["title"].lower() == name.lower()]
up = wait("  it is public", lambda: find(), 240, 2); time.sleep(8); there = web("/api/v1/projects/" + up[0]["id"]) if up else {}; whole = quietly(web, "/api/v1/systems/" + up[0]["id"]) if up else {}; parts_ = [p["title"] for p in (whole or {}).get("parts", [])]; told("one card, with all three designs on its page", bool(up) and len(up) == 1 and (up[0].get("set") or {}).get("designs") == 3 and sorted(parts_) == ["Hose hook", "Plant label", "String winder"], up and up[0].get("set"), parts_)
told("  each has its text", bool(parts_) and all(((web("/api/v1/projects/" + p["id"]).get("list") or {}).get("about") or "").startswith("A made-up text") for p in whole["parts"])); told("  and no price, no home folder", not any(w in json.dumps([there, whole]) for w in ("$", "price", "/Users/", "runneradmin", "/home/")))
to(name); time.sleep(4); shot("5-public"); press("Find"); time.sleep(6); shot("6-find"); told("Find shows it as one", page("document.body.innerText").count(name) >= 1 and "String winder" not in page("[...document.querySelectorAll('[data-screen=find] h3,[data-screen=find] h2')].map(h=>h.innerText).join()"), [l for l in page("document.body.innerText").split("\n") if "designs" in l][:3])
to(name); time.sleep(4); say("Public:", press("Public")); time.sleep(2); shot("7-menu"); say("down:", starts("Take it down")); told("all of it is down again", yes("8-down") and bool(wait("  the page is gone", lambda: not find(), 90, 2)))
say("RESULT:", "all good" if not bad else bad); stop()
