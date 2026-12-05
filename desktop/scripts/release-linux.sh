#!/bin/sh
# Builds the Linux desktop bundles (AppImage, .deb, .rpm) into desktop/dist-linux.
# It publishes nothing: no tag, no GitHub release, no updater feed.
#
# Needs Rust, Node 22+, uv, and the WebKitGTK 4.1 development files.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
desktop="$here/.."
repo="$desktop/.."

[ "$(uname -s)" = Linux ] || { echo "release-linux: run this on Linux" >&2; exit 1; }
for tool in cargo npm uv; do
  command -v "$tool" >/dev/null || { echo "release-linux: $tool is not on PATH" >&2; exit 1; }
done

version="$(sed -n 's/^  "version": "\(.*\)",$/\1/p' "$desktop/src-tauri/tauri.conf.json" | head -1)"
arch="$(uname -m)"

export NURB_REQUIRE_FONTS=1

cd "$repo"
npm ci
npm run build --workspace packages/workbench
cd "$desktop"
# tauri.linux.conf.json is merged in here, with an empty updater feed so these
# builds never pull a Mac update.
npx tauri build --bundles appimage,deb,rpm

bundle="$desktop/src-tauri/target/release/bundle"
out="$desktop/dist-linux"
mkdir -p "$out"
# By name, because an older version's bundles stay in target/ beside these.
# Tauri names an AppImage amd64 or aarch64, and a .deb by Debian's arch (arm64).
appimage_arch="$([ "$arch" = x86_64 ] && echo amd64 || echo "$arch")"
deb_arch="$(dpkg --print-architecture 2>/dev/null || { [ "$arch" = aarch64 ] && echo arm64 || echo "$appimage_arch"; })"
cp "$bundle/appimage/nurb_${version}_${appimage_arch}.AppImage" "$out/nurb-$version-$arch.AppImage"
cp "$bundle/deb/nurb_${version}_${deb_arch}.deb" "$out/nurb-$version-$arch.deb"
cp "$bundle/rpm/nurb-${version}-1.${arch}.rpm" "$out/nurb-$version-$arch.rpm"
(cd "$out" && sha256sum "nurb-$version-$arch".* > "SHA256SUMS-$version-$arch")
echo "release-linux: built into $out"
ls -la "$out"
