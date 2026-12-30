#!/usr/bin/env python3
"""Builds programs for the Uno, Nano, Mega and Leonardo with arduino-cli, and writes down what came out.
    try.py <empty folder> <result.json> [our kit]     without a kit: with Arduino's own tools
    Started again with the same folder and kit, it carries on where it stopped."""
import concurrent.futures, hashlib, json, os, pathlib, platform, re, shutil, subprocess, sys, tarfile, time, urllib.request, zipfile

sys.path.append(str(pathlib.Path(__file__).resolve().parents[1])); import queued; queued.again()
here, work, result = pathlib.Path(__file__).resolve().parent, pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
kit = pathlib.Path(sys.argv[3]).resolve() if len(sys.argv) > 3 else None
CLI, CORE = "1.6.1", "1.8.8"
BOARDS = {"uno": "uno", "nano": "nano", "mega": "mega", "leonardo": "leonardo"}
machine = {"arm64": "ARM64", "aarch64": "ARM64"}.get(platform.machine().lower(), "64bit")
system = {"Darwin": "macOS", "Linux": "Linux", "Windows": "Windows"}[platform.system()]
name = f"arduino-cli_{CLI}_{system}_{machine}" + (".zip" if system == "Windows" else ".tar.gz")
work.mkdir(parents=True, exist_ok=True)
base = "https://github.com/arduino/arduino-cli/releases/download/v" + CLI + "/"
sums = dict(reversed(l.split()) for l in urllib.request.urlopen(base + CLI + "-checksums.txt").read().decode().splitlines() if l.strip())
data = urllib.request.urlopen(base + name).read(); assert hashlib.sha256(data).hexdigest() == sums[name], name
(work / name).write_bytes(data)
if system == "Windows": zipfile.ZipFile(work / name).extractall(work / "cli")
else: tarfile.open(work / name).extractall(work / "cli", filter="data")
cli = work / "cli" / ("arduino-cli.exe" if system == "Windows" else "arduino-cli")
env = {**os.environ, "ARDUINO_DIRECTORIES_DATA": str(work / "data"), "ARDUINO_DIRECTORIES_USER": str(work / "user"), "ARDUINO_DIRECTORIES_DOWNLOADS": str(work / "downloads"), "ARDUINO_BUILD_CACHE_PATH": str(work / "cache"), "ARDUINO_METRICS_ENABLED": "false"}
def go(*a, ok=True):
    r = subprocess.run([str(x) for x in a], env=env, capture_output=True, text=True, errors="replace")
    if ok and r.returncode: raise SystemExit(f"{a}\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}")
    return r
go(cli, "core", "update-index"); go(cli, "core", "install", f"arduino:avr@{CORE}", "--skip-post-install")
packages = work / "data/packages"; avr = packages / "arduino/hardware/avr" / CORE; tools = packages / "arduino/tools"
if kit:  # our programs where Arduino's would be, and nothing of theirs left that needs an Intel Mac
    for tool in ("avr-gcc", "avrdude"):
        at = next((tools / tool).iterdir()); shutil.rmtree(at); shutil.copytree(kit, at, symlinks=True)
    shutil.rmtree(tools / "arduinoOTA", ignore_errors=True)
    intel = [str(p.relative_to(packages)) for p in packages.rglob("*") if p.is_file() and not p.is_symlink() and p.open("rb").read(4) in (b"\xcf\xfa\xed\xfe", b"\xca\xfe\xba\xbe", b"\xce\xfa\xed\xfe") and "arm64" not in go("lipo", "-archs", p).stdout]
    print("programs without an Apple chip version:", intel or "none")
sketches = {p.name: p for p in (here / "programs").iterdir()}
sketches |= {f"{p.parents[2].name}/{p.stem}": p.parent for p in (avr / "libraries").glob("*/examples/**/*.ino") if len(p.relative_to(avr).parts) == 5}
def build(job):
    board, sketch = job; out = work / "out" / board / sketch.replace("/", "-"); t = time.time(); kept = out.with_suffix(".json")
    if kept.is_file(): return f"{board} {sketch}", json.loads(kept.read_text())
    r = go(cli, "compile", "-b", f"arduino:avr:{board}", "--output-dir", out, sketches[sketch], ok=False)
    found = list(out.glob("*.ino.hex"))
    if r.returncode or not found: return f"{board} {sketch}", {"failed": re.sub(r"\S*[/\\](?=[^/\\]+$)", "", next((l for l in r.stderr.splitlines() if "error" in l.lower()), "?"))[:160]}
    said = {"sha256": hashlib.sha256(found[0].read_bytes().replace(b"\r\n", b"\n")).hexdigest(), "bytes": int(re.search(r"uses (\d+) bytes", r.stdout)[1]), "seconds": round(time.time() - t, 1)}
    kept.write_text(json.dumps(said)); return f"{board} {sketch}", said
first = dict([build((b, "week")) for b in BOARDS]); print("first builds:", {k: v.get("seconds") for k, v in first.items()})
jobs = [(b, s) for b in BOARDS for s in sorted(sketches) if s != "week"]
with concurrent.futures.ThreadPoolExecutor(queued.workers()) as pool: done = first | dict(pool.map(build, jobs))
result.write_text(json.dumps({"by": f"{'our kit' if kit else 'Arduino'} on {system} {machine}", "built": done}, indent=1))
print(len(done), "programs,", sum("failed" in v for v in done.values()), "refused by the compiler (libraries that fit only other boards)")
for k, v in done.items():
    if k.split()[1] in ("week", "much") : print(" ", k, v)
