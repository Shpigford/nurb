"""A system goes up with one yes, nurb is closed right after it, comes back and finishes, somebody else's is opened and gets a part, and all of it comes down again. Against the repository's pretend nurb.app on this same computer: nothing can go anywhere. site.py <a debug build>"""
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
shutil.copytree(IT / "engine/examples/cobble", "trial/Desk pebbles", dirs_exist_ok=True); cup = pathlib.Path("trial/Desk pebbles/parts/pen_cup.py"); cup.write_text(cup.read_text().replace("    return stand(body, squares, squares)", "    return show_with(stand(body, squares, squares), middle * Pos(0, 0, FLOOR + 71) * Cylinder(4, 140))")); api("/api/import", {"path": str(pathlib.Path("trial/Desk pebbles").resolve())}); P = next(p for p in api("/api/projects")["projects"] if "ebbles" in p["name"]); i, name = P["id"], P["name"]; quietly(api, f"/api/projects/{i}/approve", {}); done(i)
to(name); wait("  its overview", lambda: starts("Publish"), 60); time.sleep(6); shot("1-publish"); say(seen()[:300]); say("words:", press("Not yet"), page("(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].filter(b=>b.offsetParent&&b.innerText.trim().startsWith('Anything, also selling it')).at(-1);if(!b)return 'none';b.click();return 'pressed'})()")); page("(()=>{const t=[...document.querySelectorAll('section textarea')].filter(e=>e.offsetParent)[0];if(!t)return 0;Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'Tiles for a trial.');t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
orange = "(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');const b=s&&[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1);return b?{says:b.innerText.replace(/\\n/g,' '),on:!b.disabled}:null})()"
wait("  it is ready to go", lambda: page(orange)["on"], 900); say("  button:", page(orange)); shot("2-ready"); time.sleep(3); had = len(web("/api/v1/systems").get("systems", [])); say("pressed:", page("(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1).click();return 1})()"))
wait("  the texts come first", lambda: page("!!document.querySelector('[data-open=texts]')"), 30); shot("2b-texts"); say("Write them for me:", press("Write them for me")); boxes = "[...document.querySelectorAll('[data-open=texts] textarea')].map(t=>t.value)"; wrote = wait("  nurb wrote them", lambda: (t := page(boxes)) and all(t) and t, 240, 2); shot("2c-written"); told("nurb writes the texts", bool(wrote) and len(wrote) >= 2, wrote); wait("  ready again", lambda: page(orange)["on"], 120); say("  button:", page(orange)); page("(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1).click();return 1})()")
if yes("3-yes"):
    time.sleep(1); W and say("windows now:", ps("Get-Process | ? { $_.Path -like '*\\nurb\\*' } | % { \"$($_.Id) $($_.ProcessName) $($_.MainWindowTitle) $($_.Responding)\" }")); ok = close("nurb, a second after the yes")
    if not ok: say("asked again:", subprocess.run(["taskkill", "/IM", exe().name], capture_output=True, text=True).stdout.strip() if W else ""); ok = wait("  closed at the second try", lambda: not family(), 60, 1); shot("not-closed")
    say("on the site then:", [x["title"] for x in web("/api/v1/systems").get("systems", [])]); time.sleep(3); start(); ready("the next start", 300)
    up = wait("  the system is public", lambda: next((s for s in web("/api/v1/systems")["systems"] if s["title"].lower() == name.lower()), None), 300, 2); time.sleep(8); there = web("/api/v1/systems/" + up["id"]) if up else {}; twice = [p["title"] for p in there.get("parts", [])]; told("one yes, nurb closed in the middle, and all of it is public, nothing twice", ok and up and len(twice) >= 2 and len(twice) == len(set(twice)) and [s["title"].lower() for s in web("/api/v1/systems")["systems"]].count(name.lower()) == 1, [p["title"] for p in there.get("parts", [])]); say("  one of its parts:", str(there.get("parts", [None])[0])[:500]); abouts = [(web("/api/v1/projects/" + p["id"]).get("list") or {}).get("about") for p in there.get("parts", [])]; told("  and each part has its text there", abouts and all((a or "").startswith("Pretend text about") for a in abouts), abouts); to(name); time.sleep(5); shot("4-public"); say("the button says:", page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^(Public|Publish|Going up)/.test(b.innerText.trim())).map(b=>b.innerText.trim())"))
    # Down again.
    say("Public:", press("Public")); time.sleep(2); shot("5-menu"); say("down:", starts("Take it down")); 
    if yes("6-down"): told("all of it is down again", bool(wait("  the page is gone", lambda: not any(s["title"].lower() == name.lower() for s in web("/api/v1/systems")["systems"]), 90, 2)))
    else: told("all of it is down again", False)
# Somebody else's.
other = next((s for s in web("/api/v1/systems").get("systems", []) if s["title"] == "Cobble"), None); say("somebody else's on the site:", other and (other["id"], other["title"], other.get("by")))
if other:
    press("Find"); time.sleep(6); shot("7-find"); hadp = {p["id"] for p in api("/api/projects")["projects"]}; say("its card:", page("(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/^Cobble|Cobble$/m.test(e.innerText||e.getAttribute('aria-label')||''))[0];if(!b)return null;b.click();return (b.innerText||b.getAttribute('aria-label')).slice(0,60)})()")); time.sleep(5); shot("8-their-page"); say(seen()[:500]); say("Make a part for it:", press("Make a part for it")); new = wait("  a project of one's own for it", lambda: [p for p in api("/api/projects")["projects"] if p["id"] not in hadp], 60)
    if new:
        k = new[-1]; target.write_text(k["id"]); time.sleep(4); shot("9-make-a-part"); say("say:", page("(()=>{const b=[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent).at(-1);if(!b)return 'no box';Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(b,'A tray for paper clips. TRY:tray');b.dispatchEvent(new Event('input',{bubbles:true}));b.form.requestSubmit();return 'sent'})()")); wait("  the tray is built", lambda: (full(k["id"]).get("tray", {}).get("build") or {}).get("finished_at"), 240); time.sleep(8); shot("10-tray"); t = full(k["id"])["tray"]["build"]; f = [x["message"][:120] for x in t["findings"] if x["severity"] == "fail"]; told("a part for somebody else's system goes on it", t["status"] == "ok" and not f and bool(t["stats"].get("fits")), f)
        if wait("  the button to put it there", lambda: starts("Publish 1 new part") or starts("Add it to"), 90, 2):
            time.sleep(6); shot("11-add"); say("  the page then:", seen()[-500:]); orange_ = quietly(page, orange)
            if orange_: page("(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].filter(b=>b.offsetParent&&b.innerText.trim().startsWith('Anything, also selling it')).at(-1);b&&b.click();return 1})()"); wait("  ready", lambda: page(orange)["on"], 200); page("(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1).click();return 1})()")
            mine_there = lambda: [p for p in web("/api/v1/systems/" + other["id"]).get("others", [])]; was = len(mine_there()); told("and stands on its page after one yes", yes("12-add-yes") and bool(wait("  it is there", lambda: len(mine_there()) > was, 200, 2)), [(p["title"], p.get("by")) for p in mine_there()])
        else: told("and stands on its page after one yes", False)
    else: told("a part for somebody else's system goes on it", False, seen()[:300])
say("RESULT:", "all good" if not bad else bad); stop()
