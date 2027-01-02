"""Enter while a Japanese word is still being typed picks its characters and sends nothing; the next Enter sends. ime.py <the new nurb>. On Linux with the real Japanese input method (ibus and anthy), on Windows through the web view's own input method door."""
from common import *
import pretend
IT = pathlib.Path(os.environ["IT"]).resolve(); bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
pretend.login(); pretend.server(str(OUT / "server.log")); W and pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); ENV.update(pretend.ENV)
if not W:
    os.environ.update(GTK_IM_MODULE="ibus", XMODIFIERS="@im=ibus", QT_IM_MODULE="ibus"); subprocess.Popen(["ibus-daemon", "-rx", "--panel", "disable"]); time.sleep(5); say("engines:", [l for l in run("ibus", "list-engine").splitlines() if "anthy" in l.lower()])
put(sys.argv[1]); start(); ready("nurb runs", 900); say(version()); press("Library"); time.sleep(3); press("New part"); time.sleep(5)
SPOT = "(()=>{const t=[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent).at(-1);t.focus();const b=t.getBoundingClientRect();return {x:b.x+40,y:b.y+12}})()"; value = lambda: page("(()=>{const t=[...document.querySelectorAll('form textarea')].filter(t=>t.offsetParent).at(-1);return t?t.value:null})()")
page("(()=>{window.keys=[];document.addEventListener('keydown',e=>window.keys.push([e.key,e.keyCode,e.isComposing]),true);return 1})()"); s = page(SPOT)
if W:
    ws = tab(); word = "\u306b\u307b\u3093\u3054"
    for k in range(1, 5): cdp(ws, "Input.imeSetComposition", text=word[:k], selectionStart=k, selectionEnd=k)
    time.sleep(1); say("while typing:", repr(value())); cdp(ws, "Input.dispatchKeyEvent", type="rawKeyDown", key="Process", code="Enter", windowsVirtualKeyCode=229, nativeVirtualKeyCode=229); cdp(ws, "Input.insertText", text="\u65e5\u672c\u8a9e"); cdp(ws, "Input.dispatchKeyEvent", type="keyUp", key="Enter", code="Enter", windowsVirtualKeyCode=13); time.sleep(1.5); ws.close()
else:
    w = max(run("xdotool", "search", "--onlyvisible", "--name", "nurb").split(), key=lambda w: int(next(l for l in run("xdotool", "getwindowgeometry", "--shell", w).splitlines() if l.startswith("WIDTH"))[6:])); geo = dict(l.split("=") for l in run("xdotool", "getwindowgeometry", "--shell", w).splitlines() if "=" in l); run("xdotool", "windowfocus", w); run("xdotool", "mousemove", int(geo["X"]) + round(s["x"]), int(geo["Y"]) + round(s["y"])); run("xdotool", "click", "1"); time.sleep(1); say("engine:", run("ibus", "engine", "anthy"), run("ibus", "engine")); time.sleep(2); run("xdotool", "type", "--delay", "120", "nihongo"); time.sleep(1.5); shot("1-typing"); say("while typing:", repr(value())); run("xdotool", "key", "space"); time.sleep(1); shot("2-converted"); run("xdotool", "key", "Return"); time.sleep(1.5)
v = value(); shot("3-after-enter"); say("keys:", page("window.keys.slice(-6)")); told("the Enter that picks the characters sends nothing", bool(v) and any(ord(c) > 0x3000 for c in v), repr(v))
if W: ws = tab(); [cdp(ws, "Input.dispatchKeyEvent", type=t, key="Enter", code="Enter", windowsVirtualKeyCode=13, nativeVirtualKeyCode=13, **({"text": "\r"} if t == "keyDown" else {})) for t in ("keyDown", "keyUp")]; ws.close()
else: run("xdotool", "key", "Return")
time.sleep(3); v2 = value(); shot("4-sent"); told("the next one sends", not v2 and "\u65e5\u672c" in page("document.body.innerText") or "\u306b\u307b" in page("document.body.innerText") and not v2, repr(v2)); say("RESULT:", "all good" if not bad else bad); stop()
