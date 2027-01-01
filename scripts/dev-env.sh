# Sourced by the local checks and Mac debug launcher. Leave CI and ordinary
# checkouts on their tool defaults unless the caller opts in.
if [ -n "${CONDUCTOR_PORT:-}" ] && [ -z "${CI:-}" ] && [ -z "${NURB_WORKERS+x}" ]; then
  NURB_WORKERS=3
  NURB_PYTEST_WORKERS=${NURB_PYTEST_WORKERS:-auto}
fi

for count in "${NURB_WORKERS-}" "${NURB_PYTEST_WORKERS-}"; do
  case "$count" in
    ''|auto) ;;
    0*|*[!0-9]*) echo "Worker counts must be positive integers (got '$count')." >&2; exit 2 ;;
  esac
done

if [ -n "${NURB_WORKERS:-}" ]; then
  export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-$NURB_WORKERS}"
  export RUST_TEST_THREADS="${RUST_TEST_THREADS:-$NURB_WORKERS}"
fi
if [ -z "${RUSTC_WRAPPER+x}" ] && command -v sccache >/dev/null; then
  export RUSTC_WRAPPER=sccache
fi
