"""The handoff to a slicer, and the two numbers that come back.

nurb owns the geometry and the stance it prints in. Everything after that, layer
heights and flow rates and how this filament behaves at 220 degrees, belongs to the
slicer the user already has configured, and re-deriving any of it here would be a
second opinion nobody asked for that goes stale every firmware release.

So this module is deliberately thin. It finds the slicer, picks the profile that
matches the machine the project already named in `printer.toml`, and hands over the
STL. What it wants back is the pair of numbers that change a design decision while
there is still time to change it: how long the print takes, and how much filament it
weighs. A wall that goes from 2 to 3mm is a shrug in the viewer and forty minutes on
the plate, and finding that out after the part is on the bed is finding out too late.

Local only. No account, no network call, no printer credentials: this runs the
slicer that is already on the machine and reads the files it wrote.
"""

import contextlib
import fnmatch
import functools
import glob
import json
import math
import os
import pathlib
import plistlib
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
import zipfile

# Where macOS apps live. The suite points it at an empty folder, so a slicer installed on
# the Mac running the tests never stands in for the one a test laid out.
APPLICATIONS = pathlib.Path(os.environ.get("NURB_SLICER_APPLICATIONS", "/Applications"))

# Slicers that share the one CLI grammar this module speaks: `--load-settings`,
# `--load-filaments`, `--slice`, `--outputdir`, and a bundled tree of vendor profiles
# under Resources/profiles. Orca leads because it carries profiles for the most machines,
# followed by Bambu Studio and popular OrcaSlicer vendor forks.
SLICERS = (
    "OrcaSlicer",
    "BambuStudio",
    "ElegooSlicer",
    "SnapmakerOrca",
    "CrealityPrint",
    "AnycubicSlicerNext",
    "QIDIStudio",
    "FlashStudio",
)
DISPLAY_NAMES = {
    "OrcaSlicer": "OrcaSlicer",
    "BambuStudio": "Bambu Studio",
    "PrusaSlicer": "PrusaSlicer",
    "ElegooSlicer": "Elegoo Slicer",
    "SnapmakerOrca": "Snapmaker Orca",
    "CrealityPrint": "Creality Print",
    "AnycubicSlicerNext": "Anycubic Slicer Next",
    "QIDIStudio": "QIDI Studio",
    "FlashStudio": "Flash Studio",
}
MAC_BUNDLES = {
    "OrcaSlicer": ("OrcaSlicer.app",),
    "BambuStudio": ("BambuStudio.app",),
    "ElegooSlicer": ("ElegooSlicer.app", "Elegoo Slicer.app"),
    "SnapmakerOrca": ("Snapmaker Orca.app", "SnapmakerOrca.app"),
    "CrealityPrint": ("Creality Print.app", "CrealityPrint.app"),
    "AnycubicSlicerNext": ("AnycubicSlicerNext.app", "Anycubic Slicer Next.app"),
    "QIDIStudio": ("QIDIStudio.app", "QIDI Studio.app"),
    "FlashStudio": ("Flash Studio.app",),
}
COMMANDS = {
    "OrcaSlicer": ("OrcaSlicer", "orcaslicer", "orca-slicer"),
    "BambuStudio": ("BambuStudio", "bambustudio", "bambu-studio", "bambu-studio.exe"),
    "PrusaSlicer": ("prusa-slicer", "PrusaSlicer", "prusaslicer"),
    "ElegooSlicer": ("ElegooSlicer", "elegoo-slicer", "elegooslicer"),
    "SnapmakerOrca": ("SnapmakerOrca", "snapmaker-orca"),
    "CrealityPrint": ("CrealityPrint", "creality-print"),
    "AnycubicSlicerNext": ("AnycubicSlicerNext", "anycubic-slicer-next"),
    "QIDIStudio": ("QIDIStudio", "qidi-studio"),
    "FlashStudio": ("flash studio", "flash-studio", "flashstudio", "FlashStudio", "Flash Studio"),
}
WINDOWS_INSTALLS = {
    "OrcaSlicer": (("OrcaSlicer", "orca-slicer.exe"), ("OrcaSlicer", "OrcaSlicer.exe")),
    "BambuStudio": (("Bambu Studio", "bambu-studio.exe"), ("Bambu Studio", "BambuStudio.exe"), ("BambuStudio", "bambu-studio.exe")),
    "PrusaSlicer": (("Prusa3D", "PrusaSlicer", "prusa-slicer.exe"), ("PrusaSlicer", "prusa-slicer.exe")),
    "ElegooSlicer": (("ElegooSlicer", "elegoo-slicer.exe"), ("Elegoo Slicer", "elegoo-slicer.exe"), ("ElegooSlicer", "ElegooSlicer.exe")),
    "SnapmakerOrca": (("Snapmaker Orca", "snapmaker-orca.exe"), ("Snapmaker Orca", "SnapmakerOrca.exe"), ("Snapmaker_Orca", "snapmaker-orca.exe"), ("Snapmaker_Orca", "SnapmakerOrca.exe"), ("SnapmakerOrca", "snapmaker-orca.exe")),
    "CrealityPrint": (("Creality", "Creality Print", "CrealityPrint.exe"), ("Creality Print", "CrealityPrint.exe")),
    "AnycubicSlicerNext": (("AnycubicSlicerNext", "AnycubicSlicerNext.exe"), ("Anycubic Slicer Next", "AnycubicSlicerNext.exe")),
    "QIDIStudio": (("QIDIStudio", "qidi-studio.exe"), ("QIDI Studio", "qidi-studio.exe"), ("QIDIStudio", "QIDIStudio.exe")),
    "FlashStudio": (("Flashforge", "Flash Studio Desktop", "flash studio.exe"),),
}
FLATPAKS = {
    "OrcaSlicer": "com.orcaslicer.OrcaSlicer",
    "BambuStudio": "com.bambulab.BambuStudio",
    "PrusaSlicer": "com.prusa3d.PrusaSlicer",
}

# What each shipped profile is called in a slicer's own vendor bundle. It lives beside
# the machine rather than in this module's head, so `printers.toml` stays the one place
# a machine is described; see `checks.printer`, which drops this key before the rest of
# a profile becomes check settings.
NOZZLE = "0.4"
PLATE = "Textured PEI Plate"
# How far in from the front edge a start line counts as drawn along it, and how much
# room an arranged part leaves beyond the farthest one.
FRONT_STRIP = 30.0
START_LINE_CLEARANCE = 3.0


class Unavailable(Exception):
    """No slicer, or no profile in it for this machine. The message says what to do."""


# What every exported part gets over the stock process profile. Values are strings
# because that is how a slicer's own config files carry them. Gyroid instead of grid
# because it is isotropic and printable without crossings, which is why it holds the
# same strength at 10% that grid needs 15% for; three walls instead of two because
# these are functional parts, and walls carry load that infill never sees.
TUNED = {
    "sparse_infill_pattern": "gyroid",
    "sparse_infill_density": "10%",
    "wall_loops": "3",
}

# The findings that mean this part needs help holding the bed. Both are the checks'
# own judgement: a first layer big enough to peel its corners, or a part standing
# taller than first-layer adhesion holds. The brim is the slicer-side share of both
# fixes, and these are the only slicer settings a finding drives. Supports are never
# a finding's fix: only a sculpted part asks for them, itself, with print_settings.
BRIM_RULES = ("warp_risk", "stability")


def tuned(shape, ctx=None, own=None):
    """The process settings this part's geometry justifies, and the words for them.

    Returns (settings, notes): the overrides to lay over a stock process profile, and
    a short phrase per decision for whoever is reading an export line. This is the
    module's one exception to leaving settings to the slicer, drawn on a line: what
    follows from the geometry nurb built is nurb's knowledge, while flow, temperature
    and layer height stay the slicer's.
    """
    from . import checks

    # The person's own print preset is theirs to tune, so only the brim, which a
    # finding asks for, is laid over it.
    settings = {} if own else dict(TUNED)
    notes = [f'print settings "{own}"'] if own else [f"gyroid {settings['sparse_infill_density']}", f"{settings['wall_loops']} walls"]
    from .printsettings import SUPPORTS, VASE, carried

    shapes = shape if isinstance(shape, list) else [shape]
    # Vase mode is the whole plate's, so it is on only when every part asked for it.
    vases = [getattr(carried(s), "vase", False) for s in shapes]
    if shapes and all(vases):
        settings.update(VASE)
        notes = [*notes[:1 if own else 0], "vase mode"]
    elif any(vases):
        notes.append("vase mode off, since not every part on the plate asked for it")
    # Supports are the plate's too, and from the bed only they cost the other parts nothing.
    if not all(vases) and any(getattr(carried(s), "supports", False) for s in shapes):
        settings.update(SUPPORTS)
        notes.append("tree supports from the bed")
    # A plate of parts gets a brim when any one of them needs it: the setting is the
    # plate's, and the part that peels takes the print with it.
    found = [f for s in shapes for f in checks.run(s, ctx, only=set(BRIM_RULES))]
    if found:
        settings["brim_type"] = "outer_only"
        settings["brim_width"] = "5"
        notes.append(f"brim ({checks.LABELS[found[0].rule]})")
    return settings, notes


def _bundle_executable(bundle):
    """The Mach-O binary inside a macOS .app bundle, or None."""
    bundle = pathlib.Path(bundle)
    macos = bundle / "Contents" / "MacOS"
    if not macos.is_dir():
        return None
    plist = bundle / "Contents" / "Info.plist"
    if plist.is_file():
        try:
            exe_name = plistlib.loads(plist.read_bytes()).get("CFBundleExecutable")
            if exe_name and (macos / exe_name).is_file():
                return macos / exe_name
        except Exception:
            pass
    stem = macos / bundle.stem
    if stem.is_file():
        return stem
    compact = macos / bundle.stem.replace(" ", "")
    if compact.is_file():
        return compact
    candidates = [p for p in sorted(macos.iterdir()) if p.is_file() and os.access(p, os.X_OK)]
    return candidates[0] if candidates else None


def _custom_exe(path_str):
    """The runnable executable for a user-added slicer path, or None if missing."""
    path = pathlib.Path(path_str)
    if not path.exists():
        return None
    if path.is_dir() and path.suffix.lower() == ".app":
        return _bundle_executable(path)
    return path if path.is_file() else None


def _detect_custom_kind(exe, requested="auto"):
    """What CLI grammar a custom slicer speaks: 'orca', 'prusa', or 'open_only'."""
    if requested in ("orca", "prusa", "open_only"):
        return requested
    if exe is None:
        return "open_only"
    if _prusa_bundle(exe) is not None:
        return "prusa"
    bundle = vendors(exe)
    if bundle is not None and any(_machine_files(bundle)):
        return "orca"
    return "open_only"


def _custom_entries():
    """User-added slicers from slicers.toml with resolved executable and capability."""
    if not __package__:
        return []
    from . import workshop

    out = []
    for key, info in workshop.custom_slicers().items():
        raw_path = pathlib.Path(info["path"])
        exists = raw_path.exists()
        exe = _custom_exe(info["path"]) if exists else None
        kind = _detect_custom_kind(exe, info.get("kind", "auto")) if exists else info.get("kind", "auto")
        if kind == "auto":
            kind = "open_only"
        out.append({
            "name": key,
            "label": info["label"],
            "path": raw_path,
            "exe": exe,
            "kind": kind,
            "custom": True,
            "exists": exists,
        })
    return out


def slicers_info(have=None):
    """Every auto-detected and custom slicer, for /api/printers and Settings."""
    out = [
        {
            "name": name,
            "label": DISPLAY_NAMES.get(name, name),
            "path": " ".join(path) if isinstance(path, tuple) else str(path),
            "custom": False,
            "slices": True,
        }
        for name, path in (installed() if have is None else have)
    ]
    for entry in _custom_entries():
        out.append({
            "name": entry["name"],
            "label": entry["label"],
            "path": str(entry["path"]),
            "custom": True,
            "slices": entry["exists"] and entry["kind"] in ("orca", "prusa"),
            "kind": entry["kind"],
            "missing": not entry["exists"],
        })
    return out


def app(search=None, printer=None, nozzle=NOZZLE, preferred=None):
    """The installed slicer's executable, or None.

    With `printer`, the first installed slicer whose bundle carries that machine,
    because Bambu Studio ships two Prusas and OrcaSlicer ships them all: picking by
    install order alone would fail a print that the other slicer on the same computer could
    have sliced. When none carries it, the first one found, so the error it raises
    names the machine rather than claiming no slicer exists.
    """
    candidates = _discover(search or SLICERS)
    custom = _custom_entries() if search is None else []
    return _choose_app(candidates, custom, printer, nozzle, preferred)


def _choose_app(candidates, custom, printer, nozzle, preferred):
    for entry in custom:
        if entry["exists"] and entry["exe"] is not None and entry["kind"] == "orca":
            candidates.append((entry["name"], entry["exe"]))
    if preferred:
        match = next((i for i, (name, _) in enumerate(candidates) if name == preferred), None)
        if match is not None:
            candidates.insert(0, candidates.pop(match))
    found = [exe for _, exe in candidates]
    if printer:
        for exe in found:
            bundle = vendors(exe)
            if bundle and _find_machine(bundle, printer, nozzle) is not None:
                return exe
    return found[0] if found else None


def _discover(names):
    # Scan only on a Windows miss, and only once for this set of slicers.
    registry, commands = functools.cache(_registry_paths), functools.cache(_commands)
    return [(name, exe) for name in names if (exe := _installed(name, registry, commands)) is not None]


def _commands():
    """[(folder, what is in it)] of everything on PATH, read once for all slicers and not once for each name one could have."""
    out = []
    for folder in os.get_exec_path():
        with contextlib.suppress(OSError):
            out.append((folder, set(os.listdir(folder))))
    return out


def _installed(name, registry=None, commands=_commands):
    """One slicer's executable: macOS keeps it in a bundle. Windows installers use
    Program Files or the user's Programs folder. Linux uses a command, an
    AppImage on PATH, or its official Flatpak. A Flatpak is returned as its
    command prefix; `run` appends the slicing arguments in exactly the same way it does
    for an executable.
    """
    if sys.platform == "darwin":
        roots = [APPLICATIONS]
        # An explicit root keeps tests and scratch sessions from finding real user installs.
        if "NURB_SLICER_APPLICATIONS" not in os.environ:
            roots.append(pathlib.Path.home() / "Applications")
        bundles = MAC_BUNDLES.get(name, (f"{name}.app",))
        for bundle_dir in (root / bundle for root in roots for bundle in bundles):
            direct = bundle_dir / "Contents" / "MacOS" / name
            if direct.is_file():
                return direct
            if bundle_dir.is_dir():
                exe = _bundle_executable(bundle_dir)
                if exe is not None:
                    return exe
    for command in COMMANDS.get(name, (name, name.lower())):
        # Windows adds an ending to a command, so only there its name says nothing.
        if sys.platform != "win32" and not any(command in there for _, there in commands()):
            continue
        found = shutil.which(command)
        if found:
            return pathlib.Path(found)
    if sys.platform == "win32":
        found = next((path for path in _windows_installs(name) if path.is_file()), None)
        return found if found is not None else _windows_registry_slicer(name, registry)
    if sys.platform == "darwin":
        return None  # the rest is for Linux, and looks through every file on PATH
    # AppImage filenames carry a version, so `which` cannot name one exactly.
    # Looking only on PATH keeps discovery explicit and bounded.
    patterns = (f"{name}*.AppImage", f"{name.replace('Studio', '_Studio')}*.AppImage")
    if name == "FlashStudio":
        patterns += ("Flash.Studio*.AppImage",)
    for folder, there in commands():
        for pattern in patterns:
            for found in sorted(fnmatch.filter((one for one in there if one.endswith(".AppImage")), pattern)):
                if (found := pathlib.Path(folder, found)).is_file() and os.access(found, os.X_OK):
                    return found
    app_id = FLATPAKS.get(name)
    flatpak = shutil.which("flatpak")
    if app_id and flatpak and any(root.is_dir() for root in _flatpak_roots(app_id)):
        return (flatpak, "run", app_id)
    return None


def _windows_installs(name):
    roots = [pathlib.Path(os.environ[key]) for key in ("ProgramW6432", "ProgramFiles", "ProgramFiles(x86)") if os.environ.get(key)]
    if local := os.environ.get("LOCALAPPDATA"):
        roots.append(pathlib.Path(local) / "Programs")
    return [root.joinpath(*relative) for root in dict.fromkeys(roots) for relative in WINDOWS_INSTALLS.get(name, ())]


# The executable names each slicer's Windows build ships, lowercased. The fixed
# paths above cover the install folders this code knows; the registry covers the
# rest, because a Windows installer is required to say where it put the app.
WINDOWS_EXES = {
    "OrcaSlicer": ("orca-slicer.exe", "orcaslicer.exe"),
    "BambuStudio": ("bambu-studio.exe", "bambustudio.exe"),
    "PrusaSlicer": ("prusa-slicer.exe", "prusaslicer.exe"),
    "ElegooSlicer": ("elegoo-slicer.exe", "elegooslicer.exe"),
    "SnapmakerOrca": ("snapmaker-orca.exe", "snapmakerorca.exe"),
    "CrealityPrint": ("crealityprint.exe", "creality-print.exe"),
    "AnycubicSlicerNext": ("anycubicslicernext.exe", "anycubic-slicer-next.exe"),
    "QIDIStudio": ("qidi-studio.exe", "qidistudio.exe"),
    "FlashStudio": ("flash studio.exe",),
}


def _registry_paths():
    """(exe paths, directories) the Windows registry names for installed apps.

    Uninstall entries carry DisplayIcon and InstallLocation, and the URL protocols
    an installer registers carry the executable in their open command. Snapmaker's
    installer, for one, puts the app somewhere the fixed paths never guessed.
    Read-only lookups that answer None when anything at all goes wrong:
    discovery must never crash over the registry.
    """
    if sys.platform != "win32":
        return [], []
    try:
        import winreg
    except ImportError:
        return [], []
    exes, dirs = [], []
    # (hive, access mask). The mask carries the registry view: without it both
    # HKLM passes would read the process default view twice.
    roots = (
        (winreg.HKEY_LOCAL_MACHINE, int(winreg.KEY_WOW64_64KEY) | int(winreg.KEY_READ)),
        (winreg.HKEY_LOCAL_MACHINE, int(winreg.KEY_WOW64_32KEY) | int(winreg.KEY_READ)),
        (winreg.HKEY_CURRENT_USER, int(winreg.KEY_READ)),
    )

    def subkeys(hive, access, path):
        try:
            with winreg.OpenKey(hive, path, 0, access) as key:
                count = winreg.QueryInfoKey(key)[0]
                for index in range(count):
                    yield winreg.EnumKey(key, index)
        except OSError:
            return

    def value(hive, access, key_path, name):
        try:
            with winreg.OpenKey(hive, key_path, 0, access) as handle:
                found, _ = winreg.QueryValueEx(handle, name)
                return str(found)
        except (KeyError, OSError):
            return None

    uninstall = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall"
    for hive, access in roots:
        for entry in dict.fromkeys(subkeys(hive, access, uninstall)):
            icon = value(hive, access, f"{uninstall}\\{entry}", "DisplayIcon") or ""
            # DisplayIcon may be `"C:\path\app.exe",0` or a bare folder.
            icon = icon.strip('"').split('",')[0].split(",")[0].strip()
            if icon.lower().endswith(".exe"):
                exes.append(pathlib.Path(icon))
            location = value(hive, access, f"{uninstall}\\{entry}", "InstallLocation")
            if location:
                dirs.append(pathlib.Path(location.strip('"')).resolve())
    # A slicer that registered its URL protocol pointed its open command at its exe.
    for hive, access in roots:
        for scheme in ("snapmaker-orca", "Snapmaker_Orca", "orcaslicer", "OrcaSlicer"):
            command = None
            try:
                with winreg.OpenKey(hive, rf"SOFTWARE\Classes\{scheme}\shell\open\command", 0, access) as key:
                    command, _ = winreg.QueryValueEx(key, "")
            except (KeyError, OSError):
                continue
            if command:
                found = re.match(r'^\s*"?(.+?\.exe)"?', command.strip(), re.IGNORECASE)
                if found:
                    exes.append(pathlib.Path(found.group(1)))
    return exes, dirs


def _windows_registry_slicer(name, registry=None):
    """The installed slicer's exe, from what the registry says, or None."""
    wanted = WINDOWS_EXES.get(name, ())
    exes, dirs = (registry or _registry_paths)()
    for exe in exes:
        if exe.name.lower() in wanted and exe.is_file():
            return exe
    # InstallLocation alone: look for the known names inside the folder.
    for folder in dirs:
        for exe_name in wanted:
            candidate = folder / exe_name
            if candidate.is_file():
                return candidate
    return None


def _cli_command(exe, *paths):
    """Keep GUI discovery separate from Windows' console wrapper for captured output.
    A Flatpak has a private /tmp, where the scratch folders usually are, so it is
    handed each folder the slice reads or writes."""
    if isinstance(exe, tuple):
        flatpak, run, *rest = exe
        folders = {pathlib.Path(p).resolve() for p in paths}
        shared = sorted({str(f.parent if f.is_file() else f) for f in folders})
        return [flatpak, run, *(f"--filesystem={folder}" for folder in shared), *rest]
    path = pathlib.Path(exe)
    if sys.platform == "win32" and path.suffix.lower() == ".exe":
        console = path.with_name(f"{path.stem}-console.exe")
        if console.is_file():
            path = console
    return [str(path)]


# When a slicer counts as waiting for somebody, in seconds. Under LOADED of processor time the system is
# still reading or checking the program, and past WORKED it has begun, and nothing it does then ends it.
IDLE = 12.0
STILL = 0.05
LOADED, WORKED = 0.1, 1.0


class Waiting(Unavailable):
    """The slicer asks something where nobody sees it, so trying it another way asks again."""


def _start(command, exe, out_dir, timeout):
    """Run a slicer's command line and hand back what it said.

    After one crash, macOS can ask an app at its next start whether to open its windows again,
    command line or not, and nobody sees that question: the slicer then waits for good. It takes
    no argument against it, and the switch is in the person's own settings, which are not nurb's to change.
    """
    from . import only_a_test

    only_a_test.slicer(command)
    began = time.monotonic()
    for _ in range(2):  # one that was only slow gets a second try before anybody hears of it
        over, stuck = threading.Event(), []
        if sys.platform == "darwin":
            threading.Thread(target=_watch, args=(str(out_dir), over, stuck), daemon=True).start()
        try:
            done = subprocess.run(
                command, capture_output=True, text=True, timeout=timeout and max(timeout - (time.monotonic() - began), 1),
                creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0,
            )
        finally:
            over.set()
        if not stuck:
            return done
    name = DISPLAY_NAMES.get(label(exe), label(exe))
    raise Waiting(f"{name} is waiting for an answer, most likely whether to open its windows again. Open {name} once, answer its question, then print again")


def _watch(out_dir, over, stuck):
    """End the slicer that writes to `out_dir` if it only waits before it began, and say so in `stuck`."""
    def told(*command):
        with subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True) as process:
            return process.communicate()[0]

    looks, step = {}, IDLE / 4  # by process, what it had used of the processor and how often it had used no more
    last = _clock_now()
    while not over.wait(step):
        before, last = last, _clock_now()
        if last - before > 2 * step + 1:
            looks.clear()  # the computer slept, or is too busy to look on time
            continue
        patience = 4 * max(1.0, os.getloadavg()[0] / (os.cpu_count() or 1))
        for pid in told("/usr/bin/pgrep", "-P", str(os.getpid()), "-f", re.escape(out_dir)).split():
            state, _, clock = told("/bin/ps", "-o", "stat=,time=", "-p", pid).strip().partition(" ")
            used = sum(float(part) * 60**n for n, part in enumerate(reversed(re.findall(r"[\d.]+", clock))))
            before, still = looks.get(pid, (used, 0))
            # Anything but sleeping is reading the disk, stopped or at work.
            if state[:1] not in ("S", "I") or not LOADED <= used < WORKED or used - before >= STILL:
                looks[pid] = used, 0
                continue
            looks[pid] = before, still + 1
            if still + 1 > patience and not over.is_set():
                stuck.append(pid)
                os.kill(int(pid), signal.SIGKILL)
                return


def _clock_now():
    """The time on the wall, which goes on while the computer sleeps."""
    return time.time()


# PrusaSlicer speaks a different CLI and keeps its profiles as INI bundles, so it never
# slices here. It is still the slicer a Prusa owner has tuned, so a part for a Prusa
# opens in it. Prusa's own installer puts it inside a folder of its drivers.
PRUSA = ("PrusaSlicer.app", "Original Prusa Drivers/PrusaSlicer.app")


def installed():
    """Every installed slicer, as (name, bundle or executable), for Settings."""
    bundles = [APPLICATIONS / b for b in PRUSA] if sys.platform == "darwin" else []
    prusa = next((b for b in bundles if (b / "Contents" / "MacOS" / "PrusaSlicer").is_file()), None)
    if prusa:
        return [*_discover(SLICERS), ("PrusaSlicer", prusa)]
    return _discover((*SLICERS, "PrusaSlicer"))


def opener(printer=None, brand=None, preferred=None, *, have=None):
    """The slicer app a part for this machine should open in, as (name, path), or None.

    When the printer has an explicit preferred slicer, use it if it is installed.
    Otherwise a Prusa opens in PrusaSlicer when it is here, and anything else opens in
    the slicer that carries the machine, so the settings the 3MF embeds came from the
    same slicer reading it.
    """
    if have is None:
        have = installed()
    custom = [e for e in _custom_entries() if e["exists"]]
    if preferred:
        picked = next((entry for entry in have if entry[0] == preferred), None)
        if picked:
            return picked
        picked_custom = next(((e["name"], e["path"]) for e in custom if e["name"] == preferred), None)
        if picked_custom:
            return picked_custom
    prusa = next((entry for entry in have if entry[0] == "PrusaSlicer"), None)
    if brand == "Prusa" and prusa:
        return prusa
    candidates = [entry for entry in have if entry[0] != "PrusaSlicer"]
    engine = _choose_app(candidates, custom, printer, NOZZLE, preferred)
    if engine is not None:
        matched = next((entry for entry in have if entry[1] == engine), None)
        if matched:
            return matched
        matched_custom = next(((e["name"], e["path"]) for e in custom if e["exe"] == engine), None)
        if matched_custom:
            return matched_custom
    return prusa or ((custom[0]["name"], custom[0]["path"]) if custom else None)


def prusaslicer(preferred=None):
    """PrusaSlicer's executable (or Flatpak command prefix), or None."""
    if preferred:
        for entry in _custom_entries():
            if entry["name"] == preferred and entry["exists"] and entry["exe"] is not None and entry["kind"] == "prusa":
                return entry["exe"]
    for name, path in installed():
        if name == "PrusaSlicer":
            if isinstance(path, tuple) or path.suffix != ".app":
                return path
            return path / "Contents" / "MacOS" / "PrusaSlicer"
    for entry in _custom_entries():
        if entry["exists"] and entry["exe"] is not None and entry["kind"] == "prusa":
            return entry["exe"]
    return None


# What `tuned` decides, in PrusaSlicer's own key names. The values already agree.
PRUSA_KEYS = {
    "sparse_infill_pattern": "fill_pattern",
    "sparse_infill_density": "fill_density",
    "wall_loops": "perimeters",
    "brim_type": "brim_type",
    "brim_width": "brim_width",
    "spiral_mode": "spiral_vase",
    "top_shell_layers": "top_solid_layers",
    "enable_support": "support_material",
    "support_on_build_plate_only": "support_material_buildplate_only",
}


def _prusa_bundle(exe):
    """Prusa's own vendor bundle: one INI holding every printer, print and filament.

    Inside the .app on a Mac, beside the executable on Windows. On Linux, in a
    package's share folder, inside the Flatpak, or, for an AppImage that is only
    mounted while it runs, the copy PrusaSlicer keeps in its config folder after its
    first launch.
    """
    name = "PrusaResearch.ini"
    candidates = []
    if not isinstance(exe, tuple):
        exe = pathlib.Path(exe)
        for path in dict.fromkeys([exe, exe.resolve()]):
            candidates += [
                path.parent.parent / "Resources" / "profiles" / name,
                path.parent / "resources" / "profiles" / name,
                path.parent / "resources" / "profiles" / "PrusaResearch" / name,
                path.parent.parent / "share" / "PrusaSlicer" / "profiles" / name,
                path.parent.parent / "share" / "prusa-slicer" / "profiles" / name,
            ]
    else:
        for root in _flatpak_roots(FLATPAKS["PrusaSlicer"]):
            candidates.append(root / "files" / "share" / "PrusaSlicer" / "profiles" / name)
    if sys.platform.startswith("linux"):
        home = pathlib.Path.home()
        config = pathlib.Path(os.environ.get("XDG_CONFIG_HOME") or home / ".config")
        candidates += [
            config / "PrusaSlicer" / "vendor" / name,
            home / ".var" / "app" / FLATPAKS["PrusaSlicer"] / "config" / "PrusaSlicer" / "vendor" / name,
        ]
    return next((c for c in candidates if c.is_file()), None)


def _ini(path):
    """`[kind:name]` sections as {(kind, name): {key: value}}."""
    sections, current = {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        head = re.match(r"^\[(\w+):(.+)\]\s*$", line)
        if head:
            current = sections.setdefault((head[1], head[2]), {})
        elif current is not None and "=" in line and not line.lstrip().startswith("#"):
            key, value = line.split("=", 1)
            current[key.strip()] = value.strip()
    return sections


def _prusa_flat(sections, kind, name, seen=()):
    """One complete preset. `inherits` lists parents left to right, later ones winning,
    and the preset's own keys win over all of them, which is PrusaSlicer's own order."""
    if name in seen:
        raise Unavailable(f"PrusaSlicer profile inheritance loops at {name!r}")
    if (kind, name) not in sections:
        raise Unavailable(f"PrusaSlicer has no {kind} profile {name!r}")
    own = dict(sections[(kind, name)])
    full = {}
    for parent in filter(None, (p.strip() for p in own.pop("inherits", "").split(";"))):
        full.update(_prusa_flat(sections, kind, parent, (*seen, name)))
    full.update(own)
    return full


def prusa_nozzle(preset, nozzle):
    """The PrusaSlicer printer preset for `nozzle`. Prusa names the 0.4 one either with
    the size (`MK4S 0.4 nozzle`) or without it (`MINI & MINI+ Input Shaper`), and every
    other size with it."""
    bare = preset.removesuffix(f" {NOZZLE} nozzle")
    return bare if nozzle == NOZZLE and bare == preset else f"{bare} {nozzle} nozzle"


@functools.lru_cache(maxsize=64)
def nozzle_sizes(slicer, prusa=None):
    """The nozzle sizes an installed slicer has a machine preset for, or None when no
    slicer here knows the machine. Cached: the bundles change with an app update, not
    between two looks at the same project."""
    found = set()
    exe = prusaslicer() if prusa else None
    if exe and _prusa_bundle(exe):
        base = prusa.removesuffix(f" {NOZZLE} nozzle")
        sizes = re.compile(rf"{re.escape(base)}(?: (\d\.\d+) nozzle)?")
        for kind, name in _ini(_prusa_bundle(exe)):
            hit = sizes.fullmatch(name) if kind == "printer" else None
            if hit:
                found.add(hit[1] or NOZZLE)
    slicer_paths = [path for _, path in installed()] + [
        e["exe"] for e in _custom_entries() if e["exists"] and e["exe"] is not None and e["kind"] == "orca"
    ]
    if slicer:
        pattern = _machine_pattern(slicer)
        for path in slicer_paths:
            bundle = vendors(path)
            if not bundle:
                continue
            for machine_path in _machine_files(bundle):
                hit = pattern.fullmatch(machine_path.stem)
                if hit:
                    found.add(hit.group(1) or hit.group(2))
    return sorted(found) or None


def prusa_presets(exe, preset, layer="0.20", filament="PLA"):
    """The printer, print and filament PrusaSlicer slices this machine with.

    Returns three (name, settings) pairs. The print is the printer's own default at
    `layer`, and the filament is the generic one Prusa tunes for this printer's nozzle,
    found through the suffix its default filament carries (`@MK4S`), because a
    generic profile is what a spool from any shop prints with.
    """
    bundle = _prusa_bundle(exe)
    if bundle is None:
        raise Unavailable("found PrusaSlicer but not its Prusa profiles")
    sections = _ini(bundle)
    printer = _prusa_flat(sections, "printer", preset)
    default = printer.get("default_print_profile", "")
    at_layer = re.sub(r"^\d\.\d+mm", f"{layer}mm", default)
    # Prusa's bundle can name a default that it never defines (the MINI's 0.6 nozzle
    # does), so a print for the same machine and nozzle stands in, at `layer` if any is.
    tag = default.rsplit("@", 1)[-1]
    kin = sorted((n for k, n in sections if k == "print" and n.endswith(f"@{tag}")), key=lambda n: not n.startswith(f"{layer}mm"))
    process = next((p for p in (at_layer, default, *kin) if ("print", p) in sections), default)
    stock = printer.get("default_filament_profile", "").strip('"')
    suffix = stock.split("@", 1)[1] if "@" in stock else None
    model = sections.get(("printer_model", printer.get("printer_model", "")), {})
    offered = [m.strip().strip('"') for m in model.get("default_materials", "").split(";")]
    wanted = [f"Generic {filament} @{suffix}", f"Prusament {filament} @{suffix}"] if suffix else []
    matching = [m for m in offered if re.search(rf"(?<![\w-]){re.escape(filament)}(?![\w-])", m)]
    # The model's list names one nozzle's variant (`@COREONE HF0.4`); this nozzle's own
    # variant of the same spool comes first, so a 0.6 does not slice with 0.4 limits.
    wanted += [f"{m.split('@', 1)[0]}@{suffix}" for m in matching if suffix and "@" in m] + matching
    material = next((m for m in wanted if ("filament", m) in sections), None)
    if material is None:
        raise Unavailable(f"PrusaSlicer ships no {filament} profile for {preset!r}")
    return (
        (preset, printer),
        (process, _prusa_flat(sections, "print", process)),
        (material, _prusa_flat(sections, "filament", material)),
    )


def prusa_run(model, target, exe, presets, settings=None, timeout=None, arrange=True):
    """Slice one model with PrusaSlicer, and return ((seconds, grams), path) like `run`.

    Each preset is flattened into its own file and loaded in order, so nothing in the
    person's own PrusaSlicer setup is read or changed; the scratch `--datadir` is what
    keeps it that way. Binary G-code is off because the totals are read as text.
    """
    target = pathlib.Path(target)
    out_dir = target.parent / f".{target.stem}.slicing"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.unlink(missing_ok=True)
    shutil.rmtree(out_dir, ignore_errors=True)
    out_dir.mkdir(parents=True)
    try:
        loads = []
        # The plate is laid out around zero, which is the front left corner of this bed.
        bed = [[float(n) for n in corner.split("x")] for corner in presets[0][1].get("bed_shape", "").split(",") if corner]
        place = ["--center", ",".join(f"{(min(side) + max(side)) / 2:g}" for side in zip(*bed))] if bed else []
        for kind, (_, data) in zip(("printer", "print", "filament"), presets):
            data = {k: v for k, v in data.items() if not k.startswith("compatible_")}
            if kind == "printer":
                data["binary_gcode"] = "0"
            if kind == "print" and settings:
                data.update({PRUSA_KEYS[k]: v for k, v in settings.items() if k in PRUSA_KEYS})
                if settings.get("enable_support") == "1":
                    data.update(support_material_auto="1", support_material_style="organic")
            full = out_dir / f"{kind}.ini"
            full.write_text("".join(f"{k} = {v}\n" for k, v in data.items()), encoding="utf-8")
            loads += ["--load", str(full)]
        done = _start(
            [*_cli_command(exe, out_dir, model, target.parent), "--datadir", str(out_dir / "data"), *loads, *place, *([] if arrange else ["--dont-arrange"]), "--export-gcode", "--output", str(target), str(model)],
            exe, out_dir, timeout,
        )
        if done.returncode != 0 or not target.is_file():
            raise Unavailable(f"PrusaSlicer refused this model: {_why(done, out_dir)}")
    finally:
        shutil.rmtree(out_dir, ignore_errors=True)
    # It skips a piece that is off the bed and still succeeds, and half a weight is worse than none.
    pieces = _pieces(model)
    if pieces > 1 and _printed(target) != pieces:
        raise Unavailable("PrusaSlicer could not fit every piece on the bed.")
    # PrusaSlicer writes its totals ahead of a long config dump, past where `_tail` reads.
    tail = _tail(target, 65536)
    said = PRUSA_TIME.search(tail)
    return ((_clock(said[1]) if said else None), _grams(tail)), target


def vendors(exe):
    """The slicer's bundled profile tree."""
    paths = [] if isinstance(exe, tuple) else [pathlib.Path(exe), pathlib.Path(exe).resolve()]
    flavor = _flavor(exe)
    candidates = []
    for path in dict.fromkeys(paths):
        candidates += [
            path.parent.parent / "Resources" / "profiles",  # macOS bundle
            path.parent / "resources" / "profiles",  # unpacked AppImage
            path.parent.parent / "resources" / "profiles",
        ]
        prefix = path.parent.parent
        for name in _resource_names(flavor):
            candidates += [
                prefix / "share" / name / "profiles",
                prefix / "share" / name / "resources" / "profiles",
                prefix / "share" / name / "system",
            ]
    candidates += _user_profile_roots(flavor)
    app_id = next((a for a in FLATPAKS.values() if isinstance(exe, tuple) and a in exe), None)
    for root in _flatpak_roots(app_id) if app_id else ():
        files = root / "files" / "share"
        candidates.append(root / "files" / "resources" / "profiles")
        for name in _resource_names(flavor):
            candidates += [
                files / name / "profiles",
                files / name / "resources" / "profiles",
                files / name / "system",
            ]
    found = [root for root in candidates if root.is_dir()]
    # OrcaSlicer 2.5 caches only the vendors a person installed, as packs, so a folder
    # that holds no machine at all is passed over for one that does.
    root = next((r for r in found if any(r.glob("*/machine/**/*.json")) or any(r.glob("*.opc"))), found[0] if found else None)
    return _tree(root) if root else None


def _tree(root):
    """A profile folder as JSON, OrcaSlicer 2.5's packed vendors unpacked into scratch."""
    if not any(root.glob("*.opc")):
        return root
    from . import db, opc

    return opc.unpacked(root, db.home() / "scratch" / "slicer-profiles")


def label(exe):
    """A slicer name suitable for an error, whether it is a path or Flatpak command."""
    return _flavor(exe)


def _flavor(exe):
    """The application family, from a path or Flatpak command."""
    said = " ".join(str(v) for v in exe) if isinstance(exe, tuple) else str(exe)
    low = said.lower()
    if re.match(r"flash[ ._-]?studio(?:[ ._-]|$)", pathlib.Path(low).name):
        return "FlashStudio"
    if "elegoo" in low:
        return "ElegooSlicer"
    if "snapmaker" in low:
        return "SnapmakerOrca"
    if "creality" in low:
        return "CrealityPrint"
    if "anycubic" in low:
        return "AnycubicSlicerNext"
    if "qidi" in low:
        return "QIDIStudio"
    if "orca" in low:
        return "OrcaSlicer"
    return "BambuStudio"


def _resource_names(flavor):
    return (flavor, flavor.lower(), flavor.replace("Slicer", "-slicer").replace("Studio", "-studio").lower())


def _flatpak_roots(app_id):
    if not app_id:
        return ()
    home = pathlib.Path.home()
    return (
        home / ".local" / "share" / "flatpak" / "app" / app_id / "current" / "active",
        pathlib.Path("/var/lib/flatpak/app") / app_id / "current" / "active",
    )


def _own_roots(flavor):
    """Where the slicer keeps the presets a person saved, one folder per account."""
    return _profile_roots(flavor, "user")


def _profile_roots(flavor, kind):
    # Flash Studio still stores presets under its old name.
    if flavor == "FlashStudio":
        flavor = "Orca-Flashforge"
    home = pathlib.Path.home()
    config = pathlib.Path(os.environ.get("XDG_CONFIG_HOME", home / ".config"))
    windows = [pathlib.Path(os.environ["APPDATA"]) / flavor / kind] if sys.platform == "win32" and os.environ.get("APPDATA") else []
    roots = windows + [
        home / "Library" / "Application Support" / flavor / kind,
        config / flavor / kind,
    ]
    if flavor in FLATPAKS:
        roots.append(home / ".var" / "app" / FLATPAKS[flavor] / "config" / flavor / kind)
    return roots


def user_presets(exe, kind, machine_path=None):
    """The person's own `kind` presets ("process" or "filament") in this slicer, as
    {name: path}, only those that fit `machine_path` when it is given. A saved preset
    lists its machines or takes its parent's list, the slicer's own rule."""
    found = {}
    templates = {}
    for root in _own_roots(_flavor(exe)):
        for path in sorted(root.glob(f"*/{kind}/*.json")):
            data = _readable(path)
            name = data.get("name") or path.stem
            if name in found or data.get("instantiation") == "false":
                continue
            if machine_path is not None:
                fits = data.get("compatible_printers")
                if not fits and data.get("inherits"):
                    parent = _parent_profile(path, data["inherits"])
                    try:
                        fits = _flatten(parent, templates=templates).get("compatible_printers") if parent else None
                    except Unavailable:
                        continue
                if fits and machine_path.stem not in fits:
                    continue
            found[name] = path
    return found


def layer_height(process):
    """The layer height a process slices at, in mm, as its settings say it, or None.
    From the settings rather than the name, which a person's own preset need not carry."""
    try:
        return _flatten(process).get("layer_height")
    except Unavailable:
        return None


def own_preset(exe, kind, name, machine_path):
    """The path of the person's preset called `name`, or None when they named none."""
    if not name:
        return None
    path = user_presets(exe, kind, machine_path).get(name)
    if path is None:
        word = "print" if kind == "process" else "filament"
        raise Unavailable(f'{label(exe)} has no {word} preset called "{name}" for the {machine_path.stem}')
    return path


def _user_profile_roots(flavor):
    """Profile caches written after an AppImage or Flatpak has run once."""
    return _profile_roots(flavor, "system")


def _readable(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}  # a template fragment or a file this version writes differently


_ANY_MACHINE = re.compile(r"^(.+?) (?:\((\d+(?:\.\d+)?) nozzle\)|(\d+(?:\.\d+)?) nozzle)$", re.IGNORECASE)


def _machine_pattern(name, nozzle=None):
    """Match OrcaSlicer/Bambu machine filenames across vendor naming quirks:
    `Name 0.4 nozzle`, `Name 0.4 Nozzle`, and `Name (0.4 nozzle)`."""
    if nozzle is not None:
        n = re.escape(nozzle)
        return re.compile(rf"^{re.escape(name)} (?:\({n} nozzle\)|{n} nozzle)$", re.IGNORECASE)
    return re.compile(rf"^{re.escape(name)} (?:\((\d+(?:\.\d+)?) nozzle\)|(\d+(?:\.\d+)?) nozzle)$", re.IGNORECASE)


def _machine_files(profiles):
    """All machine JSON files in a profile bundle, including nested vendor folders (Elegoo)."""
    return sorted(profiles.glob("*/machine/**/*.json"))


def _vendor_parts(path):
    """(profiles_root, vendor_dir, kind_dir, kind) for a preset anywhere under machine/process/filament."""
    path = pathlib.Path(path)
    for parent in path.parents:
        if parent.name in ("machine", "process", "filament"):
            vendor = parent.parent
            return vendor.parent, vendor, parent, parent.name
    return path.parents[2], path.parents[1], path.parent, path.parent.name


def _find_machine(profiles, name, nozzle=NOZZLE):
    exact = _machine_pattern(name, nozzle)
    for candidate in _machine_files(profiles):
        if exact.fullmatch(candidate.stem):
            return candidate
    return None


def machine(profiles, name, nozzle=NOZZLE):
    """The vendor profile for a machine, by the name a slicer knows it under."""
    found = _find_machine(profiles, name, nozzle)
    if found is not None:
        return found
    all_machines = [p for p in _machine_files(profiles) if _ANY_MACHINE.fullmatch(p.stem)]
    any_nozzle = _machine_pattern(name)
    nozzles = sorted(
        {
            hit.group(1) or hit.group(2)
            for path in all_machines
            if (hit := any_nozzle.fullmatch(path.stem))
        }
    )
    if nozzles:
        raise Unavailable(
            f"this slicer has no {nozzle}mm profile for {name!r}.\n"
            f"  For this machine it has: {', '.join(f'{size}mm' for size in nozzles)} nozzle."
        )
    have = sorted({_ANY_MACHINE.fullmatch(p.stem).group(1) for p in all_machines})
    # Its neighbours, not the first six alphabetically: someone whose MK4S is missing
    # needs to know which Prusas are here, and a list starting at Anker tells them
    # nothing except that the list is long.
    family = name.split()[0]
    near = [m for m in have if m.startswith(family)]
    raise Unavailable(
        f"this slicer has no profile for {name!r} with a {nozzle}mm nozzle.\n"
        + (
            f"  From the same maker it has: {', '.join(near)}.\n"
            if near
            else f"  It has nothing from {family} at all, out of {len(have)} machines.\n"
        )
        + "  OrcaSlicer carries the widest set if yours is missing here."
    )


def _compatible(folder, printer, prefer, fallback=True, whole=False):
    """The best profile in `folder` that this printer can actually use.

    `compatible_printers` is the vendor bundle's own answer to which process goes with
    which machine, so it is the thing to ask rather than matching on the name suffixes,
    which differ per vendor and change between releases.
    """
    usable = []
    if not folder.is_dir():
        return None
    for path in sorted(folder.rglob("*.json")):
        data = _readable(path)
        if data.get("instantiation") != "true":
            continue
        if printer in data.get("compatible_printers", []):
            usable.append(path)
    if not usable:
        return None
    for want in prefer:
        for path in usable:
            matches = (
                re.search(rf"(?<![\w-]){re.escape(want)}(?![\w-])", path.stem, re.IGNORECASE)
                if whole
                else want.lower() in path.stem.lower()
            )
            if matches:
                return path
    return usable[0] if fallback else None


def profiles_for(machine_path, layer="0.20", filament="PLA"):
    """The process and filament this machine should slice with.

    Both are picked rather than configured, and the picks get printed, because a
    prediction is only worth reading next to the settings that produced it.
    """
    printer = machine_path.stem
    _, vendor, _, _ = _vendor_parts(machine_path)
    # A 0.2 nozzle has no 0.20mm profile, and the first "Standard" by name is its slowest: 0.06mm
    # layers, five times as long. What the maker opens the printer with is the one to take.
    usual = _flatten(machine_path).get("default_print_profile")
    process = _compatible(
        vendor / "process", printer, [f"{layer}mm Standard", f"{layer}mm", *([usual] if isinstance(usual, str) and usual else []), "Standard"]
    )
    stock = _compatible(
        vendor / "filament",
        printer,
        [f"{filament} Basic", filament],
        fallback=False,
        whole=True,
    )
    if not process or not stock:
        missing = "process" if not process else "filament"
        asked = f" matching {filament!r}" if missing == "filament" else ""
        raise Unavailable(
            f"this slicer ships no {missing} profile{asked} compatible with {printer!r}"
        )
    return process, stock


def _preset_args(out_dir, machine_path, process, filament, settings=None, colors=None, exclude=None, *, exe=None):
    """The `--load-*` arguments, with the presets flattened into `out_dir` first.

    `settings` lays over the flattened process profile, which is how `tuned` reaches
    both the G-code and the project 3MF through one seam: the slicer only ever sees a
    complete profile that already says gyroid.

    `colors` loads one filament per entry, the same preset in each, recolored where
    the entry is not None. A part on extruder 2 with one filament loaded prints on
    filament 1 without a word, so a part with text always gets its second filament.
    `filament` can be a list instead, one preset per entry, for a plate whose parts
    print in different materials. `exclude` replaces the machine's bed_exclude_area.
    """
    machine = _flatten(machine_path)
    process = _flatten(process)
    if exclude is not None:
        machine["bed_exclude_area"] = exclude
    ids = machine.get("printer_extruder_id") or []
    variants = machine.get("printer_extruder_variant") or []
    flash_multi = _flavor(exe) == "FlashStudio" and len(ids) > 1 and len(ids) == len(variants)
    if flash_multi:
        # The Creator 5 Pro ships a one-head process for a four-head machine.
        if "default_nozzle_volume_type" in machine:
            machine.setdefault("nozzle_volume_type", machine["default_nozzle_volume_type"])
        if process.get("print_extruder_id") == ["1"]:
            process.update(print_extruder_id=ids, print_extruder_variant=variants)
    if settings:
        process.update(settings)
    if settings or "different_settings_to_system" in process:
        # On open Bambu Studio refreshes unmarked keys from the stock preset. The list has a slot
        # for the process, one for each filament and one for the printer, and OrcaSlicer reads
        # them all from here, so a shorter list ends it (#1529). It fills in the filaments' itself.
        changed = process.get("different_settings_to_system") or [""]
        keys = set(changed[0].split(";")) - {""}
        process["different_settings_to_system"] = [";".join(sorted(keys.union(settings or ()))), *[""] * (len(colors or [None]) + 1)]
    flattened = []
    for kind, data in (("machine", machine), ("process", process)):
        full = out_dir / f"{kind}.json"
        full.write_text(json.dumps(data), encoding="utf-8", newline="\n")
        flattened.append(full)
    machine_full, process_full = flattened
    filaments = []
    for i, color in enumerate(colors or [None]):
        data = _flatten(filament[i] if isinstance(filament, list) else filament)
        if flash_multi:
            # Flash Studio 1.7.9 crashes on a missing lift override. "nil" inherits
            # the machine's value, and an explicit filament override still wins.
            for key in ("filament_retract_lift_above", "filament_retract_lift_below", "filament_retract_lift_enforce"):
                data.setdefault(key, ["nil"])
        if color:
            data["filament_colour"] = [color]
        full = out_dir / ("filament.json" if i == 0 else f"filament{i + 1}.json")
        full.write_text(json.dumps(data), encoding="utf-8", newline="\n")
        filaments.append(str(full))
    return [
        "--load-settings", f"{machine_full};{process_full}",
        "--load-filaments", ";".join(filaments),
    ]


def run(model, target, machine_path, process, filament, exe=None, plate=PLATE, settings=None, timeout=None, *, colors=None, counted=False, arrange=True):
    """Slice one model to `target`, and return what the slicer predicted.

    Returns ((seconds, grams), path). Either number can be None: a slicer that changes
    how it reports is a reason to say less, never a reason to make one up.

    The slicer names its own output after the plate, so it gets a scratch directory and
    the gcode is moved to the name the rest of build/ uses. A part is `thing.stl` and
    `thing.gcode`, not `thing.stl` and `gcode/thing/plate_1.gcode`.

    `--arrange` because an assembly's parts can outgrow one plate, and unarranged the
    slicer refuses the whole set. Arranged, it fills as many plates as it needs and the
    prediction is their sum; the gcode kept is the first plate's. A piece too big for a
    plate is left out without an error, so a short count is refused. `counted` also refuses
    a slicer that gives no count, for a caller that stakes a claim on the weight.
    `arrange` is off for copies already nested, which an arrange would pull apart again.
    """
    exe = exe or app()
    target = pathlib.Path(target)
    out_dir = target.parent / f".{target.stem}.slicing"
    target.parent.mkdir(parents=True, exist_ok=True)
    # A failed attempt must not leave yesterday's printable file looking current.
    target.unlink(missing_ok=True)
    out_dir.mkdir(parents=True, exist_ok=True)
    for stale in (*out_dir.glob("plate_*.gcode"), out_dir / "result.json"):
        stale.unlink(missing_ok=True)
    try:
        sliced_from, command = model, _cli_command(exe, out_dir, model)
        loads = _preset_args(out_dir, machine_path, process, filament, settings, colors, exe=exe)
        if arrange and _purges(_flatten(machine_path), process, filament, settings, colors):
            # Around the tower first, as a file of its own: a slicer refuses to print one in a place kept free.
            sliced_from = out_dir / "arranged.3mf"
            write_project(model, sliced_from, machine_path, process, filament, exe, settings, plate, colors, timeout, hotends=True)
            command, loads, arrange = _cli_command(exe, out_dir, sliced_from), [], False
        done = _start(
            [
                *command,
                "--curr-bed-type", plate,
                *loads,
                "--arrange", "1" if arrange else "0",
                "--slice", "0",
                "--outputdir", str(out_dir),
                str(sliced_from),
            ],
            exe, out_dir, timeout,
        )
        gcode = out_dir / "plate_1.gcode"
        if done.returncode != 0 or not gcode.is_file():
            raise Unavailable(f"the slicer refused this model: {_why(done, out_dir)}")
        if (pieces := _pieces(model)) > 1:
            sliced = _sliced(out_dir)
            if sliced is None and counted:
                raise Unavailable("the slicer did not say whether it included every piece")
            if sliced is not None and sliced < pieces:
                raise Unavailable("the slicer left out a piece, most likely one too big for the plate")
        predicted = _predicted(out_dir)  # read while both files are still together
        from .platform_support import patiently

        patiently(lambda: gcode.rename(target))
    finally:
        # In `finally` because the refusal path is the one that leaves debris, and a
        # hidden directory nobody looks in is one that never gets cleaned up by hand.
        shutil.rmtree(out_dir, ignore_errors=True)
    return predicted, target


def finer_filament(exe, name, machine_path):
    """The preset for the person's spool on a machine with a finer nozzle: their own when it
    fits, otherwise its maker's for that nozzle. Refuses when the maker has none, which is
    how they say a filament clogs it (wood, fiber, most glitter)."""
    own = user_presets(exe, "filament", machine_path).get(name)
    if own:
        return own
    path = user_presets(exe, "filament").get(name)
    came_from = (_readable(path).get("inherits") if path else None) or name
    spool = came_from.split("@")[0].strip()
    _, vendor, _, _ = _vendor_parts(machine_path)
    for path in sorted((vendor / "filament").rglob("*.json")):
        data = _readable(path)
        if path.stem.split("@")[0].strip() == spool and data.get("instantiation") == "true" and machine_path.stem in data.get("compatible_printers", []):
            return path
    raise Unavailable(f"{label(exe)} has no preset for {spool} on the {machine_path.stem}")


@functools.lru_cache(maxsize=64)
def takes(printer, nozzle, filament, preferred=None):
    """Whether the spool in the person's saved preset prints through this nozzle, by its maker's own list."""
    exe = app(printer=printer, nozzle=nozzle, preferred=preferred) if preferred else app(printer=printer, nozzle=nozzle)
    bundle = vendors(exe) if exe else None
    if bundle is None:
        return False
    try:
        finer_filament(exe, filament, machine(bundle, printer, nozzle))
    except Unavailable:
        return False
    return True


def kit(root, material=None, target=None, nozzle=None):
    """What upgrading a 3MF to carry print settings needs, or why it cannot. `material`
    is a part's own, when its card names one; otherwise the project's. `nozzle` is another
    one on the same printer, for a plate of fine pieces.

    Returns ((machine, process, filament, exe), None) when everything is in place,
    and (None, reason) when it is not. The reason is one line because a bare 3MF is
    the export working as it always has, not a failure to explain at length.
    """
    from . import checks

    if app() is None:
        return None, "no slicer found that can write these print settings"
    try:
        profile = target["profile"] if target else None
        wanted, _ = checks.slicer_name(root, profile)
        if not wanted:
            return None, "no printer is chosen for this project"
        size = nozzle or (target["nozzle"] if target else checks.nozzle(root))
        preferred = checks.slicer_app(root, profile)
        exe = app(printer=wanted, nozzle=size, preferred=preferred) if preferred else app(printer=wanted, nozzle=size)
        if exe is None:
            return None, "no slicer found that can write these print settings"
        bundle = vendors(exe)
        if bundle is None:
            return None, f"found {label(exe)} but not its profile bundle"
        machine_path = machine(bundle, wanted, size)
        project_material = (checks.printer(root).material or "PLA").upper()
        material = (material or project_material).upper()
        process, filament = profiles_for(machine_path, filament=material)
        own_process, own_filament = (None, None) if target else checks.presets(root)
        if material != project_material:
            own_filament = None  # a saved filament is the project's plastic, not this part's
        if nozzle:
            # Their own print preset is for the nozzle they usually have on.
            filament = finer_filament(exe, own_filament, machine_path) if own_filament else filament
        else:
            process = own_preset(exe, "process", own_process, machine_path) or process
            filament = own_preset(exe, "filament", own_filament, machine_path) or filament
    except (ValueError, Unavailable) as exc:
        return None, str(exc).splitlines()[0]
    return (machine_path, process, filament, exe), None


def _pieces(model):
    """How many separate pieces are in the file a slicer is handed."""
    if pathlib.Path(model).suffix != ".3mf":
        return 1
    with zipfile.ZipFile(model) as held:
        return sum(len(re.findall(rb"<item\b", held.read(name))) for name in held.namelist() if name.endswith(".model"))


def _printed(gcode):
    """How many pieces PrusaSlicer's own list says are in this file."""
    with gcode.open(encoding="utf-8", errors="replace") as lines:
        for line in lines:
            if line.startswith("; objects_info = "):
                return len(json.loads(line.partition("= ")[2])["objects"])
    return 0


def _has_regions(model):
    if pathlib.Path(model).suffix != ".3mf":
        return False
    with zipfile.ZipFile(model) as held:
        return any(b"modifier_part" in held.read(name) for name in held.namelist() if name.endswith(".config"))


def pricer(root, material=None):
    """One slicer and one set of presets, resolved once, for estimates that get compared.

    Returns price(model, target, settings, colors, timeout) -> (seconds, grams), and the
    words for what it slices with. Raises Unavailable with the reason when nothing here
    can slice for this project's printer.
    """
    from . import checks

    _, profile = checks.slicer_name(root)
    preset = checks.profiles().get(profile, {}).get("prusaslicer")
    prusa = prusaslicer(preferred=checks.slicer_app(root)) if preset and not any(checks.presets(root)) else None
    if prusa:
        presets = prusa_presets(prusa, prusa_nozzle(preset, checks.nozzle(root)), filament=(material or "PLA").upper())

        def price(model, target, settings, colors=None, timeout=None):
            if colors or _has_regions(model):
                # It gets one filament and drops the walls a region asks for.
                raise Unavailable("PrusaSlicer cannot price this part's colors or stronger regions from here")
            return prusa_run(model, target, prusa, presets, settings=settings, timeout=timeout)[0]

        return price, " / ".join(name for name, _ in presets)
    found, why = kit(root, material)
    if not found:
        raise Unavailable(why)
    from . import bending

    # Each slice reads the preset files again, and the person can save one in their slicer meanwhile.
    presets = bending.preset_digest(found)

    def price(model, target, settings, colors=None, timeout=None):
        answer = run(model, target, *found, settings=settings, timeout=timeout, colors=colors, counted=True)[0]
        if bending.preset_digest(found) != presets:
            raise Unavailable("The slicer's presets changed during the comparison. Try again.")
        return answer

    return price, " / ".join(pathlib.Path(part).stem for part in found[:3])


def filaments(machine_path, materials):
    """The filament preset for each of `materials`, on this machine."""
    return [profiles_for(machine_path, filament=m.upper())[1] for m in materials]


# Where each slicer reads a pause from a 3MF, both checked by slicing a written file.
# PrusaSlicer's GUI reads pauses when opening a project. Bambu Studio reads its own only from a project
# it wrote, so `write_project` adds it to one. Both pause at the start of the layer they
# name, before printing it; PrusaSlicer takes the first layer at or above the height,
# while Bambu Studio snaps to the nearest, so it is given the exact layer.
PRUSA_PAUSES = "Metadata/Prusa_Slicer_custom_gcode_per_print_z.xml"
BAMBU_PAUSES = "Metadata/custom_gcode_per_layer.xml"
PAUSE_MESSAGE = "Drop the hardware in"


def prusa_pause_files(heights):
    """PrusaSlicer's pauses at `heights`, where embedded hardware closes over."""
    # On launch PrusaSlicer imports only geometry without this entry (#677).
    # A blank config offers Open as project without replacing the user's presets.
    yield "Metadata/Slic3r_PE.config", "\n"
    codes = "".join(
        f'<code print_z="{h + 0.01:.3f}" type="1" extruder="1" color="" extra="{PAUSE_MESSAGE}" gcode="M601"/>\n'
        for h in heights
    )
    yield PRUSA_PAUSES, f'<?xml version="1.0" encoding="utf-8"?>\n<custom_gcodes_per_print_z>\n{codes}<mode value="SingleExtruder"/>\n</custom_gcodes_per_print_z>\n'


def first_layer_over(height, layer, first):
    """The top of the first layer printed over `height`: the one to pause before."""
    if height < first:
        return first
    return round(first + (math.floor((height - first) / layer + 1e-6) + 1) * layer, 3)


def bambu_pauses(heights, process):
    """Bambu Studio's pauses at `heights`, on the layers the flattened `process` prints."""
    layer = float(process.get("layer_height", "0.2"))
    first = float(process.get("initial_layer_print_height", layer))
    tops = sorted({first_layer_over(h, layer, first) for h in heights})
    codes = "".join(
        f'<layer top_z="{t:g}" type="1" extruder="1" color="" extra="{PAUSE_MESSAGE}" gcode="M400 U1"/>\n' for t in tops
    )
    return f'<?xml version="1.0" encoding="utf-8"?>\n<custom_gcodes_per_layer>\n<plate>\n<plate_info id="1"/>\n{codes}<mode value="SingleExtruder"/>\n</plate>\n</custom_gcodes_per_layer>\n'


def _purges(machine, process, filament, settings, colors):
    """What `tower.size` needs when a slicer makes a tower for these filaments, or None."""
    from . import tower

    if len(colors or ()) < 2 or not machine.get("printable_area"):
        return None
    presets = [_flatten(f) for f in (dict.fromkeys(filament) if isinstance(filament, list) else [filament])]
    return tower.facts(machine, {**_flatten(process), **(settings or {})}, presets)


def _stood(model, machine, purges, colors):
    """Where the tower goes on a plate of this file's pieces, as (settings that put it there, the
    corners to arrange around). From the command line a slicer packs a plain 3MF as if no tower
    came, and then stands it at 15, 220 on whatever is there."""
    from . import nest, tower

    xs, ys = zip(*_points(machine["printable_area"]))
    bed = nest.bed_of((max(xs) - min(xs), max(ys) - min(ys)), machine, tower.size(purges, len(colors), _tallest(model)))
    x0, y0, x1, y1 = (at + bed.origin[n % 2] for n, at in enumerate(bed.corners[-1]))
    return (
        {f"wipe_tower_{axis}": [f"{at:g}"] for axis, at in zip("xy", bed.tower)},
        [f"{x:g}x{y:g}" for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))],
    )


def _tallest(model):
    """How high the pieces in a file nurb wrote reach, in mm. They stand on the bed."""
    with zipfile.ZipFile(model) as held:
        return max((float(z) for name in held.namelist() if name.endswith(".model") for z in re.findall(rb'<vertex [^>]*z="([^"]+)"', held.read(name))), default=0.0)


def write_project(model, target, machine_path, process, filament, exe=None, settings=None, plate=PLATE, colors=None, timeout=None, pauses=None, arrange=True, notes=None, hotends=False):
    """Rewrite a bare 3MF as a project 3MF that carries its print settings.

    A bare 3MF is geometry and a unit; the settings a slicer honors on open live in
    `Metadata/project_settings.config`, a full dump of every process key in the
    slicer's own format. The slicer writes that file itself here, via `--export-3mf`
    with our overrides loaded, rather than nurb composing it: a hand-built config
    with keys missing crashes Bambu Studio's own loader outright (verified, exit
    -11), and the full key set changes with slicer releases, so the one program
    guaranteed to know this version's complete schema is the slicer being asked to
    read it back. `--arrange` because a bare 3MF carries no plate, and a project
    file whose part sits half off the bed opens as an error. Off for copies that `nest`
    has already placed in the bed's own coordinates.

    A plate in several colors is arranged around the tower the slicer purges into, whose place
    is excluded like the start lines are and given back after. The slicer leaves out a piece with
    no room beside it: in one color it gets a plate of its own, where no tower comes, and in
    several the file goes without a tower, which `notes` then says.

    `model` and `target` may be the same path: the export lands in a scratch
    directory and only replaces `target` once the slicer has succeeded.

    `pauses` are heights where embedded hardware closes over. The slicer drops a bare
    file's, so they are written into the project after, for both slicers. `hotends` lists the
    printer's own in the file, which Bambu Studio's window knows and its command line asks for.
    """
    exe = exe or app()
    target = pathlib.Path(target)
    out_dir = target.parent / f".{target.stem}.slicing"
    shutil.rmtree(out_dir, ignore_errors=True)
    out_dir.mkdir(parents=True)
    try:
        machine = _flatten(machine_path)
        stock = machine.get("bed_exclude_area") or []

        def wrote(name, settings, around=()):
            """The project the slicer makes of the model, arranged clear of what is excluded."""
            # The arrange keeps clear of the start lines only when they are excluded.
            kept = keep_clear(machine) + list(around)
            done = _start(
                [
                    *_cli_command(exe, out_dir, model),
                    "--curr-bed-type", plate,
                    *_preset_args(out_dir, machine_path, process, filament, settings, colors, exclude=kept, exe=exe),
                    "--arrange", "1" if arrange else "0",
                    "--export-3mf", name,
                    "--outputdir", str(out_dir),
                    str(model),
                ],
                exe, out_dir, timeout,
            )
            if done.returncode != 0 or not (out_dir / name).is_file():
                raise Unavailable(f"the slicer refused this model: {_why(done, out_dir)}")
            if kept != stock:
                changes["bed_exclude_area"] = stock
            return out_dir / name

        changes = {}  # what the finished file says otherwise than the slicer did
        purges, stands = _purges(machine, process, filament, settings, colors) if arrange else None, {}
        if purges:
            stands, around = _stood(model, machine, purges, colors)
            model = _centered(model, out_dir / pathlib.Path(model).name)
            written = wrote("project.3mf", {**(settings or {}), **stands}, around)
            if left := _left_out(written):
                # Without the tower's place there may be room, and then it says where.
                several = any(_objects(written).get(name, (None, 2))[1] > 1 for name in left)
                if several and purges["flushes"]:
                    raise Unavailable("a part leaves no room for the purge tower, and this printer needs one to change colors")
                if several:
                    settings, stands = {**(settings or {}), "enable_prime_tower": "0"}, {}
                    if notes is not None:
                        notes.append("no purge tower, because a part leaves no room for one")
                whole = wrote("whole.3mf", settings)
                if several:
                    written = whole
                else:
                    _own_plates(written, whole, left, machine)
            if notes is not None and (gone := len(_left_out(written))):
                notes.append(f"{gone} {'part does' if gone == 1 else 'parts do'} not fit on the bed and {'is' if gone == 1 else 'are'} on no plate")
        else:
            written = wrote("project.3mf", settings)
        if hotends and (most := machine.get("extruder_max_nozzle_count")):
            changes["extruder_nozzle_stats"] = changes["extruder_nozzle_stats_new"] = [f"Standard#{n}" for n in most]
        if stands:
            # Once for every plate: a slicer reads one place as the first plate's alone.
            many = max(len(_on_plates(written)), 1)
            changes.update({key: at * many for key, at in stands.items()})
        if changes:
            _change(written, changes)
        import zipfile

        if pauses:
            with zipfile.ZipFile(written, "a", zipfile.ZIP_DEFLATED) as archive:
                # The pause file names one plate. Never lose a pause to the slicer's arrangement.
                if archive.read("Metadata/model_settings.config").count(b"<plate>") > 1:
                    raise ValueError("Hardware pauses need a single plate. Export one plate at a time to keep the pauses.")
                archive.writestr(BAMBU_PAUSES, bambu_pauses(pauses, {**_flatten(process), **(settings or {})}))
                for name, content in prusa_pause_files(pauses):
                    archive.writestr(name, content)
        from .platform_support import patiently

        patiently(lambda: os.replace(written, target))
    except subprocess.TimeoutExpired:
        raise Unavailable(f"the slicer took longer than {timeout:g} seconds") from None
    finally:
        shutil.rmtree(out_dir, ignore_errors=True)
    return target


def keep_clear(machine):
    """The bed_exclude_area to arrange against: the printer's own, grown to cover the
    strip along the bed's front edge where its start G-code draws purge and
    calibration lines before every print. An X1 draws them up to 12 mm in, a P1 a
    line at 1.5 mm, and a part arranged over them prints on top of them."""
    stock = machine.get("bed_exclude_area") or []
    area = machine.get("printable_area") or []
    # Other printers can prime down the side and finish near the front (Ender-3 V2).
    # Only interpret the start sequences we know draw across the front.
    if not area or machine.get("printer_model") not in (
        "Bambu Lab X1", "Bambu Lab X1 Carbon", "Bambu Lab X1E", "Bambu Lab P1P", "Bambu Lab P1S",
    ):
        return stock
    gcode = machine.get("machine_start_gcode") or ""
    gcode = gcode if isinstance(gcode, str) else "".join(gcode)
    xs, ys = zip(*_points(area))
    left, right, front = min(xs), max(xs), min(ys)
    hits = []
    x = y = None
    relative = False
    for line in gcode.splitlines():
        line = line.split(";")[0].strip()
        if line.startswith(("G90", "G91")):
            relative = line.startswith("G91")
        # A templated move's position is only known at slice time, and relative
        # moves are wipes and nudges from a position that was never on the bed.
        if not re.match(r"G[0123]\b", line) or "{" in line or relative:
            continue
        for axis, value in re.findall(r"([XY])(-?[\d.]+)", line):
            if axis == "X":
                x = float(value)
            else:
                y = float(value)
        extrudes = re.search(r"\bE([\d.]+)", line)
        if extrudes and float(extrudes.group(1)) > 0 and x is not None and y is not None:
            if left <= x <= right and front <= y < front + FRONT_STRIP:
                hits.append(y)
    if not hits:
        return stock
    back = max(hits) + START_LINE_CLEARANCE
    # Bambu Studio reads groups of four corners. A single L-shaped polygon
    # lets the arranger place parts inside the printer's front-left cutout.
    if stock:
        left = max(x for x, _ in _points(stock))
    strip = [(left, front), (right, front), (right, back), (left, back)]
    return stock + [f"{a:g}x{b:g}" for a, b in strip]


# What `keep_clear` and `nest.bed_of` read of a machine's profile.
BED = ("printable_area", "extruder_printable_area", "bed_exclude_area", "printer_model", "machine_start_gcode")


def front_band(machine_path):
    """How deep a band along the bed's front edge a plate's rows leave empty, in mm:
    the deepest point of the printer's keep-clear area when that area starts at the
    front edge, since rows run the bed's full width and cannot step around a corner."""
    machine = _flatten(machine_path)
    outline = _points(keep_clear(machine))
    area = machine.get("printable_area")
    if not outline or not area:
        return 0.0
    front = min(y for _, y in _points(area))
    ys = [y for _, y in outline]
    return max(ys) - front if min(ys) <= front < max(ys) else 0.0


def _points(corners):
    """A profile's "AxB" corner strings as (x, y) pairs."""
    return [tuple(float(v) for v in corner.split("x")) for corner in corners]


def _centered(model, copy):
    """The same model, far off the bed and every piece in several colors about its own middle. What it
    finds no room for, OrcaSlicer leaves where it was. Bambu Studio sets it beside its plates, but by
    the piece's origin. Either way it could lie on a plate after all, on top of the rest."""
    def change(name, data):
        if not name.endswith(".model"):
            return data
        said, spans, middles = data.decode(), {}, {}
        for own, inside in re.findall(r'<object\b[^>]*?\bid="(\d+)"[^>]*>(.*?)</object>', said, re.S):
            within = [spans[part] for part in re.findall(r'<component\b[^>]*?objectid="(\d+)"', inside) if part in spans]
            if within:
                middles[own] = [(min(s[n] for s in within) + max(s[n + 2] for s in within)) / 2 for n in (0, 1)]
                continue
            corners = [(float(x), float(y)) for x, y in re.findall(r'<vertex x="([^"]+)" y="([^"]+)"', inside)]
            if corners:
                xs, ys = zip(*corners)
                spans[own] = min(xs), min(ys), max(xs), max(ys)

        def step(tag, by):
            had = re.search(r'transform="([^"]+)"', tag)
            at = [float(n) for n in had[1].split()] if had else [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
            at[9:11] = at[9] + by[0], at[10] + by[1]
            return re.sub(r"\s*/?>$", f' transform="{" ".join(f"{n:.9g}" for n in at)}"/>', re.sub(r'\s*transform="[^"]*"', "", tag))

        def whole(found):
            middle = middles.get(found[1])
            return re.sub(r"<component\b[^>]*>", lambda one: step(one[0], (-middle[0], -middle[1])), found[0]) if middle else found[0]

        said = re.sub(r'<object\b[^>]*?\bid="(\d+)"[^>]*>.*?</object>', whole, said, flags=re.S)
        def away(item):
            x, y = middles.get(re.search(r'objectid="(\d+)"', item[0])[1], (0, 0))
            return step(item[0], (x - AFAR, y))

        return _ITEM.sub(away, said).encode()

    shutil.copyfile(model, copy)
    _rewrite(copy, change)
    return copy


def _rewrite(project, change):
    """Pass every file in a 3MF through `change(name, data)`."""
    rewritten = project.with_suffix(".rewritten")
    with zipfile.ZipFile(project) as source, zipfile.ZipFile(rewritten, "w", zipfile.ZIP_DEFLATED) as copy:
        for entry in source.infolist():
            copy.writestr(entry, change(entry.filename, source.read(entry)))
    from .platform_support import patiently

    patiently(lambda: os.replace(rewritten, project))


def _change(project, settings):
    """Change settings in a project the slicer wrote. The bed_exclude_area goes back to the printer's
    own, so the person sees their printer as it is, not what the arrange avoided."""
    _rewrite(project, lambda name, data: json.dumps({**json.loads(data), **settings}, indent=4).encode() if name == PROJECT else data)


AFAR = 20_000.0
PROJECT, MODEL, PARTS = "Metadata/project_settings.config", "3D/3dmodel.model", "Metadata/model_settings.config"
_ITEM = re.compile(r'<item\b[^>]*>')


def _on_plates(project):
    """The plates in a project the slicer wrote: for each, {object id: the lines that put it there}."""
    with zipfile.ZipFile(project) as held:
        said = held.read(PARTS).decode()
    return [
        {re.search(r'key="object_id" value="(\d+)"', one)[1]: one for one in re.findall(r"<model_instance>.*?</model_instance>", plate, re.S)}
        for plate in re.findall(r"<plate>.*?</plate>", said, re.S)
    ]


def _items(project):
    """{object id: where it lies, as the 12 numbers of its transform}, in the order they were loaded."""
    with zipfile.ZipFile(project) as held:
        said = held.read(MODEL).decode()
    return {
        re.search(r'objectid="(\d+)"', item)[1]: [float(n) for n in at[1].split()]
        for item in _ITEM.findall(said) if (at := re.search(r'transform="([^"]+)"', item))
    }


def _left_out(project):
    """The ids of what the slicer found no plate for. It says nothing about it."""
    on = {name for plate in _on_plates(project) for name in plate}
    return [name for name in _items(project) if name not in on]


def _objects(project):
    """{object id: (which one of the model's it is, how many filaments it prints in)}. The ids are
    given out anew each time, so only the first says that two files mean the same piece."""
    with zipfile.ZipFile(project) as held:
        said = held.read(PARTS).decode()
    out = {}
    for name, own in re.findall(r'<object id="(\d+)"[^>]*>(.*?)</object>', said, re.S):
        source = re.search(r'key="source_object_id" value="(\d+)"', own)
        # A part that names no filament prints in its object's.
        used = {(re.search(r'key="extruder" value="(\d+)"', part) or re.search(r'key="extruder" value="(\d+)"', own) or "11")[1] for part in re.findall(r"<part\b.*?</part>", own, re.S)}
        out[name] = source and source[1], len(used)
    return out


def _own_plates(project, whole, left, machine):
    """Give each of the pieces `left` out of `project` a plate of its own, lying as it does in `whole`.
    A slicer sets its plates side by side in a square, so one more can move the others."""
    xs, ys = zip(*_points(machine["printable_area"]))
    wide, deep = (max(xs) - min(xs)) * 1.2, (max(ys) - min(ys)) * 1.2

    def corner(plate, count):
        across = math.ceil(math.sqrt(count))
        return plate % across * wide, -(plate // across) * deep

    def moved(at, old, new):
        return [*at[:9], at[9] - old[0] + new[0], at[10] - old[1] + new[1], at[11]]

    plates, items, there = _on_plates(project), _items(project), _on_plates(whole)
    lies, sources = _items(whole), _objects(project)
    same = {source: name for name, (source, _) in _objects(whole).items() if source}
    left = [(name, twin) for name in left if (twin := same.get(sources.get(name, (None, 0))[0])) and any(twin in plate for plate in there)]
    count, extra = len(plates) + len(left), []
    for n, plate in enumerate(plates):
        for name in plate:
            items[name] = moved(items[name], corner(n, len(plates)), corner(n, count))
    for n, (name, twin) in enumerate(left, len(plates)):
        was = next(k for k, plate in enumerate(there) if twin in plate)
        items[name] = moved(lies[twin], corner(was, len(there)), corner(n, count))
        put = there[was][twin].replace(f'key="object_id" value="{twin}"', f'key="object_id" value="{name}"')
        extra.append(
            f'  <plate>\n    <metadata key="plater_id" value="{n + 1}"/>\n    <metadata key="plater_name" value=""/>\n'
            f'    <metadata key="locked" value="false"/>\n    {put}\n  </plate>\n'
        )

    def placed(item):
        at = items[re.search(r'objectid="(\d+)"', item[0])[1]]
        return re.sub(r'transform="[^"]+"', f'transform="{" ".join(f"{v:.9g}" for v in at)}"', item[0])

    def change(name, data):
        if name == MODEL:
            return _ITEM.sub(placed, data.decode()).encode()
        if name == PARTS:
            head, end, tail = data.decode().rpartition("</plate>\n")
            return (head + end + "".join(extra) + tail).encode()
        return data

    _rewrite(project, change)


def _flatten(path, seen=None, templates=None):
    """One complete preset: inherited values, what it includes, then its own."""
    path = pathlib.Path(path)
    seen = set() if seen is None else seen
    templates = {} if templates is None else templates
    if path in seen:
        raise Unavailable(f"profile inheritance loops at {path.name}")
    seen.add(path)
    data = _read_profile(path)
    parent = data.pop("inherits", None)
    full = {}
    if parent:
        parent_path = _parent_profile(path, parent)
        if parent_path is None:
            raise Unavailable(f"{path.name} inherits missing profile {parent!r}")
        full = _flatten(parent_path, seen, templates)
    # OrcaSlicer 2.5 names the presets it layers between the parent and this one's own
    # settings. Bambu instead leaves the same G-code fragments beside the preset, named
    # after it, matched by the glob itself because a vendor folder holds thousands.
    includes = data.pop("include", None)
    if includes is not None:
        fragments = []
        for name in [includes] if isinstance(includes, str) else includes:
            fragment = _parent_profile(path, name)
            if fragment is None:
                raise Unavailable(f"{path.name} includes missing profile {name!r}")
            fragments.append(_flatten(fragment, set(seen), templates))
        fragments.append(data)
    else:
        # One directory scan for an entire inheritance tree or picker refresh.
        # A later refresh must still see templates the person just saved.
        if path.parent not in templates:
            templates[path.parent] = sorted(path.parent.glob("* template *.json"))
        pattern = f"{glob.escape(path.stem)} template *.json"
        fragments = [data] + [_read_profile(t) for t in templates[path.parent] if t.match(pattern)]
    for patch in fragments:
        if patch is not data:
            # A fragment's own bookkeeping must not turn the leaf into a template.
            for key in ("name", "inherits", "instantiation", "from", "type"):
                patch.pop(key, None)
        full.update(patch)
    return full


def _read_profile(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise Unavailable(f"cannot read slicer profile {path.name}: {exc}") from exc


def _parent_profile(path, name):
    """Find a named parent in this vendor first, then elsewhere in the bundle."""
    if path.parent.name == "base":
        # Bambu Studio's Create Filament keeps the base it makes in filament/base/, and
        # the base is looked up from as if it sat with the presets that inherit it.
        path = path.parent.parent / path.name
    direct = path.parent / f"{name}.json"
    if direct.is_file():
        return direct
    profiles, _vendor, kind_dir, kind = _vendor_parts(path)
    top = kind_dir / f"{name}.json"
    if top.is_file():
        return top
    # Flash Studio ships the same filename for 2.85 mm filament in Flashforge
    # and 1.75 mm in OrcaFilamentLibrary/filament/base. Stay in the inheriting library.
    base = kind_dir / "base" / f"{name}.json"
    if kind == "filament" and base.is_file():
        return base
    # Each vendor's own folder first: a system preset is nearly always there, and the
    # walk below reads every file in the tree, thousands of them.
    system = _tree(profiles.parent / "system") if profiles.name == "user" and (profiles.parent / "system").is_dir() else None
    for root in (profiles, system) if system else (profiles,):
        near = [v / kind / f"{name}.json" for v in sorted(root.glob("*")) if (v / kind / f"{name}.json").is_file()]
        if len(near) == 1:
            return near[0]
    matches = sorted(
        candidate
        for candidate in profiles.glob(f"*/{kind}/**/*.json")
        if candidate.stem == name
    )
    if not matches and profiles.name == "user":
        # A preset the person saved inherits from the slicer's own copy of its system
        # profiles, which sits beside their folder.
        matches = sorted(p for p in system.glob(f"*/{kind}/**/*.json") if p.stem == name) if system else []
    return matches[0] if len(matches) == 1 else None


def _why(done, out_dir):
    """The slicer's own reason, which it puts in result.json before it puts it on stderr."""
    said = _readable(out_dir / "result.json").get("error_string")
    if said and said != "Success.":
        return said
    tail = [line for line in (done.stderr or done.stdout or "").splitlines() if "error" in line.lower()]
    return tail[-1] if tail else f"exit code {done.returncode}"


TIME = re.compile(r"total estimated time: ([^;\n]+)")
PRUSA_TIME = re.compile(r"estimated printing time \(normal mode\) = ([^\n]+)")
# Not a list: several filaments have several densities, and no weight beats half of one.
LENGTH = re.compile(r"total filament length \[mm\] ?: ?([\d.]+)(?![\d.,])")
WEIGHT = re.compile(r"total filament weight \[g\] ?: ?([\d., ]+)")
# Flash Studio rounds each tool separately, so their sum can miss the total.
TOTAL_USED = re.compile(r"total filament used \[g\] ?= ?([\d., ]+)")
# Orca on a Bambu machine writes no total weight line, only the per-extruder block:
# `; filament used [g] = 3.08, 0.00`.
USED = re.compile(r"filament used \[g\] ?= ?([\d., ]+)")
DENSITY = re.compile(r"filament_density[ =:]+([\d.]+)")
DIAMETER = re.compile(r"filament_diameter[ =:]+([\d.]+)")


def _predicted(out_dir):
    """Time in seconds and filament in grams, from whichever of the two files carries it.

    Grams because that is the unit a spool is sold in and the only one anyone thinks in;
    nobody has ever decided anything from a length of filament.

    The structured file is authoritative on time and silent on filament, and the gcode
    header carries both, so they are read in that order rather than one being trusted
    for everything. The weight line reads 0 on a stock profile whose density never
    resolved, and a wrong gram figure is worse than none because only one of them gets
    checked, so a zero falls through to the arithmetic: length, diameter and density are
    three separate header keys, and a cylinder of filament is the whole calculation.

    An assembly can fill several plates, and the print is all of them, so each plate is
    read the same way and the totals add up. One plate that cannot be read makes that
    total None rather than a sum that quietly leaves it out.
    """
    gcodes = sorted(out_dir.glob("plate_*.gcode"), key=lambda g: int(g.stem.split("_")[1]))
    plates = _readable(out_dir / "result.json").get("sliced_plates") or []
    said = [p.get("total_predication") if isinstance(p, dict) else None for p in plates]
    if len(said) != len(gcodes):
        said = [None] * len(gcodes)
    seconds, grams = [], []
    for gcode, told in zip(gcodes, said):
        with gcode.open("r", encoding="utf-8", errors="replace") as fh:
            head = fh.read(4096) + _tail(gcode)
        clock = TIME.search(head) or PRUSA_TIME.search(head)
        seconds.append(float(told) if told else _clock(clock[1]) if clock else None)
        grams.append(_grams(head))
    return _total(seconds), _total(grams)


def _sliced(out_dir):
    """How many pieces are on the plates it wrote, or None when neither file says."""
    plates = _readable(out_dir / "result.json").get("sliced_plates") or []
    if plates and all(isinstance(p, dict) and isinstance(p.get("objects"), list) for p in plates):
        return sum(len(p["objects"]) for p in plates)
    seen = set()
    for gcode in out_dir.glob("plate_*.gcode"):
        with gcode.open(encoding="utf-8", errors="replace") as lines:
            seen.update(line for line in lines if line.startswith("; OBJECT_ID: "))
    return len(seen) or None


def _total(readings):
    return sum(readings) if readings and None not in readings else None


def _grams(head):
    """What the plate weighs, from the header's own figure or from its parts."""
    for figure in (WEIGHT, TOTAL_USED, USED):
        # One number for each filament, so a part in two colors weighs the sum.
        if said := figure.search(head):
            total = sum(float(v) for v in said[1].split(",") if v.strip())
            if total > 0:
                return total
    length, density, diameter = (r.search(head) for r in (LENGTH, DENSITY, DIAMETER))
    if not (length and density and diameter):
        return None
    radius = float(diameter[1]) / 2
    volume = float(length[1]) * math.pi * radius * radius  # mm3
    return volume / 1000 * float(density[1])


def _tail(gcode, size=8192):
    """These slicers write their totals as a footer, so the head alone would miss them."""
    with gcode.open("rb") as fh:
        fh.seek(max(0, gcode.stat().st_size - size))
        return fh.read().decode("utf-8", errors="replace")


def _clock(said):
    """`1d 4h 20m 12s` as seconds.

    Days are in here because a long print reaches them and dropping the unit would not
    fail, it would quietly report a 28 hour print as four. Anything this does not
    recognise makes the whole reading None, on the module's own rule that a slicer
    reporting differently is a reason to say less rather than to answer confidently.
    """
    units = {"d": 86400, "h": 3600, "m": 60, "s": 1}
    total = 0
    for value, unit in re.findall(r"(\d+)\s*([a-z])", said.lower()):
        if unit not in units:
            return None
        total += int(value) * units[unit]
    return total or None


def weighed(grams):
    """A weight against a 1kg spool, which is the only filament measure anyone holds.

    Whole grams past 10, because a tenth of a gram is noise next to a slicer's own
    error, and one decimal below it so a fit coupon does not round to nothing.
    """
    if not grams:
        return "unknown"
    return f"{grams:.0f}g" if grams >= 10 else f"{grams:.1f}g"


def spoken(seconds):
    """A duration a human reads at a glance rather than divides."""
    if not seconds:
        return "unknown"
    days, rest = divmod(int(seconds), 86400)
    hours, rest = divmod(rest, 3600)
    minutes = rest // 60
    if days:
        return f"{days}d {hours}h {minutes:02d}m"
    return f"{hours}h {minutes:02d}m" if hours else f"{minutes}m"


def longer(seconds):
    """How much longer a print takes, no closer than anybody could promise: "about 1½ hours"."""
    minutes = seconds / 60
    if minutes < 7.5:
        return "a few minutes"
    if minutes < 52.5:
        return f"about {5 * round(minutes / 5)} minutes"
    halves = max(2, round(minutes / 30))
    whole, half = divmod(halves, 2)
    return f"about {whole}{'½' if half else ''} hour{'' if halves == 2 else 's'}"
