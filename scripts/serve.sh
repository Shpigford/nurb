#!/bin/sh
set -eu
cd "$(dirname "$0")/../engine"
scratch="$PWD/../.nurb-dev"
if [ -n "${CONDUCTOR_PORT:-}" ]; then
  scratch="$PWD/../.context/tmp/dev"
fi
mkdir -p "$scratch/empty-applications"
export NURB_HOME="${NURB_HOME:-$scratch/home}"
export NURB_SLICER_APPLICATIONS="${NURB_SLICER_APPLICATIONS:-$scratch/empty-applications}"
port="${NURB_PORT:-${CONDUCTOR_PORT:-}}"
if [ -n "$port" ]; then
  set -- --port "$port"
else
  set --
fi
exec uv run python -m nurb.serve "$@"
