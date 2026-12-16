"""Bring the private answer key into a checkout without publishing it."""

import hashlib
import json
from render.paths import research, study


def prepare():
    source = research / "vote"
    if not (source / "catalog.mjs").is_file():
        raise SystemExit("Restore the private research archive first. See study/README.md.")
    files = {name: (source / name).read_bytes() for name in ("catalog.mjs", "sources.json")}
    checksums = "".join(f"{hashlib.sha256(content).hexdigest()}  {name}\n" for name, content in files.items())
    if checksums != (study / "catalog.sha256").read_text():
        raise SystemExit("This answer key does not match the study version in this checkout.")
    ids = json.loads(files["sources.json"])
    assets = {p.name for p in (study / "public/models").glob("*.webp")}
    if assets != {f"{uid}-{side}.webp" for uid in ids for side in range(2)}:
        raise SystemExit("Study images do not match the answer key.")
    for name, content in files.items():
        path = study / name
        if path.exists() and path.read_bytes() != content:
            raise SystemExit(f"Refusing to overwrite a different {name}.")
    for name, content in files.items():
        (study / name).write_bytes(content)
    print(f"Ready with {len(ids)} designs.")


if __name__ == "__main__":
    prepare()
