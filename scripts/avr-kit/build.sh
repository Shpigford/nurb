#!/bin/bash
# Builds avr-gcc, its assembler, linker and C library, and avrdude, for Macs with an Apple chip.
# The compiler is the one Arduino ships (GCC 7.3.0 with its patches), so a program comes out the
# same as with Arduino's own kit, which exists for Macs only as an Intel program.
#   build.sh <work folder> [step ...]      steps: fetch unpack tools binutils gcc libc avrdude pack
set -euo pipefail
if [ -z "${NURB_QUEUED:-}" ]; then  # each step takes a turn of its own
  work=$1; shift; [ "$#" != 0 ] && [ "$1" != all ] || set -- fetch unpack tools binutils gcc libc avrdude pack
  for step; do "$(dirname "$0")/../queue.sh" build "$0" "$work" "$step"; done; exit 0
fi
HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; WORK=$(cd "$1" && pwd); shift
case $WORK in *[[:space:]]*) echo "GCC can't be built in a folder with a space in its name: $WORK"; exit 1;; esac
SRC=$WORK/src; BUILD=$WORK/build; ROOT=$WORK/root; TOOLS=$WORK/tools; DL=${AVR_KIT_DOWNLOADS:-$WORK/downloads}
JOBS=${JOBS:-$(sysctl -n hw.ncpu)}
# No such folder is ever made. The programs find their files from where they lie themselves.
PREFIX=/avr-kit; KIT=$ROOT$PREFIX
HOST=aarch64-apple-darwin
export MACOSX_DEPLOYMENT_TARGET=12.0 LC_ALL=C TZ=UTC SOURCE_DATE_EPOCH=1516838400 ZERO_AR_DATE=1
# Only what the system and Apple's compiler bring, so nothing from Homebrew gets in.
CMAKE=$(command -v cmake || true)
export PATH=$TOOLS/bin:$KIT/bin:/usr/bin:/bin:/usr/sbin:/sbin
# No folder name in here: the compiler carries a checksum of its own flags.
FLAGS="-arch arm64 -O2 -g0 -w"
mkdir -p "$SRC" "$BUILD" "$ROOT" "$DL"

fetch() {
  while read -r file sum url; do
    case $file in '#'*|'') continue;; esac
    echo "$sum  $DL/$file" | shasum -a 256 -c --status 2>/dev/null || curl -sSfL --retry 5 --retry-all-errors -o "$DL/$file" "$url"
    echo "$sum  $DL/$file" | shasum -a 256 -c
  done < "$HERE/sources.txt"
}
patched() { for p in "$HERE"/patches/$2-*.patch; do echo "$(basename "$p")"; patch -s -p1 -d "$1" < "$p"; done; }
unpack() {
  rm -rf "$SRC"; mkdir -p "$SRC"; cd "$SRC"
  for f in "$DL"/*.tar.*; do tar xf "$f"; done
  mv libc/avr-libc avr-libc; rmdir libc; mv gcc-7.3.0 gcc
  patched binutils binutils; patched gcc gcc; patched avr-libc avr-libc
  for lib in gmp-6.3.0 mpfr-4.2.2 mpc-1.3.1; do mv $lib gcc/${lib%%-*}; done
  mkdir headers; unzip -q "$DL/avr8-headers.zip" -d headers
  cp -f headers/avr/io[0-9a-zA-Z]*.h avr-libc/include/avr/
}
tools() {
  for t in autoconf-2.69 automake-1.16.5; do (cd "$SRC/$t"; ./configure -q --prefix="$TOOLS"; make -s MAKEINFO=true; make -s install MAKEINFO=true); done
}
binutils() {
  rm -rf "$BUILD/binutils"; mkdir -p "$BUILD/binutils"; cd "$BUILD/binutils"
  CC=clang CXX=clang++ CFLAGS="$FLAGS" CXXFLAGS="$FLAGS" ../../src/binutils/configure -q --build=$HOST --host=$HOST --target=avr --prefix=$PREFIX \
    --disable-nls --disable-werror --disable-libdecnumber --disable-gdb --disable-readline --disable-sim --with-system-zlib --enable-deterministic-archives
  make -s -j"$JOBS" MAKEINFO=true; make -s install MAKEINFO=true DESTDIR="$ROOT"
}
gcc() {
  # GCC's own flags for the boards' libraries, and the notes for a debugger without the name of this folder.
  local map="-g -O2 -fdebug-prefix-map=$WORK=. -Wa,--debug-prefix-map=$WORK=."
  rm -rf "$BUILD/gcc"; mkdir -p "$BUILD/gcc"; cd "$BUILD/gcc"
  CFLAGS_FOR_TARGET="$map" CXXFLAGS_FOR_TARGET="$map" CC=clang CXX=clang++ CFLAGS="$FLAGS" CXXFLAGS="$FLAGS -std=gnu++14" ../../src/gcc/configure -q --build=$HOST --host=$HOST --target=avr --prefix=$PREFIX \
    --enable-fixed-point --enable-languages=c,c++ --disable-nls --disable-libssp --disable-libada --disable-libcc1 --disable-shared --with-avrlibc=yes --with-dwarf2 --with-system-zlib
  make -s -j"$JOBS" MAKEINFO=true; make -s install MAKEINFO=true DESTDIR="$ROOT"
}
libc() {
  (cd "$SRC/avr-libc"; ./bootstrap)
  rm -rf "$BUILD/libc"; mkdir -p "$BUILD/libc"; cd "$BUILD/libc"
  CC=avr-gcc CXX=avr-g++ CFLAGS="-w -Os" CXXFLAGS="-w -Os" ../../src/avr-libc/configure -q --build=$HOST --host=avr --prefix=$PREFIX --enable-device-lib --disable-doc
  make -s -j"$JOBS"; make -s install DESTDIR="$ROOT"
}
avrdude() {
  # Only what goes over the serial line. The libraries for programmers on USB stay out.
  "$CMAKE" -S "$SRC/avrdude-8.0" -B "$BUILD/avrdude" -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX=$PREFIX -DCMAKE_INSTALL_SYSCONFDIR=etc \
    -DCMAKE_OSX_ARCHITECTURES=arm64 -DCMAKE_C_FLAGS="-w -ffile-prefix-map=$WORK=." -DCMAKE_DISABLE_FIND_PACKAGE_Git=ON \
    $(for l in LIBELF LIBUSB LIBUSB_1_0 LIBUSB_WIN32 LIBHIDAPI LIBFTDI LIBFTDI1 LIBREADLINE LIBSERIALPORT; do echo -DHAVE_$l=OFF; done)
  "$CMAKE" --build "$BUILD/avrdude" -j"$JOBS"; DESTDIR=$ROOT "$CMAKE" --install "$BUILD/avrdude"
}
pack() { "$HERE/pack.py" "$WORK" "$HERE"; }
for step in "${@:-all}"; do
  if [ "$step" = all ]; then set -- fetch unpack tools binutils gcc libc avrdude pack; for s; do echo "== $s $(date +%T)"; $s; done
  else echo "== $step $(date +%T)"; $step; fi
done
echo "== done $(date +%T)"
