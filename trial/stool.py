"""nurb asks once whether a saved file was made, publishes it from there, shows its address once; and a step says that it can't be done. Against the repository's pretend nurb.app: nothing can go anywhere. stool.py <a debug build>"""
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
H = json.dumps; here = pathlib.Path(__file__).parent
def notes(i): return LIB / "publishing" / part(i)["id"] / "finished.json"
def finished(i): return api(f"/api/parts/{part(i)['id']}/finished")
card = "(()=>{const s=[...document.querySelectorAll('section')].find(s=>s.offsetParent&&/^(Did you make|Your .* is (being checked|public)|A person looks)/.test(s.getAttribute('aria-label')||''));return s?{title:s.getAttribute('aria-label'),text:s.innerText.replace(/\\n+/g,' | '),buttons:[...s.querySelectorAll('button')].map(b=>b.innerText.trim()||b.getAttribute('aria-label'))}:null})()"
in_card = lambda label: page("(()=>{const s=[...document.querySelectorAll('section')].find(s=>s.offsetParent&&/^(Did you make|Your .* is|A person looks)/.test(s.getAttribute('aria-label')||''));const b=s&&[...s.querySelectorAll('button')].find(b=>b.innerText.trim()===%s||b.getAttribute('aria-label')===%s);if(!b)return 'none';b.click();return 'pressed'})()" % (H(label), H(label)))
def go(name, design):
    to(name)
    if W: page("(()=>{const w=%s;const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent).filter(e=>[(e.getAttribute('aria-label')||''),e.innerText.trim().split('\\n')[0]].some(t=>[w,'open '+w].includes(t.toLowerCase()))).at(-1);b&&b.click();return 1})()" % H(design.replace("_", " ")))
    else: hook("part:" + design)
    time.sleep(6)
def files(): return {f for f in DOWN.iterdir() if not f.name.endswith((".crdownload", ".part"))} if DOWN.exists() else set()
def keeps(what):
    had = files(); label = wait(f"  {what}: the button for the file", lambda: page("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled&&/^(Download|Save)/.test(b.innerText.trim())).at(-1);if(!b)return null;b.click();return b.innerText})()"), 120, 2); f = wait("  the file", lambda: sorted(files() - had), 60, 1); say("  pressed:", label, [x.name for x in f or []]); return [x.name for x in f or []]
def back(i, days=2):
    """The file was saved two days ago."""
    import datetime
    p = where[i]; said = json.loads(p.read_text("utf-8")); old = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)).isoformat()
    if "saved" in said: said["saved"] = old
    if "file" in said: said["file"]["on"] = old
    p.write_text(json.dumps(said), "utf-8"); return said
def cup(name): return f"from nurb import *\n\n@part\ndef {name}(width=40.0, height=60.0, wall=2.0):\n    return Box(width, width, height) - Pos(0, 0, wall) * Box(width - 2 * wall, width - 2 * wall, height)\n"
def again(): close(); start(); ready("nurb again", 300); time.sleep(3)
import urllib.error
def asks(i):
    try: return api(f"/api/parts/{part(i)['id']}/steps", {})
    except urllib.error.HTTPError as e: say("  the steps were refused:", e.code, e.read().decode()[:600]); return {}
# 4. A step that can't be done, and its button. And a saved size in a file's name.
T = (IT / "engine/tests/test_step_order.py").read_text("utf-8"); grab = lambda v: T.split(f"\n{v} = " + "'" * 3, 1)[1].split("'" * 3, 1)[0]; s = project("Small stool"); save(s, "small_stool", (grab("WOOD") + grab("CIRCLE")).replace("def thing", "def small_stool")); built(s); b_ = part(s)['build']; say('  the build:', b_['status'], str(b_.get('error'))[:1500]); steps = asks(s); told("the engine says at which step", "get a screwdriver to the screws" in json.dumps(steps, ensure_ascii=False), [x["rule"] for x in part(s)["build"]["findings"]])
go("Small stool", "small_stool"); say("Assemble:", press("Assemble")); time.sleep(10); line = "(document.body.innerText.match(/You can.t get a screwdriver.*/)||[null])[0]"; n = 0
while n < 12 and not page(line): say('  ', page("[...document.querySelectorAll('section[aria-label=\"Assembly steps\"] p')].map(p=>p.innerText).join(' / ').slice(0,300)")); press("Next") == "none" and press("Next step"); time.sleep(1.5); n += 1
shot("10-step"); told("the step says it can't be done", bool(page(line)), n, page(line)); say("Ask for a fix:", press("Ask for a fix")); time.sleep(3); box_ = page("[...document.querySelectorAll('textarea')].filter(t=>t.offsetParent).map(t=>t.value)"); shot("11-asked"); told("the request waits in the message box", any("Fix this so I can put it together" in x for x in box_ or []), box_)
say("RESULT:", "all good" if not bad else bad); stop()
