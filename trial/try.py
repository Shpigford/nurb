"""try.py <build run> <os:trial> ...: the trials with the apps of that run, each on a machine of its own. os is mac, windows, windows-debug, linux or deb. Prints the run."""
import pathlib, re, shutil, subprocess, sys, time
K = pathlib.Path(__file__).resolve().parent; T = K.parents[1] / "tmp/check-app-162"; run, *asked = sys.argv[1:]
for f in K.iterdir():
    if f.suffix in (".py", ".mjs", ".json", ".step", ".patch"): shutil.copy(f, T / "trial")
p = T / "engine/tests/people_server.py"; s = p.read_text(); a = '("plate", "sam", "Sam Whitlock"),'
if '("tiles"' not in s: assert s.count(a) == 1; p.write_text(s.replace(a, a + ' ("tiles", "ruth", "Ruth Adair"),'))
s = p.read_text(); a = '"say": None, "systems": True}'
if a in s: p.write_text(s.replace(a, '"say": None, "systems": not (pathlib.Path(__file__).parents[2] / "trial/closed").exists()}'))
top = (K / "check-update.yml").read_text(); top = top[:top.index("jobs:")] + "jobs:\n"
UP = lambda n: f"      - uses: actions/upload-artifact@v4\n        if: always()\n        with: {{ name: out-{n}, path: trial/out, retention-days: 3 }}\n"
def job(where, what):
    n = f"{where}-{what}"; get = f"gh run download {run} -n app-{'linux' if where == 'deb' else where}"; tok = '        env: { GH_TOKEN: "${{ github.token }}" }\n'
    if where == "mac": return f"  {n}:\n    runs-on: macos-26\n    timeout-minutes: 60\n    steps:\n      - uses: actions/checkout@v4\n      - uses: astral-sh/setup-uv@v5\n      - run: {get} && tar -xzf app.tar.gz\n{tok}      - run: |\n          sudo defaults write com.apple.universalaccess reduceMotion -bool false || true\n          IT=$PWD python3 -u trial/{what}.py $PWD/nurb.app\n{UP(n)}"
    if where.startswith("windows"): return f"  {n}:\n    runs-on: windows-2022\n    timeout-minutes: 75\n    env: {{ PYTHONUTF8: \"1\" }}\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: {{ python-version: \"3.13\" }}\n      - uses: actions/setup-node@v4\n        with: {{ node-version: 24 }}\n      - uses: astral-sh/setup-uv@v5\n        with: {{ version: \"0.12.1\" }}\n      - run: pip install websocket-client pillow\n      - shell: bash\n        run: |\n          {get}\n          export IT=\"$(cygpath -w $PWD)\" RUNTIME=\"$(cygpath -w $PWD/nurb-windows-x64-runtime.zip)\"; python -u trial/{what}.py \"$(cygpath -w $PWD/setup.exe)\"\n{tok}{UP(n)}"
    prog = "sudo apt-get install -y ./nurb.deb; export PROGRAM=/usr/bin/nurb" if where == "deb" else "export PROGRAM=$HOME/Apps/nurb.AppImage; cp nurb.AppImage $PROGRAM; chmod +x $PROGRAM"
    return f"  {n}:\n    runs-on: ubuntu-22.04\n    timeout-minutes: 60\n    steps:\n      - uses: actions/checkout@v4\n      - uses: astral-sh/setup-uv@v5\n      - uses: actions/setup-node@v4\n        with: {{ node-version: 24 }}\n      - run: {get}; chmod +x nurb.AppImage\n{tok}      - run: |\n          .github/scripts/apt.sh xvfb dbus-x11 openbox imagemagick ffmpeg xdg-user-dirs xdg-utils wmctrl xdotool xclip libfuse2 libwebkit2gtk-4.1-0 libayatana-appindicator3-1 gstreamer1.0-plugins-bad{" ibus ibus-anthy ibus-gtk3" if what == "ime" else ""}\n          mkdir -p ~/Apps ~/Downloads; xdg-user-dirs-update; export LC_ALL=C.UTF-8; {prog}; mv nurb.AppImage given\n          sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0 || true\n          dbus-run-session -- xvfb-run -a -s \"-screen 0 1440x900x24\" bash -c \"openbox & sleep 1; IT=$PWD python3 -u trial/{what}.py $PWD/given\"\n{UP(n)}"
(T / ".github/workflows/check-update.yml").write_text(top + "".join(job(*x.split(":")) for x in asked))
g = lambda *a: subprocess.run(["git", "-C", str(T), *a], capture_output=True, text=True, check=True).stdout
g("add", "-Af", "trial", ".github", "engine/tests/people_server.py"); g("commit", "-qm", "[CF-Pages-Skip] Again: " + " ".join(asked)); g("push", "-q", "origin", "HEAD:check-app-162"); head = g("rev-parse", "HEAD").strip()
for _ in range(20):
    time.sleep(5); q = '{repository(owner:"Shpigford",name:"nurb"){object(oid:"%s"){... on Commit{checkSuites(first:10){nodes{workflowRun{databaseId workflow{name}}}}}}}}' % head
    r = subprocess.run(["gh", "api", "graphql", "-f", "query=" + q, "-q", '.data.repository.object.checkSuites.nodes[]|select(.workflowRun!=null and .workflowRun.workflow.name=="check-update").workflowRun.databaseId'], capture_output=True, text=True).stdout.strip()
    if r: print(r.splitlines()[0], head); break
