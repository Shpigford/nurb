#!/bin/sh
# Runs a heavy command in this computer's queue, so that several checkouts don't build and test all at once:
#
#   scripts/queue.sh build|test|release [-m <minutes>] <command...>
#   scripts/queue.sh test [-m <minutes>] --sim <name or id> <command...>    the queue turns that iPhone simulator on, and off after
#   scripts/queue.sh sim <name or id>                                       turns it on and leaves it on, to use an app by hand
#
# The queue is the program ~/.local/bin/slot, or the one NURB_QUEUE names; empty means none. It isn't part of nurb. Where there
# is none, as on GitHub's machines, the command simply runs, and turns on the simulator it needs itself. A queue that gives up ends with 75, one that ends the command with 124.
set -eu
# The home folder of the account and not HOME, which tests point at a scratch folder. The queue is the same one for them.
eval "home=~$(id -un)"
queue="${NURB_QUEUE-$home/.local/bin/slot}"
kind=$1
shift
export NURB_QUEUED=1  # for a script that starts itself again through this one

if [ -n "$queue" ] && [ -x "$queue" ]; then
  export JOBS="${JOBS:-4}"  # how many at once, for the scripts of ours that ask
  export SLOT_FOLDER="${SLOT_FOLDER:-$home/.local/state/slot}"
  [ "$kind" != sim ] || exec "$queue" sim "$1"
  exec "$queue" --kind "$kind" "$@"
fi
[ "$kind" != sim ] || exit 0
while [ "$1" = -m ] || [ "$1" = --sim ]; do shift 2; done
exec "$@"
