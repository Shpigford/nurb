#!/bin/bash
# What linux.yml and windows.yml do in this run, as two outputs:
#   bundle  build the files a release ships. By hand, and on main while its version isn't released yet: the version bump,
#           and any fix that follows it before the release. If GitHub doesn't answer, it builds, so a release never lacks them.
#   native  test the desktop core. Always, except on our own pull requests that don't touch it.
set -euo pipefail
bundle=false native=true
if [ "$GITHUB_EVENT_NAME" = pull_request ]; then
  if [ "$FULL" != true ]; then
    files=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls/$PR/files" --jq '.[].filename')
    grep -qE '^(desktop/(src-tauri|scripts)/|desktop/package\.json$|\.github/(workflows/linux\.yml|scripts/))' <<<"$files" || native=false
  fi
else
  version=$(sed -n 's/^version = "\(.*\)"$/\1/p' engine/pyproject.toml | head -1)
  [ -n "$version" ] || { echo "no version in engine/pyproject.toml"; exit 1; }
  if [ "$GITHUB_EVENT_NAME" = workflow_dispatch ] || ! gh api "repos/$GITHUB_REPOSITORY/git/ref/tags/v$version" >/dev/null 2>&1; then bundle=true; fi
fi
printf 'bundle=%s\nnative=%s\n' "$bundle" "$native" | tee -a "$GITHUB_OUTPUT"
