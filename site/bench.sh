#!/bin/sh
# Existing links to this helper still work. Running it without arguments never
# spends provider quota, changes a checkout or publishes a result.
set -eu

if [ "$#" -eq 0 ]; then
  cat <<'MSG'
Open Benchmarks in the nurb desktop library. Pick Standard for 15 parts or Advanced for three harder designs.
Your provider may charge for the run. Use History to review and share a result.

For terminal use, pass the bench command arguments to this script.
  curl -fsSL https://nurb.app/bench.sh | sh -s -- list standard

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
