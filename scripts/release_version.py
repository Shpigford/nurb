"""The two parts of a release that need no thinking: `release_version.py X.Y.Z` writes the version in every place that has it, and
`release_version.py --probe X.Y.Z` says what of it people can get. The version is spelled as in engine/pyproject.toml, 1.2.3 or 1.2.3b1."""

import argparse
import concurrent.futures
import json
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
VERSION = ("desktop/src-tauri/tauri.conf.json", "packages/ui/package.json")
PIN = ("desktop/package.json", "packages/workbench/package.json")
RELEASES = "https://github.com/Shpigford/nurb/releases"
FILES = ("nurb.dmg", "nurb-intel.dmg", "nurb-windows-x64-setup.exe", "nurb-linux-x86_64.AppImage", "nurb-linux-amd64.deb")


def semver(version):
    """npm's spelling; engine/tests/test_version.py holds the two together."""
    match = re.fullmatch(r"(\d+\.\d+\.\d+)(?:(a|b|rc)(\d+))?", version)
    if not match:
        sys.exit(f"{version} is not a version like 1.2.3 or 1.2.3b1")
    release, kind, number = match.groups()
    return f"{release}-{ {'a': 'alpha', 'b': 'beta', 'rc': 'rc'}[kind]}.{number}" if kind else release


def written(text, key, version):
    """`text` with the one `key` in it set to `version`, and nothing else touched."""
    text, count = re.subn(rf'("{re.escape(key)}": ")[^"]*(")', rf"\g<1>{version}\g<2>", text)
    if count != 1:
        raise ValueError(f'"{key}" is there {count} times')
    return text


def bump(version):
    spelled, texts = semver(version), {}
    for names, key in ((VERSION, "version"), (PIN, "@nurb/ui")):
        for name in names:
            texts[ROOT / name] = written((ROOT / name).read_text("utf-8"), key, spelled)
    subprocess.run(["uv", "version", "-q", "--no-sync", version], cwd=ROOT / "engine", check=True)
    for file, text in texts.items():
        file.write_text(text, "utf-8")
    subprocess.run(["npm", "install", "--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund"], cwd=ROOT, check=True)
    subprocess.run(["git", "diff", "--stat"], cwd=ROOT, check=True)


class Stay(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_):
        return None


def leads_to(name):
    """The version whose file the site's download link gives."""
    try:
        urllib.request.build_opener(Stay).open(urllib.request.Request(f"{RELEASES}/latest/download/{name}", method="HEAD"), timeout=20)
    except urllib.error.HTTPError as answer:
        found = re.search(r"/download/v([^/]+)/", answer.headers.get("Location") or "")
        if not found:
            return f"HTTP {answer.code}"
        # The link names the newest release even when the file isn't in it.
        with urllib.request.urlopen(urllib.request.Request(answer.headers["Location"], method="HEAD"), timeout=20):
            return found[1]
    return "no redirect"


def feed():
    with urllib.request.urlopen(f"{RELEASES}/download/desktop-latest/latest.json", timeout=20) as answer:
        return json.load(answer)["version"]


def changelog(version):
    asked = urllib.request.Request("https://nurb.app/changelog", headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(asked, timeout=20) as answer:
        return version if f'id="v{version}"' in answer.read().decode() else "not there"


def said(ask, *args):
    try:
        return ask(*args)
    except (OSError, ValueError, KeyError) as error:
        return str(error)


def probe(version):
    asks = {**{name: (leads_to, version, name) for name in FILES}, "update feed": (feed, semver(version)), "changelog": (changelog, version, version)}
    with concurrent.futures.ThreadPoolExecutor() as pool:
        answers = {what: pool.submit(said, ask, *args) for what, (ask, _, *args) in asks.items()}
    wrong = [what for what, answer in answers.items() if answer.result() != asks[what][1]]
    for what, answer in answers.items():
        print(f"{'NOT LIVE' if what in wrong else 'live':10}{what:30}{answer.result()}")
    return bool(wrong)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version")
    parser.add_argument("--probe", action="store_true", help="change nothing, and ask GitHub and nurb.app what is live")
    asked = parser.parse_args()
    semver(asked.version)
    return probe(asked.version) if asked.probe else bump(asked.version)


if __name__ == "__main__":
    sys.exit(main())
