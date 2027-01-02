"""What a project takes: its prices read from the shops' own pages, "Looking up prices" ends, and a name in the list can be selected with the mouse and copied with the keyboard. getlist.py <the new nurb>"""
from common import *
import re
login(); IT = pathlib.Path(os.environ["IT"]).resolve(); bad = []
def told(name, ok, *more): ok or bad.append(name); say("GOOD" if ok else "LOOK", "|", name, "|", *more); ok or shot("look-" + "".join(c if c.isalnum() else "-" for c in name)[:40])
if W: import pretend; pretend.server(str(OUT / "server.log")); pretend.engine(os.environ["RUNTIME"], str(OUT / "engine.log")); login()
if not W and not M: os.environ["LANG"] = os.environ["LC_ALL"] = "en_US.UTF-8"
put(sys.argv[1]); start(); ready("nurb runs", 900); say(version())
had = {p["id"] for p in api("/api/projects")["projects"]}; api("/api/import", {"path": str(IT / "engine/examples/electronics/plant")}); P = next(p for p in api("/api/projects")["projects"] if p["id"] not in had); i, name = P["id"], P["name"]; quietly(api, f"/api/projects/{i}/approve", {}); full = lambda: api(f"/api/projects/{i}")["parts"]; wait("  built", lambda: all((p["build"] or {}).get("finished_at") for p in full() if p["kind"] in ("part", "assembly")), 300); say([(p["name"], p["kind"], (p["build"] or {}).get("status")) for p in full()])
top = next(p["name"] for p in full() if p["kind"] == "assembly" or "plant" in p["name"])
if W: press("Library"); time.sleep(3); page("(()=>{const b=[...document.querySelectorAll('[data-screen=library] button')].filter(e=>e.offsetParent).find(e=>(e.getAttribute('aria-label')||'').toLowerCase()===%s);b&&b.click();return 1})()" % json.dumps("open " + name.lower())); time.sleep(5); say("  part:", page("(()=>{const b=[...document.querySelectorAll('[data-screen=workspace] button')].filter(e=>e.offsetParent).filter(e=>(e.getAttribute('aria-label')||'').toLowerCase()===%s).at(-1);b&&b.click();return b?'opened':'none'})()" % json.dumps("open " + top.replace("_", " "))))
else: press("Library"); time.sleep(2); hook("open:" + name); time.sleep(5); hook("part:" + top)
time.sleep(7); say("view:", press("Make") if press("Assemble") == "none" else "Assemble"); time.sleep(4); shot("1-list"); t = time.time(); looking = lambda: "Looking up prices" in page("document.body.innerText"); say("looking:", looking())
if press("Make") == "none": press("Print")
time.sleep(3); ended = wait("  the looking ends", lambda: not looking() or None, 300, 2); costs = lambda: page("[...document.querySelectorAll('a[aria-label*=\"Open the shop\"]')].filter(a=>a.offsetParent).map(a=>[a.getAttribute('aria-label').slice(0,90),new URL(a.href).host])"); time.sleep(3); got = costs(); shot("2-prices"); told("it stops looking for prices", bool(ended), f"{time.time() - t:.0f} s"); told("there are prices, each with its shop's page", len(got) >= 3, len(got), got[:12]); say("  the sum:", [l for l in page("document.body.innerText").split("\n") if re.search(r"\$\d", l) and len(l) > 12][:4])
# A name in the list, by the mouse and the keyboard.
SPOT = "(()=>{const on=[...document.querySelectorAll('aside *, section *')].filter(e=>e.offsetParent&&!e.closest('button,a,label,[role=tab]')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>6)).filter(e=>/battery|sensor|pump|cable|wire|screw|tube/i.test(e.innerText)&&e.innerText.length<60);const e=on[0];if(!e)return null;e.scrollIntoView({block:'center'});const t=[...e.childNodes].find(n=>n.nodeType===3&&n.textContent.trim().length>6);const r=document.createRange();r.selectNodeContents(t);const b=r.getClientRects()[0];return {x:b.x+Math.min(b.width/2,30),y:b.y+b.height/2,says:e.innerText}})()"
def clip():
    return ps("Get-Clipboard") if W else run("pbpaste") if M else run("timeout", "5", "xclip", "-o", "-selection", "clipboard")
def clear():
    if W: ps("Set-Clipboard -Value 'nothing yet'")
    else: p = subprocess.Popen(["xclip", "-selection", "clipboard"], stdin=subprocess.PIPE); p.stdin.write(b"nothing yet"); p.stdin.close()
def click3(x, y):
    if W:
        ws = tab()
        for k in (1, 2, 3):
            for kind in ("mousePressed", "mouseReleased"): cdp(ws, "Input.dispatchMouseEvent", type=kind, x=x, y=y, button="left", clickCount=k)
        ws.close(); return
    wins = run("xdotool", "search", "--onlyvisible", "--name", "nurb").split(); geo = {w: dict(l.split("=") for l in run("xdotool", "getwindowgeometry", "--shell", w).splitlines() if "=" in l) for w in wins}; w = max(geo, key=lambda w: int(geo[w]["WIDTH"]) * int(geo[w]["HEIGHT"])); run("xdotool", "windowfocus", w); run("xdotool", "mousemove", int(geo[w]["X"]) + round(x), int(geo[w]["Y"]) + round(y)); time.sleep(.5); run("xdotool", "click", "--repeat", "3", "--delay", "90", "1")
def copy():
    if W:
        ws = tab()
        for kind in ("rawKeyDown", "keyUp"): cdp(ws, "Input.dispatchKeyEvent", type=kind, modifiers=2, key="c", code="KeyC", windowsVirtualKeyCode=67, nativeVirtualKeyCode=67, **({"commands": ["copy"]} if kind == "rawKeyDown" else {}))
        ws.close()
    else: run("xdotool", "key", "ctrl+c")
picked = lambda: page("String(getSelection())")
if not M:
    clear(); time.sleep(1); spot = page(SPOT); time.sleep(1); spot = page(SPOT) or spot; say("the name:", spot); click3(spot["x"], spot["y"]); time.sleep(1); sel = picked(); shot("3-selected"); told("three clicks select the name", bool(sel.strip()) and sel.strip() in spot["says"], repr(sel)); copy(); time.sleep(1.5); got = clip(); told("  and the keyboard copies it", got.strip() == sel.strip() and bool(got.strip()), repr(got))
    b = page("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.trim()==='Design').at(-1).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()"); click3(b["x"], b["y"]); time.sleep(2); told("a control selects nothing", picked().strip() == "", repr(picked()))
say("RESULT:", "all good" if not bad else bad); stop()
