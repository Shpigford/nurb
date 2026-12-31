#!/bin/sh
# Rebuilds the debug bundle from this checkout and relaunches it, replacing the
# instance a previous run started. The app gets a scratch library, home folder and
# settings, so it never touches an installed release, your printers or your accounts.
#
#   dev.sh             build it all and launch
#   dev.sh --no-build  launch what is there
#   dev.sh --page      after a change to the page only: build that, and the app that is running shows it
#   --own-settings     with any of them: your own settings, printers and signed-in AIs, but still a scratch library
set -eu

own=
what=
for arg in "$@"; do
  case "$arg" in
    --own-settings) own=1 ;;
    --no-build|--page) what="$arg" ;;
    *) echo "dev: no such option: $arg" >&2; exit 2 ;;
  esac
done

here="$(cd "$(dirname "$0")" && pwd)"
desktop="$(cd "$here/.." && pwd)"
app="$desktop/src-tauri/target/debug/bundle/macos/nurb.app"
bin="$app/Contents/MacOS/nurb"
home="${NURB_DESKTOP_DATA:-$HOME/.nurb-dev}"
case "$home" in /*) ;; *) home="$PWD/$home" ;; esac
if [ -n "${CONDUCTOR_PORT:-}" ]; then
  [ -n "${NURB_DESKTOP_DATA:-}" ] || home="$(dirname "$desktop")/.context/tmp/dev/desktop"
  # Its own, so what is sent to this app never reaches another workspace's.
  export NURB_TEST_HOOK_PORT="${NURB_TEST_HOOK_PORT:-$((CONDUCTOR_PORT + 9))}"
fi
log="$home/app.log"
hook="${NURB_TEST_HOOK_PORT:-7399}"

# The process that the last run wrote down, when it is still this bundle's.
running() {
  pid="$(cat "$home/app.pid" 2>/dev/null)" && [ "$(ps -ww -o command= -p "$pid" 2>/dev/null)" = "$bin" ]
}

if [ "$what" = "--page" ]; then
  running || { echo "dev: this checkout's app isn't running, start it with dev.sh" >&2; exit 1; }
  if [ -n "$(find "$desktop/../packages/ui/src" "$desktop/../packages/ui/tokens.css" -newer "$desktop/../packages/ui/dist/index.js" | head -1)" ]; then
    (cd "$desktop/.." && npm run build -w packages/ui)
  fi
  (cd "$desktop" && npx vite build)
  printf 'eval:location.reload()' | nc 127.0.0.1 "$hook"
  echo "dev: the app shows the new page"
  exit 0
fi

if [ "$what" != "--no-build" ]; then
  . "$desktop/../scripts/dev-env.sh"
  # Debug bundles only need the host sidecar.
  export NURB_BUILD_TARGET="$(rustc -vV | sed -n 's/^host: //p')"
  (cd "$desktop" && ../scripts/queue.sh build npm run tauri -- build --debug --bundles app)
fi
[ -x "$bin" ] || { echo "dev: no bundle at $app" >&2; exit 1; }

if running; then
  kill "$pid"
  while running; do sleep 0.2; done
fi

mkdir -p "$home/empty-applications"
export NURB_SLICER_APPLICATIONS="${NURB_SLICER_APPLICATIONS:-$home/empty-applications}"
export NURB_PAGE="${NURB_PAGE:-$desktop/dist}"
echo "dev: launching $app"
echo "dev: data home $home, log $log, test hook on port $hook"
echo $$ > "$home/app.pid"
scratch="$home"
NURB_HOME="$home/home"
. "$desktop/../scripts/scratch.sh"
exec env NURB_DESKTOP_DATA="$home" "$bin" >> "$log" 2>&1
