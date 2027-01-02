"""nurb asks once whether a saved file was made, publishes it from there, shows its address once; and a step says that it can't be done. Against the repository's pretend nurb.app: nothing can go anywhere. made.py <a debug build>"""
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
DOWN.mkdir(exist_ok=True)
one, two, three = project("Pencil cup"), project("Nail box"), project("Tea chest"); save(one, "pencil_cup", cup("pencil_cup")); save(two, "nail_box", cup("nail_box")); [built(x) for x in (one, two)]
d = json.loads((IT / "docs/people/fixtures/box/design.json").read_text("utf-8")); save(three, d["name"], d["source"]); built(three)
# A project an older nurb published, and a file of it.
import uuid
old = next(p for p in web("/api/v1/projects")["projects"] if p["title"] == "Tea chest"); c = sqlite3.connect(LIB / "nurb.db", timeout=20); c.execute("INSERT INTO publications (id,part_id,host,project) VALUES (?,?,?,?)", (uuid.uuid4().hex, part(three)["id"], SITE, old["id"])); c.commit(); c.close(); api(f"/api/parts/{part(three)['id']}/finished", {"saved": True})
# 1. A file, and nothing the same day.
for i, name, design in ((one, "Pencil cup", "pencil_cup"), (two, "Nail box", "nail_box")):
    go(name, design); say("Print:", press("Print")); time.sleep(6); got = keeps(name); wait("  nurb remembers it", lambda: finished(i).get("saved"), 60, 1); told(f"a file of {name} is saved and nurb remembers when", bool(got) and bool(finished(i).get("saved")), got, finished(i)); press("Design"); time.sleep(4); told("  nobody is asked the same day", page(card) is None, page(card))
where = {i: notes(i) for i in (one, two, three)}; close(); [say("two days back:", back(i)) for i in (one, two, three)]; start(); ready("two days later", 300); time.sleep(3)
# 2. Asked once, and No ends it.
go("Pencil cup", "pencil_cup"); said = wait("  the question", lambda: page(card), 40, 1); shot("1-asked"); told("two days later it asks", bool(said) and said["title"] == "Did you make your pencil cup?" and "No" in said["buttons"], said); say("No:", in_card("No")); time.sleep(2); told("No ends it", page(card) is None and finished(one)["asked"] is True, finished(one)); go("Tea chest", d["name"]); time.sleep(12); told("nobody is asked about a project that is public", page(card) is None, page(card)); shot("2-public-one")
again(); go("Pencil cup", "pencil_cup"); time.sleep(12); told("not asked again after a restart", page(card) is None, page(card)); shot("3-not-again")
# 3. Yes: the publish screen, nurb's own window, and the card with the address.
go("Nail box", "nail_box"); said = wait("  the question", lambda: page(card), 40, 1); told("the other one asks too", bool(said) and "nail box" in said["title"], said); say("yes:", in_card("Yes, publish it\u2026")); orange = "(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');const b=s&&[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1);return b?{says:b.innerText.replace(/\\n/g,' '),on:!b.disabled}:null})()"
told("the publish screen opens", bool(wait("  the screen", lambda: page("!!document.querySelector('section[aria-label=\"What goes along\"]')"), 40, 1))); time.sleep(3); picked = page("(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].filter(b=>b.offsetParent&&b.innerText.trim()==='Yes, I built it').at(-1);return b&&[b.getAttribute('aria-pressed'),b.getAttribute('aria-checked'),b.querySelector('input')&&b.querySelector('input').checked]})()"); shot("4-screen"); told("  with Yes, I built it picked", bool(picked) and any(x in (True, "true") for x in picked), picked)
page("(()=>{const b=[...document.querySelectorAll('button,label,[role=radio]')].filter(b=>b.offsetParent&&b.innerText.trim().startsWith('Anything, also selling it')).at(-1);b&&b.click();return 1})()"); page("(()=>{const t=[...document.querySelectorAll('section textarea')].filter(e=>e.offsetParent)[0];if(!t)return 0;Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'A box for a trial.');t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
wait("  ready to go", lambda: page(orange)["on"], 600); say("  button:", page(orange)); shot("5-ready"); page("(()=>{const s=document.querySelector('section[aria-label=\"What goes along\"]');[...s.querySelectorAll('button')].filter(b=>/^Publish/.test(b.innerText.trim())).at(-1).click();return 1})()"); told("nurb's own window asks", yes("6-yes")); seen_ = []
def public():
    s = page(card)
    if s and s["title"] not in seen_: seen_.append(s["title"]); shot("7-card-" + str(len(seen_)))
    return s if s and s["title"].endswith("is public") else None
said = wait("  the card with the address", public, 180, 1); there = [p for p in web("/api/v1/projects")["projects"] if p["title"].lower() == "nail box"]; told("the card shows the address when it is public", bool(said) and bool(there) and "/@maya/" in said["text"], seen_, said, [p["id"] for p in there]); told("  and the page says it was built", bool(there) and "built" in json.dumps(web("/api/v1/projects/" + there[0]["id"])), json.dumps(web("/api/v1/projects/" + there[0]["id"]))[:700] if there else "")
say("Copy:", in_card("Copy the address")); time.sleep(1.5); after = page(card); told("the address is copied", bool(after) and "Copied" in after["buttons"], after); clip = quietly(lambda: run("pbpaste") if M else ps("Get-Clipboard") if W else run("xclip", "-o", "-selection", "clipboard")); told("  and it is on the clipboard", bool(clip) and "/@maya/" in clip, clip); shot("8-copied")
go("Pencil cup", "pencil_cup"); go("Nail box", "nail_box"); time.sleep(8); told("it shows the address once", page(card) is None, page(card)); shot("9-left")
say("RESULT:", "all good" if not bad else bad); stop()
