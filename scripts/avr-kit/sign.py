#!/usr/bin/env python3
"""Signs a kit that GitHub built, has Apple check it, and packs it again. Runs on the Mac that has the certificate.
    sign.py <avr-kit-...-macos-arm64.tar.xz> <empty folder>
Needs APPLE_SIGNING_IDENTITY, APPLE_API_KEY, APPLE_API_ISSUER and APPLE_API_KEY_PATH, as desktop/scripts/release.sh does. It uploads nothing but the copy for Apple."""
import json, os, pathlib, subprocess, sys, tarfile
from pack import packed, programs, run

given, out = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve(); out.mkdir(parents=True)
with tarfile.open(given) as t: t.extractall(out, filter="data")
kit = out / "avr-kit"
for p in programs(kit): run("codesign", "--force", "--options", "runtime", "--timestamp", "--sign", os.environ["APPLE_SIGNING_IDENTITY"], p)
copy = out / "for-apple.zip"; run("ditto", "-c", "-k", "--keepParent", kit, copy)
key = ["--key", os.path.expanduser(os.environ["APPLE_API_KEY_PATH"]), "--key-id", os.environ["APPLE_API_KEY"], "--issuer", os.environ["APPLE_API_ISSUER"]]
said = json.loads(subprocess.run(["xcrun", "notarytool", "submit", copy, *key, "--wait", "--output-format", "json"], capture_output=True, text=True).stdout)
if said.get("status") != "Accepted": raise SystemExit(f"Apple said {said.get('status')}, look at the log of {said.get('id')}")
copy.unlink()
# A program by itself can't carry Apple's answer with it. The Mac asks Apple for it.
for p in programs(kit): run("codesign", "--verify", "--strict", "--check-notarization", "-R=notarized", p)
print(json.dumps(packed(out / given.name, kit, "avr-kit"), indent=1))
