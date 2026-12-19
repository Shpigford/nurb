#!/bin/sh
# Renders a release's video or a feature's clip, and a sheet of twenty frames from it to
# look over before anyone watches it.   bin/render.sh 1.25   bin/render.sh fill-the-plate
set -eu
cd "$(dirname "$0")/.."
case "$1" in
  [0-9]*) id="nurb-$(echo "$1" | tr . -)"; every=3 ;;
  *) id="$1"; every=1.3 ;;
esac
mkdir -p out
npx remotion render src/index.ts "$id" "out/$id.mp4" --crf=16 --log=error
ffmpeg -v error -y -i "out/$id.mp4" -vf "fps=1/$every,scale=640:-1,tile=5x4" -frames:v 1 "out/$id-sheet.jpg"
echo "video: out/$id.mp4, frames in out/$id-sheet.jpg"
