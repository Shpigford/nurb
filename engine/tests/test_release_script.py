"""Release publication stays recoverable without replacing a live version."""

import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

import pytest

pytestmark = pytest.mark.skipif(sys.platform == "win32", reason="release.sh is a bash script that builds the signed Mac app, and runs only on a Mac")


VERSION = "1.0.0-alpha.1"
PYVERSION = "1.0.0a1"
TAG = f"v{PYVERSION}"
FEED_URL = "https://github.com/Shpigford/nurb/releases/download/desktop-latest/latest.json"


def write_executable(path: pathlib.Path, body: str) -> None:
    path.write_text(f"#!/bin/bash\nset -euo pipefail\n{body}", encoding="utf-8")
    path.chmod(0o755)


# A stand-in for the gh CLI. GH_FEED is the published latest.json ("" for no
# feed release, __ERROR__ for a failed read), GH_RELEASE the vX.Y.Z release's
# state (missing, draft or published), GH_ASSETS whether every file is on it.
GH_STUB = """
echo "$*" >> "$GH_LOG"
if [ "$1 $2" = "repo view" ]; then echo "$GH_PERMISSION"; exit 0; fi
# The Windows installer and the Linux bundles come from the CI runs for the commit.
# GH_WINDOWS_RUN and GH_LINUX_RUN are those runs' ids ("" for none), and GH_WINDOWS
# and GH_LINUX what each is when the script looks.
# The check of the Intel app is a run this script starts itself, named after the file. GH_INTEL
# is the same for it, and GH_INTEL_RUN a run that is there already.
if [ "$1 $2" = "workflow run" ]; then echo 44 > "$GH_INTEL_STARTED"; exit 0; fi
if [ "$1 $2" = "run list" ] && [[ "$*" == *intel-app.yml* ]]; then
  [ -n "$GH_INTEL_RUN" ] && echo "$GH_INTEL_RUN" || cat "$GH_INTEL_STARTED" 2>/dev/null || true
  exit 0
fi
if [ "$1 $2" = "run list" ]; then
  [[ "$*" == *linux.yml* ]] && echo "$GH_LINUX_RUN" || echo "$GH_WINDOWS_RUN"
  exit 0
fi
if [ "$1 $2" = "run view" ]; then
  said="$GH_WINDOWS"
  [ "$3" = "$GH_LINUX_RUN" ] && said="$GH_LINUX"
  [ "$3" = 44 ] && said="$GH_INTEL"
  # One word for each time the script looks, and the last one stays.
  echo >> "$GH_LOOKS.$3"
  look=$(wc -l < "$GH_LOOKS.$3")
  set -- $said
  [ "$look" -gt "$#" ] && look=$#
  echo "${!look}"
  exit 0
fi
if [ "$1 $2" = "run download" ]; then
  while [ "$#" -gt 0 ]; do
    if [ "$1" = --dir ]; then
      mkdir -p "$2"
      if [ "$GH_DOWNLOAD_NAME" = nurb-linux-x64 ]; then
        mkdir -p "$2/appimage" "$2/deb"
        printf appimage > "$2/appimage/nurb_${VERSION}_amd64.AppImage"; printf deb > "$2/deb/nurb_${VERSION}_amd64.deb"
      elif [ "$GH_DOWNLOAD_NAME" = nurb-windows-runtime ]; then
        [ -n "${GH_SKIP_RUNTIME:-}" ] && exit 0
        printf runtime > "$2/nurb-windows-x64-runtime.zip"
      else
        printf installer > "$2/nurb_${VERSION}_x64-setup.exe"
      fi
      exit 0
    fi
    [ "$1" = --name ] && GH_DOWNLOAD_NAME="$2"
    shift
  done
  exit 1
fi
if [ "$1 $2" = "release download" ] && [ "$3" != desktop-latest ]; then
  # The published release's own signatures, for a feed a failed run never moved.
  while [ "$#" -gt 0 ]; do
    [ "$1" = --dir ] && { printf signature-aarch64 > "$2/nurb-aarch64.app.tar.gz.sig"; printf signature-x86_64 > "$2/nurb-x86_64.app.tar.gz.sig"; printf signature-windows > "$2/nurb-windows-x64-setup.exe.sig"; printf signature-linux > "$2/nurb-linux-x86_64.AppImage.sig"; exit 0; }
    shift
  done
  exit 1
fi
if [ "$1 $2" = "release download" ]; then
  count=0
  [ ! -f "$GH_FEED_CALLS" ] || count="$(cat "$GH_FEED_CALLS")"
  count=$((count + 1))
  printf '%s' "$count" > "$GH_FEED_CALLS"
  state="$GH_FEED"
  if [ "$count" -gt 1 ] && [ "$GH_FEED_AFTER_SET" = 1 ]; then state="$GH_FEED_AFTER"; fi
  [ "$state" = __ERROR__ ] && { echo "HTTP 502: Bad Gateway" >&2; exit 1; }
  [ -n "$state" ] || { echo "release not found" >&2; exit 1; }
  while [ "$#" -gt 0 ]; do
    [ "$1" = --output ] && { printf '%s' "$state" > "$2"; exit 0; }
    shift
  done
  exit 1
fi
if [ "$1 $2" = "release view" ]; then
  if [ "$3" = desktop-latest ]; then
    [ -n "$GH_FEED" ] && exit 0
    echo "release not found" >&2; exit 1
  fi
  [ "$GH_RELEASE" = missing ] && { echo "release not found" >&2; exit 1; }
  if [[ "$*" == *isDraft* ]]; then
    [ "$GH_RELEASE" = draft ] && echo true || echo false
    exit 0
  fi
  if [ "$GH_ASSETS" = complete ]; then
    printf '%s\\n' nurb.dmg nurb-intel.dmg nurb-aarch64.app.tar.gz nurb-aarch64.app.tar.gz.sig \\
      nurb-x86_64.app.tar.gz nurb-x86_64.app.tar.gz.sig nurb-windows-x64-setup.exe nurb-windows-x64-setup.exe.sig \\
      nurb-windows-x64-runtime.zip nurb-linux-x86_64.AppImage nurb-linux-x86_64.AppImage.sig nurb-linux-amd64.deb
  else
    echo nurb.dmg
  fi
  exit 0
fi
if [ "$1 $2" = "release upload" ] && [ "$3" = desktop-latest ]; then
  cp "$4" "$GH_UPLOADED_FEED"
fi
exit 0
"""


def release_fixture(
    tmp_path: pathlib.Path,
    *,
    feed: str = "",
    feed_after: str | None = None,
    release: str = "missing",
    assets: str | None = None,
    permission: str = "WRITE",
    windows_run: str = "42",
    windows: str = "success",
    linux_run: str = "43",
    linux: str = "success",
    intel_run: str = "",
    intel: str = "success",
):
    repo = tmp_path / "repo"
    desktop = repo / "desktop"
    (desktop / "scripts").mkdir(parents=True)
    (desktop / "src-tauri").mkdir()
    (repo / "engine").mkdir()
    script = pathlib.Path(__file__).parents[2] / "desktop" / "scripts" / "release.sh"
    copied_script = desktop / "scripts" / "release.sh"
    copied_script.write_bytes(script.read_bytes())
    copied_script.chmod(0o755)
    (repo / "scripts").mkdir()
    write_executable(repo / "scripts" / "queue.sh", (script.parents[2] / "scripts" / "queue.sh").read_text(encoding="utf-8"))
    (desktop / "src-tauri" / "tauri.conf.json").write_text(
        json.dumps({"version": VERSION}), encoding="utf-8"
    )
    (repo / "engine" / "pyproject.toml").write_text(f'version = "{PYVERSION}"\n', encoding="utf-8")
    (desktop / ".env").write_text(
        "APPLE_SIGNING_IDENTITY=test\nAPPLE_API_KEY=test\nAPPLE_API_ISSUER=test\n"
        "APPLE_API_KEY_PATH=/tmp/test.p8\nTAURI_SIGNING_PRIVATE_KEY=/tmp/test.key\nNURB_SENTRY_DSN=https://test@example.invalid/1\n",
        encoding="utf-8",
    )

    fake_bin = tmp_path / "bin"
    fake_bin.mkdir()
    write_executable(fake_bin / "gh", GH_STUB)
    write_executable(
        fake_bin / "npm",
        f"""
echo "$*" >> "$NPM_LOG"
target="${{@: -1}}"
if [[ "$*" == *"signer sign"* ]]; then
  [ -z "${{TAURI_SIGNING_PRIVATE_KEY:-}}" ] || {{ echo "signer sign would read the key path as a key" >&2; exit 1; }}
  [[ "$target" == *.AppImage ]] && printf signature-linux > "$target.sig" || printf signature-windows > "$target.sig"
  exit 0
fi
arch="${{target%%-*}}"
[ "$arch" = aarch64 ] && dmg_arch=aarch64 || dmg_arch=x64
bundle="src-tauri/target/$target/release/bundle"
mkdir -p "$bundle/macos/nurb.app" "$bundle/dmg"
printf archive > "$bundle/macos/nurb.app.tar.gz"
printf "signature-$arch" > "$bundle/macos/nurb.app.tar.gz.sig"
printf dmg > "$bundle/dmg/nurb_{VERSION}_${{dmg_arch}}.dmg"
""",
    )
    for command in ("rustup", "codesign", "spctl", "xcrun", "sleep"):
        write_executable(fake_bin / command, "exit 0\n")
    # Stands in for the check that makes a part with the app's own engine.
    (desktop / "scripts" / "first_part.py").write_text(
        "import os, sys\nprint('first part:', sys.argv[1])\nsys.exit(int(os.environ.get('FIRST_PART', '0')))\n", encoding="utf-8"
    )
    write_executable(fake_bin / "shlock", '[ "${RELEASE_LOCKED:-}" = 1 ] && exit 1 || exit 0\n')
    write_executable(
        fake_bin / "git",
        """
echo "$*" >> "$GIT_LOG"
if [ "$1 $2" = "rev-parse -q" ]; then exit 1; fi
if [ "$1 $2" = "rev-parse --verify" ]; then case "$3" in origin/main*) echo "$GIT_MAIN" ;; *) echo "${3%^*}" ;; esac; fi
if [ "$1 $2" = "rev-parse HEAD" ]; then [ -f "$NPM_LOG" ] && echo "${GIT_HEAD_LATER:-$GIT_HEAD}" || echo "$GIT_HEAD"; fi
if [ "$1" = status ] && [ "${GIT_DIRTY:-}" = 1 ]; then echo " M desktop/src/App.tsx"; fi
exit 0
""",
    )

    logs = {name: tmp_path / f"{name}.log" for name in ("gh", "npm", "git")}
    env = os.environ | {
        "PATH": f"{fake_bin}:{os.environ['PATH']}",
        "NURB_QUEUE": "",
        "NURB_RELEASE_COMMIT": "",
        "GIT_MAIN": "c0ffee",
        "GIT_HEAD": "c0ffee",
        "GH_LOG": str(logs["gh"]),
        "NPM_LOG": str(logs["npm"]),
        "GIT_LOG": str(logs["git"]),
        "GH_FEED_CALLS": str(tmp_path / "feed-calls"),
        "GH_UPLOADED_FEED": str(tmp_path / "uploaded-latest.json"),
        "GH_FEED": feed,
        "GH_FEED_AFTER": feed_after or "",
        "GH_FEED_AFTER_SET": "1" if feed_after is not None else "0",
        "GH_RELEASE": release,
        "GH_ASSETS": assets or ("complete" if feed else "missing"),
        "GH_PERMISSION": permission,
        "GH_WINDOWS_RUN": windows_run,
        "GH_WINDOWS": windows,
        "GH_LINUX_RUN": linux_run,
        "GH_LINUX": linux,
        "GH_INTEL_RUN": intel_run,
        "GH_INTEL": intel,
        "GH_LOOKS": str(tmp_path / "looks"),
        "GH_INTEL_STARTED": str(tmp_path / "intel-started"),
        "VERSION": VERSION,
        "RELEASE_LOCKED": "0",
        "TMPDIR": str(tmp_path),
    }
    return desktop, env, logs


def run(desktop, env):
    return subprocess.run(
        ["scripts/release.sh"], cwd=desktop, env=env, text=True, encoding="utf-8", capture_output=True
    )


def gh_calls(logs) -> list[str]:
    return logs["gh"].read_text(encoding="utf-8").splitlines()


def seen_by_people(logs) -> list[str]:
    """What this run let out. A draft with the Intel app on it, for GitHub's Intel Mac to try, is not."""
    return [
        c for c in gh_calls(logs)
        if c.startswith(("release edit", "release upload")) and not re.fullmatch(rf"release upload {re.escape(TAG)} \S+/nurb-intel\.dmg --repo \S+ --clobber", c)
    ]


def test_first_release_uploads_to_a_draft_then_publishes_and_moves_the_feed(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    assert logs["npm"].read_text(encoding="utf-8").count("tauri build") == 2
    # The page the engine serves is built before the wheel that carries it.
    assert "packages/workbench" in logs["npm"].read_text(encoding="utf-8").split("tauri build")[0]
    assert f"push origin refs/tags/{TAG}" in logs["git"].read_text(encoding="utf-8")
    calls = gh_calls(logs)
    create = next(i for i, c in enumerate(calls) if c.startswith(f"release create {TAG} "))
    # The Intel app goes up first by itself and is tried on an Intel Mac, never on this one.
    alone = next(i for i, c in enumerate(calls) if c.startswith(f"release upload {TAG} "))
    asked = next(i for i, c in enumerate(calls) if c.startswith("workflow run intel-app.yml "))
    watched = next(i for i, c in enumerate(calls) if c.startswith("run view 44 "))
    sha = hashlib.sha256(b"dmg").hexdigest()
    assert f"-f tag={TAG} -f sha={sha}" in calls[asked]
    assert "x86_64-apple-darwin/release/bundle/macos/nurb.app" not in "".join(l for l in result.stdout.splitlines() if l.startswith("first part:"))
    upload = next(i for i, c in enumerate(calls) if i > alone and c.startswith(f"release upload {TAG} "))
    publish = next(i for i, c in enumerate(calls) if c.startswith(f"release edit {TAG} "))
    feed = next(i for i, c in enumerate(calls) if c.startswith("release upload desktop-latest "))
    assert "--draft" in calls[create]
    assert create < alone < asked < watched < upload < publish < feed
    assert "--draft=false" in calls[publish]
    for name in ("nurb.dmg", "nurb-intel.dmg", "nurb-aarch64.app.tar.gz.sig", "nurb-x86_64.app.tar.gz.sig"):
        assert f"/{name} " in calls[upload]

    uploaded = json.loads((tmp_path / "uploaded-latest.json").read_text(encoding="utf-8"))
    assert uploaded["version"] == VERSION
    arm = uploaded["platforms"]["darwin-aarch64"]
    assert arm["url"] == f"https://github.com/Shpigford/nurb/releases/download/{TAG}/nurb-aarch64.app.tar.gz"
    assert arm["signature"] == "signature-aarch64"
    assert uploaded["platforms"]["darwin-x86_64"]["signature"] == "signature-x86_64"
    windows = uploaded["platforms"]["windows-x86_64"]
    assert windows["url"] == f"https://github.com/Shpigford/nurb/releases/download/{TAG}/nurb-windows-x64-setup.exe"
    assert "/nurb-windows-x64-runtime.zip " in calls[upload]
    assert windows["signature"] == "signature-windows"
    assert "/nurb-windows-x64-setup.exe " in calls[upload] and "/nurb-windows-x64-setup.exe.sig " in calls[upload]
    linux = uploaded["platforms"]["linux-x86_64"]
    assert linux["url"] == f"https://github.com/Shpigford/nurb/releases/download/{TAG}/nurb-linux-x86_64.AppImage"
    assert linux["signature"] == "signature-linux"
    assert "/nurb-linux-x86_64.AppImage.sig " in calls[upload] and "/nurb-linux-amd64.deb " in calls[upload]


def test_an_app_that_cannot_make_a_part_is_never_uploaded(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)

    result = run(desktop, env | {"FIRST_PART": "1"})

    assert result.returncode == 1
    assert "first part: src-tauri/target/aarch64-apple-darwin/release/bundle/macos/nurb.app" in result.stdout
    assert not [c for c in gh_calls(logs) if "upload" in c or "create" in c]


def test_an_intel_app_that_cannot_make_a_part_never_gets_out(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, intel="failure")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "The Intel app could not make a first part: https://github.com/Shpigford/nurb/actions/runs/44" in result.stdout
    assert not seen_by_people(logs) and "push" not in logs["git"].read_text(encoding="utf-8")


def test_a_rerun_takes_the_intel_check_this_file_has_already_passed(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, release="draft", intel_run="44")

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    assert not any(c.startswith("workflow run") for c in gh_calls(logs))
    assert any(c.startswith(f"release edit {TAG} ") for c in gh_calls(logs))


def test_a_missing_windows_build_stops_before_the_mac_build(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, windows_run="")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "No Windows build ran" in result.stdout
    assert not logs["npm"].exists()


def test_a_failed_windows_build_never_publishes(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, windows="failure")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "The Windows build failed" in result.stdout
    assert not seen_by_people(logs)


def test_missing_runtime_never_publishes_the_installer(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)
    env["GH_SKIP_RUNTIME"] = "1"

    result = run(desktop, env)

    assert result.returncode == 1
    assert "Missing Windows CAD runtime" in result.stdout
    assert not seen_by_people(logs)


def test_a_missing_linux_build_stops_before_the_mac_build(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, linux_run="")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "No Linux build ran" in result.stdout
    assert not logs["npm"].exists()


def test_a_failed_linux_build_never_publishes(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, linux="failure")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "The Linux build failed" in result.stdout
    assert not seen_by_people(logs)


def test_a_run_that_hangs_starts_again_by_itself(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, linux="going stuck cancelled going success", intel="stuck cancelled success")

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    calls = gh_calls(logs)
    for number in (43, 44):
        assert [c.split(" --")[0] for c in calls if c.startswith((f"run cancel {number}", f"run rerun {number}"))] == [f"run cancel {number}", f"run rerun {number}"]
    assert not any(c.startswith(("run cancel 42", "run rerun 42")) for c in calls)
    assert any(c.startswith(f"release edit {TAG} ") for c in calls)


def test_a_run_that_keeps_hanging_starts_again_twice_and_then_stops_the_release(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, linux="stuck cancelled stuck cancelled stuck cancelled")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "The Linux build failed" in result.stdout
    assert sum(c.startswith("run rerun 43") for c in gh_calls(logs)) == 2
    assert not seen_by_people(logs)


def test_a_run_that_gets_no_machine_is_named(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, linux="waiting " * 32 + "going success", intel="waiting " * 5 + "success")

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    assert result.stdout.count("Waiting for one of GitHub's machines") == 1
    assert "stop this script first" in result.stdout


def test_draft_release_is_resumed(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, release="draft")

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    assert "Resuming the draft" in result.stdout
    calls = gh_calls(logs)
    assert not any(c.startswith(f"release create {TAG} ") for c in calls)
    assert any(c.startswith(f"release upload {TAG} ") and "--clobber" in c for c in calls)


def test_published_version_skips_rebuild(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, feed=json.dumps({"version": VERSION}), release="published")

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    assert "already live" in result.stdout
    assert not logs["npm"].exists()
    assert not any(c.startswith("release upload") for c in gh_calls(logs))


def test_published_release_the_feed_missed_finishes_the_feed_without_rebuilding(tmp_path):
    desktop, env, logs = release_fixture(
        tmp_path, feed=json.dumps({"version": "0.26.0"}), release="published"
    )

    result = run(desktop, env | {"NURB_FINISH_FEED": VERSION})

    assert result.returncode == 0, result.stdout + result.stderr
    assert "Finishing the feed" in result.stdout
    assert not logs["npm"].exists()
    assert not any(call.startswith(f"release upload {TAG}") for call in gh_calls(logs))
    feed = json.loads((tmp_path / "uploaded-latest.json").read_text(encoding="utf-8"))
    assert feed["version"] == VERSION
    assert feed["platforms"]["darwin-aarch64"]["signature"] == "signature-aarch64"
    assert feed["platforms"]["darwin-x86_64"]["url"].endswith(f"/download/{TAG}/nurb-x86_64.app.tar.gz")
    assert feed["platforms"]["windows-x86_64"]["signature"] == "signature-windows"


def test_a_published_version_goes_back_in_the_feed_only_when_a_person_says_so(tmp_path):
    # 1.43.0 was paused by pointing the feed back, and this script would have undone that.
    desktop, env, logs = release_fixture(
        tmp_path, feed=json.dumps({"version": "0.26.0"}), release="published"
    )

    for said in ({}, {"NURB_FINISH_FEED": "0.25.0"}):
        result = run(desktop, env | said)

        assert result.returncode == 1
        assert f"NURB_FINISH_FEED={VERSION}" in result.stdout and "paused" in result.stdout
        assert not logs["npm"].exists()
        assert not (tmp_path / "uploaded-latest.json").exists()


def test_published_release_without_its_files_is_never_uploaded_twice(tmp_path):
    desktop, env, logs = release_fixture(
        tmp_path, feed=json.dumps({"version": "0.26.0"}), release="published", assets="missing"
    )

    result = run(desktop, env)

    assert result.returncode == 1
    assert "Refusing to upload twice" in result.stdout
    assert not logs["npm"].exists()
    assert not (tmp_path / "uploaded-latest.json").exists()


def test_dirty_or_unmerged_checkout_is_never_released(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)

    result = run(desktop, env | {"GIT_DIRTY": "1"})

    assert result.returncode == 1
    assert "clean checkout of origin/main" in result.stdout
    assert not logs["npm"].exists()


def test_a_release_goes_on_from_its_own_commit_when_main_has_moved(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)
    env["GIT_MAIN"] = "beef"

    assert "NURB_RELEASE_COMMIT" in run(desktop, env).stdout
    assert not logs["npm"].exists()

    result = run(desktop, env | {"NURB_RELEASE_COMMIT": "c0ffee"})

    assert result.returncode == 0, result.stdout + result.stderr
    assert f"tag -a {TAG} -m nurb {VERSION} c0ffee" in logs["git"].read_text(encoding="utf-8")
    assert any(c.startswith(f"release create {TAG} ") and "--target c0ffee " in c for c in gh_calls(logs))
    assert not any("beef" in c for c in gh_calls(logs))


def test_a_checkout_that_moves_during_the_build_is_never_released(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)

    result = run(desktop, env | {"GIT_HEAD_LATER": "beef"})

    assert result.returncode == 1
    assert "NURB_RELEASE_COMMIT=c0ffee" in result.stdout
    assert not seen_by_people(logs) and "tag -a" not in logs["git"].read_text(encoding="utf-8")


def test_only_compiling_takes_a_place_in_the_queue(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)
    queued = tmp_path / "queued"
    write_executable(tmp_path / "queue", 'echo "$*" >> "$QUEUED"\n[ -z "${QUEUE_FULL:-}" ] || exit 75\nshift 2\nexec "$@"\n')
    env |= {"NURB_QUEUE": str(tmp_path / "queue"), "QUEUED": str(queued)}

    # A queue that gives up ends the release with its own number.
    assert run(desktop, env | {"QUEUE_FULL": "1"}).returncode == 75
    assert not logs["npm"].exists()
    queued.unlink()

    result = run(desktop, env)

    assert result.returncode == 0, result.stdout + result.stderr
    page, *builds = queued.read_text(encoding="utf-8").splitlines()
    assert "packages/workbench" in page
    assert builds == [f"--kind release npm run tauri build -- --no-bundle --target {arch}-apple-darwin" for arch in ("aarch64", "x86_64")]
    # Tauri waits for Apple in here.
    assert logs["npm"].read_text(encoding="utf-8").count("tauri bundle -- --target") == 2


def test_older_version_cannot_replace_current_feed(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, feed=json.dumps({"version": "1.0.0"}), release="draft")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "refusing to roll the feed back" in result.stdout
    assert not logs["npm"].exists()


def test_feed_read_error_aborts_instead_of_looking_unpublished(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, feed="__ERROR__")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "Cannot read the current desktop-latest/latest.json release state" in result.stderr
    assert not logs["npm"].exists()


def test_invalid_feed_aborts_instead_of_looking_unpublished(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, feed="not-json")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "not a readable release feed" in result.stderr
    assert not logs["npm"].exists()


def test_published_version_with_incomplete_artifacts_is_never_replaced(tmp_path):
    desktop, env, logs = release_fixture(
        tmp_path, feed=json.dumps({"version": VERSION}), release="published", assets="missing"
    )

    result = run(desktop, env)

    assert result.returncode == 1
    assert "immutable artifact set is incomplete or unreadable" in result.stdout
    assert not logs["npm"].exists()
    assert not any(c.startswith("release upload") for c in gh_calls(logs))


def test_feed_change_during_build_aborts_before_upload(tmp_path):
    newer = json.dumps({"version": "1.0.0-alpha.2"})
    desktop, env, logs = release_fixture(tmp_path, feed="", feed_after=newer)

    result = run(desktop, env)

    assert result.returncode == 1
    assert "published feed changed" in result.stdout
    assert logs["npm"].read_text(encoding="utf-8").count("tauri build") == 2
    assert not seen_by_people(logs)


def test_concurrent_release_is_rejected(tmp_path):
    desktop, env, logs = release_fixture(tmp_path)
    env["RELEASE_LOCKED"] = "1"

    result = run(desktop, env)

    assert result.returncode == 1
    assert "Another release is already running" in result.stdout
    assert not logs["npm"].exists()


def test_missing_write_access_stops_before_the_build(tmp_path):
    desktop, env, logs = release_fixture(tmp_path, permission="READ")

    result = run(desktop, env)

    assert result.returncode == 1
    assert "gh cannot write to Shpigford/nurb" in result.stdout
    assert not logs["npm"].exists()


def test_installed_apps_poll_the_feed_the_script_writes():
    """The updater endpoint and the release the script uploads latest.json to
    are one URL spelled in two files, so they must not drift apart."""
    root = pathlib.Path(__file__).parents[2]
    conf = json.loads((root / "desktop" / "src-tauri" / "tauri.conf.json").read_text(encoding="utf-8"))
    script = (root / "desktop" / "scripts" / "release.sh").read_text(encoding="utf-8")
    assert conf["plugins"]["updater"]["endpoints"] == [FEED_URL]
    assert 'REPO="Shpigford/nurb"' in script
    assert 'gh release upload desktop-latest "$1/latest.json"' in script


@pytest.mark.parametrize("platform", ["linux", "windows"])
def test_no_platform_config_drops_the_update_feed(platform):
    """Tauri merges tauri.<platform>.conf.json over tauri.conf.json, so an
    updater block there replaces the feed for that platform (issue #642)."""
    root = pathlib.Path(__file__).parents[2]
    conf = json.loads((root / "desktop" / "src-tauri" / f"tauri.{platform}.conf.json").read_text(encoding="utf-8"))
    assert "updater" not in conf.get("plugins", {})
