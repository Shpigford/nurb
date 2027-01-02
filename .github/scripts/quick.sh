#!/bin/bash
# The tests of what changed, for the quick run in engine.yml. `quick.sh pick` only says which machines are needed besides the first:
# `others=[]` for nearly every change. `quick.sh <part>` runs one machine's share. Each works out the same by itself, so the first
# machine waits for nobody.
set -euo pipefail
if [ "$GITHUB_EVENT_NAME" = push ]; then
  files=$(gh api "repos/$GITHUB_REPOSITORY/compare/$SINCE...$GITHUB_SHA" --jq '.files[].filename')
else
  files=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls/$PR/files" --jq '.[].filename')
fi
if [ "$GITHUB_EVENT_NAME" != push ] && [ "$1" = 0 ]; then python3 scripts/guide_room.py <<<"$files"; fi
git fetch -q --depth=1 origin "$SINCE"
export NURB_TEST_ONLY="$RUNNER_TEMP/only.json"
# Python orders a set differently in each process. All machines have to pick the same tests, or one of them runs nowhere.
tests=$(PYTHONHASHSEED=0 python3 .github/scripts/quick_tests.py "$SINCE" "$NURB_TEST_ONLY" <<<"$files")
machines=$(python3 .github/scripts/quick_tests.py --machines "$NURB_TEST_ONLY")
if [ "$1" = pick ]; then
  python3 -c "print('others=' + str(list(range(1, $machines))))" | tee -a "$GITHUB_OUTPUT"
  exit
fi
echo "$tests"
echo "machine $1 of $machines, counted from 0"
[ "$machines" = 1 ] || export NURB_TEST_SHARD="$1/$machines"
cd engine && uv run pytest -q -n logical --dist worksteal --durations=10 -o faulthandler_timeout=240 -o faulthandler_exit_on_timeout=true $tests
