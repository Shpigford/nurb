"""Opens a finished design on the page as it is in this checkout, without a build, and takes its picture in light and dark.

    npm run look                                       the designs there are
    npm run look -- plant --click Assemble             after a click on what says that, or a CSS selector
    npm run look -- notch/bracket --eval "js" --size 900x700 --theme dark
    npm run look -- stop

The page comes from vite and @nurb/ui from its source, so a change is there at once. A changed engine starts again and builds the
design anew. The library is a scratch one, no board, slicer or account is ever looked for, and all of it ends when nobody has
looked for 20 minutes."""

import argparse
import json
import os
import pathlib
import re
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
HERE = ROOT / (".context/tmp/look" if (ROOT / ".context").is_dir() else ".nurb-dev/look")
STATE, ENGINE = HERE / "state.json", ROOT / "engine/src/nurb"
SESSION = "look-" + re.sub(r"\W+", "-", str(ROOT))[-40:]
IDLE = 20 * 60

# The serve as it always is, but blind for boards: this computer may have a real one on its desk.
SERVE = """
import runpy, sys
from nurb import board_finding, board_wire
for name in ("ports", "mounts", "boards", "numberless"):
    setattr(board_finding, name, lambda *a, **k: [])
board_finding.mount_loaders = lambda *a, **k: None
def shut(*a, **k):
    raise OSError("npm run look opens no port")
board_wire.Wire.__init__ = board_wire.knock = shut
sys.argv = ["nurb.serve", "--port", sys.argv[1]]
runpy.run_module("nurb.serve", run_name="__main__")
"""


# Counts what the page still waits for.
WAITS = "{ const ask = window.fetch; window.waits = 0; window.fetch = (...a) => { window.waits++; return ask(...a).finally(() => window.waits--) } }"


def designs():
    examples = ROOT / "engine/examples"
    found = {f.parent.name: f.parent for f in sorted([*examples.glob("*/parts"), *examples.glob("*/*/parts")])}
    return found, sorted(f.stem for f in (ENGINE / "starter_parts").glob("*.py"))


def newest(folder):
    return max((f.stat().st_mtime for f in folder.rglob("*") if f.is_file() and f.suffix != ".pyc" and "workbench" not in f.parts), default=0)


def load():
    try:
        return json.loads(STATE.read_text())
    except (OSError, ValueError):
        return {}


def save(state):
    HERE.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(state, indent=1))


def ours(pid):
    """Whether that process is still the one that was started here, and not another with its number."""
    said = subprocess.run(["ps", "-ww", "-o", "command=", "-p", str(pid)], capture_output=True, text=True).stdout if pid else ""
    return str(ROOT) + "/" in said


def end(pid):
    if ours(pid):
        os.kill(pid, signal.SIGTERM)
        for _ in range(100):
            if not ours(pid):
                return
            time.sleep(0.1)
        os.kill(pid, signal.SIGKILL)


def browser(*args, fails=True):
    ran = subprocess.run(["agent-browser", "--session", SESSION, *map(str, args)], capture_output=True, text=True, env={**os.environ, "AGENT_BROWSER_INIT_SCRIPTS": str(HERE / "waits.js")})
    if ran.returncode and fails:
        said = (ran.stderr or ran.stdout).strip().split("\n    at ")[0]
        sys.exit(f"agent-browser {args[0]}: {said}")
    return ran.stdout.strip()


def stop():
    state = load()
    for name in ("watch", "vite", "serve"):
        if state.get(name) != os.getpid():
            end(state.pop(name, None))
    browser("close", fails=False)
    save({"projects": state.get("projects", {})})


def free():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def ask(state, path, body=None):
    request = urllib.request.Request(f"http://127.0.0.1:{state['port']}{path}", None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=600) as answer:
            return json.loads(answer.read() or "null")
    except urllib.error.HTTPError as wrong:
        sys.exit(f"{path}: {wrong.read().decode()[:500]}")


def answers(url, seconds=90):
    for _ in range(seconds * 5):
        try:
            return urllib.request.urlopen(url, timeout=5).status
        except OSError:
            time.sleep(0.2)
    sys.exit(f"{url} doesn't answer. See {HERE}/*.log")


def start(name, command, cwd, env):
    with open(HERE / f"{name}.log", "w") as log:
        return subprocess.Popen(command, cwd=cwd, env={**os.environ, **env}, stdin=subprocess.DEVNULL, stdout=log, stderr=log).pid


def up():
    state = load()
    home = HERE / "home"
    (home / "no-slicers").mkdir(parents=True, exist_ok=True)
    (HERE / "waits.js").write_text(WAITS)
    engine = newest(ENGINE)
    if not ours(state.get("serve")) or state.get("engine") != engine:
        end(state.get("serve"))
        state |= {"port": state.get("port") if ours(state.get("vite")) else free(), "engine": engine}
        state["serve"] = start("serve", [ROOT / "engine/.venv/bin/python", "-c", SERVE, str(state["port"])], home, {
            "HOME": str(home), "NURB_HOME": str(home / "nurb"), "XDG_CONFIG_HOME": str(home / "config"), "NURB_SLICER_APPLICATIONS": str(home / "no-slicers"), "PYTHONPATH": str(ENGINE.parent)})
    if not ours(state.get("vite")):
        state["page"] = free()
        state["vite"] = start("vite", ["node", ROOT / "node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", str(state["page"]), "--strictPort"], ROOT / "packages/workbench", {"NURB_PORT": str(state["port"])})
    if not ours(state.get("watch")):
        state["watch"] = start("watch", [ROOT / "engine/.venv/bin/python", __file__, "watch"], ROOT, {})
    save(state)
    answers(f"http://127.0.0.1:{state['port']}/health")
    answers(f"http://127.0.0.1:{state['page']}/")
    return state


def project(state, name):
    """The project of that design in the scratch library, imported again when its files changed."""
    folders, starters = designs()
    folder = folders.get(name) or (pathlib.Path(name) if pathlib.Path(name, "parts").is_dir() else None)
    if folder is None and name not in starters:
        sys.exit(f"There is no design {name!r}. {listed()}")
    stamp = newest(folder) if folder else newest(ENGINE / "starter_parts")
    kept = state.setdefault("projects", {}).get(name)
    if kept and kept["stamp"] == stamp and any(p["id"] == kept["id"] for p in ask(state, "/api/projects")["projects"]):
        return kept["id"]
    if folder:
        made = ask(state, "/api/import", {"path": str(folder.resolve())})["id"]
        ask(state, f"/api/projects/{made}/approve", {})
    else:
        made = ask(state, "/api/projects", {"name": name})["id"]
        ask(state, f"/api/projects/{made}/starters", {"name": name})
    state["projects"][name] = {"id": made, "stamp": stamp, "built": {}}
    save(state)
    return made


def built(state, name, project_id, wanted):
    parts = ask(state, f"/api/projects/{project_id}")["parts"]
    # An assembly says more than one of its pieces.
    part = next((p for p in parts if p["name"] == wanted), None) if wanted else max(parts, key=lambda p: (len(re.findall(r"\buse\(", p.get("source") or "")), p["name"] == name))
    if part is None:
        sys.exit(f"{name} has {', '.join(p['name'] for p in parts)}")
    done = state["projects"][name]["built"]
    if done.get(part["name"]) != state["engine"]:
        build = ask(state, f"/api/parts/{part['id']}/params", {"values": {}})["build"]
        if build.get("error"):
            print("The build says:", build["error"])
        done[part["name"]] = state["engine"]
        save(state)
    return part["name"]


def settled(seconds=60):
    """Once nothing loads, moves or fades any more. What spins on this page is work that is still running."""
    until = time.monotonic() + seconds
    browser("wait", "--load", "networkidle", fails=False)
    # In pieces, because one call to the browser may take 30 seconds at most.
    while time.monotonic() < until:
        still = browser("eval", """new Promise(done => { let still = 0, last = "", tries = 0; const look = () => {
            const moving = document.getAnimations().filter(a => a.playState === "running").length, now = performance.getEntriesByType("resource").length + "/" + document.body.innerHTML.length;
            still = now === last && !moving && !window.waits ? still + 1 : 0; last = now; still > 4 || ++tries > 60 ? done(still > 4) : setTimeout(look, 100) }; look() })""")
        if still == "true":
            return
    print(f"The page was still busy after {seconds} seconds.")


def listed():
    folders, starters = designs()
    return f"Designs: {', '.join(folders)}.\nStarters: {', '.join(starters)}.\nOr a folder with parts/ in it."


def look(asked):
    name, _, part = (asked.design, "", "") if pathlib.Path(asked.design, "parts").is_dir() else asked.design.partition("/")
    state = up()
    project_id = project(state, name)
    part = built(state, name, project_id, part)
    width, height = asked.size.split("x")
    themes = [asked.theme] if asked.theme else ["light", "dark"]
    browser("set", "viewport", width, height, 2)
    browser("set", "media", themes[0])
    browser("errors", "--clear"), browser("console", "--clear")
    browser("open", f"http://127.0.0.1:{state['page']}/?project={project_id}&part={part}")
    settled()
    for kind, what in asked.do or []:
        if kind == "eval":
            print(browser("eval", what))
        elif re.match(r"[.#\[]", what):
            browser("click", what)
        else:
            browser("eval", f"""(() => {{ const said = {json.dumps(what)}, all = [...document.querySelectorAll("button, a, [role=button], [role=tab], [role=radio], [role=menuitem], label, summary")].filter(e => e.offsetParent),
                name = e => (e.getAttribute("aria-label") || e.innerText || "").trim(), it = all.find(e => name(e) === said) || all.find(e => e.innerText.trim() === said) || all.find(e => name(e).startsWith(said));
                if (!it) throw new Error("nothing to click says that. There is: " + [...new Set(all.map(name))].filter(Boolean).join(" | ")); it.click() }})()""")
        settled()
    shots = []
    for theme in themes:
        browser("set", "media", theme)
        settled()
        shots.append(HERE / f"{theme}.png")
        browser("screenshot", shots[-1])
    from PIL import Image

    pictures = [Image.open(shot).convert("RGB") for shot in shots]
    both = Image.new("RGB", (sum(p.width for p in pictures), pictures[0].height))
    for i, picture in enumerate(pictures):
        both.paste(picture, (i * picture.width, 0))
    # An agent sees no more than about 2000 pixels, so two pictures side by side lose nothing here.
    both.thumbnail((2400, 2400))
    out = pathlib.Path(asked.out) if asked.out else HERE / "look.png"
    both.save(out)
    print(out.resolve())
    print("Page:", f"http://127.0.0.1:{state['page']}/?project={project_id}&part={part}", f"(agent-browser --session {SESSION})")
    for kind in ("errors", "console"):
        said = [line for line in browser(kind, fails=False).splitlines() if line.strip() and not re.search(r"\[vite\]|React DevTools|^No |✓", line)]
        if said:
            print(f"{kind}:", *said[:20], sep="\n  ")


def watch():
    while time.time() - STATE.stat().st_mtime < IDLE:
        time.sleep(15)
        if load().get("watch") != os.getpid():
            return
    stop()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("design", nargs="?", help="a design, design/part, or a folder with parts/ in it")
    keep = lambda kind: type(kind, (argparse.Action,), {"__call__": lambda self, p, to, value, option=None: setattr(to, "do", [*(to.do or []), (kind, value)])})  # noqa: E731
    parser.add_argument("--click", dest="do", action=keep("click"), metavar="WORDS", help="what a button says, or a CSS selector; again for the next click")
    parser.add_argument("--eval", dest="do", action=keep("eval"), metavar="JS")
    parser.add_argument("--size", default="1440x900")
    parser.add_argument("--phone", dest="size", action="store_const", const="390x844")
    parser.add_argument("--theme", choices=["light", "dark"], help="only this one, at twice the size")
    parser.add_argument("--out", metavar="PNG")
    asked = parser.parse_args()
    if asked.design == "stop":
        stop()
    elif asked.design == "watch":
        watch()
    elif asked.design:
        look(asked)
    else:
        print(listed())
