#!/bin/sh
# Rebuilds the debug bundle from this checkout and relaunches it, replacing the
# instance a previous run started. The app keeps its own data home so it never
# touches an installed release. Pass --no-build to relaunch what is there.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
desktop="$(cd "$here/.." && pwd)"
app="$desktop/src-tauri/target/debug/bundle/macos/nurb.app"
bin="$app/Contents/MacOS/nurb"
home="${NURB_DESKTOP_DATA:-$HOME/.nurb-dev}"
if [ -n "${CONDUCTOR_PORT:-}" ] && [ -z "${NURB_DESKTOP_DATA:-}" ]; then
  home="$desktop/../.context/tmp/dev/desktop"
fi
log="$home/app.log"

if [ "${1:-}" != "--no-build" ]; then
  . "$desktop/../scripts/dev-env.sh"
  # Debug bundles only need the host sidecar and never ship an updater.
  export NURB_BUILD_TARGET="$(rustc -vV | sed -n 's/^host: //p')"
  (cd "$desktop" && npx tauri build --debug --bundles app --config '{"bundle":{"createUpdaterArtifacts":false}}')
fi
[ -x "$bin" ] || { echo "dev: no bundle at $app" >&2; exit 1; }

# Only the instance from this bundle path; an installed nurb.app stays up.
pkill -f "^$bin" 2>/dev/null && sleep 1 || true

mkdir -p "$home/empty-applications"
export NURB_SLICER_APPLICATIONS="${NURB_SLICER_APPLICATIONS:-$home/empty-applications}"
echo "dev: launching $app"
echo "dev: data home $home, log $log"
exec env NURB_DESKTOP_DATA="$home" "$bin" >> "$log" 2>&1
