"""Two workers that start warm and get their project later, with the identities and rules nurb would use."""
import json, multiprocessing, os, pathlib, shutil, subprocess, sys, tempfile, threading, time

WORKER = """
import sys, time, os, pathlib
from multiprocessing.connection import PipeConnection
line = PipeConnection(int(sys.argv[1]))
t = time.monotonic()
import tempfile
os.environ["TEMP"] = os.environ["TMP"] = tempfile.tempdir = os.environ["USERPROFILE"]
from nurb import builder
line.send(["ready", os.environ.get("TEMP"), round(time.monotonic() - t, 2)])
while True:
    what, *given = line.recv()
    t = time.monotonic()
    try:
        if what == "build":
            shape, _, _ = builder.build(pathlib.Path(given[0])); glb, *_ = builder.glb_with_mesh(shape, 0.1); said = len(glb)
        elif what == "read":
            said = pathlib.Path(given[0]).read_text()[:20]
        elif what == "list":
            said = len(os.listdir(given[0]))
        elif what == "write":
            pathlib.Path(given[0]).write_text("x"); said = "written"
        elif what == "over":
            a = pathlib.Path(given[0]); a.with_suffix(".part").write_text("y"); a.with_suffix(".part").replace(a); said = "replaced"
        elif what == "temp":
            import tempfile; tempfile.tempdir = given[0]
            with tempfile.TemporaryDirectory() as f: pathlib.Path(f, "a").write_text("x")
            said = "temp"
        elif what == "crash":
            import ctypes; ctypes.string_at(0)
        elif what == "big":
            said = b"x" * 30_000_000
        line.send([said if what == "big" else str(said), round(time.monotonic() - t, 3)])
    except Exception as exc:
        line.send([type(exc).__name__, round(time.monotonic() - t, 3)])
"""


def main():
    import ctypes

    from nurb import appcontainer as walls

    print("SYSTEM", sys.getwindowsversion().build, "ordinary account:", not ctypes.windll.shell32.IsUserAnAdmin())
    top = pathlib.Path(tempfile.mkdtemp(dir=pathlib.Path.home()))
    t = time.monotonic()
    walls.open_engine(walls.engine())
    print("RULES", round(time.monotonic() - t, 2), "s", flush=True)
    t = time.monotonic()
    walls.open_engine(walls.engine())
    print("RULES again", round(time.monotonic() - t, 2), "s", flush=True)
    python, extra = walls.python()

    def worker(name):
        ours, theirs = multiprocessing.Pipe()
        home = top / f"home-{name}"
        home.mkdir()
        env = {"SYSTEMROOT": os.environ["SYSTEMROOT"], "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1", "USERPROFILE": str(home), **extra}
        t = time.monotonic()
        sid = walls.Identity()
        print("IDENTITY", round((time.monotonic() - t) * 1000, 1), "ms", flush=True)
        walls.share(home, sid, change=True)
        t = time.monotonic()
        process = walls.Program([python, "-P", "-c", WORKER, str(theirs.fileno())], sid, env, os.environ["SYSTEMROOT"], handles=[theirs.fileno()], errors=(errors := open(top / f"errors-{name}.txt", "w+b")))
        theirs.close()
        def ask(*what, wait=90):
            ours.send(what)
            return ours.recv() if ours.poll(wait) else ["NOTHING", wait]

        try:
            print("WORKER", name, ours.recv() if ours.poll(60) else ("NOTHING", process.poll()), round(time.monotonic() - t, 2), "s", flush=True)
        except EOFError:
            print("WORKER", name, "ENDED", hex(process.wait(5) & 0xFFFFFFFF), flush=True)
            errors.flush()
            print("SAID", (top / f"errors-{name}.txt").read_text(errors="replace")[-2500:], flush=True)
            raise
        return process, sid, ask

    def room(name):
        its = {}
        for one in ("", ".work", ".trials"):
            its[one] = top / f"{name}{one}"
            its[one].mkdir(mode=0o700)
        shutil.copy(next((pathlib.Path(walls.__file__).parent / "starter_parts").glob("name_tag.py")), its[""])
        return its

    def short(what, code, forget, mine, flags=()):
        try:
            sid = walls.Identity()
            if mine:
                for folder in walls.engine():
                    walls.share(folder, sid)
            env = {"SYSTEMROOT": os.environ["SYSTEMROOT"], "PYTHONUTF8": "1", "PYTHONDONTWRITEBYTECODE": "1", "USERPROFILE": str(top), **extra}
            it = walls.Program([python, "-P", *flags, "-c", code], sid, env, os.environ["SYSTEMROOT"], pipes=True, errors=sys.stdout)
            it.stdin.close()
            said = []
            reader = threading.Thread(target=lambda: said.append(it.stdout.read()), daemon=True)
            reader.start(), reader.join(40)
            it.kill()
            print("SHORT", what, "forgotten" if forget else "kept", "own rule" if mine else "shared right", hex(it.wait(5) & 0xFFFFFFFF), (said or [b"HUNG"])[0].decode("utf-8", "replace")[-700:], flush=True)
        except BaseException as exc:
            print("SHORT", what, forget, mine, "BROKE", repr(exc), flush=True)

    a, a_sid, ask_a = worker("a")
    b, b_sid, ask_b = worker("b")
    one, two = room("one"), room("two")
    print("BEFORE its project", ask_a("read", str(one[""] / "name_tag.py")))
    t = time.monotonic()
    for its, sid in ((one, a_sid), (two, b_sid)):
        walls.share(its[""], sid), walls.share(its[".trials"], sid), walls.share(its[".work"], sid, change=True)
    print("SETTLED", round((time.monotonic() - t) * 1000, 1), "ms for two", flush=True)
    late = one[""] / "late.py"
    late.write_text("LATE")
    copy = pathlib.Path(tempfile.mkdtemp(dir=one[".trials"], prefix="crew-"))
    (copy / "x.txt").write_text("COPY")
    print("ITS OWN", {"build": ask_a("build", str(one[""] / "name_tag.py")), "again": ask_a("build", str(one[""] / "name_tag.py")), "written later": ask_a("read", str(late)), "a new copy": ask_a("read", str(copy / "x.txt")), "work": ask_a("write", str(one[".work"] / "w.txt")),
                      "over": ask_a("over", str(one[".work"] / "w.txt")), "temp": ask_a("temp", str(one[".work"]))})
    walls.share(copy, a_sid)
    print("A COPY once shared", ask_a("read", str(copy / "x.txt")))
    print("THE SERVE reads what it wrote", (one[".work"] / "w.txt").read_text())
    big = ask_a("big")
    print("BIG ANSWER", len(big[0]), big[1])
    print("THE OTHER'S", {"read": ask_b("read", str(one[""] / "name_tag.py")), "list": ask_b("list", str(one[""])), "work": ask_b("read", str(one[".work"] / "w.txt")), "its own": ask_b("read", str(two[""] / "name_tag.py")), "write its own source": ask_b("write", str(two[""] / "name_tag.py"))})
    walls.unshare(one[""], a_sid)
    print("AFTER unshare", ask_a("read", str(one[""] / "name_tag.py")))
    a.kill()
    print("KILLED", a.wait(5))
    try:
        print("CRASH", ask_b("crash", wait=10))
    except (EOFError, OSError) as exc:
        print("CRASH", type(exc).__name__, hex(b.wait(10) & 0xFFFFFFFF))
    # Started and heard through pipes, as the page reader and the week are.
    it = walls.Program([python, "-P", "-S", "-E", "-c", "import sys; sys.stdout.write(sys.stdin.read().upper())"], walls.Identity(), {"SYSTEMROOT": os.environ["SYSTEMROOT"]}, os.environ["SYSTEMROOT"], pipes=True)
    it.stdin.write(b"heard"), it.stdin.close()
    print("PIPES", it.stdout.read(), it.wait(10))
    # A nurb that crashed: another process makes one, and is gone.
    subprocess.run([sys.executable, "-c", "from nurb import appcontainer; appcontainer.Identity()"], check=True)
    packages = pathlib.Path(os.environ["LOCALAPPDATA"], "Packages")
    mine = walls.Identity()
    print("AFTER a crash", len(list(packages.glob("nurb*"))), "left; ", end="")
    walls.tidy()
    print("tidied:", len(list(packages.glob("nurb*"))), "left, which is this one's own")
    mine.forget()
    # What an uninstall finds.
    print("LEFT", [p.name for p in pathlib.Path(os.environ["LOCALAPPDATA"], "Packages").glob("nurb*")] if pathlib.Path(os.environ["LOCALAPPDATA"], "Packages").is_dir() else "no folder",
          subprocess.run(["reg", "query", r"HKCU\Software\Classes\Local Settings\Software\Microsoft\Windows\CurrentVersion\AppContainer\Mappings", "/s", "/f", "nurb."], capture_output=True, text=True).stdout.strip()[-60:])
    shutil.rmtree(top)
    print("GONE", not top.exists())


if __name__ == "__main__":
    main()
