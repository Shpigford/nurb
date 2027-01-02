"""Opens a finished design on the page as it is in this checkout, without a build, and takes its picture in light and dark.

    npm run look                                       the designs there are
    npm run look -- plant --click Assemble             after a click on what says that, or a CSS selector
    npm run look -- notch/bracket --eval "js" --size 900x700 --theme dark
    npm run look -- plant --board running --click Assemble    with a pretend board plugged in: empty, running or error
    npm run look -- --site maya --click Profile               the desktop app's page, signed in at a pretend nurb.app, or --site out
    npm run look -- notch/bracket --parts on                  with a pretend list of the parts somebody owns: off (nurb offers it), on, silent or lost
    npm run look -- stop

The page comes from vite and @nurb/ui from its source, so a change is there at once. A changed engine starts again and builds the
design anew. The library is a scratch one, no real board, slicer or account is ever looked for, and all of it ends when nobody has
looked for 20 minutes."""

import argparse
import json
import os
import pathlib
import queued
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

# What a pretend board says of itself, by its design's program. --says changes some of it, or is all of it for any other.
SAYS = {
    "plant": "nurb soil=1.42 state=happy air=2.90 wet=1.20 thirsty=2.00 each=2.0 wait=10 most=6 drinks=1 drank=2.0 pump=off",
    "pico_plant": "nurb soil=30100 state=happy air=52000 wet=21000 thirsty=39000 each=2.0 wait=10 most=6 drinks=1 drank=2.0 pump=off",
}

# Counts what the page still waits for, but not what it asks again and again of a board, and starts each look afresh: no open tab and no step from the one before.
WAITS = "{ if (location.hostname === '127.0.0.1') localStorage.clear(); const ask = window.fetch; window.waits = 0; window.fetch = (...a) => { if (/\\/board(\\?|$)|messages/.test(a[0]?.url ?? a[0])) return ask(...a); window.waits++; return ask(...a).finally(() => window.waits--) } }"

# Clicks what says that, and gives it 20 seconds to be there and to be on: a step can wait for the board.
CLICK = r"""(async () => { const said = %s, until = performance.now() + 20000;
    const name = e => (e.getAttribute("aria-label") || e.innerText || "").trim();
    for (;;) {
        const all = [...document.querySelectorAll("button, a, [role=button], [role=tab], [role=radio], [role=menuitem], label, summary")].filter(e => e.offsetParent);
        const it = all.find(e => name(e) === said) || all.find(e => e.innerText.trim() === said) || all.find(e => e.innerText.split("\n").some(line => line.trim() === said)) || all.find(e => name(e).startsWith(said));
        if (it && !it.disabled) return void it.click();
        if (performance.now() > until) throw new Error(it ? said + " can't be clicked here: " + document.body.innerText.slice(-250) : "nothing to click says that. There is: " + [...new Set(all.map(e => name(e).split(/\s*\n\s*/).at(-1)))].filter(Boolean).join(" | "));
        await new Promise(done => setTimeout(done, 200));
    } })()"""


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
    for name in ("watch", "vite", "app", "site", "serve"):
        if state.get(name) != os.getpid():
            end(state.pop(name, None))
    browser("close", fails=False)
    save({"projects": state.get("projects", {})})


def free():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def ask(state, path, body=None, port="port"):
    request = urllib.request.Request(f"http://127.0.0.1:{state[port]}{path}", None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=600) as answer:
            return json.loads(answer.read() or "null")
    except urllib.error.HTTPError as wrong:
        sys.exit(f"{path}: {wrong.read().decode()[:500]}")


def answers(url, pid, name):
    until = time.monotonic() + 90
    while time.monotonic() < until and ours(pid):
        try:
            return urllib.request.urlopen(url, timeout=5).status
        except OSError:
            time.sleep(0.2)
    sys.exit(f"The {name} doesn't answer:\n{(HERE / f'{name}.log').read_text()[-1500:]}")


def start(name, command, cwd, env):
    with open(HERE / f"{name}.log", "w") as log:
        return subprocess.Popen(command, cwd=cwd, env={**os.environ, **env}, stdin=subprocess.DEVNULL, stdout=log, stderr=log).pid


def up():
    state = load()
    home = HERE / "home"
    (home / "no-slicers").mkdir(parents=True, exist_ok=True)
    (HERE / "waits.js").write_text(WAITS)
    queued.engine()
    engine = newest(ENGINE) + (ROOT / "scripts/look_engine.py").stat().st_mtime
    if not ours(state.get("serve")) or state.get("engine") != engine:
        end(state.get("serve"))
        state |= {"port": state.get("port") if ours(state.get("vite")) else free(), "look": state.get("look") if ours(state.get("app")) else free(), "engine": engine, "signed": None}
        state["serve"] = start("serve", [ROOT / "engine/.venv/bin/python", ROOT / "scripts/look_engine.py", str(state["port"]), str(state["look"])], home, {
            "HOME": str(home), "NURB_HOME": str(home / "nurb"), "XDG_CONFIG_HOME": str(home / "config"), "NURB_SLICER_APPLICATIONS": str(home / "no-slicers"), "PYTHONPATH": str(ENGINE.parent)})
    if not ours(state.get("vite")):
        state["page"] = free()
        state["vite"] = start("vite", ["node", ROOT / "node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", str(state["page"]), "--strictPort"], ROOT / "packages/workbench", {"NURB_PORT": str(state["port"])})
    if not ours(state.get("watch")):
        state["watch"] = start("watch", [ROOT / "engine/.venv/bin/python", __file__, "watch"], ROOT, {})
    save(state)
    answers(f"http://127.0.0.1:{state['port']}/health", state["serve"], "serve")
    answers(f"http://127.0.0.1:{state['page']}/", state["vite"], "vite")
    return state


def app(state, who):
    """The page of the desktop app, and the pretend nurb.app it is signed in at."""
    if not ours(state.get("site")):
        state |= {"site_port": free(), "signed": None}
        state["site"] = start("site", [ROOT / "engine/.venv/bin/python", ROOT / "engine/tests/people_server.py", str(state["site_port"]), "full", "mine"], HERE, {"PYTHONPATH": str(ENGINE.parent)})
    if not ours(state.get("app")):
        state["app_port"] = free()
        state["app"] = start("app", ["node", ROOT / "node_modules/vite/bin/vite.js", "--config", ROOT / "scripts/look_app.config.mts", "--host", "127.0.0.1", "--port", str(state["app_port"]), "--strictPort"], ROOT / "desktop", {"NURB_PORT": str(state["port"]), "NURB_LOOK_PORT": str(state["look"])})
    save(state)
    answers(f"http://127.0.0.1:{state['site_port']}/api/v1/hello", state["site"], "site")
    answers(f"http://127.0.0.1:{state['app_port']}/", state["app"], "app")
    if state.get("signed") != who:
        ask(state, "/look/site", {"site": f"http://127.0.0.1:{state['site_port']}", "email": "maya@example.com" if who == "maya" else None}, "look")
        state["signed"] = who
        save(state)


def line(name, says):
    """What the board says: its design's values, with those of `says` in their place."""
    pairs = [pair.split("=", 1) for pair in (says or "").removeprefix("nurb ").split()]
    if any(len(pair) < 2 for pair in pairs):
        sys.exit(f'--says takes values like "soil=2.20 state=thirsty", not {says!r}')
    usual = dict(pair.split("=", 1) for pair in SAYS.get(name, "nurb state=ready").split()[1:])
    return " ".join(["nurb", *(f"{key}={value}" for key, value in {**usual, **dict(pairs)}.items())])


def plug(state, name, project_id, wanted, says):
    """The pretend board in that state, brought there the way the page does it."""
    if (HERE / "board").exists() or wanted:
        ask(state, "/look/board", {}, "look")
        (HERE / "board").unlink(missing_ok=True)
    if not wanted:
        return
    (HERE / "board").touch()
    at = f"/api/projects/{project_id}/board"
    ask(state, "/look/board", {"project": project_id, "says": line(name, says)}, "look")

    def until(*states):
        for _ in range(150):
            if (now := ask(state, at)["board"])["state"] in states:
                return now
            time.sleep(0.2)
        sys.exit(f"The pretend board is {now['state']!r} and not {' or '.join(states)}: {now['says']}")

    now = until("ready")
    if wanted == "empty":
        return
    if now.get("ask") == "code":
        ask(state, f"{at}/yes", {"hash": now["hash"]})
    done = ask(state, f"{at}/load", {})
    if done.get("stopped"):
        sys.exit(f"The code didn't go onto the pretend board: {done}")
    until("running")
    if wanted == "error":
        ask(state, "/look/board", {"stop": True}, "look")
        until("stopped")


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


def builds(asked):
    """Whether the engine has to start or to make a shape for this, which keeps several processes busy."""
    state = load()
    if not ours(state.get("serve")) or state.get("engine") != newest(ENGINE) + (ROOT / "scripts/look_engine.py").stat().st_mtime:
        return True
    if not asked.design:
        return False
    name, _, part = (asked.design, "", "") if pathlib.Path(asked.design, "parts").is_dir() else asked.design.partition("/")
    folder = designs()[0].get(name) or (pathlib.Path(name) if pathlib.Path(name, "parts").is_dir() else ENGINE / "starter_parts")
    kept = state.get("projects", {}).get(name)
    made = [one for one, engine in kept["built"].items() if engine == state["engine"]] if kept and kept["stamp"] == newest(folder) else []
    return part not in made if part else not made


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
            const moving = document.getAnimations().filter(a => a.playState === "running").length, now = performance.getEntriesByType("resource").filter(e => !/\\/board(\\?|$)|messages/.test(e.name)).length + "/" + document.body.innerHTML.length;
            still = now === last && !moving && !window.waits ? still + 1 : 0; last = now; still > 4 || ++tries > 60 ? done(still > 4) : setTimeout(look, 100) }; look() })""")
        if still == "true":
            return
    print(f"The page was still busy after {seconds} seconds.")


def listed():
    folders, starters = designs()
    return f"Designs: {', '.join(folders)}.\nStarters: {', '.join(starters)}.\nOr a folder with parts/ in it."


def times(kind, what):
    """"Next x6" is six clicks."""
    many = kind == "click" and re.fullmatch(r"(.+) x(\d+)", what)
    return [many[1]] * int(many[2]) if many else [what]


def look(asked):
    state = up()
    heard = (HERE / "serve.log").stat().st_size
    width, height = asked.size.split("x")
    themes = [asked.theme] if asked.theme else ["light", "dark"]
    page, project_id, part = f"http://127.0.0.1:{state['page']}/", None, None
    if asked.design:
        name, _, part = (asked.design, "", "") if pathlib.Path(asked.design, "parts").is_dir() else asked.design.partition("/")
        project_id = project(state, name)
        part = built(state, name, project_id, part)
        plug(state, name, project_id, asked.board, asked.says)
        page += f"?project={project_id}&part={part}"
    if asked.site:
        app(state, asked.site)
        page = f"http://127.0.0.1:{state['app_port']}/"
    ask(state, "/look/parts", {"state": asked.parts}, "look")
    browser("set", "viewport", width, height, 2)
    browser("set", "media", themes[0])
    browser("errors", "--clear"), browser("console", "--clear")
    browser("open", page)
    settled()
    if asked.site and part:
        browser("eval", f"window.__look('test-part', {json.dumps(part)})")
    settled()
    for kind, what in [(kind, one) for kind, what in asked.do or [] for one in times(kind, what)]:
        if kind == "eval":
            print(browser("eval", what))
        elif kind == "cable":
            ask(state, "/look/board", {"cable": what == "in"}, "look")
            time.sleep(3)  # the page asks for the board every two seconds or so
        elif re.match(r"[.#\[]", what):
            browser("click", what)
        else:
            browser("eval", CLICK % json.dumps(what))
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
    print("Page:", page, f"(agent-browser --session {SESSION})")
    with open(HERE / "serve.log") as log:
        log.seek(heard)
        for line in dict.fromkeys(line.strip() for line in log if line.startswith("the page asked")):
            print(line)
    for kind in ("errors", "console"):
        said = [line for line in browser(kind, fails=False).splitlines() if line.strip(" ✗") and not re.search(r"%cnurb|PLA in|print this in PLA|\[vite\]|React DevTools|^No |✓", line)]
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
    parser.add_argument("--click", dest="do", action=keep("click"), metavar="WORDS", help="what a button says, or a CSS selector; again for the next click, or 'Next x6' for six")
    parser.add_argument("--eval", dest="do", action=keep("eval"), metavar="JS")
    parser.add_argument("--board", choices=["empty", "running", "error"], help="a pretend board on the desk: with nothing of nurb's on it, running the design's code, or stopped by an error")
    parser.add_argument("--cable", dest="do", action=keep("cable"), choices=["out", "in"], help="pull its cable or push it in again, in its turn between the clicks")
    parser.add_argument("--says", metavar="VALUES", help='what it says otherwise while it runs, like "soil=2.20 state=thirsty"')
    parser.add_argument("--site", choices=["maya", "out"], help="the desktop app's page at a pretend nurb.app, signed in as Maya or signed out. nurb's modal has no window there")
    parser.add_argument("--parts", choices=["off", "on", "silent", "lost"], help="a pretend list of the parts somebody owns, in the other app: offered, connected, not answering, or ended by that app")
    parser.add_argument("--size", default="1440x900")
    parser.add_argument("--phone", dest="size", action="store_const", const="390x844")
    parser.add_argument("--theme", choices=["light", "dark"], help="only this one, at twice the size")
    parser.add_argument("--out", metavar="PNG")
    asked = parser.parse_args()
    if (asked.board and asked.design in (None, "stop")) or (not asked.board and any(kind == "cable" for kind, _ in asked.do or [])):
        parser.error("a pretend board needs --board and a design with a program, like plant")
    if asked.design == "stop":
        stop()
    elif asked.design == "watch":
        watch()
    elif asked.design or asked.site:
        # The engine is a server and stays warm, so it never holds a place in this computer's queue. This does, while it builds.
        if builds(asked):
            queued.again()
        look(asked)
    else:
        print(listed())
