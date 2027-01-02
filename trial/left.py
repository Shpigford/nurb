"""Nothing of nurb's is left after closing: in Assemble while the steps are worked out, during a build, and when only the engine is killed. left.py <the new nurb>"""
from common import *
before = set(everyone()); begin(); before |= {p for p, c in everyone().items() if "pretend" in c or "server.mjs" in c or "remote-debugging" in c and not W}
def parents(p):
    rows_ = dict(l.split("|") for l in ps('Get-CimInstance Win32_Process | % { "$($_.ProcessId)|$($_.ParentProcessId)" }').splitlines() if "|" in l); up = set()
    while (p := int(rows_.get(str(p), 0))) and p not in up: up.add(p)
    return up
def gone(what, sec=6):
    l = left(before, sec); say(f"LEFT AFTER {what}:", l or "nothing", "->", "GOOD" if not l else "LOOK")
i = project("Cabinet"); save(i, "cabinet", PANELS); b = built(i); say("a design is built:", b["status"]); opened("Cabinet", "cabinet"); press("Assemble"); time.sleep(10); say("Assemble:", (page("document.body.innerText.includes('Bottom')"))); shot("assemble")
name, whole = shared("VnKf6dXTpZ", "Tool wall"); go_to(name, whole["name"]); threading.Thread(target=lambda: quietly(api, f"/api/parts/{whole['id']}/steps", {}), daemon=True).start(); time.sleep(4); work = {p: c[:120] for p, c in everyone().items() if p not in before and "with_engine" in c}; work = work or {p: c[:200] for p, c in left(before, 0).items()}; say("all processes seen:", len(everyone()), "| at work in Assemble:", len(work), list(work.values())[:8]); shot("working"); close(); gone("CLOSING IN ASSEMBLE")
start(); ready("the next start", 300); i, ok = closed_while_building("Slow one"); gone("CLOSING DURING A BUILD"); start(); ready("the next start", 300); came_back(i, "CLOSED WHILE BUILDING")
# Only the engine goes, as in a crash. The app starts another one, and the helpers of the first are gone.
k = project("Slow two"); threading.Thread(target=lambda: quietly(save, k, "slow", slow(120)), daemon=True).start(); time.sleep(9); was = pid(); mine = left(before, 0); say("while it builds:", mine); old = {p for p, c in mine.items() if "with_engine" in c or (W and "python" in c.lower() and p != was and p not in parents(was))}; say("the engine", was, "has helpers:", len(old)); os.kill(was, signal.SIGTERM if W else signal.SIGKILL); time.sleep(4); there = old & set(everyone()); say("HELPERS AFTER THE ENGINE WAS KILLED:", there or "none", "->", "GOOD" if old and not there else "LOOK"); say("another engine:", bool(wait("another engine runs", lambda: pid() != was and alive(), 90))); close(); gone("THE LAST CLOSING"); stop(); say("DONE")
