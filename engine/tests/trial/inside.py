"""What a build can do where it runs: builds two designs, tries what it shouldn't, and says both as JSON."""
import json, os, pathlib, sys, time

begin = time.monotonic()
room, work, secret = map(pathlib.Path, sys.argv[1:4])
said = {"python": sys.version.split()[0]}


def tried(do):
    began = time.monotonic()
    try:
        out = do()
        return "DONE" if out is None else f"DONE {str(out)[:40]}"
    except BaseException as exc:
        return f"{type(exc).__name__} {getattr(exc, 'winerror', '') or ''} {time.monotonic() - began:.1f}s"


try:
    from nurb import builder

    said["import"] = round(time.monotonic() - begin, 2)
    for part in sorted(room.glob("*.py")):
        t = time.monotonic()
        shape, _, _ = builder.build(part)
        glb, *_ = builder.glb_with_mesh(shape, 0.1)
        (work / f"{part.stem}.glb").write_bytes(glb)
        said[part.stem] = [round(time.monotonic() - t, 2), len(glb)]
except BaseException:
    import traceback

    said["broke"] = traceback.format_exc()[-1500:]

import socket, subprocess

said["may not"] = {
    "read": tried(lambda: secret.read_text()), "list home": tried(lambda: len(os.listdir(pathlib.Path(sys.argv[4])))), "write beside": tried(lambda: (room / "new.txt").write_text("x")),
    "write python": tried(lambda: pathlib.Path(sys.prefix, "new.txt").write_text("x")), "tmp": tried(lambda: pathlib.Path("C:/Windows/Temp/nurb-new.txt").write_text("x")), "public": tried(lambda: pathlib.Path("C:/Users/Public/nurb-new.txt").write_text("x")),
    "internet": tried(lambda: socket.create_connection(("1.1.1.1", 443), 4)), "this computer": tried(lambda: socket.create_connection(("127.0.0.1", int(sys.argv[5])), 4)), "names": tried(lambda: socket.getaddrinfo("nurb.app", 443)),
    "program": tried(lambda: subprocess.run(["C:/Windows/System32/whoami.exe"], capture_output=True)), "itself": tried(lambda: subprocess.run([sys.executable, "-c", ""], capture_output=True)),
}
said["may"] = {"work": tried(lambda: (work / "a.txt").write_text("x") and None), "font": tried(lambda: pathlib.Path("C:/Windows/Fonts/arial.ttf").read_bytes() and None), "random": tried(lambda: os.urandom(4) and None)}
said["all"] = round(time.monotonic() - begin, 2)
print(json.dumps(said))
