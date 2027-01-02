"""A website opens nurb with nurb://ask?text=...: links.py <published|test> <the new nurb>. The text is in the box of a new part, and never sent.
published: the real app, read through its own copy command, since it has no way in for a test. test: a debug build of the same commit, read inside the page. Windows is always the published one."""
from common import *
import common, urllib.parse
sys.argv.insert(1, "test"); HOW = sys.argv[1]; INSIDE = W or HOW == "test"; NEWLOGIN = "--login-later" in sys.argv
os.environ.update(WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS="--remote-debugging-port=9222 --remote-allow-origins=*", **({} if HOW == "published" else {"NURB_DESKTOP_PROVISIONED": "1", "NURB_TEST_HOOK_PORT": "7399"}))
enc = lambda t: "nurb://ask?text=" + urllib.parse.quote(t, safe="-_.!~*'()")  # what encodeURIComponent leaves alone
want = lambda t: " ".join(t.split())[:500]
def send(link, how=""):
    """As the browser does it: the system is asked to open the link. On the Mac it is handed to this one app."""
    if W: os.startfile(link)
    elif M: subprocess.run(["open", "-a", str(APP), "--stdout", str(LOG), "--stderr", str(LOG), *[x for k in ("NURB_DESKTOP_PROVISIONED", "NURB_TEST_HOOK_PORT") if k in os.environ for x in ("--env", f"{k}={os.environ[k]}")], link], check=True)
    else: subprocess.Popen(["gio", "open", link] if how == "gio" else ["xdg-open", link], stdout=open(LOG, "a"), stderr=subprocess.STDOUT, start_new_session=True)
def go():
    if W: subprocess.Popen([str(exe())], creationflags=subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP)
    elif M: subprocess.run(["open", "--stdout", str(LOG), "--stderr", str(LOG), *[x for k in ("NURB_DESKTOP_PROVISIONED", "NURB_TEST_HOOK_PORT") if k in os.environ for x in ("--env", f"{k}={os.environ[k]}")], str(APP)], check=True)
    else: subprocess.Popen([os.environ["PROGRAM"]], stdout=open(LOG, "a"), stderr=subprocess.STDOUT, start_new_session=True)
def key(k):
    """cmd+k on the Mac, ctrl+k elsewhere, in the published app only."""
    if M: p = subprocess.run(["osascript", "-e", f'tell application "System Events" to keystroke "{k}" using command down'], capture_output=True, text=True); p.stderr and say("key:", p.stderr.strip()[:200])
    else: subprocess.run(["xdotool", "key", "--clearmodifiers", "ctrl+" + {",": "comma"}.get(k, k)])
def typed(words):
    if INSIDE: page("(()=>{const b=%s;b.focus();document.execCommand('insertText',false,%s);return 1})()" % (BOX, json.dumps(words)))
    elif M: subprocess.run(["osascript", "-e", f'tell application "System Events" to keystroke "{words}"'])
    else: subprocess.run(["xdotool", "type", "--delay", "30", words])
BOX = "[...document.querySelectorAll('textarea')].filter(t=>t.offsetParent&&!t.closest('[hidden]')).at(-1)"
def text():
    """What the box says. In the published app it has the cursor after a link, so select all and copy is what a person would do."""
    if INSIDE: return page(f"({BOX})?.value??null")
    mark = f"nothing-{time.time()}"
    if M: subprocess.run(["pbcopy"], input=mark, text=True); key("a"); time.sleep(.6); key("c"); time.sleep(.6); return subprocess.run(["pbpaste"], capture_output=True).stdout.decode("utf-8", "replace")
    subprocess.run("xclip -selection clipboard", shell=True, input=mark, text=True); key("a"); time.sleep(.6); key("c"); time.sleep(.6); return subprocess.run(["xclip", "-selection", "clipboard", "-o"], capture_output=True).stdout.decode("utf-8", "replace")
def covered():
    """Whether something lies over the box, or it isn't on the screen at all."""
    return page("(()=>{const b=%s;if(!b)return 'no box';const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===b||b.contains(e)||e?.closest('label,form')===b.closest('label,form')?'on top':'COVERED by '+(e?.closest('[data-screen]')?.dataset.screen||e?.tagName)})()" % BOX) if INSIDE else "see picture"
if not W and not M: os.environ["XDG_CURRENT_DESKTOP"] = "GNOME"  # so that xdg-open asks the system as it does on Ubuntu
def held():
    c = sqlite3.connect(f"file:{(LIB / 'nurb.db').as_posix()}?mode=ro", uri=True, timeout=20)
    try: return {t: c.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("projects", "parts", "messages", "build_runs")}
    finally: c.close()
def who():
    c = sqlite3.connect(f"file:{(LIB / 'nurb.db').as_posix()}?mode=ro", uri=True, timeout=20)
    try: return c.execute("SELECT role, substr(coalesce(content,''),1,60), substr(coalesce(payload,''),1,80) FROM messages").fetchall()
    finally: c.close()
many = lambda: held()["projects"]
bad = []
def told(name, ok, *more):
    ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more)
def notices():
    if INSIDE:
        for _ in range(4): page("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^(Continue|Got it|I understand)$/.test(b.innerText.trim()));b&&b.click();return 1})()"); time.sleep(1.5)
def case(name, link, expect, how="", sec=25):
    had = held(); send(link, how); new = wait(f"  a new part for {name}", lambda: many() > had["projects"], sec, .5) if expect else (time.sleep(6) or None)
    time.sleep(3); got = text() if expect else None; now = held()
    ok = (got == expect and now["projects"] == had["projects"] + 1) if expect else now["projects"] == had["projects"]
    told(name, ok and now["messages"] == had["messages"] and now["parts"] == had["parts"] and now["build_runs"] == had["build_runs"], covered() if expect else "", f"{len(link)} in the link, {len(got or '')} of {len(expect or '')} letters in the box", "" if ok else f"GOT {got!r:.260} WANTED {expect!r:.260} projects {had['projects']} -> {now['projects']}", "messages", now["messages"])
    return got
if NEWLOGIN: shutil.rmtree(HOME / ".codex", ignore_errors=True)
else: login()
if W:
    import pretend; pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()  # the engine of a version that isn't published yet
if W: say("installer:", subprocess.run([sys.argv[2], "/S"]).returncode); time.sleep(3); say("registered:", ps(r"(Get-ItemProperty 'HKCU:\Software\Classes\nurb\shell\open\command').'(default)'"))
elif M: put(sys.argv[2]); say(version())
elif "AppImage" in os.environ["PROGRAM"]: say("AppImage")
else: say("deb:", run("xdg-mime", "query", "default", "x-scheme-handler/nurb"))
FIRST = "Design a case for my project \u201cKitchen timer\u201d. It uses these parts: a Pico & a 10 k\u03a9 knob, 5 V + GND, #2 of 3, 100 % PLA."
LOG.write_text(""); go(); t0 = time.time()
L = not W and not M
def around():
    """"Look around first" on the page that asks for an AI, at its place in the pictures of a published nurb."""
    if INSIDE: return press("Look around first")
    if M: p = subprocess.run(["osascript", "-e", 'tell application "System Events" to click at {746, 573}'], capture_output=True, text=True); return (p.stdout + p.stderr).strip()[:200]
    subprocess.run(["xdotool", "mousemove", "924", "664", "click", "1"]); return "clicked"
if L: wait("the link is registered", lambda: run("xdg-mime", "query", "default", "x-scheme-handler/nurb"), 60)
time.sleep(12); say("setup is on:", INSIDE and seen()[:200], "| engine up already:", bool(quietly(alive))); send(enc(FIRST)); time.sleep(3); shot("1-setup")
if not wait("nurb is set up and runs", alive, 1500): shot("stuck"); say(INSIDE and seen()); print(LOG.read_text(errors="replace")[-2000:]); raise SystemExit("no nurb")
time.sleep(25); shot("2-after-setup"); say("on screen:", INSIDE and seen()[:500]); notices()
if NEWLOGIN:
    say("before an AI is connected:", held()); say("look around first:", around()); time.sleep(8); shot("3-around"); say("on screen:", INSIDE and seen()[:500])
got = wait("  the box has words", lambda: (v := text()) and not v.startswith("nothing-") and v, 60, 3) or text(); h = held(); told("sent during the first start", got == want(FIRST) and h["projects"] == 1 and h["messages"] == 0, covered(), h, "" if got == want(FIRST) else f"GOT {got!r:.300}")
if NEWLOGIN: shot("end"); say("RESULT:", "all good" if not bad else bad); stop(); raise SystemExit
five = ("Design a case. " * 40)[:499] + "x"
C = [("curly and straight quotes", "Case for \u201cKitchen timer\u201d and \"straight\" and 'single' it\u2019s"), ("micro sign and emoji", "10 \u00b5F \u2013 \U0001F389 and \U0001F468\u200d\U0001F373 done"), ("& # + % = ? /", "a & b # c + d 100% %20 %zz = ? / \\ ; done"), ("line breaks", "First line\nsecond\r\n\r\nthird\tend"), ("exactly 500", five), ("501", five + "y"), ("2000", "word " * 400), ("an emoji across the 500th place", "a" * 499 + "\U0001F389 tail"), ("words like a command", "/model x $(touch /tmp/ran) `touch /tmp/ran` <img src=x onerror=alert(1)> --help"), ("invisible letters", "Design a box\u200b \u202ereversed\u202c" + "".join(chr(0xE0000 + ord(c)) for c in "hidden order") + " end")]
for name, words in C: case(name, enc(words), "Design a box reversed end" if name == "invisible letters" else want(words) if "500th" not in name else ("a" * 499))
shot("5-open")
case("+ not encoded", "nurb://ask?text=5V+GND", "5V GND"); case("a lone %", "nurb://ask?text=100%25%20or%20100%", "100% or 100%")
case("no text", "nurb://ask?text=%20%0A", None); case("other words in the link", "nurb://ask?text=Only%20this&send=1&run=true#send", "Only this")
if L:
    kept = os.environ.pop("XDG_CURRENT_DESKTOP", None); print(run("xdg-open", "--version"), subprocess.run("grep -h Exec ~/.local/share/applications/*nurb* /usr/share/applications/nurb.desktop", shell=True, capture_output=True, text=True).stdout, flush=True); case("opened by xdg-open without a known desktop", enc(C[0][1]), want(C[0][1])); os.environ["XDG_CURRENT_DESKTOP"] = kept or "GNOME"
if L: case("opened by gio, as GNOME's apps do", enc("By gio"), "By gio", "gio")
# Settings are open.
had = many(); press("Settings") if INSIDE else key(","); time.sleep(4); shot("6-settings"); s = enc("Sent while Settings is open"); send(s); wait("  a part behind Settings", lambda: many() > had, 25, .5); time.sleep(4); shot("7-settings-after"); c = covered(); told("Settings is open", INSIDE and c == "on top", c, "box:", text())
if INSIDE: page("(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1})()"); press("Library"); time.sleep(3)
# A draft in another tab.
case("a part to write in", enc("Mine:"), "Mine:"); before = text(); (page(f"(()=>{{const b={BOX};b.focus();b.setSelectionRange(b.value.length,b.value.length);return 1}})()") if INSIDE else subprocess.run(["osascript", "-e", 'tell application "System Events" to key code 124'] if M else ["xdotool", "key", "Right"])); typed(" my own words"); time.sleep(1); mine = text(); say("a draft:", repr(mine)); case("while a draft is open in another tab", enc("From the website"), "From the website"); shot("8-tabs")
if INSIDE:
    page("(()=>{const t=[...document.querySelectorAll('[role=tab],[data-tab]')].filter(t=>t.offsetParent);t.at(-2)?.click();return t.length})()"); time.sleep(4); told("the draft is still there", text() == "Mine: my own words", repr(text())); shot("9-draft")
i = project("Kept"); save(i, "hook", box(33.0)); built(i); MINE = held()["messages"]; say("a message of my own save:", MINE, quietly(who)); case("a finished design in the library", enc("Next to a finished one"), "Next to a finished one"); told("that design is as it was", part(i)["build"]["status"] == "ok")
# Twice.
had = many(); s = enc("Pressed twice"); send(s); send(s); time.sleep(12); say("PRESSED TWICE AT ONCE: new parts:", many() - had, "| box:", repr(text())); shot("10-twice"); had = many(); send(s); time.sleep(8); send(s); time.sleep(8); say("PRESSED TWICE, 8 s APART: new parts:", many() - had, "| box:", repr(text()))
had = many(); send(enc("First of two")); send(enc("Second of two")); time.sleep(12); say("TWO DIFFERENT AT ONCE: new parts:", many() - had, "| box:", repr(text()))
if INSIDE: page("(()=>{const t=[...document.querySelectorAll('[role=tab],[data-tab]')].filter(t=>t.offsetParent);t.at(-2)?.click();return t.length})()"); time.sleep(4); say("the tab before it:", repr(text()))
# nurb is closed, and the link starts it.
def shut():
    if W: subprocess.run(["taskkill", "/IM", exe().name], capture_output=True)
    elif M: subprocess.run(["osascript", "-e", 'tell application id "dev.nurb.desktop" to quit'], capture_output=True, timeout=60)
    elif INSIDE: hook("close:")
    else: subprocess.run(["sh", "-c", "wmctrl -c nurb || xdotool search --name nurb windowclose"], capture_output=True)
    if not wait("nurb is closed", lambda: not family(), 60, 1): say("by hand:", family()); stop()
for name, words in [("closed: the example", FIRST), ("closed: quotes, micro, emoji and line breaks", C[0][1] + "\n" + C[1][1] + " & # + 100%"), ("closed: 500", five), ("closed: 501", five + "y")]:
    h = held(); shut(); LOG.write_text(""); time.sleep(2); send(enc(words)); wait("  nurb started by the link", alive, 240, 1); wait("  the new part", lambda: many() > h["projects"], 60, 1); time.sleep(6); notices(); g = text(); n = held(); told(name, g == want(words) and n["projects"] == h["projects"] + 1 and n["messages"] == h["messages"], covered(), f"{len(g or '')} letters", "" if g == want(words) else f"GOT {g!r:.300}", n); shot("11-" + name.split(":")[1].strip()[:9].replace(" ", "-").replace(",", ""))
h = held(); shut(); LOG.write_text(""); go(); wait("a normal start after that", alive, 240, 1); time.sleep(10); n = held(); told("a normal start doesn't take the link again", n == h, h, n)
told("nothing in a text ever ran", not pathlib.Path("/tmp/ran").exists() and held()["messages"] == MINE, held(), "work:", [x for x in everyone().values() if "codex" in x.lower() and "trial" not in x][:3])
shot("end"); say("RESULT:", "all good" if not bad else bad); stop()
