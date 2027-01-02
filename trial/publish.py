"""3: the publish screen with the 3D model and its play button, and on a Mac, signed in at the repository's stand-in, a project an older nurb published. publish.py <the new nurb>. Nothing can go anywhere."""
from common import *
import common, pretend, re, uuid
login(); IT = pathlib.Path(os.environ["IT"]).resolve(); SITE = "http://127.0.0.1:21998"
if W: pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
def web(path, sent=None): return json.loads(urllib.request.urlopen(urllib.request.Request(SITE + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}), timeout=30).read())
if M:
    subprocess.Popen(["uv", "run", "--project", str(IT / "engine"), "python", str(IT / "engine/tests/people_server.py"), "21998", "full", "mine"], cwd=IT / "engine", env={**os.environ, "PYTHONPATH": str(IT / "engine/tests")}, stdout=open(OUT / "site.log", "w"), stderr=subprocess.STDOUT); wait("the stand-in is there", lambda: web("/api/v1/hello")["open"], 120); web("/api/v1/sign-in/code", {"email": "maya@example.com"}); time.sleep(1); me = web("/api/v1/sign-in", {"email": "maya@example.com", "code": str(web("/codes/maya@example.com")["code"])})
    DATA.mkdir(parents=True, exist_ok=True); (DATA / "people-signed-in").write_text(""); (DATA / "people-key.json").write_text(json.dumps({"host": SITE, "session": me["session"], "email": "maya@example.com", "name": "maya", "shown": "Maya Okafor"})); ENV["NURB_PEOPLE_HOST"] = SITE
put(sys.argv[1]); start(); ready("nurb runs"); motion = None
if W: motion = tab(); cdp(motion, "Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
say("less motion:", page("matchMedia('(prefers-reduced-motion: reduce)').matches"))
BIG = "[...document.querySelectorAll('video')].filter(v=>v.getBoundingClientRect().width>150).at(-1)"
GROUND = "(()=>{const v=%s;if(!v)return null;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const x=c.getContext('2d');x.drawImage(v,0,0);const at=(a,b)=>[...x.getImageData(a,b,1,1).data].slice(0,3);let e=v;while(e&&getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')e=e.parentElement;return {t:v.currentTime,long:v.duration,loop:v.loop,paused:v.paused,error:v.error&&v.error.message,shown:+getComputedStyle(v).opacity,video:[at(4,4),at(c.width-5,4),at(4,c.height-5),at(c.width-5,c.height-5)],page:getComputedStyle(e).backgroundColor}})()" % BIG
KEEP = "(()=>{const v=%s;if(!v)return null;const c=document.createElement('canvas');c.width=c.height=560;const x=c.getContext('2d');x.drawImage(v,0,0,560,560);return [v.currentTime,c.toDataURL('image/jpeg',.8)]})()" % BIG
def play(name):
    """The model first, a press on the button, the video once, and the model again."""
    watch = "[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/^(Watch it go together|Stop|It didn.t load.*)$/.test(b.innerText.trim())).map(b=>b.innerText.trim())"
    if not wait(f"{name}: the video is ready", lambda: page("document.body.innerText.includes('People can play it on the page')") or (page("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Make it anyway')") and press("Make it anyway") and None), 1500 if W else 300): say(seen()); shot("no-video"); return
    time.sleep(3); first = page("({big:!!%s,buttons:%s,pictures:[...document.querySelectorAll('img')].filter(i=>i.offsetParent&&i.getBoundingClientRect().width>150&&i.naturalWidth).length})" % (BIG, watch)); say(name, "before a press:", first); shot(name + "-1-model"); say("play:", press("Watch it go together")); worst, times, last = 0, [], None; t = time.time()
    while time.time() - t < 60:
        g = quietly(page, GROUND)
        if not g: break
        if g["t"] > 0 and g["shown"] > .9: p = [int(x) for x in re.findall(r"\d+", g["page"])[:3]]; worst = max(worst, *(abs(a - b) for one in g["video"] for a, b in zip(one, p)))
        times.append(round(g["t"], 1)); now = quietly(page, KEEP); last = now or last
        if len(times) == 5: shot(name + "-2-plays")
        time.sleep(.3)
    if last: (OUT / f"{name}-last-{last[0]:.1f}.jpg").write_bytes(base64.b64decode(last[1].split(",")[1]))
    time.sleep(2); then = page("({big:!!%s,buttons:%s})" % (BIG, watch)); shot(name + "-3-after"); say(name, f"played {times[:1]}..{times[-1:]} in {time.time() - t:.0f} s, edge at most {worst} of 255; after it: {then}")
    say(f"PLAY {name}:", "GOOD" if times and times[-1] > 3 and times == sorted(times) and not first["big"] and first["pictures"] and not then["big"] and "Watch it go together" in then["buttons"] and worst <= 3 else "LOOK")
i = project("Lamp"); save(i, "cabinet", PANELS); built(i); opened("Lamp", "cabinet"); time.sleep(4); say("Publish:", press("Publish\u2026")); time.sleep(5); play("new"); say("Leave it out:", press("Leave it out")); time.sleep(2); say("the page then has:", page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.trim()==='Watch it go together').length"), "play buttons"); say("Add the video:", press("Add the video")); time.sleep(4); say("and again:", page("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.trim()==='Watch it go together').length"))
if M:
    old = next(p for p in web("/api/v1/projects")["projects"] if p["title"] == "Tea chest"); say("the old page has:", [f["kind"] for f in web("/api/v1/projects/" + old["id"])["list"]["files"]]); d = json.loads((IT / "docs/people/fixtures/box/design.json").read_text()); k = project("Chest"); save(k, d["name"], d["source"]); built(k)
    c = sqlite3.connect(LIB / "nurb.db", timeout=20); c.execute("INSERT INTO publications (id,part_id,host,project) VALUES (?,?,?,?)", (uuid.uuid4().hex, part(k)["id"], SITE, old["id"])); c.commit(); c.close(); opened("Chest", d["name"]); time.sleep(8); say("Public:", press("Public")); time.sleep(3); shot("old-menu"); offered = page("[...document.querySelectorAll('button')].map(b=>b.innerText.trim()).filter(t=>/video|steps/i.test(t))"); say("the menu offers:", offered); say("pressed:", press("Add steps and a video")); play("old"); new = page("(document.body.innerText.match(/New [^\\n]*/)||[''])[0]"); say("the update says:", new); say("OLD PROJECT:", "GOOD" if offered == ["Add steps and a video"] and "steps" in new else "LOOK")
    # #1522: what is public stands there right after the start, with nobody touching the window.
    close(); t = time.time(); start(); wait("the page is there again", lambda: alive() and page("!!document.querySelector('button')"), 120, .5); opened("Chest", d["name"]); say(f"the design is open {time.time() - t:.0f} s after the start"); wait("what is public is said after the start, untouched", lambda: page("[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.innerText.trim()==='Public')"), 90, 1); shot("start-public"); say(seen()[:300])
stop(); say("DONE")
