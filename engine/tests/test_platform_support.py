"""Filesystem and discovery behavior without a CAD kernel or an installed slicer."""

import importlib.util
import os
import pathlib
import subprocess
import sys
import time
from types import SimpleNamespace

import pytest


def load(name):
    path = pathlib.Path(__file__).parents[1] / "src" / "nurb" / f"{name}.py"
    spec = importlib.util.spec_from_file_location(f"nurb_test_{name}", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


platform_support = load("platform_support")
slicing = load("slicing")
sandbox = load("sandbox")


@pytest.mark.parametrize("name", ["../escape", r"..\escape", r"C:\escape", "C:escape", r"\\server\share", "file:stream", "NUL.txt", "mesh/COM1.obj", "dir./mesh.obj", "dir /mesh.obj", "mesh//part.obj", "./part.py", "file\x00.txt", "a?b.txt"])
def test_portable_paths_reject_traversal_streams_devices_and_ambiguous_names(name):
    with pytest.raises(ValueError):
        platform_support.relative_file(name)


@pytest.mark.parametrize("name", ["parts/bracket.py", "meshes/café holder.obj", "helpers/__init__.py", "assets/part-1.stl"])
def test_portable_paths_preserve_valid_names(name):
    assert platform_support.relative_file(name).as_posix() == name


def test_case_collisions_are_rejected_before_a_windows_file_can_be_replaced():
    with pytest.raises(ValueError, match="differ only in case"):
        platform_support.check_case_collisions(["parts/bracket.py", "PARTS/Bracket.py"])
    platform_support.check_case_collisions(["parts/bracket.py", "parts/washer.py"])


def lock_probe(path, *, wait=False):
    source = pathlib.Path(platform_support.__file__).resolve()
    code = """import importlib.util,os,sys,time
spec=importlib.util.spec_from_file_location('platform_support',sys.argv[1])
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
fd=module.take_lock(sys.argv[2]);print('acquired' if fd is not None else 'busy',flush=True)
if fd is not None:
    if len(sys.argv)>3: time.sleep(60)
    os.close(fd)
"""
    return [sys.executable, "-c", code, str(source), str(path), *(["wait"] if wait else [])]


def test_lock_excludes_a_second_process_and_releases_on_close(tmp_path):
    path = tmp_path / "serve.lock"
    fd = platform_support.take_lock(path)
    assert fd is not None and not os.get_inheritable(fd)
    try:
        other = subprocess.run(lock_probe(path), capture_output=True, text=True, timeout=10, check=True)
        assert other.stdout.strip() == "busy"
    finally:
        os.close(fd)
    other = subprocess.run(lock_probe(path), capture_output=True, text=True, timeout=10, check=True)
    assert other.stdout.strip() == "acquired"


def test_kernel_releases_the_lock_after_an_owner_crashes(tmp_path):
    path = tmp_path / "serve.lock"
    process = subprocess.Popen(lock_probe(path, wait=True), stdout=subprocess.PIPE, text=True)
    try:
        assert process.stdout.readline().strip() == "acquired"
        assert platform_support.take_lock(path) is None
    finally:
        process.kill()
        process.wait(timeout=10)
        process.stdout.close()
    # Windows frees a dead process's byte-range locks shortly after it exits, not at once.
    for _ in range(50):
        fd = platform_support.take_lock(path)
        if fd is not None:
            break
        time.sleep(0.1)
    assert fd is not None
    os.close(fd)


def test_windows_slicers_and_profile_trees_are_found_without_shells(tmp_path, monkeypatch):
    program_files = tmp_path / "Program Files"
    local = tmp_path / "Local App Data"
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setattr(slicing.shutil, "which", lambda _: None)
    for key in ("ProgramW6432", "ProgramFiles(x86)"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ProgramFiles", str(program_files))
    monkeypatch.setenv("LOCALAPPDATA", str(local))
    orca = program_files / "OrcaSlicer" / "orca-slicer.exe"
    bambu = local / "Programs" / "Bambu Studio" / "bambu-studio.exe"
    prusa = program_files / "Prusa3D" / "PrusaSlicer" / "prusa-slicer.exe"
    for exe in (orca, bambu, prusa):
        exe.parent.mkdir(parents=True, exist_ok=True)
        exe.write_bytes(b"MZ")
    profiles = orca.parent / "resources" / "profiles"
    profiles.mkdir(parents=True)
    assert slicing.app() == orca
    assert slicing.vendors(orca) == profiles
    assert slicing._installed("BambuStudio") == bambu
    assert ("PrusaSlicer", prusa) in slicing.installed()
    assert slicing.prusaslicer() == prusa


class _FakeRegKey:
    """Stands in for winreg.OpenKey's context manager in the registry test."""

    def __init__(self, path, entries):
        self.path = path
        self.entries = entries

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def test_windows_registry_finds_a_slicer_outside_the_known_folders(tmp_path, monkeypatch):
    """An app the fixed paths do not know is found through what its own uninstall
    entry says: the DisplayIcon executable, or the known names in InstallLocation."""
    exe = tmp_path / "Somewhere Else" / "snapmaker-orca.exe"
    exe.parent.mkdir()
    exe.write_bytes(b"MZ")
    folder = tmp_path / "Another Place"
    folder.mkdir()
    other = folder / "snapmaker-orca.exe"
    other.write_bytes(b"MZ")

    uninstall = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall"
    entries = {
        uninstall: {"Snapmaker_Orca": {}},
        rf"{uninstall}\Snapmaker_Orca": {
            "DisplayIcon": f'"{exe}",0',
            "InstallLocation": str(folder),
        },
    }

    views = []

    def open_key(hive, path, accessed=0, view=0):
        if path == uninstall:
            views.append((hive, view))
        if path not in entries:
            raise KeyError(path)
        return _FakeRegKey(path, entries[path])

    def query_info_key(key):
        return (len(key.entries), -1, 0)

    def enum_key(key, index):
        return list(key.entries)[index]

    def query_value(key, name):
        if name not in key.entries:
            raise KeyError(name)
        return (key.entries[name], 1)

    fake_winreg = SimpleNamespace(
        HKEY_LOCAL_MACHINE="hklm",
        HKEY_CURRENT_USER="hkcu",
        KEY_READ=0x20019,
        KEY_WOW64_64KEY=0x100,
        KEY_WOW64_32KEY=0x200,
        OpenKey=open_key,
        QueryInfoKey=query_info_key,
        EnumKey=enum_key,
        QueryValueEx=query_value,
    )
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setitem(sys.modules, "winreg", fake_winreg)

    assert slicing._windows_registry_slicer("SnapmakerOrca") == exe
    assert views == [("hklm", 0x20019 | 0x100), ("hklm", 0x20019 | 0x200), ("hkcu", 0x20019)]
    assert slicing._windows_registry_slicer("OrcaSlicer") is None

    # InstallLocation alone still finds it: the known names, looked for inside.
    entries = {
        uninstall: {"Thing": {}},
        rf"{uninstall}\Thing": {"InstallLocation": str(folder)},
    }
    assert slicing._windows_registry_slicer("SnapmakerOrca") == other


def test_windows_snapmaker_orca_is_found_in_its_real_install_folder(tmp_path, monkeypatch):
    """Snapmaker's installer puts the app in a folder the fixed paths did not know,
    with `snapmaker-orca.exe` inside: `Program Files` plus an underscore, where the
    table used to guess at a space instead."""
    program_files = tmp_path / "Program Files"
    exe = program_files / "Snapmaker_Orca" / "snapmaker-orca.exe"
    exe.parent.mkdir(parents=True)
    exe.write_bytes(b"MZ")
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setattr(slicing.shutil, "which", lambda _: None)
    for key in ("ProgramW6432", "ProgramFiles(x86)", "LOCALAPPDATA"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ProgramFiles", str(program_files))
    assert slicing._installed("SnapmakerOrca") == exe
    assert ("SnapmakerOrca", exe) in slicing.installed()
    assert slicing._flavor(exe) == "SnapmakerOrca"


def test_windows_workshop_scans_once_and_refreshes_on_next_request(tmp_path, monkeypatch):
    from nurb import serve, slicing

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setattr(slicing.shutil, "which", lambda _: None)
    monkeypatch.setattr(slicing, "_windows_installs", lambda name: [])
    unsupported = tmp_path / "snapmaker_orca.exe"
    unsupported.touch()
    exe = tmp_path / "snapmaker-orca.exe"
    scans = []

    def registry():
        scans.append(True)
        return [unsupported, exe], [tmp_path]

    monkeypatch.setattr(slicing, "_registry_paths", registry)
    # The native handoff accepts the hyphenated name and SnapmakerOrca.exe only.
    empty = serve._workshop()
    assert empty["slicers"] == [] and empty["opener"] is None
    assert len(scans) == 1

    exe.touch()
    found = serve._workshop()
    assert [s["path"] for s in found["slicers"]] == [str(exe)]
    assert found["opener"]["path"] == str(exe)
    assert len(scans) == 2
    assert slicing.app(printer="Snapmaker U1") == exe
    assert len(scans) == 3


def test_windows_profiles_use_the_current_users_roaming_appdata(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setenv("APPDATA", str(tmp_path))
    assert slicing._own_roots("OrcaSlicer")[0] == tmp_path / "OrcaSlicer" / "user"
    assert slicing._user_profile_roots("BambuStudio")[0] == tmp_path / "BambuStudio" / "system"


def test_slicing_uses_a_windows_console_wrapper_without_changing_the_gui_handoff(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    gui = tmp_path / "prusa-slicer.exe"
    console = tmp_path / "prusa-slicer-console.exe"
    gui.write_bytes(b"MZ")
    assert slicing._cli_command(gui) == [str(gui)]
    console.write_bytes(b"MZ")
    assert slicing._cli_command(gui) == [str(console)]
    assert slicing._cli_command(("flatpak", "run", "com.orcaslicer.OrcaSlicer")) == ["flatpak", "run", "com.orcaslicer.OrcaSlicer"]


def test_process_isolation_does_not_claim_windows_filesystem_or_network_confinement(monkeypatch):
    monkeypatch.setattr(sandbox, "sys", SimpleNamespace(platform="win32"))
    assert sandbox.capabilities() == {"kind": "process", "filesystem": False, "network": False, "programs": False}
    monkeypatch.setattr(sandbox, "sys", SimpleNamespace(platform="darwin"))
    assert sandbox.capabilities() == {"kind": "seatbelt", "filesystem": True, "network": True, "programs": True}


def test_temp_locations_are_all_inside_the_worker_scratch(tmp_path, monkeypatch):
    for key in ("TMPDIR", "TEMP", "TMP"):
        monkeypatch.setenv(key, str(tmp_path / "outside"))
    monkeypatch.setattr(sandbox.tempfile, "tempdir", None)
    sandbox.use_temp(tmp_path / "scratch")
    expected = str(tmp_path / "scratch" / ".tmp")
    assert sandbox.tempfile.tempdir == expected
    assert all(os.environ[key] == expected for key in ("TMPDIR", "TEMP", "TMP"))


def test_readable_font_accepts_valid_ttf_and_rejects_corrupt_or_directory_entries(tmp_path):
    bundled = pathlib.Path(__file__).parents[1] / "src" / "nurb" / "fonts" / "LiberationSans-Bold.ttf"
    assert platform_support._readable_font(str(bundled))

    corrupt = tmp_path / "mstmc.ttf"
    corrupt.write_bytes(b"#E#X;\x01\xdbD" + b"\x00" * 64)
    assert not platform_support._readable_font(str(corrupt))

    truncated = tmp_path / "truncated.ttf"
    truncated.write_bytes(b"\x00\x01\x00\x00\x00\x01")
    assert not platform_support._readable_font(str(truncated))

    collection_as_ttf = tmp_path / "collection.ttf"
    collection_as_ttf.write_bytes(b"ttcf\x00\x01\x00\x00\x00\x00\x00\x01\x00\x00\x00\x10")
    assert not platform_support._readable_font(str(collection_as_ttf))

    truncated_ttc = tmp_path / "truncated.ttc"
    truncated_ttc.write_bytes(b"ttcf\x00")
    assert not platform_support._readable_font(str(truncated_ttc))

    folder = tmp_path / "stray.ttf"
    folder.mkdir()
    assert not platform_support._readable_font(str(folder))


def test_windows_font_glob_detection_matches_only_windows_font_folders(monkeypatch):
    monkeypatch.setenv("WINDIR", r"C:\Windows")
    monkeypatch.setenv("LOCALAPPDATA", r"C:\Users\alice\AppData\Local")
    monkeypatch.setattr(platform_support.os, "getlogin", lambda: "alice")
    dirs = platform_support._windows_font_dirs()

    assert platform_support._is_windows_font_glob(r"C:\Windows\Fonts\*ttf", dirs)
    assert platform_support._is_windows_font_glob("C:/WINDOWS/Fonts/*otf", dirs)
    assert platform_support._is_windows_font_glob(r"C:\Users\alice\AppData\Local\Microsoft\Windows\Fonts\*ttc", dirs)
    assert not platform_support._is_windows_font_glob(r"C:\Windows\Fonts\*.txt", dirs)
    assert not platform_support._is_windows_font_glob(r"C:\Projects\part\*ttf", dirs)


def test_import_build123d_filters_unreadable_windows_fonts_and_restores_glob(tmp_path, monkeypatch):
    import builtins
    import glob as glob_mod
    import shutil
    import types

    bundled = pathlib.Path(__file__).parents[1] / "src" / "nurb" / "fonts" / "LiberationSans-Bold.ttf"
    fonts_dir = tmp_path / "Fonts"
    fonts_dir.mkdir()
    good_font = fonts_dir / "good.ttf"
    shutil.copyfile(bundled, good_font)
    bad_font = fonts_dir / "mstmc.ttf"
    bad_font.write_bytes(b"#E#X;\x01\xdbD" + b"\x00" * 64)

    other_dir = tmp_path / "Other"
    other_dir.mkdir()
    other_bad = other_dir / "ignored.ttf"
    other_bad.write_bytes(b"not a font")

    seen = {}
    fake_module = types.ModuleType("build123d")
    real_import = builtins.__import__

    def fake_import(name, globals=None, locals=None, fromlist=(), level=0):
        if name == "build123d":
            seen["fonts"] = glob_mod.glob(os.path.join(str(fonts_dir), "*ttf"))
            seen["other"] = glob_mod.glob(os.path.join(str(other_dir), "*ttf"))
            return fake_module
        return real_import(name, globals, locals, fromlist, level)

    original_glob = glob_mod.glob
    monkeypatch.setattr(platform_support, "sys", SimpleNamespace(platform="win32", modules={}))
    monkeypatch.setattr(platform_support, "_windows_font_dirs", lambda: {platform_support._windows_dir_key(str(fonts_dir))})
    monkeypatch.setattr(builtins, "__import__", fake_import)

    assert platform_support.import_build123d() is fake_module
    assert glob_mod.glob is original_glob
    assert seen["fonts"] == [str(good_font)]
    assert seen["other"] == [str(other_bad)]

    def failing_import(name, globals=None, locals=None, fromlist=(), level=0):
        if name == "build123d":
            raise RuntimeError("boom")
        return real_import(name, globals, locals, fromlist, level)

    monkeypatch.setattr(builtins, "__import__", failing_import)
    with pytest.raises(RuntimeError, match="boom"):
        platform_support.import_build123d()
    assert glob_mod.glob is original_glob
