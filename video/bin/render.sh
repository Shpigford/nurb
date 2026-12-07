#!/bin/sh
# Renders a release's video and a sheet of frames from it, one every three seconds,
# to look over before anyone watches it.   bin/render.sh 1.25
set -eu
cd "$(dirname "$0")/.."
version="$1"
id="nurb-$(echo "$version" | tr . -)"
mkdir -p out
npx remotion render src/index.ts "$id" "out/$id.mp4" --crf=16 --log=error
ffmpeg -v error -y -i "out/$id.mp4" -vf "fps=1/3,scale=640:-1,tile=5x4" -frames:v 1 "out/$id-sheet.jpg"
echo "video: out/$id.mp4, frames in out/$id-sheet.jpg"
