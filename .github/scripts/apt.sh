#!/bin/bash
# apt.sh <package>...: installs Ubuntu's packages, which takes half a minute. The server beside GitHub's machines gets so slow now and
# then that it would take an hour, so loading them has a time limit, and the second try asks Ubuntu's own server. What the first try
# loaded is kept. Only loading is ever cut off, never installing.
set -euo pipefail
load() {
  sudo timeout -k 10 "$1" sh -c 'apt-get update && apt-get install -y --download-only "$@"' load "${@:2}"
}
if ! load "${APT_SECONDS:-120}" "$@"; then
  echo  # apt may have stopped in the middle of a line
  echo "::warning::Ubuntu's packages took too long or failed. Trying once more, from Ubuntu's own server."
  { grep -rlZ azure.archive.ubuntu.com /etc/apt || true; } | sudo xargs -0r sed -i 's/azure\.archive\.ubuntu\.com/archive.ubuntu.com/g'
  load 240 "$@"
fi
sudo apt-get install -y "$@"
