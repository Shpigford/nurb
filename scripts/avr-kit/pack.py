#!/usr/bin/env python3
"""The finished kit as one file, and its sources as another, the same bytes for the same content."""
import hashlib, io, json, lzma, os, pathlib, shutil, subprocess, sys, tarfile

VERSION = "7.3.0-nurb1"
WHEN = 1516838400
# Nothing a program for a board is built with.
DROP = ["share", "include", "bin/avr-man", "bin/avr-gcov*", "bin/avr-gprof", "bin/avr-gcc-7.3.0", "bin/avr-c++", "bin/avr-ld.bfd", "avr/bin/ld.bfd",
        "lib/*.a", "lib/*.la", "lib/gcc/avr/7.3.0/install-tools", "lib/gcc/avr/7.3.0/plugin", "libexec/gcc/avr/7.3.0/install-tools", "libexec/gcc/avr/7.3.0/plugin", "libexec/gcc/avr/7.3.0/*.la"]
LICENSES = {"binutils": ["COPYING", "COPYING.LIB", "COPYING3", "COPYING3.LIB"], "gcc": ["COPYING", "COPYING3", "COPYING3.LIB", "COPYING.RUNTIME"],
            "gcc/gmp": ["COPYINGv3", "COPYING.LESSERv3"], "gcc/mpfr": ["COPYING", "COPYING.LESSER"], "gcc/mpc": ["COPYING.LESSER"], "avr-libc": ["LICENSE"], "avrdude-8.0": ["COPYING"]}

def run(*a): return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def programs(kit): return [p for p in sorted(kit.rglob("*")) if p.is_file() and not p.is_symlink() and p.open("rb").read(4) == b"\xcf\xfa\xed\xfe"]
def packed(path, folder, name):
    """An archive with sorted names, one date and no owner."""
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode="w", format=tarfile.GNU_FORMAT) as t:
        for p in [folder, *sorted(folder.rglob("*"))]:
            i = t.gettarinfo(p, arcname=str(pathlib.Path(name) / p.relative_to(folder))); i.mtime, i.uid, i.gid, i.uname, i.gname = WHEN, 0, 0, "", ""
            i.mode = 0o755 if i.isdir() or i.mode & 0o100 else 0o644
            if i.islnk(): i.type, i.linkname, i.size = tarfile.REGTYPE, "", p.stat().st_size
            t.addfile(i, p.open("rb") if i.isreg() else None)
    path.write_bytes(lzma.compress(raw.getvalue(), preset=9 | lzma.PRESET_EXTREME) if path.suffix == ".xz" else raw.getvalue())
    return {"file": path.name, "bytes": path.stat().st_size, "unpacked": len(raw.getvalue()), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}

def main(work, here):
    root, kit, src, out = work / "root/avr-kit", work / "kit", work / "src", work / "out"
    shutil.rmtree(kit, ignore_errors=True); shutil.rmtree(out, ignore_errors=True); out.mkdir()
    shutil.copytree(root, kit, symlinks=True)
    for pattern in DROP:
        for p in kit.glob(pattern): shutil.rmtree(p) if p.is_dir() and not p.is_symlink() else p.unlink()
    for p in (kit / "avr/bin").iterdir():  # the same programs a second time, where the compiler looks for them
        p.unlink(); p.symlink_to(f"../../bin/avr-{p.name}")
    for p in programs(kit): run("strip", "-S", "-x", p)
    # The libraries for the boards keep their notes for a debugger: without them, programs for the Mega come out different.
    for folder, names in LICENSES.items():
        to = kit / "licenses" / folder.replace("gcc/", "").replace("-8.0", ""); to.mkdir(parents=True)
        for n in names: shutil.copy(src / folder / n, to / n)
    shutil.copy(here / "NOTICE.txt", kit / "NOTICE.txt")
    for p in programs(kit): run("codesign", "--force", "--sign", "-", "--identifier", p.name, p)  # the plain signature Apple chips ask for. sign.py puts ours on
    for p in programs(kit):
        assert run("lipo", "-archs", p).split() == ["arm64"], p
        outside = [l.split()[0] for l in run("otool", "-L", p).splitlines()[1:] if not l.strip().startswith(("/usr/lib/", "/System/"))]
        assert not [o for o in outside if pathlib.Path(o).name != p.name], (p, outside)
    sources = work / "sources"; shutil.rmtree(sources, ignore_errors=True); sources.mkdir()
    for line in (here / "sources.txt").read_text().splitlines():
        if line and line[0] != "#": shutil.copy(work.joinpath("downloads") / line.split()[0] if (work / "downloads" / line.split()[0]).exists() else pathlib.Path(os.environ["AVR_KIT_DOWNLOADS"]) / line.split()[0], sources)
    shutil.copytree(here, sources / "build", ignore=shutil.ignore_patterns("__pycache__"))
    made = [packed(out / f"avr-kit-{VERSION}-macos-arm64.tar.xz", kit, "avr-kit"), packed(out / f"avr-kit-{VERSION}-sources.tar", sources, "avr-kit-sources")]
    (out / "kit.json").write_text(json.dumps(made, indent=1)); print(json.dumps(made, indent=1)); print(len(programs(kit)), "programs")

if __name__ == "__main__": main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]))
