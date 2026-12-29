#!/bin/sh
# The first Rust build of a new worktree starts from what the newest other one has built, as a copy that takes no space until
# it changes. Cargo checks each piece itself, and only nurb's own code is compiled again. One that is building is left alone.
set -eu
[ "$(uname)" = Darwin ] && [ -z "${CI:-}" ] && [ -z "${CARGO_TARGET_DIR:-}" ] || exit 0
target="$(cd "$(dirname "$0")/.." && pwd)/desktop/src-tauri/target"
[ ! -e "$target/debug" ] || exit 0

from="$(git -C "$(dirname "$0")" worktree list --porcelain | sed -n 's/^worktree //p' | while read -r other; do
  built="$other/desktop/src-tauri/target/debug"
  if [ -d "$built/.fingerprint" ] && [ -d "$built/deps" ] && ! lsof -t "$built/.cargo-lock" >/dev/null 2>&1; then stat -f '%m %N' "$built/deps"; fi
done | sort -rn | head -1 | cut -d' ' -f2-)"
[ -n "$from" ] || exit 0

from="${from%/deps}"
half="$target/copying-$$"
trap 'rm -rf "$half"' EXIT
mkdir -p "$half"
cp -c -R "$from/.fingerprint" "$from/build" "$from/deps" "$half/" 2>/dev/null || exit 0
[ -e "$target/debug" ] || mv "$half" "$target/debug"
echo "Rust starts from what $from has built."
