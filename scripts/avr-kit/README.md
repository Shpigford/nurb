# The kit for Arduino boards on Apple chips

nurb will put C++ onto the Arduino Uno, Nano, Mega and Leonardo. The programs that build it, `avr-gcc` and its helpers, come from Arduino. For Macs Arduino has them only as Intel programs, which macOS 28 no longer runs. This folder builds the same ones for Apple chips. Nothing in the app uses it yet, and nothing is published.

- `sources.txt`: every source with its address and hash. A file that isn't exactly that one stops the build.
- `patches/`: Arduino's own changes, as they are in [toolchain-avr](https://github.com/arduino/toolchain-avr), and two of ours: GCC 7 starts on an Apple chip, and the assembler writes the same file each time.
- `build.sh`: builds the kit in an empty folder. It needs Apple's command line tools and CMake.
- `pack.py`: takes out what a program isn't built with, adds the licenses and packs kit and sources, always in the same way.
- `sign.py`: signs a finished kit and has Apple check it. It runs on the Mac with the certificate, because GitHub has none.
- `try.py` and `compare.py`: build programs for the four boards with a kit, and hold the results against Arduino's own.

The workflow `avr-kit` does all of it except signing, and tries the kit on Macs that it has taken Rosetta away from. It is started by hand (`gh workflow run avr-kit.yml`), and with `-f twice=true` it builds on two Macs and wants the same file from both.

## What is in it

The versions are Arduino's: GCC 7.3.0 with Atmel's and Arduino's changes, Binutils 2.26, AVR Libc 2.0.0, AVRDUDE 8.0. A newer GCC would be easier to build, but then a Mac would make other programs than Windows and Linux do.

Not in it: the chip descriptions Arduino adds from Microchip's packs afterwards. They are for newer chips, like the ones in the Nano Every and the Uno WiFi Rev2, and for the ATmega328PB by its own name. AVRDUDE is built without the libraries for programmers on USB, so it does only what goes over the serial line. The four boards need nothing else.

## Licenses

This is what the license texts say, in plain words. No lawyer has read it.

**The programs are under the GPL. nurb isn't, and doesn't become so.** nurb starts `avr-gcc` like any other program and reads the files it writes. The GPL calls such things "separate and independent works". For that to stay true:

- No code from the kit goes into nurb, and nurb never loads a part of it into its own process.
- The kit is a download of its own, with its own licenses in it. It never goes into the app or the wheel.
- nurb's license is never said to cover it, and nurb puts no limits on it. Somebody who takes the kit may use it for anything the GPL allows, also for something that competes with nurb.

**When we put the kit online, we have to:**

1. Put the complete sources beside it, at the same place and for free (GPL 3, section 6d; GPL 2, section 3). That is `avr-kit-...-sources.tar`: the original files, every patch and these scripts. A link to Arduino's server alone isn't enough, because we would have to answer for it staying there.
2. Keep the sources there for as long as the kit is there. **Whoever deletes the sources has to delete the kit too.** The same goes for each older version that can still be fetched.
3. Give everybody the license texts. They are in `licenses/` in the kit.
4. Say what we changed and when. `NOTICE.txt` and the patch do.
5. Leave the copyright lines and the sentence about no warranty where they are.

**What a person builds belongs to them.** A small piece of GCC (`libgcc`) goes into each program for a board. The GCC Runtime Library Exception allows that under any license, as long as the compiler hasn't been combined with parts that aren't free. It hasn't. AVR Libc and the chip descriptions are under the short BSD license: whoever passes on a finished program has to keep their notice with it.

**Arduino's own code is under the LGPL 2.1.** It isn't in the kit. nurb fetches it from Arduino, and it goes into the program on the person's own computer. If nurb ever hands out finished programs itself, for example with a shared design, that needs another look. Sharing the source, as nurb does today, doesn't.

**`arduino-cli` is under the GPL 3** and `ctags` under the GPL 2. nurb fetches both from Arduino too, so Arduino is the one who hands them out.

## Where it would go

A GitHub release of its own, `avr-kit-7.3.0-nurb1`, with the signed kit and the sources. **It has to be made with `--latest=false`.** The download buttons on nurb.app point at the newest release, and without that they would point at the kit. nurb would know the address, the size and the hash, and refuse a file that differs. A new version gets a new name, and a file that is out is never replaced.
