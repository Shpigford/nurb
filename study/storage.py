"""Transfer named, private study snapshots. Publish the checksum last."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile

from render.paths import data, study

bucket = "nurb-study-private"
chunk = 80 * 1024 * 1024
cli = ["npx", "--yes", "wrangler@4.170.0", "r2"]


def check_access():
    for command, expected in [
        (["dev-url", "get"], "Public access via the r2.dev URL is disabled"),
        (["domain", "list"], "There are no custom domains"),
    ]:
        status = subprocess.check_output([*cli, "bucket", *command, bucket], cwd=study, text=True)
        if expected not in status:
            raise SystemExit("Unable to verify private bucket access. Check R2 before uploading.")


def transfer(action, path):
    name = path.name

    def obj(method, key, file):
        subprocess.run([*cli, "object", method, f"{bucket}/{name}/{key}", "--remote", "--file", str(file)],
                       cwd=study, stdout=subprocess.DEVNULL, check=True)

    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        manifest = Path(tmp) / "sha256"
        if action == "put":
            if not path.is_file() or not path.stat().st_size:
                raise SystemExit(f"Missing or empty snapshot: {path}")
            size = path.stat().st_size
        else:
            if path.exists():
                raise SystemExit(f"Refusing to replace {path}")
            obj("get", "sha256", manifest)
            digest, length = manifest.read_text().split()
            size = int(length)

        def part(i):
            key = f"{i:05d}"
            file = Path(tmp) / key
            if action == "put":
                with path.open("rb") as source:
                    source.seek(i * chunk)
                    file.write_bytes(source.read(chunk))
                obj("put", key, file)
            else:
                obj("get", key, file)
            return file

        checksum = hashlib.sha256()
        with ThreadPoolExecutor(max_workers=4) as executor:
            with (Path(tmp) / "restored" if action == "get" else Path(os.devnull)).open("wb") as out:
                for file in executor.map(part, range((size + chunk - 1) // chunk)):
                    block = file.read_bytes()
                    checksum.update(block)
                    out.write(block)
                    print(action, name, file.name, flush=True)
        if action == "put":
            manifest.write_text(f"{checksum.hexdigest()} {size}\n")
            obj("put", "sha256", manifest)
        else:
            restored = Path(tmp) / "restored"
            if checksum.hexdigest() != digest or restored.stat().st_size != size:
                raise SystemExit("Snapshot checksum or length mismatch")
            os.link(restored, path)
        print(name, checksum.hexdigest(), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["put", "get"])
    parser.add_argument("names", nargs="+")
    args = parser.parse_args()
    os.umask(0o077)
    folder = data / "snapshots"
    folder.mkdir(parents=True, exist_ok=True)
    if args.action == "put":
        check_access()
    for name in args.names:
        if Path(name).name != name or not name.endswith((".tar.gz", ".sqlite")):
            raise SystemExit("Pass snapshot filenames only")
        transfer(args.action, folder / name)
