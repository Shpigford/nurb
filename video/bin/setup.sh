#!/bin/sh
# Installs the video's packages and copies the fonts and brand marks it draws with out
# of packages/ui, so there is one copy of each in the repo.
set -eu
here="$(cd "$(dirname "$0")/.." && pwd)"
ui="$here/../packages/ui"
cd "$here"
[ -d node_modules ] || npm ci
sh "$ui/scripts/fetch-satoshi.sh"
mkdir -p public/fonts public/brand public/glb public/screens public/music
cp "$ui"/fonts/*.ttf public/fonts/
cp "$ui"/brand/*.svg public/brand/
# The lockup's own viewBox clips half the mark's outline; give it a unit of room.
sed -i '' 's/viewBox="0 0 165.53 45.81"/viewBox="-1 -1 167.53 47.81"/' public/brand/nurb-lockup.svg
echo "video: ready"
