#!/bin/sh
# The engine and the built page: `npm run dev`. With `-- --own-settings` it uses your own settings, printers and accounts.
set -eu
cd "$(dirname "$0")/../engine"
own=
for option in "$@"; do
  case "$option" in
    --own-settings) own=1 ;;
    *) echo "npm run dev: unknown option $option. It takes --own-settings, and NURB_PORT sets the port." >&2; exit 2 ;;
  esac
done
root="$(cd .. && pwd)"
scratch="$root/.nurb-dev"
if [ -n "${CONDUCTOR_PORT:-}" ]; then
  scratch="$root/.context/tmp/dev"
fi
mkdir -p "$scratch/empty-applications"
. "$root/scripts/scratch.sh"
export NURB_SLICER_APPLICATIONS="${NURB_SLICER_APPLICATIONS:-$scratch/empty-applications}"
port="${NURB_PORT:-${CONDUCTOR_PORT:-}}"
if [ -n "$port" ]; then
  set -- --port "$port"
else
  set --
fi
exec uv run python -m nurb.serve "$@"
