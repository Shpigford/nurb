"""1.61 meets a nurb.app whose switch for systems is still off, and then on, without a restart. switch.py <a debug build>"""
from common import *
import common, pretend
IT = pathlib.Path(os.environ["IT"]).resolve(); SITE = "http://127.0.0.1:21998"; target = pathlib.Path("trial/target.txt"); bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
def web(path, sent=None): return json.loads(urllib.request.urlopen(urllib.request.Request(SITE + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}), timeout=30).read())
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV)
subprocess.Popen(["uv", "run", "--project", str(IT / "engine"), "python", str(IT / "engine/tests/people_server.py"), "21998", "full", "mine"], cwd=IT / "engine", env={**os.environ, "PYTHONPATH": str(IT / "engine/tests")}, stdout=open(OUT / "site.log", "w"), stderr=subprocess.STDOUT)
wait("the pretend site is there", lambda: web("/api/v1/hello")["open"], 240)
D = DATA or pathlib.Path(os.environ["LOCALAPPDATA"]) / "dev.nurb.desktop"; places = [D] if not W else [pathlib.Path(os.environ[k]) / n for k in ("LOCALAPPDATA", "APPDATA") for n in ("dev.nurb.desktop", "dev.nurb.desktop.debug.nurb")]
def signed_in(mail, name, shown):
    web("/api/v1/sign-in/code", {"email": mail}); time.sleep(1); me = web("/api/v1/sign-in", {"email": mail, "code": str(web("/codes/" + mail)["code"])})
    for d in places: d.mkdir(parents=True, exist_ok=True); (d / "people-signed-in").write_text(""); (d / "people-key.json").write_text(json.dumps({"host": SITE, "session": me["session"], "email": mail, "name": name, "shown": shown}))
signed_in("maya@example.com", "maya", "Maya Okafor"); ENV["NURB_PEOPLE_HOST"] = SITE
(HERE_ := pathlib.Path("trial/closed")).write_text("x"); put(sys.argv[1]); start(); ready("nurb runs"); say(version(), "signed in:", page("window.__TAURI_INTERNALS__.invoke('people_state').then(p=>[p.name,p.systems])"))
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
shutil.copytree(IT / "engine/examples/cobble", "trial/Desk pebbles", dirs_exist_ok=True); api("/api/import", {"path": str(pathlib.Path("trial/Desk pebbles").resolve())}); P = next(p for p in api("/api/projects")["projects"] if "ebbles" in p["name"]); i, name = P["id"], P["name"]; quietly(api, f"/api/projects/{i}/approve", {}); done(i)
to(name); time.sleep(8); shot("1-closed"); has = lambda: page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^Publish/.test(b.innerText.trim())).map(b=>b.innerText.trim())"); wrong = lambda: [l for l in page("document.body.innerText").split("\n") if any(x in l.lower() for x in ("went wrong", "error", "couldn", "can\u2019t"))]
told("while it is off, no button for the whole and no complaint", has() == [] and not wrong(), has(), wrong())
press("Find"); time.sleep(6); shot("2-find-closed"); told("Find works without systems", not wrong(), wrong(), seen()[:200]); to(name); time.sleep(3)
HERE_.unlink(); t = time.time(); got = wait("  the button comes by itself", has, 660, 2); shot("3-open"); told("once it is on, the button is there without a restart", bool(got), got, f"{time.time() - t:.0f} s with nobody touching nurb")
say("RESULT:", "all good" if not bad else bad); stop()
