"""Signs the compiled part inside nurb's wheel, for a Mac app that goes to other people: sign_wheel.py <wheel> <identity>

Apple looks into the archives of an app that it notarizes, and turns one down with an unsigned library in it. Everything else in the
wheel stays as it is."""

import base64
import hashlib
import pathlib
import subprocess
import sys
import tempfile
import zipfile


def signed(data, name, identity):
    with tempfile.TemporaryDirectory() as folder:
        file = pathlib.Path(folder, pathlib.PurePosixPath(name).name)
        file.write_bytes(data)
        # `-` signs without an identity, to try this out. Apple's clock only stamps a real one.
        stamp = "--timestamp=none" if identity == "-" else "--timestamp"
        subprocess.run(["codesign", "--force", "--options", "runtime", stamp, "--sign", identity, file], check=True)
        subprocess.run(["codesign", "--verify", "--strict", file], check=True)
        return file.read_bytes()


def main(wheel, identity):
    wheel = pathlib.Path(wheel)
    with zipfile.ZipFile(wheel) as zipped:
        files = [(info, zipped.read(info)) for info in zipped.infolist()]
    libraries = {info.filename: signed(data, info.filename, identity) for info, data in files if info.filename.endswith((".so", ".dylib"))}
    if not libraries:
        sys.exit(f"{wheel.name} has no compiled part")
    lines = {name: f"{name},sha256={base64.urlsafe_b64encode(hashlib.sha256(data).digest()).rstrip(b'=').decode()},{len(data)}" for name, data in libraries.items()}
    half = wheel.with_suffix(".half")
    with zipfile.ZipFile(half, "w", zipfile.ZIP_DEFLATED) as zipped:
        for info, data in files:
            if info.filename.endswith(".dist-info/RECORD"):
                data = "".join(f"{lines.get(line.split(',')[0], line)}\n" for line in data.decode().splitlines()).encode()
            zipped.writestr(info, libraries.get(info.filename, data))
    half.replace(wheel)
    print(f"signed in {wheel.name}: {', '.join(libraries)}")


if __name__ == "__main__":
    main(*sys.argv[1:])
