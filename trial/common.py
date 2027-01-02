"""nurb on a computer nobody uses, on all three systems: start it, ask its page and its engine, close its window as a person would."""
import json, os, pathlib, shutil, signal, socket, sqlite3, subprocess, sys, threading, time, urllib.request, base64
W, M = sys.platform == "win32", sys.platform == "darwin"; HOME = pathlib.Path.home(); OUT = pathlib.Path("trial/out").resolve(); OUT.mkdir(parents=True, exist_ok=True); LOG = OUT / "app.log"
LIB = pathlib.Path(os.environ["APPDATA"]) / "nurb" if W else HOME / ".config/nurb"; DATA = None if W else HOME / ("Library/Application Support/dev.nurb.desktop" if M else ".local/share/dev.nurb.desktop"); DOWN = HOME / "Downloads"; ENV = {}
OLD = "https://github.com/Shpigford/nurb/releases/download/v1.61.0/"
def say(*a): print(time.strftime("%H:%M:%S"), *a, flush=True)
def run(*a): return subprocess.run([str(x) for x in a], capture_output=True, text=True, errors="replace").stdout.strip()
def ps(s): p = subprocess.run(["powershell", "-NoProfile", "-Command", s], capture_output=True, text=True, errors="replace"); return (p.stdout + p.stderr).strip()
def exe():
    at = ps(r"(Get-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\* | ? DisplayName -eq 'nurb').InstallLocation").strip('"'); return next(p for p in (pathlib.Path(at or pathlib.Path(os.environ["LOCALAPPDATA"]) / "nurb") / n for n in ("nurb.exe", "nurb-desktop.exe")) if p.exists())
APP = pathlib.Path("/Applications/nurb.app") if M else HOME / "Apps/nurb.AppImage"
def family():
    if W: return [int(l) for l in ps("Get-CimInstance Win32_Process | ? { $_.Name -notlike 'powershell*' } | ? { $_.ExecutablePath -like '*nurb*' -or $_.CommandLine -like '*nurb.serve*' } | % { $_.ProcessId }").split() if l.isdigit()]
    if M: return [int(l.split(None, 1)[0]) for l in run("ps", "-axo", "pid=,command=").splitlines() if str(APP) in l or str(DATA) in l]
    return [int(p) for p in run("pgrep", "-f", "nurb.AppImage|/tmp/.mount_nurb|dev.nurb.desktop|/usr/bin/nurb").split() if int(p) != os.getpid()]
def no_reports():
    """Crash reports are off before a published nurb starts, or a trial reaches Sentry as if a person had met it."""
    for d in ([pathlib.Path(os.environ[k]) / n for k in ("APPDATA", "LOCALAPPDATA") for n in ("dev.nurb.desktop", "dev.nurb.desktop.debug.nurb")] if W else [DATA]): d.mkdir(parents=True, exist_ok=True); (d / "crash-reports-off").write_text("")
def start(program=None, quiet=False):
    no_reports()
    LOG.write_text(""); env = {"NURB_DESKTOP_PROVISIONED": "1", "NURB_TEST_HOOK_PORT": "7399", **ENV}
    if W: subprocess.Popen([str(exe())], env={**os.environ, **ENV, "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS": "--remote-debugging-port=9222 --remote-allow-origins=*"}, creationflags=subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP)
    elif M: subprocess.run(["open", "--stdout", str(LOG), "--stderr", str(LOG), *[x for k, v in env.items() for x in ("--env", f"{k}={v}")], str(APP)], check=True)
    else: f = open(LOG, "a"); subprocess.Popen([program or os.environ.get("PROGRAM") or str(APP)], stdout=f, stderr=f, env={**os.environ, **env}, start_new_session=True)
def stop():
    for sig in (signal.SIGTERM, signal.SIGTERM if W else signal.SIGKILL):
        for pid in family():
            try: os.kill(pid, sig)
            except OSError: pass
        time.sleep(5)
def tab():
    import websocket
    t = json.loads(urllib.request.urlopen("http://127.0.0.1:9222/json", timeout=5).read()); return websocket.create_connection(next(x for x in t if x["type"] == "page")["webSocketDebuggerUrl"], timeout=60)
def cdp(ws, method, **params):
    ws.send(json.dumps({"id": 7, "method": method, "params": params}))
    while (m := json.loads(ws.recv())).get("id") != 7: pass
    return m.get("result", m)
n = 0; LONGEST = 900
def page(js, sec=15):
    global n
    if W:
        try: ws = tab()
        except Exception as e: raise OSError(f"no page: {e}")
        try: return cdp(ws, "Runtime.evaluate", expression=js, returnByValue=True, awaitPromise=True, userGesture=True)["result"].get("value")
        except Exception as e: raise OSError(f"no answer: {e}")
        finally: ws.close()
    n += 1; tag = f"#{n}#{time.time()}#"
    with socket.create_connection(("127.0.0.1", 7399), 5) as s: s.sendall(f"eval:(async () => '{tag}' + JSON.stringify((await ({js})) ?? null))()".encode())
    end = time.time() + sec
    while time.time() < end:
        for l in LOG.read_text(errors="replace").splitlines():
            if tag in l and l.startswith("[page] "): return json.loads(l.split(tag, 1)[1])
        time.sleep(.1)
    raise OSError("the page did not answer")
def hook(text):
    with socket.create_connection(("127.0.0.1", 7399), 5) as s: s.sendall(text.encode())
def shot(name):
    try:
        if W: ws = tab(); (OUT / f"{name}.png").write_bytes(base64.b64decode(cdp(ws, "Page.captureScreenshot", format="png")["data"])); ws.close()
        elif M: subprocess.run(["screencapture", "-x", str(OUT / f"{name}.png")])
        else: subprocess.run(["import", "-window", "root", str(OUT / f"{name}.png")], capture_output=True)
    except Exception as e: say("no picture:", e)
def url(): return json.loads((LIB / "serve.json").read_text())["url"]
def pid(): return json.loads((LIB / "serve.json").read_text())["pid"]
def api(path, sent=None, sec=300, method=None): return json.loads(urllib.request.urlopen(urllib.request.Request(url() + path, None if sent is None else json.dumps(sent).encode(), {"Content-Type": "application/json"}, method=method), timeout=sec).read() or "null")
def alive(): return api("/api/projects", sec=5) is not None
def wait(what, test, sec, every=2):
    t = time.time()
    while time.time() - t < sec:
        try:
            if v := test(): say(f"{what}: after {time.time() - t:.0f} s"); return v
        except (OSError, ValueError, KeyError, StopIteration, AttributeError, TypeError): pass
        time.sleep(every)
    say(f"NOT within {sec} s: {what}"); return None
def seen():
    try: return " | ".join(x for x in (page("document.body.innerText") or "").split("\n") if x.strip())[:900]
    except OSError as e: return f"no page: {e}"
def press(label, where=""): return page("(()=>{const b=[...document.querySelectorAll('%s button')].filter(b=>b.offsetParent&&!b.disabled&&(b.innerText.trim()===%s||b.getAttribute('aria-label')===%s)).at(-1);if(!b)return 'none';b.click();return 'pressed'})()" % (where, json.dumps(label), json.dumps(label)))
def ready(what, sec=1200, hooked=True):
    last = [time.time(), 0]
    def up():
        try:
            if alive(): return True
        except (OSError, ValueError, KeyError): pass
        if hooked: page("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^(Try again|Continue|Got it|I understand)$/.test(b.innerText.trim()));b&&b.click();return 1})()")
    if not wait(what, up, sec): shot("stuck"); say(seen() if hooked else ""); print(LOG.read_text(errors="replace")[-2500:]); raise SystemExit("nurb does not run")
    if hooked:
        time.sleep(8)
        for _ in range(3): page("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^(Continue|Got it|I understand)$/.test(b.innerText.trim()));b&&b.click();return 1})()"); time.sleep(1)
def close(what="nurb"):
    """The window's own close button."""
    if W: subprocess.run(["taskkill", "/IM", exe().name], capture_output=True)
    elif M: subprocess.run(["osascript", "-e", 'tell application id "dev.nurb.desktop" to quit'], capture_output=True, timeout=60)
    elif not LOG.read_text(errors="replace").count("[page]"): subprocess.run(["sh", "-c", "wmctrl -c nurb || xdotool search --name nurb windowclose"], capture_output=True)
    else: hook("close:")
    return bool(wait(f"{what} is closed, with its engine", lambda: not family(), 60, 1))
def project(name): return api("/api/projects", {"name": name})["id"]
def save(i, part, source, note="x"): return api(f"/api/projects/{i}/parts/{part}/source", {"source": source, "note": note})
def part(i): return next(p for p in api("/api/parts")["parts"] if p["project_id"] == i)
def built(i, sec=300): return wait("built", lambda: (part(i)["build"] or {}).get("finished_at") and part(i)["build"], sec)
def opened(name, design):
    if not W: hook("open:" + name); time.sleep(5); hook("part:" + design); time.sleep(6); return
    press("Library"); time.sleep(4); say("open:", press("Open " + name)); time.sleep(6); press("Open " + design.replace("_", " ").capitalize()); time.sleep(6)
def box(w): return f"from nurb import *\n\n@part\ndef hook(width={w}, height=40.0, thick=4.0):\n    return Box(width, thick, height)\n"
def slow(sec): return f"import time\nfrom nurb import *\n\n@part\ndef slow(width=60.0):\n    end = time.monotonic() + {sec}\n    body = Box(width, 40, 10)\n    while time.monotonic() < end:\n        body = Box(width, 40, 10) - Cylinder(5, 10)\n    return body\n"
PANELS = "from nurb import *\n\ndef panel(size, at, name):\n    return made(Pos(*at) * Box(*size), 'sheet', name, material='18 mm plywood')\n\n@assembly\ndef cabinet():\n    return [panel((300, 200, 18), (0, 0, 9), 'Bottom'), panel((18, 200, 200), (-141, 0, 118), 'Left side'), panel((18, 200, 200), (141, 0, 118), 'Right side'), panel((300, 200, 18), (0, 0, 227), 'Top')]\n"
def rows(i):
    c = sqlite3.connect(f"file:{(LIB / 'nurb.db').as_posix()}?mode=ro", uri=True, timeout=20); r = c.execute("SELECT b.status, substr(coalesce(b.error,''),1,160) FROM build_runs b JOIN part_revisions r ON r.id=b.revision_id JOIN parts p ON p.id=r.part_id WHERE p.project_id=? ORDER BY b.started_at", (i,)).fetchall(); c.close(); return r
def closed_while_building(name, sec=30, hooked=True):
    """A design is being built, and nurb is closed."""
    i = project(name); threading.Thread(target=lambda: quietly(save, i, "slow", slow(sec)), daemon=True).start(); time.sleep(12); now = quietly(part, i); say("while it builds:", now and (now.get("build") or {}).get("status"), "| at work:", len(family()), "processes"); hooked and shot("building"); ok = close(); say("in the library after closing:", rows(i)); return i, ok
def quietly(f, *a):
    try: return f(*a)
    except Exception as e: return None
def came_back(i, what):
    seen_ = []
    def ok():
        b = part(i)["build"] or {}; s = (b.get("status"), str(b.get("error") or "")[:90]); s in seen_ or seen_.append(s); return b.get("finished_at") and b.get("status") == "ok"
    good = wait(what + ": built by itself", ok, 150); say(what, "went through:", seen_, "->", "GOOD" if good and not any(s[0] == "error" for s in seen_) else "GOOD, after it said it failed" if good else "LOOK"); return good
def saved_video(name="Cabinet", shapes=("Upright",), there_already=False):
    DOWN.mkdir(exist_ok=True)
    if not there_already: i = project(name); save(i, "cabinet", PANELS); built(i); opened(name, "cabinet"); press("Assemble")
    there = "[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.innerText.trim()==='Save video'&&!b.disabled)"
    if not wait("Save video is on", lambda: page(there), 120): say(seen()); shot("no-video"); return
    for shape in shapes:
        had = set(DOWN.iterdir()); press("Save video"); time.sleep(5); page("(()=>{const l=[...document.querySelectorAll('dialog label')].find(l=>l.innerText.includes('%s'));l&&l.click();return 1})()" % shape); time.sleep(2); shot("video-dialog"); t = time.time(); press("Save video", "dialog"); tries = 0
        while time.time() - t < LONGEST:
            time.sleep(3); said = quietly(page, "(document.body.innerText.replace(/\\n/g,' ').match(/The video (is|could not)[^.×]*|Make a smaller one/)||[''])[0]") or ""
            if "smaller" in said: say("a smaller one:", press("Make a smaller one")); time.sleep(4)
            elif said: break
        time.sleep(3); new = [f for f in DOWN.iterdir() if f not in had and not f.name.endswith((".crdownload", ".part"))]; say(f"SAVED {shape} after {time.time() - t:.0f} s: {said!r}", [(f.name, f.stat().st_size) for f in new]); shot("video-" + shape); [shutil.copy(f, OUT / f"{shape}.mp4") for f in new]
        page("(()=>{for(const b of document.querySelectorAll('button'))if(/^(Close|Dismiss)$/.test(b.getAttribute('aria-label')||''))b.click();return 1})()"); time.sleep(2)
def put(new):
    """The new nurb in place of the old, as the update does it: the same file, by hand, because nothing newer is published yet."""
    if W: say("installer ended with", subprocess.run([str(new), "/S", "/UPDATE"]).returncode); time.sleep(3)
    elif M: shutil.rmtree(APP, ignore_errors=True); subprocess.run(["ditto", str(new), str(APP)], check=True)
    else: APP.parent.mkdir(exist_ok=True); APP.unlink(missing_ok=True); shutil.copy(new, APP); APP.chmod(0o755)
def version():
    if W: return ps(f"(Get-Item '{exe()}').VersionInfo.ProductVersion")
    if M: return run("plutil", "-extract", "CFBundleShortVersionString", "raw", APP / "Contents/Info.plist")
    return run(DATA / "env/bin/python", "-c", "import importlib.metadata as m;print(m.version('nurb'))") + " (engine)"
def login():
    (HOME / ".codex").mkdir(exist_ok=True); (HOME / ".codex/auth.json").write_text("{}")  # the app only looks whether it's there. No AI is asked.

def everyone():
    """Every process of this computer with its program and words, so that nothing of nurb's can hide under another name."""
    if W: return {int(p): c for p, _, c in (l.partition("|") for l in ps("Get-CimInstance Win32_Process | % { \"$($_.ProcessId)|$($_.Name) $($_.CommandLine)\" }").splitlines()) if p.isdigit()}
    return {int(p): c for p, c in (l.split(None, 1) for l in run("ps", "-axo", "pid=,args=").splitlines() if len(l.split(None, 1)) == 2)}
OURS = r"python(?!.*trial)|nurb|\bnode\b|codex|claude|webview2|WebKit"
def left(before, sec=6):
    """What is there now and wasn't before nurb was started."""
    import re
    time.sleep(sec); return {p: c[:170] for p, c in everyone().items() if p not in before and p != os.getpid() and re.search(OURS, c, re.I) and not re.search(r"powershell|trial/|runneradmin.AppData.Local.Temp|pretend|server.mjs", c)}
def shared(link, name):
    """One of nurb's own public projects, opened from its page: its id and the design that goes together."""
    i = api("/api/shares/open", {"link": "https://nurb.app/s/" + link}); had = [p for p in api("/api/projects")["projects"] if p["name"].lower().startswith(name.lower())]; i = had[-1]["id"]; quietly(api, f"/api/projects/{i}/approve", {})
    mine = lambda: [p for p in api("/api/parts")["parts"] if p["project_id"] == i]
    wait(name + " is built", lambda: mine() and all((p["build"] or {}).get("finished_at") for p in mine()), 900); whole = max(mine(), key=lambda p: (bool(p["build"]["stats"] and p["build"]["stats"].get("assembles")), (p["build"]["stats"] or {}).get("prints") or 0)); say(name, [(p["name"], p["build"]["status"]) for p in mine()], "whole:", whole["name"]); return had[-1]["name"], whole
def go_to(name, design):
    """The design on the screen, in Assemble."""
    opened(name, design); there = "[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.innerText.trim()==='Assemble')"
    if W and not page(there): say("the cards:", page("[...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')).filter(t=>/^Open /.test(t||''))")); page("(()=>{const w=%s,b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&(b.getAttribute('aria-label')||'').toLowerCase().replace(/[ _]/g,'')==='open'+w);b&&b.click();return 1})()" % json.dumps(design.lower().replace("_", ""))); time.sleep(6)
    wait("Assemble is there", lambda: page(there), 60); press("Assemble")
def film(name, first=900):
    """The film from its start to its end: it never goes back, never goes away, and ends by itself."""
    t = time.time(); on = "[...document.querySelectorAll('button')].some(b=>b.offsetParent&&!b.disabled&&b.innerText.trim()==='Watch it go together')"
    if not wait(f"{name}: the film can be watched", lambda: page(on), first, 1): say(seen()); shot("no-film"); return
    ready_ = time.time() - t; press("Start over"); page("""(()=>{window.__f={};(async()=>{const B=t=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.innerText.trim()===t&&!b.disabled),L=()=>document.querySelector('[aria-label="Where the film is"]'),w=ms=>new Promise(r=>setTimeout(r,ms));B('Watch it go together').click();const t0=performance.now();while(!L()&&performance.now()-t0<120000)await w(50);const f=window.__f;f.began=((performance.now()-t0)/1000).toFixed(1);f.long=+L()?.max;f.back=0;let last=-1,seen=0;const t=performance.now();while(performance.now()-t<(f.long*3+30)*1000){const l=L();if(!l){f.goneAt=last;break}if(+l.value<last-.3)f.back++;if(+l.value!==last)seen++;last=+l.value;f.at=last;if(B('Play again')||last>=f.long-.05){f.over=true;break}await w(100)}f.took=((performance.now()-t)/1000).toFixed(1);f.moves=seen;f.done=true})();return 1})()""")
    time.sleep(20); shot(name + "-film-1"); wait("the film is through", lambda: page("window.__f.done"), 330, 3); f = page("window.__f"); shot(name + "-film-2"); say(f"FILM {name}: ready after {ready_:.0f} s,", f, "->", "GOOD" if f.get("over") and not f.get("back") and f["long"] <= 90.1 else "LOOK")
def with_motion():
    """GitHub's Windows asks for less motion, and nurb's films stand still then."""
    if W: ws = tab(); cdp(ws, "Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}]); return ws
def begin():
    import pretend
    login()
    if W: pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
    put(sys.argv[1]); start(); ready("nurb runs"); say(version())
