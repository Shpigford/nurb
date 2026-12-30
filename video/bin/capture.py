"""Records the real desktop app doing one thing, for a feature clip.

    python3 bin/capture.py fill-the-plate     from video/; add --build after changing the app

Runs `clips/<name>/capture.py`, whose `run(app)` drives the app the way a person would. The
app gets an empty library of its own under .context, so nothing personal can be in it, and
the recording is of its window alone. Writes public/clips/<name>/take.mp4 and marks.json:
when each step happened, in seconds of the take, for the edit to cut on.
"""

import importlib.util
import json
import os
import pathlib
import plistlib
import shutil
import signal
import socket
import subprocess
import sys
import time

VIDEO = pathlib.Path(__file__).resolve().parents[1]
REPO = VIDEO.parent
BUNDLE = REPO / "desktop/src-tauri/target/debug/bundle/macos/nurb.app"
APP = BUNDLE / "Contents/MacOS/nurb"
# An identity of its own, because the page's settings are kept per identity and the
# installed app's belong to the person using it.
IDENTITY = "dev.nurb.desktop.capture"
SCRATCH = REPO / ".context/tmp/capture"
PORT = int(os.environ.get("CONDUCTOR_PORT", 7400)) + 5

# The page's side: a drawn pointer, because the real one belongs to whoever is using the
# Mac, and a log of what changed when.
PAGE = """
window.clip ??= (() => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const pointer = document.createElement("div");
  pointer.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24" style="filter:drop-shadow(0 2px 3px rgb(18 24 33/.35))"><path d="M4 2.5 4 19.2 8.6 15 11.6 21.8 14.9 20.4 11.9 13.7 18.2 13.4Z" fill="#121821" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  Object.assign(pointer.style, { position: "fixed", left: "-5px", top: "-3px", zIndex: 99999, pointerEvents: "none", opacity: 0, transformOrigin: "5px 3px" });
  document.body.append(pointer);
  let at = [innerWidth * 0.55, innerHeight * 0.62];
  const put = (x, y, scale = 1) => { at = [x, y]; pointer.style.transform = `translate(${x}px, ${y}px) scale(${scale})`; };
  put(...at);
  const animate = (ms, step) => new Promise((done) => {
    const from = performance.now();
    const tick = (now) => { const t = Math.min(1, Math.max(0, now - from) / ms); step(t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); t < 1 ? requestAnimationFrame(tick) : done(); };
    requestAnimationFrame(tick);
  });
  const glide = (x, y, ms = 700) => { const [x0, y0] = at; return animate(ms, (t) => put(x0 + (x - x0) * t, y0 + (y - y0) * t)); };
  const press = () => animate(90, (t) => put(...at, 1 - 0.18 * t));
  const lift = () => animate(120, (t) => put(...at, 0.82 + 0.18 * t));
  const find = (what) => {
    const found = [...document.querySelectorAll("button, [role=tab], a, input")].find((el) => el.checkVisibility() && ((el.innerText ?? "").trim().toLowerCase() === what.toLowerCase() || el.getAttribute("aria-label") === what));
    if (!found) throw new Error(`nothing on the page is called ${what}`);
    return found;
  };
  const log = [];
  addEventListener("visibilitychange", () => log.push([Date.now(), "visibility", document.visibilityState]));
  return {
    log,
    show: (on) => { pointer.style.transition = "opacity .25s"; pointer.style.opacity = on ? 1 : 0; },
    click: async (what) => {
      const el = find(what), box = el.getBoundingClientRect();
      await glide(box.x + box.width * 0.6, box.y + box.height * 0.6);
      await wait(250); await press(); el.click(); await lift();
    },
    drag: async (name, to, ms) => {
      const el = find(name), box = el.getBoundingClientRect(), [min, max, from] = [+el.min, +el.max, +el.value];
      const x = (v) => box.x + 7 + (box.width - 14) * (v - min) / (max - min), y = box.y + box.height / 2;
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      await glide(x(from), y); await wait(200); await press();
      let last = from;
      await animate(ms, (t) => {
        const v = from + (to - from) * t, next = Math.round(v / (+el.step || 1)) * (+el.step || 1);
        put(x(v), y, 0.82);
        if (next !== last) { last = next; set.call(el, next); el.dispatchEvent(new Event("input", { bubbles: true })); }
      });
      el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); await lift();
    },
    watch: (name, selector) => {
      let last;
      setInterval(() => { const el = document.querySelector(selector), now = el?.value ?? el?.innerText; if (now !== last) log.push([Date.now(), name, (last = now)]); }, 30);
    },
  };
})()
"""


def built():
    try:
        return plistlib.loads((BUNDLE / "Contents/Info.plist").read_bytes())["CFBundleIdentifier"] == IDENTITY
    except FileNotFoundError:
        return False


def build():
    config = json.dumps({"identifier": IDENTITY})
    steps = f""". scripts/dev-env.sh && export NURB_BUILD_TARGET="$(rustc -vV | sed -n 's/^host: //p')" && cd desktop && npm run tauri -- build --debug --bundles app --config '{config}'"""
    subprocess.run(["scripts/queue.sh", "build", "-m", "40", "sh", "-c", steps], cwd=REPO, check=True)


def below(pid):
    found = subprocess.run(["pgrep", "-P", str(pid)], capture_output=True, text=True).stdout.split()
    return [each for child in found for each in (int(child), *below(int(child)))]


class App:
    def __init__(self, clip):
        self.clip = clip
        self.out = VIDEO / "public/clips" / clip.name
        self.out.mkdir(parents=True, exist_ok=True)
        # Only ever what an earlier capture left: the library, and the app's own log.
        shutil.rmtree(SCRATCH / "data", ignore_errors=True)
        for folder in ("data", "config", "no-slicers"):
            (SCRATCH / folder).mkdir(parents=True, exist_ok=True)
        self.log_path = SCRATCH / "app.log"
        self.asked = 0
        self.marks, self.recording, self.started = {}, None, None
        with open(self.log_path, "w") as log:
            self.process = subprocess.Popen([APP], stdin=subprocess.DEVNULL, stdout=log, stderr=log, env={
                **os.environ,
                "NURB_DESKTOP_DATA": str(SCRATCH / "data"),
                "XDG_CONFIG_HOME": str(SCRATCH / "config"),
                "NURB_SLICER_APPLICATIONS": str(SCRATCH / "no-slicers"),
                "NURB_TEST_HOOK_PORT": str(PORT),
            })

    def send(self, text):
        with socket.create_connection(("127.0.0.1", PORT), 5) as hook:
            hook.sendall(text.encode())

    def eval(self, js, seconds=15):
        """What the page answers. Every answer comes back through the app's log."""
        self.asked += 1
        tag = f"#{self.asked}#"
        self.send(f"eval:(async () => '{tag}' + JSON.stringify((await ({js})) ?? null))()")
        end, nudge = time.time() + seconds, time.time() + 4
        while time.time() < end:
            if time.time() > nudge:  # a covered window stops moving, so the step never ends
                self.uncover()
                nudge = time.time() + 4
            for line in self.log_path.read_text(errors="replace").splitlines():
                if tag in line and line.startswith("[page] "):
                    return json.loads(line.split(tag, 1)[1])
            time.sleep(0.05)
        raise SystemExit(f"capture: the page did not answer {js[:80]!r}. See {self.log_path}")

    def wait(self, js, seconds=60):
        end = time.time() + seconds
        while time.time() < end:
            try:
                true, seen = self.eval(f"[!!({js}), document.visibilityState]")
            except OSError:  # the app is still starting
                true, seen = False, None
            if seen == "hidden":  # it stops painting, and on the way up it stops starting
                self.uncover()
            elif true:
                return
            time.sleep(0.2)
        raise SystemExit(f"capture: gave up waiting for {js}")

    def uncover(self):
        """macOS stops painting a covered window. This brings it forward without taking the keyboard."""
        subprocess.run(["osascript", "-e", f'tell application "System Events" to perform action "AXRaise" of window 1 of (first process whose unix id is {self.process.pid})'], capture_output=True, timeout=20)

    def open(self, part, size=(1440, 1120), theme="light"):
        """The clip's own project folder, imported, with one part on the stage."""
        self.wait("/library/i.test(document.body.innerText)", 240)
        self.eval(f"localStorage.setItem('nurb-theme', '{theme}')")
        self.send("eval:location.reload()")
        time.sleep(2)
        self.wait("/library/i.test(document.body.innerText)")
        self.send(f"size:{size[0]}x{size[1]}")
        self.uncover()
        project = next(p.parent for p in self.clip.glob("*/parts"))
        self.send(f"import:{project}")
        time.sleep(3)
        self.send(f"part:{part}")
        self.wait("!!document.querySelector('canvas')")
        time.sleep(3)
        self.eval(f"({PAGE}, 1)")

    def record(self):
        recorder = SCRATCH / "record"
        source = VIDEO / "bin/record.swift"
        if not recorder.exists() or recorder.stat().st_mtime < source.stat().st_mtime:
            subprocess.run(["swiftc", "-O", source, "-o", recorder], check=True)
        self.recording = subprocess.Popen([recorder, str(self.process.pid), self.out / "take.mp4"], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, text=True)
        if self.recording.stdout.readline().strip() != "recording":
            raise SystemExit("capture: no recording. Allow screen recording for this terminal in System Settings, Privacy & Security.")
        self.started = time.time()

    def mark(self, name):
        self.marks[name] = round(time.time() - self.started, 2)
        print(f"{self.marks[name]:7.2f}  {name}", flush=True)

    def watch(self, name, selector):
        """Logs a control's value every time it changes, so a caption can count with it."""
        self.eval(f"(clip.watch({json.dumps(name)}, {json.dumps(selector)}), 1)")

    def click(self, what):
        self.eval(f"clip.click({json.dumps(what)})")

    def drag(self, slider, to, seconds=1.2):
        self.eval(f"clip.drag({json.dumps(slider)}, {to}, {seconds * 1000})")

    def pointer(self, on=True):
        self.eval(f"(clip.show({str(on).lower()}), 1)")

    def finish(self):
        changes = [[round(at / 1000 - self.started, 2), name, value] for at, name, value in self.eval("clip.log")]
        self.recording.send_signal(signal.SIGTERM)
        self.recording.wait(20)
        for at, name, value in changes:
            if name == "visibility" and at > 0:
                print(f"capture: the window was {'covered, so the take froze' if value == 'hidden' else 'uncovered'} at {at}s")
        watched = {}
        for at, name, value in changes:
            if at >= 0 or name not in watched:
                watched.setdefault(name, []).append([max(at, 0), value])
        (self.out / "marks.json").write_text(json.dumps({"marks": self.marks, "watched": watched}, indent=1) + "\n")
        print(f"capture: {self.out / 'take.mp4'}")

    def quit(self):
        # The app leaves its engine running when it is stopped, so both go, by process id.
        family = below(self.process.pid)
        for process in (self.recording, self.process):
            if process and process.poll() is None:
                process.terminate()
                try:
                    process.wait(15)
                except subprocess.TimeoutExpired:
                    process.kill()
        for pid in family:
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                pass


if __name__ == "__main__":
    if "--build" in sys.argv or not built():
        build()
    clip = VIDEO / "clips" / sys.argv[1]
    spec = importlib.util.spec_from_file_location("clip_capture", clip / "capture.py")
    steps = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(steps)
    app = App(clip)
    try:
        steps.run(app)
        app.finish()
    finally:
        app.quit()
