#!/bin/sh
# Keep the heavy stages serial across workspaces.
set -eu
cd "$(dirname "$0")/.."
if [ "$1" != fast ] && [ -z "${NURB_QUEUED:-}" ]; then
  exec scripts/queue.sh test -m 60 sh scripts/check.sh "$@"
fi

. ./scripts/dev-env.sh
unset NURB_TEST_SHARD

frontend_tests() {
  area=$1
  shift
  if [ "$area" = desktop ]; then
    if [ "$#" = 0 ] && [ -z "${NURB_WORKERS:-}" ]; then
      npm test -w desktop
      return
    fi
    (
      cd desktop
      if [ "$#" = 0 ]; then set -- tests/*.test.ts; fi
      node --test ${NURB_WORKERS:+--test-concurrency="$NURB_WORKERS"} "$@"
    )
  else
    if [ -n "${NURB_WORKERS:-}" ]; then
      set -- --pool=threads --minWorkers=1 --maxWorkers="$NURB_WORKERS" "$@"
    fi
    npm test -w "$area" -- "$@"
  fi
}

if [ "$1" = fast ]; then
  if [ "$#" = 1 ]; then set -- fast desktop; fi
  case "$2" in
    ui|workbench|desktop)
      area="$2"
      if [ "$area" != desktop ]; then area="packages/$area"; fi
      shift 2
      npm run typecheck -w "$area"
      frontend_tests "$area" "$@"
      ;;
    engine)
      shift 2
      cd engine
      if [ "$#" = 0 ]; then set -- tests/test_api.py; fi
      exec uv run pytest -q -n auto "$@"
      ;;
    *) echo 'usage: npm run check:fast -- ui|workbench|desktop|engine [test file]' >&2; exit 2 ;;
  esac
  exit 0
fi

# Downstream checks consume the UI package's built declarations and JS.
python3 -m unittest discover -s scripts
npm run typecheck -w packages/ui
frontend_tests packages/ui
npm run build -w packages/ui
npm run gallery:build -w packages/ui
npm run typecheck -w packages/workbench
frontend_tests packages/workbench
npm run build -w packages/workbench
# The desktop build already runs tsc.
npm run build -w desktop
frontend_tests desktop
npm run test:build -w desktop
NURB_BUILD_TARGET="$(rustc -vV | sed -n 's/^host: //p')" npm run stage -w desktop
sh scripts/rust-start.sh
(cd desktop/src-tauri && cargo test --locked)
cd engine
workers=${NURB_PYTEST_WORKERS:-${NURB_WORKERS:-}}
if [ -n "$workers" ]; then
  exec uv run pytest -q -n "$workers" --dist loadfile
fi
exec uv run pytest -q -n auto --dist loadfile
