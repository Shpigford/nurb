"""One person's whole way through the real app, against a pretend server: sign in, look at a list, keep, take off, undo, start the app
again with the key it kept, and disconnect. Usage: way.py <the app> <folder for pictures>"""

import http.server
import json
import os
import pathlib
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engine" / "tests"))
import pretend_parts  # noqa: E402

APP, OUT = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
SITE, HOOK, KEY = "http://localhost:35400", 35408, "dev.nurb.desktop.parts.rehearsal"
ids = lambda one: {**one, "id": str(uuid.uuid5(uuid.NAMESPACE_URL, one["id"]))}  # noqa: E731
theirs = pretend_parts.Pretend([ids(one) for one in pretend_parts.PARTS])
calls, keys = [], {"n": 0, "good": None}


class Site(http.server.BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def say(self, status, body, **heads):
        said = json.dumps(body).encode()
        self.send_response(status)
        for name, value in {"content-type": "application/json", "content-length": str(len(said)), **heads}.items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(said)

    def answer(self):
        raw = self.rfile.read(int(self.headers.get("content-length") or 0)).decode()
        url = urllib.parse.urlparse(self.path)
        path, asks = url.path, {k: v[0] for k, v in urllib.parse.parse_qs(url.query).items()}
        calls.append(f"{self.command} {path}")
        if path == "/.well-known/oauth-authorization-server":
            return self.say(200, {"issuer": SITE, **{f"{one}_endpoint": f"{SITE}/oauth/{two}" for one, two in (("authorization", "authorize"), ("token", "token"), ("revocation", "revoke"))}})
        if path == "/oauth/authorize":
            return self.say(302, {}, location=f"{asks['redirect_uri']}?{urllib.parse.urlencode({'code': 'c' * 43, 'state': asks['state'], 'iss': SITE})}")
        if path == "/oauth/token":
            keys["n"] += 1
            keys["good"] = f"{keys['n']:043}"
            return self.say(200, {"access_token": keys["good"], "refresh_token": "r" * 43, "expires_in": 3600})
        if path == "/oauth/revoke":
            return self.say(200, {})
        if path == "/app/v1/open":
            return self.say(200, {"open": True})
        if self.headers.get("authorization") != f"Bearer {keys['good']}":
            return self.say(401, {"error": "invalid_token"})
        path, body = path.removeprefix("/app/v1"), json.loads(raw) if raw else None
        if path in ("/hardware", "/match"):
            status, said = theirs(self.command, path, body)
            return self.say(status, said | ({"account": "a" * 32} if path == "/hardware" else {}))
        if path.endswith("/built"):
            rows = []
            for asked in body["parts"]:
                one = next(one for one in theirs.parts if one["id"] == asked["part_id"])
                rows.append({"part_id": one["id"], "name": one["name"], **({"count": one["count"], "left": max(0, one["count"] - asked["quantity"])} if one["count"] is not None else {"amount": one["amount"], "can_become": ["out"]})})
            return self.say(200, {"ticket": "ticket-1", "parts": rows})
        if path == "/tickets/ticket-1":
            return self.say(200, {"change": "change-1", "parts": []})
        return self.say(200, {"results": [], "parts": []})

    do_GET = do_POST = do_PUT = do_DELETE = answer


threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1", 35400), Site).serve_forever, daemon=True).start()

work = OUT / "work"
for name in ("data", "config", "home", "no-slicers"):
    (work / name).mkdir(parents=True, exist_ok=True)
log = OUT / "app.log"
log.write_bytes(b"")


def start():
    env = os.environ | {"NURB_DESKTOP_DATA": str(work / "data"), "XDG_CONFIG_HOME": str(work / "config"), "NURB_SLICER_APPLICATIONS": str(work / "no-slicers"),
                        "NURB_TEST_HOOK_PORT": str(HOOK), "NURB_ON_HAND_HOST": SITE}
    app = subprocess.Popen([str(APP)], stdout=subprocess.DEVNULL, stderr=log.open("ab"), env=env)
    if "Look around first" in until("the page", lambda: (said := text()) and ("Settings" in said or "Look around first" in said) and said, 240):
        press("Look around first")
        until("the library", lambda: "Settings" in text(), 120)
    return app


def stop(app):
    if os.name == "nt":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(app.pid)], capture_output=True)
    else:
        app.terminate()
    app.wait(20)
    time.sleep(3)


def hook(words, wait=6):
    before = log.stat().st_size
    try:
        with socket.create_connection(("127.0.0.1", HOOK), 5) as line:
            line.sendall(words.encode())
    except OSError:
        return ""
    ends = time.monotonic() + wait
    while time.monotonic() < ends:
        said = log.read_bytes()[before:].decode(errors="replace")
        if found := re.search(r"^\[page\] ((?:.*\n?(?!\[))*)", said, re.M):
            time.sleep(0.2)
            said = log.read_bytes()[before:].decode(errors="replace")
            return re.search(r"^\[page\] ((?:.*\n?(?!\[))*)", said, re.M)[1].strip()
        if not words.startswith("eval"):
            return ""
        time.sleep(0.1)
    return ""


text = lambda: hook("eval:document.body.innerText")  # noqa: E731
modal = lambda: hook("eval-private:document.body.innerText")  # noqa: E731


def press(words, where="eval"):
    js = "(()=>{const n=e=>(e.getAttribute('aria-label')||e.innerText||'').trim();const it=[...document.querySelectorAll('button')].filter(e=>e.offsetParent).find(e=>n(e).split('\\n')[0].trim()===%s);it?.click();return it?'yes':'no'})()" % json.dumps(words)
    until(f"the button {words}", lambda: hook(f"{where}:{js}") == "yes", 40)


def until(what, there, seconds=60):
    ends = time.monotonic() + seconds
    while time.monotonic() < ends:
        if got := there():
            print(f"ok   {what}", flush=True)
            return got
        time.sleep(1)
    picture("failed")
    print(f"FAIL {what}\n--- page\n{text()[-2500:]}\n--- modal\n{modal()[-800:]}\n--- calls\n{calls[-20:]}\n--- log\n{log.read_text(encoding='utf-8', errors='replace')[-3000:]}", flush=True)
    os._exit(1)


def picture(name):
    try:
        from PIL import ImageGrab
        ImageGrab.grab().save(OUT / f"{name}.png")
    except Exception as why:  # noqa: BLE001
        print("no picture:", why)


def kept():
    """Whether the system's own store has the key."""
    if os.name == "nt":
        return KEY in subprocess.run(["cmdkey", "/list"], capture_output=True, text=True, errors="replace").stdout
    return subprocess.run(["security", "find-generic-password", "-s", KEY], capture_output=True).returncode == 0


app = start()
shutil.copytree(ROOT / "engine" / "examples" / "electronics" / "plant", work / "Thirsty plant", dirs_exist_ok=True)
hook(f"import:{work / 'Thirsty plant'}")
press("Trust and build")
press("Settings")
press("Materials and hardware")
until("the box in Settings", lambda: "Know what’s in every drawer" in text())
picture("1-settings")
press("Connect Partstash")
link = until("the sign-in address", lambda: (found := re.findall(r"sign in at (\S+)", log.read_text(encoding="utf-8", errors="replace"))) and found[-1])
print(urllib.request.urlopen(link).read()[:60])
until("13 parts", lambda: "13 parts" in text())
until("the key in the system's store", kept)
assert not list(work.rglob("parts-key.json")), "a file has the key"
picture("2-connected")

press("Thirsty plant")
hook("part:thirsty_plant")
until("the design is built", lambda: "Checking for problems" not in text() and "Make" in text() and "Pull apart" in text(), 300)
press("Make")
until("the list in three groups", lambda: all(words in (said := text()) for words in ("You have these", "In A-1-2", "it’s for Kitchen timer")), 120)
picture("3-list")
press("Keep these for this project")
until("kept", lambda: "Kept for this project" in text())
press("Built it? Take the used parts off")
until("the question", lambda: "40 → 36" in modal(), 40)
picture("4-question")
press("Take them off", "eval-private")
until("taken off", lambda: "Taken off your Partstash list" in text())
press("Undo")
until("open again", lambda: "Keep these for this project" in text())

stop(app)
before = len(calls)
app = start()
press("Settings")
press("Materials and hardware")
until("still connected after a new start", lambda: "13 parts" in text())
assert "GET /app/v1/hardware" in calls[before:] and "POST /oauth/token" not in calls[before:], calls[before:]
picture("5-again")
press("Disconnect")
press("Disconnect")
until("nurb's own list is back", lambda: "Connect Partstash" in text())
until("the key is gone from the system's store", lambda: not kept())
stop(app)
print("the whole way:", len(calls), "calls")
