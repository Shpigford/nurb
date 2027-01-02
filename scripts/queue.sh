#!/bin/sh
# Runs a heavy command in this computer's queue, so that several checkouts don't build and test all at once:
#
#   scripts/queue.sh build|test|release [-m <minutes>] <command...>
#   scripts/queue.sh test [-m <minutes>] --sim <name or id> <command...>    the queue turns that iPhone simulator on, and off after
#   scripts/queue.sh sim <name or id>                                       turns it on and leaves it on, to use an app by hand
#
# The queue is the program ~/.local/bin/slot, or the one NURB_QUEUE names; empty means none. It isn't part of nurb. Where there
# is none, as on GitHub's machines, the command simply runs, and turns on the simulator it needs itself. A queue that gives up ends with 75, one that ends the command with 124.
# A job gets 10 minutes, so that nobody waits long. Longer work is split, or carries on where it stopped. NURB_QUEUE_MINUTES=40
# is for right before a release.
set -eu
# The home folder of the account and not HOME, which tests point at a scratch folder. The queue is the same one for them.
eval "home=~$(id -un)"
queue="${NURB_QUEUE-$home/.local/bin/slot}"
kind=$1
shift
export NURB_QUEUED=none  # for a script that starts itself again through this one

if [ -n "$queue" ] && [ -x "$queue" ]; then
  export NURB_QUEUED=yes
  # Inside a job that has its turn, a quick one too, nothing waits for a second one. `slot` names itself in there.
  case "$kind $*" in
    test*--sim*) ;;
    test*) if [ -n "${SLOT_HELD:-}" ] && kill -0 "$SLOT_HELD" 2> /dev/null; then
      while [ "$1" = -m ]; do shift 2; done
      exec "$@"
    fi ;;
  esac
  export JOBS="${JOBS:-4}"  # how many at once, for the scripts of ours that ask
  [ "$kind" != sim ] || exec "$queue" sim "$1"
  if [ "$kind" != release ] && [ "$1" != -m ]; then set -- -m "${NURB_QUEUE_MINUTES:-10}" "$@"; fi
  exec "$queue" --kind "$kind" "$@"
fi
[ "$kind" != sim ] || exit 0
while [ "$1" = -m ] || [ "$1" = --sim ]; do shift 2; done
exec "$@"
