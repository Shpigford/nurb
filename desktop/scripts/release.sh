#!/bin/bash
set -euo pipefail

# Releases the desktop app: signed, notarized, stapled, uploaded, updatable.
#
# The engine and the app share one version and one release. A test enforces
# that tauri.conf.json agrees with pyproject.toml, so the DMG a user downloads
# and the wheel it provisions always carry the same number. Run this after the
# version bump is merged; it tags the commit it built from.
#
# That one commit is pinned as it starts, so main can move on while this runs. When
# main has moved before a rerun, NURB_RELEASE_COMMIT=<commit> says which one it was.
#
# On a computer with a queue (scripts/queue.sh), only compiling takes a place in it. Run this
# script itself outside the queue: it waits for Apple, for GitHub and perhaps for a
# person, and everybody else's builds would wait with it.
#
# Credentials come from desktop/.env (see .env.example): a Developer ID
# certificate in the login keychain, an App Store Connect API key for
# notarization, the updater signing key from `tauri signer generate`, and the
# Sentry DSN for crash reports.
# GitHub access comes from `gh auth login`.
#
# What lands where: the vX.Y.Z release carries the DMGs, the updater
# archives, the Windows installer and the Linux AppImage and .deb; the rolling
# prerelease desktop-latest carries only latest.json,
# which installed apps poll. The updater endpoint pins that rolling tag
# rather than /releases/latest, so the feed moves only when this script says.
# The release stays a draft until every file is on it, so the site's
# /releases/latest/download links never point at a release without its DMGs.
#
# A Mac cannot build the Windows installer, so CI builds it (and signs it for
# SmartScreen, see .github/workflows/windows.yml) on the push of this commit, as long as
# its version isn't released, or by hand.
# This script waits for that run, downloads the installer and signs it with the
# updater key, which stays on this Mac: the installer is also the update.
# Linux is the same: .github/workflows/linux.yml builds the AppImage and .deb on
# Ubuntu 22.04, and the AppImage, signed here, is the Linux update. A .deb cannot
# replace itself, so it carries no signature.
# The Intel app is tried out on GitHub's Intel Mac (.github/workflows/intel-app.yml), from the
# draft release, before anything is published.

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DESKTOP="$SCRIPT_DIR/.."
QUEUE="$SCRIPT_DIR/../../scripts/queue.sh"
cd "$DESKTOP"

if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

APPLE_SIGNING_IDENTITY="${APPLE_SIGNING_IDENTITY:?Set APPLE_SIGNING_IDENTITY in desktop/.env}"
APPLE_API_KEY="${APPLE_API_KEY:?Set APPLE_API_KEY (the key id) in desktop/.env}"
APPLE_API_ISSUER="${APPLE_API_ISSUER:?Set APPLE_API_ISSUER in desktop/.env}"
APPLE_API_KEY_PATH="${APPLE_API_KEY_PATH:?Set APPLE_API_KEY_PATH in desktop/.env}"
APPLE_API_KEY_PATH="${APPLE_API_KEY_PATH/#\~/$HOME}"
TAURI_SIGNING_PRIVATE_KEY="${TAURI_SIGNING_PRIVATE_KEY:?Set TAURI_SIGNING_PRIVATE_KEY (path to the updater key) in desktop/.env}"
TAURI_SIGNING_PRIVATE_KEY="${TAURI_SIGNING_PRIVATE_KEY/#\~/$HOME}"
# Compiled into the shipped app for crash reports. Builds without it send nothing.
NURB_SENTRY_DSN="${NURB_SENTRY_DSN:?Set NURB_SENTRY_DSN in desktop/.env}"
export APPLE_SIGNING_IDENTITY APPLE_API_KEY APPLE_API_ISSUER APPLE_API_KEY_PATH TAURI_SIGNING_PRIVATE_KEY NURB_SENTRY_DSN
# A shipped app must carry Satoshi, so the build fails rather than falling back.
export NURB_REQUIRE_FONTS=1

REPO="Shpigford/nurb"
command -v gh >/dev/null || { echo "❌ The gh CLI uploads to GitHub Releases. brew install gh"; exit 1; }
command -v shlock >/dev/null || { echo "❌ shlock is required to serialize releases on this Mac."; exit 1; }
# Prove the login and the write access now, not after a twenty-minute build.
case "$(gh repo view "$REPO" --json viewerPermission -q .viewerPermission 2>/dev/null)" in
  ADMIN|MAINTAIN|WRITE) ;;
  *) echo "❌ gh cannot write to $REPO. Run gh auth login with an account that can."; exit 1 ;;
esac

# Signing only runs on this Mac, so one machine-local lock closes the long
# build/notarization race between two workspaces releasing at once.
# shlock removes a stale lock whose PID is no longer alive.
RELEASE_LOCK="${TMPDIR:-/tmp}/nurb-release.lock"
if ! shlock -p "$$" -f "$RELEASE_LOCK"; then
  echo "❌ Another release is already running."
  exit 1
fi
ARTIFACTS=""
cleanup() {
  # Only what still runs: the number of one that ended long ago may be somebody else's process by now.
  local running
  running=$(jobs -pr)
  [ -z "$running" ] || kill $running 2>/dev/null || true
  [ -z "$ARTIFACTS" ] || rm -rf "$ARTIFACTS"
  rm -f "$RELEASE_LOCK"
}
trap cleanup EXIT

VERSION=$(python3 -c "import json; print(json.load(open('src-tauri/tauri.conf.json'))['version'])")
PYVERSION=$(sed -n 's/^version = "\(.*\)"/\1/p' ../engine/pyproject.toml | head -1)
EXPECTED_VERSION=$(python3 - "$PYVERSION" <<'PY'
import re
import sys

match = re.fullmatch(r"(\d+\.\d+\.\d+)(?:(a|b|rc)(\d+))?", sys.argv[1])
if not match:
    raise SystemExit(f"unsupported PEP 440 release version: {sys.argv[1]}")
release, kind, number = match.groups()
if kind:
    label = {"a": "alpha", "b": "beta", "rc": "rc"}[kind]
    release = f"{release}-{label}.{number}"
print(release)
PY
)
TAG="v$PYVERSION"
WINDOWS=nurb-windows-x64-setup.exe
RUNTIME=nurb-windows-x64-runtime.zip
APPIMAGE=nurb-linux-x86_64.AppImage
DEB=nurb-linux-amd64.deb
FILES=(nurb.dmg nurb-intel.dmg nurb-aarch64.app.tar.gz nurb-aarch64.app.tar.gz.sig nurb-x86_64.app.tar.gz nurb-x86_64.app.tar.gz.sig "$WINDOWS" "$WINDOWS.sig" "$RUNTIME" "$APPIMAGE" "$APPIMAGE.sig" "$DEB")

# The build reads the working tree, so it must be the pinned commit, and that one must be on main.
git fetch -q origin main
COMMIT="$(git rev-parse --verify "${NURB_RELEASE_COMMIT:-origin/main}^{commit}")"
pinned() { [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" = "$COMMIT" ]; }
if ! pinned || ! git merge-base --is-ancestor "$COMMIT" origin/main; then
  echo "❌ Release from a clean checkout of origin/main; this one is dirty or on another commit."
  echo "   To go on with a release that main has moved past, check its commit out and set NURB_RELEASE_COMMIT to it."
  exit 1
fi
# Somebody can pull or edit in this checkout while the release waits for its turn or for Apple.
still_pinned() {
  pinned && return 0
  echo "❌ This checkout is no longer at $COMMIT, or has changes. Nothing was published."
  echo "   Put it back and run: NURB_RELEASE_COMMIT=$COMMIT scripts/release.sh"
  exit 1
}

if [ "$VERSION" != "$EXPECTED_VERSION" ]; then
  echo "❌ tauri.conf.json says $VERSION but pyproject.toml says $PYVERSION ($EXPECTED_VERSION in SemVer)."
  echo "   The engine and the app release as one version; bump both."
  exit 1
fi

published_version() {
  local feed_file out version
  feed_file="$(mktemp)"

  if ! out=$(gh release download desktop-latest --repo "$REPO" --pattern latest.json \
    --output "$feed_file" --clobber 2>&1); then
    rm -f "$feed_file"
    # No feed release, or a feed release without the file, is a first release.
    # Any other failure means the read failed: never mistake an unknown
    # current release for an empty one.
    case "$out" in
      *"release not found"*|*"no assets match"*) return 0 ;;
    esac
    echo "❌ Cannot read the current desktop-latest/latest.json release state." >&2
    return 1
  fi
  if ! version=$(python3 -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' "$feed_file" 2>/dev/null); then
    rm -f "$feed_file"
    echo "❌ The published latest.json is not a readable release feed." >&2
    return 1
  fi
  rm -f "$feed_file"
  printf '%s\n' "$version"
}

# Prints missing, draft or published for the vX.Y.Z release.
release_state() {
  local out
  if out=$(gh release view "$TAG" --repo "$REPO" --json isDraft -q .isDraft 2>&1); then
    [ "$out" = true ] && echo draft || echo published
    return 0
  fi
  case "$out" in
    *"release not found"*) echo missing; return 0 ;;
  esac
  echo "❌ Cannot read the $TAG release." >&2
  return 1
}

# Waits for a run on GitHub and says whether it passed. GitHub's machines hang now and then, and then nobody has to look: a run
# with a step that takes over 15 minutes (the slowest needs 11) is cancelled, and a cancelled one starts again, twice at most.
finished() {
  local run=$1 again=0 waited=0 state
  while true; do
    state=$(gh run view "$run" --repo "$REPO" --json status,conclusion,jobs -q 'if .status == "completed" then .conclusion
      elif any(.jobs[].steps[]?; .status == "in_progress" and now - (.startedAt | fromdate) > 900) then "stuck"
      elif any(.jobs[]; .status == "in_progress") then "going" else "waiting" end' 2>/dev/null) || state=going
    [ "$state" = waiting ] && waited=$((waited + 1)) || waited=0
    [ "$waited" != 30 ] || echo "⏳ Waiting for one of GitHub's machines for 15 minutes: https://github.com/$REPO/actions/runs/$run"
    case "$state" in
      success) return 0 ;;
      going | waiting) ;;
      stuck)
        echo "⏱  A step stands still, so this run is cancelled: https://github.com/$REPO/actions/runs/$run"
        gh run cancel "$run" --repo "$REPO" >/dev/null 2>&1 || true ;;
      cancelled)
        [ "$again" -lt 2 ] || return 1
        again=$((again + 1))
        echo "↻ Starting it again: https://github.com/$REPO/actions/runs/$run"
        gh run rerun "$run" --repo "$REPO" >/dev/null 2>&1 || true ;;
      *) return 1 ;;
    esac
    sleep 30
  done
}

artifacts_complete() {
  local assets file
  assets=$(gh release view "$TAG" --repo "$REPO" --json assets -q '.assets[].name') || return 1
  for file in "${FILES[@]}"; do
    grep -qx "$file" <<<"$assets" || return 1
  done
}

# The feed for $TAG, from the directory holding both updater signatures.
write_feed() {
cat > "$1/latest.json" << JSON
{
  "version": "$VERSION",
  "notes": "nurb $VERSION. What changed: https://nurb.app/changelog",
  "pub_date": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "platforms": {
    "darwin-aarch64": {
      "signature": "$(cat "$1/nurb-aarch64.app.tar.gz.sig")",
      "url": "https://github.com/$REPO/releases/download/$TAG/nurb-aarch64.app.tar.gz"
    },
    "darwin-x86_64": {
      "signature": "$(cat "$1/nurb-x86_64.app.tar.gz.sig")",
      "url": "https://github.com/$REPO/releases/download/$TAG/nurb-x86_64.app.tar.gz"
    },
    "windows-x86_64": {
      "signature": "$(cat "$1/$WINDOWS.sig")",
      "url": "https://github.com/$REPO/releases/download/$TAG/$WINDOWS"
    },
    "linux-x86_64": {
      "signature": "$(cat "$1/$APPIMAGE.sig")",
      "url": "https://github.com/$REPO/releases/download/$TAG/$APPIMAGE"
    }
  }
}
JSON
python3 -c "import json, sys; json.load(open(sys.argv[1]))" "$1/latest.json"
}

upload_feed() {
  if ! gh release view desktop-latest --repo "$REPO" >/dev/null 2>&1; then
    gh release create desktop-latest --repo "$REPO" --prerelease \
      --title "nurb desktop update feed" \
      --notes "Machine-read by installed copies of the nurb desktop app. Download the real thing from the newest release."
  fi
  gh release upload desktop-latest "$1/latest.json" --repo "$REPO" --clobber
}

publish_tag() {
  if git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then
    if [ "$(git rev-list -n 1 "$TAG")" != "$COMMIT" ]; then
      echo "❌ $TAG points at a different commit; refusing to move a release tag."
      exit 1
    fi
  else
    echo "🏷  Tagging $TAG..."
    git tag -a "$TAG" -m "nurb $VERSION" "$COMMIT"
  fi
  git push origin "refs/tags/$TAG"
}

PUBLISHED_VERSION="$(published_version)"
if [ "$PUBLISHED_VERSION" = "$VERSION" ]; then
  if ! artifacts_complete; then
    echo "❌ nurb $VERSION is already published, but its immutable artifact set is incomplete or unreadable."
    echo "   Refusing to replace files under the live version."
    exit 1
  fi
  echo "✅ nurb $VERSION is already live. Nothing to do."
  exit 0
fi

if [ -n "$PUBLISHED_VERSION" ]; then
  ORDER=$(python3 - "$VERSION" "$PUBLISHED_VERSION" <<'PY'
import re
import sys

def order(version):
    match = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?", version)
    if not match:
        raise SystemExit(f"unsupported SemVer release version: {version}")
    major, minor, patch, kind, number = match.groups()
    prerelease = {"alpha": 0, "beta": 1, "rc": 2, None: 3}[kind]
    return (int(major), int(minor), int(patch), prerelease, int(number or 0))

print((order(sys.argv[1]) > order(sys.argv[2])) - (order(sys.argv[1]) < order(sys.argv[2])))
PY
  )
  if [ "$ORDER" -lt 0 ]; then
    echo "❌ $PUBLISHED_VERSION is already live; refusing to roll the feed back to $VERSION."
    exit 1
  fi
fi

RELEASE_STATE="$(release_state)"
if [ "$RELEASE_STATE" = published ]; then
  # A run that died between publishing the release and moving the feed. The
  # files are final, so finish the feed from the published signatures rather
  # than building and uploading again.
  if ! artifacts_complete; then
    echo "❌ $TAG is published without its full artifact set. Refusing to upload twice."
    exit 1
  fi
  # From here a release somebody paused looks the same as one that was cut short, and
  # putting a paused one back would hand a broken app to everyone. So a person says which.
  if [ "${NURB_FINISH_FEED:-}" != "$VERSION" ]; then
    echo "❌ $TAG is published, but the feed offers ${PUBLISHED_VERSION:-nothing}."
    echo "   If $VERSION was paused on purpose, stop here and release a newer version instead."
    echo "   If an earlier run died before it moved the feed, run: NURB_FINISH_FEED=$VERSION scripts/release.sh"
    exit 1
  fi
  echo "↻ $TAG is published but the feed does not offer it. Finishing the feed."
  ARTIFACTS="$(mktemp -d)"
  gh release download "$TAG" --repo "$REPO" --pattern '*.sig' --dir "$ARTIFACTS"
  write_feed "$ARTIFACTS"
  upload_feed "$ARTIFACTS"
  echo "✅ Feed: https://github.com/$REPO/releases/download/desktop-latest/latest.json"
  exit 0
fi
if [ "$RELEASE_STATE" = draft ]; then
  echo "↻ Resuming the draft $TAG release."
fi

echo "📌 Releasing $COMMIT, wherever main goes from here."
# Found now, so a missing Windows or Linux build stops the release before the long Mac one.
WINDOWS_RUN=$(gh run list --repo "$REPO" --workflow windows.yml --commit "$COMMIT" \
  --json databaseId,event -q '[.[] | select(.event != "pull_request")][0].databaseId // empty')
if [ -z "$WINDOWS_RUN" ]; then
  echo "❌ No Windows build ran for $COMMIT. Start one with: gh workflow run windows.yml --ref main"
  exit 1
fi
LINUX_RUN=$(gh run list --repo "$REPO" --workflow linux.yml --commit "$COMMIT" \
  --json databaseId,event -q '[.[] | select(.event != "pull_request")][0].databaseId // empty')
if [ -z "$LINUX_RUN" ]; then
  echo "❌ No Linux build ran for $COMMIT. Start one with: gh workflow run linux.yml --ref main"
  exit 1
fi
# Watched from here on, so one that hangs has started again long before the Mac build is done.
finished "$WINDOWS_RUN" & WINDOWS_DONE=$!
finished "$LINUX_RUN" & LINUX_DONE=$!
echo "👀 Watching the Windows and Linux builds. To stop a release, stop this script first, because it starts a cancelled run again."

echo "🔨 Building nurb desktop v$VERSION for Apple silicon and Intel (signed + notarized)..."
ARTIFACTS="$(mktemp -d)"

# Git ignores the built page the engine serves in a browser, so the one in this checkout is
# from whenever somebody last built it, and the wheel takes it as it is. The Windows and Linux
# builds make their own.
(cd .. && "$QUEUE" release sh -c 'npm ci && npm run build --workspace packages/workbench')

for target in aarch64-apple-darwin x86_64-apple-darwin; do
  arch="${target%%-*}"
  if [ "$arch" = "aarch64" ]; then
    dmg_arch="aarch64"
    dmg_name="nurb.dmg"
  else
    dmg_arch="x64"
    dmg_name="nurb-intel.dmg"
  fi

  BUNDLE="src-tauri/target/$target/release/bundle"
  APP="$BUNDLE/macos/nurb.app"
  TARGZ="$BUNDLE/macos/nurb.app.tar.gz"
  DMG="$BUNDLE/dmg/nurb_${VERSION}_${dmg_arch}.dmg"
  UPDATE="nurb-${arch}.app.tar.gz"
  # Each build notarizes the app, and the DMG is notarized after it: two trips
  # through Apple's queue per target. A run killed partway leaves a finished
  # build behind, so the stamp records which version and commit produced it
  # and the hashes of the files the build never touches again. A rerun reuses
  # a build only when all of that still matches; anything else rebuilds.
  STAMP="$BUNDLE/release-stamp"
  if [ -d "$APP" ] && [ -f "$DMG" ] && [ "$(head -1 "$STAMP" 2>/dev/null)" = "$VERSION $COMMIT" ] \
    && tail -n +2 "$STAMP" | shasum -a 256 -c --status 2>/dev/null; then
    REUSED=1
    echo "♻️  Reusing the $arch build of $VERSION from an earlier run of this commit."
  else
    REUSED=0
    rm -f "$STAMP"
    # A cross-target build needs its Rust standard library even when the host is
    # Apple silicon. Xcode supplies the macOS SDK and linker for both slices.
    rustup target add "$target"
    still_pinned
    "$QUEUE" release npm run tauri build -- --no-bundle --target "$target"
    # Signs, waits for Apple and packages, all in one command of Tauri's. That takes seconds of
    # work and up to an hour of waiting, so it stays out of the queue.
    npm run tauri bundle -- --target "$target"
    still_pinned
    { echo "$VERSION $COMMIT"; shasum -a 256 "$TARGZ" "$TARGZ.sig"; } > "$STAMP"
  fi

  echo "🔎 Verifying the $arch signing chain..."
  codesign --verify --deep --strict "$APP"
  spctl --assess --type execute "$APP"
  xcrun stapler validate "$APP"

  # The Intel one is tried on an Intel Mac, further down. Here macOS would translate it, and tell
  # whoever uses this Mac that nurb won't open in macOS 28.
  if [ "$arch" = "aarch64" ]; then
    echo "🧩 Making a first part with the $arch app's own engine, as someone with a connected printer..."
    python3 scripts/first_part.py "$APP"
  fi

  # Stapling the DMG of a reused build either finds its ticket already there
  # or fetches the one Apple issued after the earlier run stopped waiting.
  # Only a DMG Apple never accepted goes back into the queue.
  if [ "$REUSED" = 1 ] && xcrun stapler validate "$DMG" >/dev/null 2>&1; then
    echo "✅ The $arch DMG is already notarized and stapled."
  elif [ "$REUSED" = 1 ] && xcrun stapler staple "$DMG" >/dev/null 2>&1; then
    echo "✅ Stapled the $arch DMG with the ticket from an earlier notarization."
  else
    echo "🔏 Notarizing the $arch DMG..."
    xcrun notarytool submit "$DMG" \
      --key "$APPLE_API_KEY_PATH" --key-id "$APPLE_API_KEY" --issuer "$APPLE_API_ISSUER" \
      --wait
    xcrun stapler staple "$DMG"
  fi

  # Tauri names every target's updater archive nurb.app.tar.gz. Give each one
  # a target-specific release name before the second build can overwrite it.
  cp "$TARGZ" "$ARTIFACTS/$UPDATE"
  cp "$TARGZ.sig" "$ARTIFACTS/$UPDATE.sig"
  cp "$DMG" "$ARTIFACTS/$dmg_name"
done

# GitHub's Intel Mac takes the finished DMG from the draft release, which nobody else sees.
RELEASE_STATE="$(release_state)"
if [ "$RELEASE_STATE" = published ]; then
  echo "❌ $TAG was published during the build. Refusing to upload twice."
  exit 1
fi
if [ "$RELEASE_STATE" = missing ]; then
  gh release create "$TAG" --repo "$REPO" --target "$COMMIT" --draft \
    --title "$TAG" --generate-notes --notes "What changed: https://nurb.app/changelog#v$VERSION"
fi
gh release upload "$TAG" "$ARTIFACTS/nurb-intel.dmg" --repo "$REPO" --clobber
INTEL_SHA="$(shasum -a 256 "$ARTIFACTS/nurb-intel.dmg" | cut -d' ' -f1)"
intel_run() {
  gh run list --repo "$REPO" --workflow intel-app.yml --event workflow_dispatch --json databaseId,displayTitle,conclusion \
    -q "[.[] | select(.displayTitle == \"Intel app $INTEL_SHA\" and (.conclusion == \"\" or .conclusion == \"success\"))][0].databaseId // empty"
}
echo "🧩 Making a first part with the Intel app's own engine, on GitHub's Intel Mac..."
# A rerun of this script takes the check that is still going or has passed for this very file.
INTEL_RUN="$(intel_run)"
if [ -z "$INTEL_RUN" ]; then
  gh workflow run intel-app.yml --repo "$REPO" --ref main -f tag="$TAG" -f sha="$INTEL_SHA"
  for _ in $(seq 1 30); do
    sleep 5
    INTEL_RUN="$(intel_run)"
    [ -z "$INTEL_RUN" ] || break
  done
fi
if [ -z "$INTEL_RUN" ]; then
  echo "❌ GitHub did not start the check of the Intel app."
  exit 1
fi

echo "🪟 Fetching the Windows installer from its build..."
if ! wait "$WINDOWS_DONE"; then
  echo "❌ The Windows build failed: https://github.com/$REPO/actions/runs/$WINDOWS_RUN"
  exit 1
fi
gh run download "$WINDOWS_RUN" --repo "$REPO" --name nurb-windows-x64 --dir "$ARTIFACTS/windows"
gh run download "$WINDOWS_RUN" --repo "$REPO" --name nurb-windows-runtime --dir "$ARTIFACTS"
[ -s "$ARTIFACTS/$RUNTIME" ] || { echo "Missing Windows CAD runtime"; exit 1; }
INSTALLERS=("$ARTIFACTS/windows/"*"_${VERSION}_x64-setup.exe")
if [ "${#INSTALLERS[@]}" != 1 ] || [ ! -f "${INSTALLERS[0]}" ]; then
  echo "❌ The Windows build carries no installer for $VERSION."
  exit 1
fi
mv "${INSTALLERS[0]}" "$ARTIFACTS/$WINDOWS"
# `signer sign` reads TAURI_SIGNING_PRIVATE_KEY as the key itself, and here it is a path.
env -u TAURI_SIGNING_PRIVATE_KEY npm run tauri signer sign -- -f "$TAURI_SIGNING_PRIVATE_KEY" "$ARTIFACTS/$WINDOWS"

echo "🐧 Fetching the Linux AppImage and .deb from their build..."
if ! wait "$LINUX_DONE"; then
  echo "❌ The Linux build failed: https://github.com/$REPO/actions/runs/$LINUX_RUN"
  exit 1
fi
gh run download "$LINUX_RUN" --repo "$REPO" --name nurb-linux-x64 --dir "$ARTIFACTS/linux"
# The artifact keeps Tauri's bundle folders: appimage/ and deb/.
APPIMAGES=("$ARTIFACTS/linux/appimage/"*"_${VERSION}_amd64.AppImage")
DEBS=("$ARTIFACTS/linux/deb/"*"_${VERSION}_amd64.deb")
if [ ! -f "${APPIMAGES[0]}" ] || [ ! -f "${DEBS[0]}" ]; then
  echo "❌ The Linux build carries no AppImage or .deb for $VERSION."
  exit 1
fi
mv "${APPIMAGES[0]}" "$ARTIFACTS/$APPIMAGE"
mv "${DEBS[0]}" "$ARTIFACTS/$DEB"
env -u TAURI_SIGNING_PRIVATE_KEY npm run tauri signer sign -- -f "$TAURI_SIGNING_PRIVATE_KEY" "$ARTIFACTS/$APPIMAGE"

echo "🧩 Waiting for the first part from the Intel app..."
if ! finished "$INTEL_RUN"; then
  echo "❌ The Intel app could not make a first part: https://github.com/$REPO/actions/runs/$INTEL_RUN"
  exit 1
fi

echo "📡 Writing latest.json..."
write_feed "$ARTIFACTS"

# The signing build takes long enough for external state to change. The local
# lock serializes this Mac; this second read also refuses a manual/remote
# publication that happened while the build was running.
LATEST_VERSION="$(published_version)"
if [ "$LATEST_VERSION" != "$PUBLISHED_VERSION" ]; then
  echo "❌ The published feed changed from ${PUBLISHED_VERSION:-<none>} to ${LATEST_VERSION:-<none>} during the build."
  echo "   Refusing to overwrite newer release state."
  exit 1
fi
# A failed read stops here: set -e applies to an assignment, not to a test.
RELEASE_STATE="$(release_state)"
if [ "$RELEASE_STATE" = published ]; then
  echo "❌ $TAG was published during the build. Refusing to upload twice."
  exit 1
fi

# The tag records the commit the release came from. A tag left by an earlier
# attempt is pushed again, but never moved.
publish_tag

# Keep nurb.dmg as the established Apple silicon URL. Intel Macs use a named
# companion download because GitHub release redirects cannot select an asset
# from the caller's architecture. --clobber only ever replaces files on the
# unpublished draft, which is how a partial upload resumes.
echo "🚀 Uploading to the $TAG release..."
gh release upload "$TAG" \
  "$ARTIFACTS/nurb.dmg" "$ARTIFACTS/nurb-intel.dmg" \
  "$ARTIFACTS/nurb-aarch64.app.tar.gz" "$ARTIFACTS/nurb-aarch64.app.tar.gz.sig" \
  "$ARTIFACTS/nurb-x86_64.app.tar.gz" "$ARTIFACTS/nurb-x86_64.app.tar.gz.sig" \
  "$ARTIFACTS/$WINDOWS" "$ARTIFACTS/$WINDOWS.sig" "$ARTIFACTS/$RUNTIME" \
  "$ARTIFACTS/$APPIMAGE" "$ARTIFACTS/$APPIMAGE.sig" "$ARTIFACTS/$DEB" \
  --repo "$REPO" --clobber
gh release edit "$TAG" --repo "$REPO" --draft=false --latest

echo "📡 Updating the desktop-latest feed..."
upload_feed "$ARTIFACTS"

echo "✅ Done! Release: https://github.com/$REPO/releases/tag/$TAG"
echo "   Apple silicon: https://github.com/$REPO/releases/latest/download/nurb.dmg"
echo "   Intel: https://github.com/$REPO/releases/latest/download/nurb-intel.dmg"
echo "   Windows: https://github.com/$REPO/releases/latest/download/$WINDOWS"
echo "   Linux: https://github.com/$REPO/releases/latest/download/$APPIMAGE and $DEB"
echo "   Feed: https://github.com/$REPO/releases/download/desktop-latest/latest.json"
echo "   Last step: run /changelog to write the site entry for $TAG."
