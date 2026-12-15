#!/bin/sh
# Existing links to this helper still work. Running it without arguments never
# spends provider quota, changes a checkout or publishes a result.
set -eu

if [ "$#" -eq 0 ]; then
  cat <<'MSG'
Open Benchmarks in the desktop toolbar. Choose a time and turn limit, then press Run.
Your provider may charge for the run. Finished parts automatically join the community leaderboard.

For terminal use, pass the bench command arguments to this script.
  curl -fsSL https://nurb.app/bench.sh | sh -s -- list

Download nurb and see the leaderboard at https://nurb.app/benchmarks
MSG
  exit 0
fi

if [ -n "${NURB_BIN:-}" ]; then
  exec "$NURB_BIN" bench "$@"
fi
if [ -x /Applications/nurb.app/Contents/MacOS/nurb ]; then
  exec /Applications/nurb.app/Contents/MacOS/nurb bench "$@"
fi
if command -v nurb >/dev/null 2>&1; then
  exec nurb bench "$@"
fi
echo "Install nurb from https://nurb.app or point NURB_BIN at the desktop executable." >&2
exit 2
