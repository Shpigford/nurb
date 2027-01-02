"""The slicer handoff, against a profile tree built here rather than an installed app.

Nothing in CI has a slicer, and a test that skips when one is missing is a test that
never runs. So the vendor bundle is faked at its real shape and everything except the
subprocess itself is exercised: the profile picks, the refusals, and reading back the
two numbers from the files a slicer leaves behind.
"""

import json
import os
import pathlib
import sys
from types import SimpleNamespace

import pytest

from nurb import checks, slicing


def vendor(tmp_path, machines=("Bambu Lab A1 mini 0.4 nozzle",), processes=(), filaments=()):
    """A profile tree laid out the way a slicer ships one."""
    root = tmp_path / "profiles" / "BBL"
    for kind, entries in (("machine", machines), ("process", processes), ("filament", filaments)):
        (root / kind).mkdir(parents=True, exist_ok=True)
        for entry in entries:
            name, compatible = entry if isinstance(entry, tuple) else (entry, [])
            (root / kind / f"{name}.json").write_text(
                json.dumps({"name": name, "instantiation": "true", "compatible_printers": compatible}),
                encoding="utf-8",
            )
    return tmp_path / "profiles"


# --- finding the machine ------------------------------------------------------


def test_the_machine_is_found_by_the_name_a_slicer_knows_it_under(tmp_path):
    found = slicing.machine(vendor(tmp_path), "Bambu Lab A1 mini")
    assert found.stem == "Bambu Lab A1 mini 0.4 nozzle"


def test_a_missing_machine_names_its_neighbours_not_the_alphabet(tmp_path):
    """Someone whose MK4S is absent needs the other Prusas, not the first six of 92."""
    profiles = vendor(tmp_path, machines=(
        "Anker M5 0.4 nozzle", "Prusa MINI 0.4 nozzle", "Prusa MK3S 0.4 nozzle",
    ))
    with pytest.raises(slicing.Unavailable) as exc:
        slicing.machine(profiles, "Prusa MK4S")
    assert "Prusa MINI, Prusa MK3S" in str(exc.value)
    assert "Anker" not in str(exc.value)


def test_a_maker_the_slicer_has_never_heard_of_says_so(tmp_path):
    with pytest.raises(slicing.Unavailable, match="nothing from Voron"):
        slicing.machine(vendor(tmp_path), "Voron 2.4")


def test_the_nozzle_is_part_of_the_machine(tmp_path):
    profiles = vendor(tmp_path, machines=("Bambu Lab A1 mini 0.4 nozzle", "Bambu Lab A1 mini 0.8 nozzle"))
    assert slicing.machine(profiles, "Bambu Lab A1 mini", "0.8").stem.endswith("0.8 nozzle")


def test_a_missing_nozzle_lists_sizes_for_this_machine(tmp_path):
    profiles = vendor(
        tmp_path,
        machines=("Bambu Lab A1 mini 0.4 nozzle", "Bambu Lab A1 mini 0.8 nozzle"),
    )
    with pytest.raises(slicing.Unavailable) as exc:
        slicing.machine(profiles, "Bambu Lab A1 mini", "9.9")
    assert "For this machine it has: 0.4mm, 0.8mm nozzle" in str(exc.value)
    assert "nothing from Bambu" not in str(exc.value)


# --- picking the process and the filament -------------------------------------


PRINTER = "Bambu Lab A1 mini 0.4 nozzle"


def test_compatibility_comes_from_the_bundle_not_from_the_name(tmp_path):
    """`compatible_printers` is the vendor's own answer, and name suffixes are not."""
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER]), ("0.20mm Standard @BBL X1C", ["Bambu Lab X1 Carbon 0.4 nozzle"])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    process, filament = slicing.profiles_for(profiles / "BBL" / "machine" / f"{PRINTER}.json")
    assert process.stem.endswith("A1M")
    assert filament.stem.endswith("A1M")


def test_the_asked_for_layer_height_wins(tmp_path):
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER]), ("0.28mm Extra Draft @BBL A1M", [PRINTER])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    assert slicing.profiles_for(machine, layer="0.28")[0].stem.startswith("0.28mm")


def test_a_coarse_nozzle_falls_back_rather_than_refusing(tmp_path):
    """No 0.20mm process exists for a 0.8 nozzle, and a slice is still worth having."""
    profiles = vendor(
        tmp_path,
        processes=[("0.40mm Standard @BBL A1M 0.8 nozzle", [PRINTER])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    assert slicing.profiles_for(machine, layer="0.20")[0].stem.startswith("0.40mm")


def test_a_filament_with_no_compatible_profile_is_named(tmp_path):
    profiles = vendor(tmp_path, processes=[("0.20mm Standard @BBL A1M", [PRINTER])])
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    with pytest.raises(slicing.Unavailable, match="no filament profile"):
        slicing.profiles_for(machine)


def test_an_unknown_filament_does_not_fall_back_to_another_material(tmp_path):
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER])],
        filaments=[("Bambu ABS @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    with pytest.raises(slicing.Unavailable, match="no filament profile matching 'PLA'"):
        slicing.profiles_for(machine, filament="PLA")


def test_plain_pla_does_not_fall_back_to_pla_cf(tmp_path):
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER])],
        filaments=[("Bambu PLA-CF @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    with pytest.raises(slicing.Unavailable, match="no filament profile matching 'PLA'"):
        slicing.profiles_for(machine, filament="PLA")


def test_a_profile_that_is_only_a_template_is_never_picked(tmp_path):
    """Vendor bundles carry uninstantiable fragments beside the real presets."""
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    # A fragment: compatible with this printer, and not a preset anyone can pick.
    (profiles / "BBL" / "process" / "template.json").write_text(
        json.dumps({"compatible_printers": [PRINTER]}), encoding="utf-8"
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    assert slicing.profiles_for(machine)[0].stem != "template"


# --- complete profiles for the CLI -------------------------------------------


def test_inherited_profiles_are_flattened_base_to_leaf(tmp_path):
    profiles = vendor(tmp_path)
    folder = profiles / "BBL" / "filament"
    (folder / "fdm_filament_pla.json").write_text(
        json.dumps({"name": "fdm_filament_pla", "filament_type": ["PLA"], "temperature": ["220"]})
    )
    (folder / "Bambu PLA Basic @base.json").write_text(
        json.dumps({"name": "Bambu PLA Basic @base", "inherits": "fdm_filament_pla", "temperature": ["225"]})
    )
    leaf = folder / "Bambu PLA Basic @BBL A1M.json"
    leaf.write_text(
        json.dumps({"name": leaf.stem, "inherits": "Bambu PLA Basic @base", "hot_plate_temp": ["60"]})
    )
    full = slicing._flatten(leaf)
    assert full["filament_type"] == ["PLA"]
    assert full["temperature"] == ["225"]
    assert full["hot_plate_temp"] == ["60"]
    assert "inherits" not in full


def test_a_parent_can_live_in_the_global_filament_library(tmp_path):
    profiles = vendor(tmp_path)
    library = profiles / "OrcaFilamentLibrary" / "filament"
    library.mkdir(parents=True)
    (library / "Generic PLA @System.json").write_text(
        json.dumps({"name": "Generic PLA @System", "filament_type": ["PLA"]})
    )
    leaf = profiles / "BBL" / "filament" / "Generic PLA @BBL.json"
    leaf.write_text(json.dumps({"name": leaf.stem, "inherits": "Generic PLA @System"}))
    assert slicing._flatten(leaf)["filament_type"] == ["PLA"]


@pytest.mark.parametrize("material, parent", [("PLA", "fdm_filament_pla"), ("PETG", "fdm_filament_pet")])
def test_a_generic_filament_keeps_its_vendors_top_level_parent(tmp_path, material, parent):
    folder = vendor(tmp_path) / "BBL" / "filament"
    (folder / "base").mkdir()
    leaf = folder / f"Generic {material}.json"
    leaf.write_text(json.dumps({"inherits": f"Generic {material} @base"}))
    (folder / f"Generic {material} @base.json").write_text(json.dumps({"inherits": parent}))
    (folder / f"{parent}.json").write_text('{"inherits": "fdm_filament_common"}')
    (folder / "fdm_filament_common.json").write_text('{"filament_diameter": ["1.75"]}')
    (folder / "base" / f"{parent}.json").write_text('{"filament_diameter": ["2.85"]}')
    assert slicing._flatten(leaf)["filament_diameter"] == ["1.75"]


def test_a_process_still_uses_the_shared_parent_before_a_nested_base(tmp_path):
    profiles = vendor(tmp_path)
    folder = profiles / "BBL" / "process"
    (folder / "base").mkdir()
    shared = profiles / "Other" / "process"
    shared.mkdir(parents=True)
    leaf = folder / "Standard.json"
    leaf.write_text('{"inherits": "common"}')
    (folder / "base" / "common.json").write_text('{"wall_loops": "4"}')
    (shared / "common.json").write_text('{"wall_loops": "2"}')
    assert slicing._flatten(leaf)["wall_loops"] == "2"


def test_split_out_template_fields_are_part_of_the_full_profile(tmp_path):
    profiles = vendor(tmp_path)
    leaf = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    template = leaf.with_name(f"{leaf.stem} template machine_start_gcode.json")
    template.write_text(
        json.dumps(
            {
                "name": f"{leaf.stem} template machine_start_gcode",
                "instantiation": "false",
                "machine_start_gcode": "M109 S[nozzle_temperature_initial_layer]",
            }
        )
    )
    full = slicing._flatten(leaf)
    assert full["name"] == PRINTER
    assert full["instantiation"] == "true"
    assert full["machine_start_gcode"] == "M109 S[nozzle_temperature_initial_layer]"


def test_run_hands_the_slicer_complete_profiles(tmp_path, monkeypatch):
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    machine.write_text(
        json.dumps(
            {
                "name": PRINTER,
                "instantiation": "true",
                "inherits": "machine base",
            }
        )
    )
    (machine.parent / "machine base.json").write_text(
        json.dumps({"name": "machine base", "printable_height": "180"})
    )
    (machine.parent / f"{PRINTER} template machine_start_gcode.json").write_text(
        json.dumps({"name": "template", "machine_start_gcode": "M109 S[first_layer]"})
    )
    process, filament = slicing.profiles_for(machine)
    process.write_text(
        json.dumps(
            {
                "name": process.stem,
                "instantiation": "true",
                "compatible_printers": [PRINTER],
                "inherits": "process base",
            }
        )
    )
    (process.parent / "process base.json").write_text(
        json.dumps({"name": "process base", "layer_height": "0.2"})
    )
    filament.write_text(
        json.dumps(
            {
                "name": filament.stem,
                "instantiation": "true",
                "compatible_printers": [PRINTER],
                "inherits": "filament base",
            }
        )
    )
    (filament.parent / "filament base.json").write_text(
        json.dumps({"name": "filament base", "filament_type": ["PLA"]})
    )

    def sliced(command, **kwargs):
        machine_file, process_file = map(
            pathlib.Path, command[command.index("--load-settings") + 1].split(";")
        )
        filament_file = pathlib.Path(command[command.index("--load-filaments") + 1])
        assert json.loads(machine_file.read_text())["printable_height"] == "180"
        assert json.loads(machine_file.read_text())["machine_start_gcode"] == "M109 S[first_layer]"
        assert json.loads(process_file.read_text())["layer_height"] == "0.2"
        assert json.loads(filament_file.read_text())["filament_type"] == ["PLA"]
        assert command[command.index("--curr-bed-type") + 1] == "Textured PEI Plate"
        out = pathlib.Path(command[command.index("--outputdir") + 1])
        (out / "plate_1.gcode").write_text(
            "; total estimated time: 12m\n; total filament weight [g] : 1.5\n"
        )
        return SimpleNamespace(returncode=0, stdout="", stderr="")

    monkeypatch.setattr(slicing.subprocess, "run", sliced)
    model = tmp_path / "thing.stl"
    model.write_text("solid thing\nendsolid thing\n")
    predicted, target = slicing.run(
        model,
        tmp_path / "thing.gcode",
        machine,
        process,
        filament,
        exe=tmp_path / "slicer",
    )
    assert predicted == (720, 1.5)
    assert target.is_file()


def test_a_failed_slice_removes_the_previous_gcode(tmp_path, monkeypatch):
    profiles = vendor(
        tmp_path,
        processes=[("0.20mm Standard @BBL A1M", [PRINTER])],
        filaments=[("Bambu PLA Basic @BBL A1M", [PRINTER])],
    )
    machine = profiles / "BBL" / "machine" / f"{PRINTER}.json"
    process, filament = slicing.profiles_for(machine)
    model = tmp_path / "thing.stl"
    model.write_text("solid thing\nendsolid thing\n")
    target = tmp_path / "thing.gcode"
    target.write_text("yesterday's print")
    monkeypatch.setattr(
        slicing.subprocess,
        "run",
        lambda *args, **kwargs: SimpleNamespace(returncode=1, stdout="", stderr="bad model"),
    )
    with pytest.raises(slicing.Unavailable):
        slicing.run(model, target, machine, process, filament, exe=tmp_path / "slicer")
    assert not target.exists()


# --- reading back what it predicted -------------------------------------------


def test_time_comes_from_the_structured_file(tmp_path):
    (tmp_path / "result.json").write_text(json.dumps({"sliced_plates": [{"total_predication": 1668.9}]}))
    (tmp_path / "plate_1.gcode").write_text(
        "; total filament length [mm] : 1016.96\n; total filament weight [g] : 3.08\n"
    )
    seconds, grams = slicing._predicted(tmp_path)
    assert seconds == pytest.approx(1668.9)
    assert grams == pytest.approx(3.08)


def test_the_gcode_footer_answers_when_the_structured_file_does_not(tmp_path):
    """The totals are written as a footer, so reading only the head would miss them."""
    body = "G1 X1 Y1\n" * 4000
    (tmp_path / "plate_1.gcode").write_text(
        f"; generated\n{body}; total estimated time: 1h 4m 12s\n"
        "; total filament length [mm] : 900.5\n; total filament weight [g] : 2.73\n"
    )
    seconds, grams = slicing._predicted(tmp_path)
    assert seconds == 3852
    assert grams == pytest.approx(2.73)


def test_a_number_that_is_not_there_stays_none(tmp_path):
    """A slicer that changes how it reports is a reason to say less, not to invent."""
    (tmp_path / "plate_1.gcode").write_text("; nothing useful here\n")
    assert slicing._predicted(tmp_path) == (None, None)


def test_a_set_on_several_plates_is_their_sum(tmp_path):
    # An assembly the slicer arranged onto two plates prints both of them.
    (tmp_path / "plate_1.gcode").write_text("; total estimated time: 1h\n; total filament weight [g] : 100\n")
    (tmp_path / "plate_2.gcode").write_text("; total estimated time: 30m\n; total filament weight [g] : 50\n")
    assert slicing._predicted(tmp_path) == (5400, 150)
    # One plate that says nothing makes that total unknown, not a smaller number.
    (tmp_path / "plate_2.gcode").write_text("; total estimated time: 30m\n")
    assert slicing._predicted(tmp_path) == (5400, None)


@pytest.mark.parametrize(
    "seconds,said", [(None, "unknown"), (0, "unknown"), (90, "1m"), (1668, "27m"), (3852, "1h 04m")]
)
def test_a_duration_reads_at_a_glance(seconds, said):
    assert slicing.spoken(seconds) == said


# --- the machine name lives with the machine ----------------------------------


def test_every_shipped_profile_names_itself_for_a_slicer():
    """A profile with no slicer name is one `nurb slice` would refuse for no reason."""
    for name, facts in checks.profiles().items():
        assert facts.get("slicer"), f"{name} has no slicer name"


def test_the_slicer_name_never_reaches_the_check_settings(tmp_path):
    """Every other key in a profile is a Context field, and this one is not."""
    ctx = checks.printer(tmp_path, "bambu_a1_mini")
    assert ctx.bed == (180.0, 180.0, 180.0)
    assert not hasattr(ctx, "slicer")


def test_the_project_s_own_choice_is_what_gets_sliced(tmp_path):
    (tmp_path / "printer.toml").write_text('profile = "bambu_a1_mini"\n', encoding="utf-8")
    assert checks.slicer_name(tmp_path) == ("Bambu Lab A1 mini", "bambu_a1_mini")


def test_no_chosen_printer_is_a_question_not_a_default(tmp_path, monkeypatch):
    monkeypatch.setattr(checks, "global_file", lambda: tmp_path / "absent.toml")
    assert checks.slicer_name(tmp_path) == (None, None)


def test_an_unknown_profile_name_lists_the_real_ones(tmp_path):
    with pytest.raises(ValueError, match="bambu_a1_mini"):
        checks.slicer_name(tmp_path, "bambu_a2_maxi")


# --- finding the slicer -------------------------------------------------------


def test_spawned_engine_inherits_empty_applications():
    import subprocess

    probe = "from nurb import slicing; print(slicing.APPLICATIONS)"
    child = subprocess.check_output([sys.executable, "-c", probe], text=True)
    assert pathlib.Path(child.strip()) == slicing.APPLICATIONS
    assert not slicing.APPLICATIONS.exists()


def test_no_slicer_installed_is_none_not_a_crash():
    assert slicing.app(search=("NoSuchSlicerExistsHere",)) is None


@pytest.mark.skipif(sys.platform == "win32", reason="a Linux command and share tree; Windows finds programs by their .exe")
def test_a_hyphenated_linux_command_and_share_tree_are_found(tmp_path, monkeypatch):
    exe = tmp_path / "usr" / "bin" / "orca-slicer"
    exe.parent.mkdir(parents=True)
    exe.write_text("#!/bin/sh\n")
    exe.chmod(0o755)
    profiles = tmp_path / "usr" / "share" / "OrcaSlicer" / "profiles"
    profiles.mkdir(parents=True)
    monkeypatch.setenv("PATH", str(exe.parent))
    found = slicing.app(search=("OrcaSlicer",))
    assert found == exe
    assert slicing.vendors(found) == profiles


@pytest.mark.skipif(sys.platform == "win32", reason="Linux executable names")
@pytest.mark.parametrize("command", ["flash studio", "flash-studio", "flashstudio", "Flash.Studio_ubuntu24.04_V1.7.9.AppImage"])
def test_flash_studio_on_path_finds_the_creator_5_pro(tmp_path, monkeypatch, command):
    exe = tmp_path / "bin" / command
    exe.parent.mkdir()
    exe.touch()
    exe.chmod(0o755)
    monkeypatch.setenv("PATH", str(exe.parent))
    monkeypatch.setattr(slicing.sys, "platform", "linux")
    machine = tmp_path / "resources" / "profiles" / "Flashforge" / "machine" / "Flashforge Creator 5 Pro 0.4 nozzle.json"
    machine.parent.mkdir(parents=True)
    machine.write_text("{}")
    (tmp_path / "printer.toml").write_text('profile = "flashforge_creator_5_pro"\n')

    printer, _ = checks.slicer_name(tmp_path)
    assert printer == "Flashforge Creator 5 Pro"
    assert slicing.app(printer=printer) == exe
    # A case-insensitive file system (macOS) can name the same folder as Resources.
    assert slicing.machine(slicing.vendors(exe), printer).samefile(machine)
    assert slicing._flavor(exe) == "FlashStudio"
    assert slicing.opener(printer) == ("FlashStudio", exe)
    assert slicing.slicers_info()[0]["label"] == "Flash Studio"
    assert slicing._detect_custom_kind(exe) == "orca"


def test_flash_studio_in_the_macs_user_applications_folder(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="darwin"))
    monkeypatch.setenv("PATH", str(tmp_path))
    home(monkeypatch, tmp_path)
    contents = tmp_path / "Applications" / "Flash Studio.app" / "Contents"
    exe = contents / "MacOS" / "Flash Studio"
    exe.parent.mkdir(parents=True)
    exe.touch()
    profiles = contents / "Resources" / "profiles"
    profiles.mkdir(parents=True)
    assert slicing._installed("FlashStudio") is None
    monkeypatch.delenv("NURB_SLICER_APPLICATIONS")
    assert slicing._installed("FlashStudio") == exe
    assert slicing.vendors(exe) == profiles
    assert tmp_path / "Library" / "Application Support" / "Orca-Flashforge" / "user" in slicing._own_roots("FlashStudio")


def test_flash_studio_uses_its_installer_path_or_a_registered_move(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing, "sys", SimpleNamespace(platform="win32"))
    monkeypatch.setattr(slicing.shutil, "which", lambda _: None)
    root = tmp_path / "Program Files"
    monkeypatch.setenv("ProgramW6432", str(root))
    exe = root / "Flashforge" / "Flash Studio Desktop" / "flash studio.exe"
    exe.parent.mkdir(parents=True)
    exe.touch()
    assert slicing._installed("FlashStudio") == exe
    moved = exe.rename(tmp_path / "flash studio.exe")
    assert slicing._windows_registry_slicer("FlashStudio", lambda: ([moved], [])) == moved


def test_flash_studio_prices_one_filament_on_a_four_head_creator(tmp_path, monkeypatch):
    printer = "Flashforge Creator 5 Pro 0.4 nozzle"
    profiles = vendor(
        tmp_path, machines=[printer],
        processes=[("0.20mm Standard @FF C5", [printer])],
        filaments=[("Flashforge PLA Basic @FF C5P", [printer])],
    )
    flash = (profiles / "BBL").rename(profiles / "Flashforge")
    machine = slicing.machine(profiles, "Flashforge Creator 5 Pro")
    process, filament = slicing.profiles_for(machine)
    machine.write_text(json.dumps({
        "printer_extruder_id": ["1", "2", "3", "4"],
        "printer_extruder_variant": ["Direct Drive Standard"] * 4,
        "default_nozzle_volume_type": ["Standard"] * 4,
    }))
    process.write_text(json.dumps({"print_extruder_id": ["1"], "print_extruder_variant": ["Direct Drive Standard"]}))
    filament.write_text(json.dumps({"inherits": "Generic PLA @System", "filament_retract_lift_above": ["2"]}))
    library = profiles / "OrcaFilamentLibrary" / "filament"
    (library / "base").mkdir(parents=True)
    (library / "Generic PLA @System.json").write_text(json.dumps({"inherits": "fdm_filament_pla"}))
    for folder, diameter in ((library / "base", "1.75"), (flash / "filament", "2.85")):
        (folder / "fdm_filament_pla.json").write_text(json.dumps({"inherits": "fdm_filament_common"}))
        (folder / "fdm_filament_common.json").write_text(json.dumps({"filament_diameter": [diameter]}))

    def sliced(command, **kwargs):
        out = pathlib.Path(command[command.index("--outputdir") + 1])
        assert command[0] == str(tmp_path / "flash studio")
        assert command[command.index("--load-filaments") + 1] == str(out / "filament.json")
        assert json.loads((out / "machine.json").read_text())["nozzle_volume_type"] == ["Standard"] * 4
        process = json.loads((out / "process.json").read_text())
        assert process["print_extruder_id"] == ["1", "2", "3", "4"]
        assert process["print_extruder_variant"] == ["Direct Drive Standard"] * 4
        assert process["brim_type"] == "outer_only"
        loaded = json.loads((out / "filament.json").read_text())
        assert loaded["filament_diameter"] == ["1.75"]
        assert loaded["filament_retract_lift_above"] == ["2"]
        assert loaded["filament_retract_lift_below"] == loaded["filament_retract_lift_enforce"] == ["nil"]
        (out / "result.json").write_text('{"sliced_plates":[{"id":1,"sliced_time":1}]}')
        (out / "plate_1.gcode").write_text(
            "; filament used [g] = 8.95\n; total filament used [g] = 8.95\n"
            "; estimated printing time (normal mode) = 18m 55s\n"
        )
        return SimpleNamespace(returncode=0)

    monkeypatch.setattr(slicing.subprocess, "run", sliced)
    predicted, _ = slicing.run(
        tmp_path / "bracket.stl", tmp_path / "bracket.gcode", machine, process, filament,
        exe=tmp_path / "flash studio", settings={"brim_type": "outer_only", "brim_width": "5"},
    )
    assert predicted == (1135, 8.95)

    # OrcaSlicer can use the same machine. Leave its process and overrides alone.
    slicing._preset_args(tmp_path, machine, process, filament, exe=tmp_path / "orca-slicer")
    assert json.loads((tmp_path / "process.json").read_text())["print_extruder_id"] == ["1"]
    assert "filament_retract_lift_below" not in json.loads((tmp_path / "filament.json").read_text())


def _fake_slicer(root, name, machines):
    """An unpacked-AppImage layout: the executable beside resources/profiles."""
    exe = root / name / (f"{name}.exe" if sys.platform == "win32" else name)
    exe.parent.mkdir(parents=True)
    exe.write_text("#!/bin/sh\n")
    exe.chmod(0o755)
    folder = root / name / "resources" / "profiles" / "Vendor" / "machine"
    folder.mkdir(parents=True)
    for machine in machines:
        (folder / f"{machine} 0.4 nozzle.json").write_text("{}")
    return exe


def test_the_slicer_that_carries_the_printer_wins(tmp_path, monkeypatch):
    """Bambu Studio ships two Prusas, so finding it first must not fail an MK4S that
    the other installed slicer can slice (#263)."""
    first = _fake_slicer(tmp_path, "SlicerA", ["Prusa MINI"])
    second = _fake_slicer(tmp_path, "SlicerB", ["Prusa MINI", "Prusa MK4S"])
    monkeypatch.setenv("PATH", f"{first.parent}{os.pathsep}{second.parent}")
    search = ("SlicerA", "SlicerB")
    assert slicing.app(search=search, printer="Prusa MK4S") == second
    assert slicing.app(search=search, printer="Prusa MINI") == first
    # Nobody carries it: the first one, so its error names the missing machine.
    assert slicing.app(search=search, printer="Voron 2.4") == first


def test_a_prusa_opens_in_prusaslicer_and_everything_else_in_the_slicer_that_has_it(monkeypatch):
    bambu = pathlib.Path("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio")
    prusa = pathlib.Path("/Applications/PrusaSlicer.app")
    monkeypatch.setattr(slicing, "installed", lambda: [("BambuStudio", bambu), ("PrusaSlicer", prusa)])
    assert slicing.opener("Prusa MK4S", "Prusa") == ("PrusaSlicer", prusa)
    assert slicing.opener("Bambu Lab X1 Carbon", "Bambu Lab") == ("BambuStudio", bambu)
    # PrusaSlicer alone still opens a Bambu part: it is the slicer that is here.
    monkeypatch.setattr(slicing, "installed", lambda: [("PrusaSlicer", prusa)])
    assert slicing.opener("Bambu Lab X1 Carbon", "Bambu Lab") == ("PrusaSlicer", prusa)
    monkeypatch.setattr(slicing, "installed", lambda: [])
    assert slicing.opener("Prusa MK4S", "Prusa") is None


def test_a_print_over_a_day_keeps_its_days():
    """Dropping the unit would not fail, it would report 28 hours as four."""
    assert slicing._clock("1d 4h 20m 12s") == 102_012
    assert slicing.spoken(102_012) == "1d 4h 20m"


def test_a_unit_this_parser_does_not_know_answers_nothing():
    """The module's rule: a slicer reporting differently says less, never invents."""
    assert slicing._clock("2w 3h") is None


# --- what it weighs ------------------------------------------------------------
# Grams, because a spool is a kilogram and a length of filament is a number nobody has
# ever decided anything from. The weight line is the slicer's own answer where it has
# one; the arithmetic exists for the profile whose density never resolved and wrote 0,
# which used to be the whole reason this reported millimetres instead.


def test_a_zero_weight_falls_through_to_the_arithmetic(tmp_path):
    (tmp_path / "plate_1.gcode").write_text(
        "; total filament weight [g] : 0\n"
        "; total filament length [mm] : 47949.45\n"
        "; filament_density: 1.26\n; filament_diameter: 1.75\n"
    )
    assert slicing._predicted(tmp_path)[1] == pytest.approx(145.32, abs=0.01)


def test_a_bambu_machine_weighs_by_the_per_extruder_block(tmp_path):
    # Orca writes no total weight line for a Bambu machine; the per-extruder block is
    # the only gram figure in the file, and it is summed because a second extruder can
    # be a real number.
    (tmp_path / "plate_1.gcode").write_text("; filament used [g] = 3.08, 0.50\n; total estimated time: 12m\n")
    assert slicing._predicted(tmp_path) == (720, pytest.approx(3.58))


def test_the_computed_weight_agrees_with_the_slicers_own(tmp_path):
    """Same header, both routes: a cylinder of filament is the whole calculation, so
    the fallback cannot quietly disagree with the figure it stands in for."""
    parts = (
        "; total filament length [mm] : 47949.45\n"
        "; filament_density: 1.26\n; filament_diameter: 1.75\n"
    )
    (tmp_path / "plate_1.gcode").write_text(parts + "; total filament weight [g] : 145.32\n")
    theirs = slicing._predicted(tmp_path)[1]
    (tmp_path / "plate_1.gcode").write_text(parts)
    assert slicing._predicted(tmp_path)[1] == pytest.approx(theirs, abs=0.01)


def test_a_header_with_nothing_to_weigh_says_nothing(tmp_path):
    (tmp_path / "plate_1.gcode").write_text("; total estimated time: 12m\n")
    assert slicing._predicted(tmp_path)[1] is None


def test_a_weight_reads_against_a_spool_not_a_micrometer():
    assert slicing.weighed(145.32) == "145g"
    assert slicing.weighed(2.34) == "2.3g"  # a fit coupon must not round to nothing
    assert slicing.weighed(None) == "unknown"


# --- the settings a part justifies ----------------------------------------------
# The one exception to leaving settings to the slicer, drawn on a line: what follows
# from the geometry nurb built is nurb's knowledge, flow and temperature are not.


def test_every_part_gets_the_functional_defaults():
    from build123d import Box

    settings, notes = slicing.tuned(Box(20, 20, 10))
    assert settings["sparse_infill_pattern"] == "gyroid"
    assert settings["sparse_infill_density"] == "10%"
    assert settings["wall_loops"] == "3"
    assert "brim_type" not in settings  # a well-footed part keeps the profile's own
    assert notes == ["gyroid 10%", "3 walls"]


def test_a_part_that_earns_a_warp_finding_earns_a_brim():
    from build123d import Box

    settings, notes = slicing.tuned(Box(200, 200, 2))
    assert settings["brim_type"] == "outer_only"
    assert any("corners lift" in note for note in notes)


def test_the_overrides_land_in_the_process_profile_alone(tmp_path):
    profiles = vendor(
        tmp_path,
        processes=(("0.20mm Standard @BBL A1M", ["Bambu Lab A1 mini 0.4 nozzle"]),),
        filaments=(("Bambu PLA Basic @BBL A1M", ["Bambu Lab A1 mini 0.4 nozzle"]),),
    )
    machine = profiles / "BBL" / "machine" / "Bambu Lab A1 mini 0.4 nozzle.json"
    process = profiles / "BBL" / "process" / "0.20mm Standard @BBL A1M.json"
    filament = profiles / "BBL" / "filament" / "Bambu PLA Basic @BBL A1M.json"
    out = tmp_path / "out"
    out.mkdir()
    slicing._preset_args(out, machine, process, filament, settings={"sparse_infill_pattern": "gyroid"})
    written = json.loads((out / "process.json").read_text())
    assert written["sparse_infill_pattern"] == "gyroid"
    assert written["different_settings_to_system"] == ["sparse_infill_pattern", "", ""]
    assert "sparse_infill_pattern" not in json.loads((out / "machine.json").read_text())
    assert "sparse_infill_pattern" not in json.loads((out / "filament.json").read_text())


@pytest.mark.parametrize("saved, settings, colors, expected", [
    (None, None, None, None),  # nothing changed, so nothing to say
    (None, {"wall_loops": "2"}, [None, "#FF0000"], ["wall_loops", "", "", ""]),
    (["brim_type"], {"wall_loops": "2"}, None, ["brim_type;wall_loops", "", ""]),
    (["brim_type"], None, [None, "#FF0000"], ["brim_type", "", "", ""]),
    ([], None, None, ["", "", ""]),
])
def test_the_changed_settings_have_a_slot_for_each_preset(tmp_path, saved, settings, colors, expected):
    """OrcaSlicer reads one for the process, one for each filament and one for the printer, and a
    list that ends sooner ends the slicer with exit code 134 (#1529)."""
    for name in ("machine", "process", "filament"):
        (tmp_path / f"my {name}.json").write_text(json.dumps({"different_settings_to_system": saved} if name == "process" and saved is not None else {}))
    slicing._preset_args(tmp_path, *(tmp_path / f"my {name}.json" for name in ("machine", "process", "filament")), settings, colors)
    assert json.loads((tmp_path / "process.json").read_text()).get("different_settings_to_system") == expected


def test_the_kit_says_what_a_bare_3mf_is_missing(tmp_path, monkeypatch):
    monkeypatch.setattr(slicing, "app", lambda search=None, printer=None, nozzle=None: None)
    kit, why = slicing.kit(tmp_path)
    assert kit is None and "no slicer" in why

    monkeypatch.setattr(slicing, "app", lambda search=None, printer=None, nozzle=None: tmp_path / "slicer")
    kit, why = slicing.kit(tmp_path)  # a slicer but no printer named anywhere
    assert kit is None and "no printer" in why


def test_the_kit_reason_is_one_line(tmp_path, monkeypatch):
    """A missing machine explains itself over several lines; the kit keeps the first (#301)."""
    (tmp_path / "printer.toml").write_text('profile = "prusa_mk4s"\n')
    monkeypatch.setattr(slicing, "app", lambda search=None, printer=None, nozzle=None: tmp_path / "slicer")
    monkeypatch.setattr(slicing, "vendors", lambda exe: tmp_path)

    def missing(bundle, name, nozzle="0.4"):
        raise slicing.Unavailable(f"this slicer has no profile for {name!r}.\n  It has: others.")

    monkeypatch.setattr(slicing, "machine", missing)
    kit, why = slicing.kit(tmp_path)
    assert kit is None
    assert why == "this slicer has no profile for 'Prusa MK4S'."


# --- PrusaSlicer ---------------------------------------------------------------
# One INI holds Prusa's whole bundle, and a preset inherits from a list of parents.

PRUSA_INI = """
[printer_model:MK4S]
default_materials = Prusament PLA @MK4S HF0.4; Generic PLA @MK4S HF0.4; Generic PETG @MK4S HF0.4; Prusament ASA @MK4S HF0.4

[printer:*common*]
binary_gcode = 1
nozzle_diameter = 0.6
default_print_profile = 0.15mm QUALITY @MK4S 0.4

[printer:*mk4s*]
printer_model = MK4S
nozzle_diameter = 0.5

[printer:Original Prusa MK4S 0.4 nozzle]
inherits = *common*; *mk4s*
nozzle_diameter = 0.4
default_filament_profile = "Prusament PLA @MK4S"

[printer:Original Prusa MK4S 0.6 nozzle]
inherits = *common*; *mk4s*
default_print_profile = 0.30mm QUALITY @MK4S 0.6
default_filament_profile = "Prusament PLA @MK4S 0.6"

[print:0.25mm SPEED @MK4S 0.6]
layer_height = 0.25

[print:0.20mm SPEED @MK4S 0.6]
layer_height = 0.2

[print:0.15mm QUALITY @MK4S 0.4]
layer_height = 0.15

[print:0.20mm QUALITY @MK4S 0.4]
layer_height = 0.2

[filament:Generic PLA @MK4S]
filament_type = PLA

[filament:Generic PLA @MK4S 0.6]
filament_type = PLA

[filament:Prusament ASA @MK4S HF0.4]
filament_type = ASA

[filament:Prusament ASA @MK4S 0.6]
filament_type = ASA

[filament:Generic PETG @MK4S HF0.4]
filament_type = PETG
"""


def home(monkeypatch, path):
    """`path` as the home folder, which Windows reads from USERPROFILE, and no APPDATA
    so the person's own slicer presets stay out of it."""
    monkeypatch.setenv("HOME", str(path))
    monkeypatch.setenv("USERPROFILE", str(path))
    monkeypatch.delenv("APPDATA", raising=False)


def _fake_prusa(tmp_path, footer):
    """A PrusaSlicer bundle whose executable writes a G-code ending in `footer`."""
    exe = tmp_path / "PrusaSlicer.app" / "Contents" / "MacOS" / "PrusaSlicer"
    exe.parent.mkdir(parents=True)
    exe.write_text(
        "#!/bin/sh\n"
        'while [ "$1" != "--output" ]; do shift; done\n'
        f"printf '; estimated printing time (normal mode) = 1h 2m 3s\\n; filament used [g] = 8.92\\n%s' > \"$2\"\n"
        % footer
    )
    exe.chmod(0o755)
    profiles = tmp_path / "PrusaSlicer.app" / "Contents" / "Resources" / "profiles"
    profiles.mkdir(parents=True)
    (profiles / "PrusaResearch.ini").write_text(PRUSA_INI)
    return exe


def test_prusa_parents_apply_left_to_right_and_the_preset_wins(tmp_path):
    exe = _fake_prusa(tmp_path, "")
    (_, printer), (process, _), (material, _) = slicing.prusa_presets(exe, "Original Prusa MK4S 0.4 nozzle")
    assert printer["nozzle_diameter"] == "0.4" and printer["printer_model"] == "MK4S"
    # The default print at the asked layer, and the generic filament for this nozzle,
    # not the HF one the model's material list happens to name first.
    assert process == "0.20mm QUALITY @MK4S 0.4"
    assert material == "Generic PLA @MK4S"
    # PETG has no generic for this nozzle, so the model's own list answers.
    *_, (petg, _) = slicing.prusa_presets(exe, "Original Prusa MK4S 0.4 nozzle", filament="PETG")
    assert petg == "Generic PETG @MK4S HF0.4"
    with pytest.raises(slicing.Unavailable, match="no printer profile 'Original Prusa XL'"):
        slicing.prusa_presets(exe, "Original Prusa XL")


def test_a_prusa_default_print_that_was_never_defined_falls_to_its_kin(tmp_path):
    exe = _fake_prusa(tmp_path, "")
    _, (process, _), _ = slicing.prusa_presets(exe, "Original Prusa MK4S 0.6 nozzle")
    assert process == "0.20mm SPEED @MK4S 0.6"


def test_a_prusa_spool_from_the_model_list_is_this_nozzles_variant(tmp_path):
    exe = _fake_prusa(tmp_path, "")
    *_, (material, _) = slicing.prusa_presets(exe, "Original Prusa MK4S 0.6 nozzle", filament="ASA")
    assert material == "Prusament ASA @MK4S 0.6"


def test_the_nozzles_on_offer_are_the_ones_the_slicer_has(tmp_path, monkeypatch):
    exe = _fake_prusa(tmp_path, "")
    monkeypatch.setattr(slicing, "prusaslicer", lambda: exe)
    monkeypatch.setattr(slicing, "installed", lambda: [])
    slicing.nozzle_sizes.cache_clear()
    try:
        assert slicing.nozzle_sizes("Prusa MK4S", "Original Prusa MK4S 0.4 nozzle") == ["0.4", "0.6"]
        assert slicing.nozzle_sizes("Nobody", None) is None
    finally:
        slicing.nozzle_sizes.cache_clear()


def _saved_presets(home, machine="Bambu Lab P1S 0.4 nozzle"):
    """A slicer's own system copy and one account's saved presets, under `home`."""
    base = home / "Library" / "Application Support" / "BambuStudio"
    system = base / "system" / "BBL" / "process"
    system.mkdir(parents=True)
    (system / "0.20mm Standard @BBL X1C.json").write_text(json.dumps(
        {"name": "0.20mm Standard @BBL X1C", "instantiation": "true", "layer_height": "0.2",
         "sparse_infill_density": "15%", "compatible_printers": [machine]}
    ))
    saved = base / "user" / "123" / "process"
    saved.mkdir(parents=True)
    (saved / "Strong.json").write_text(json.dumps(
        {"from": "User", "name": "Strong", "inherits": "0.20mm Standard @BBL X1C", "sparse_infill_density": "25%"}
    ))
    (saved / "Elsewhere.json").write_text(json.dumps(
        {"from": "User", "name": "Elsewhere", "compatible_printers": ["Bambu Lab H2C 0.4 nozzle"]}
    ))


def test_a_saved_preset_is_offered_for_the_machines_its_parent_fits(tmp_path, monkeypatch):
    home(monkeypatch, tmp_path)
    _saved_presets(tmp_path)
    exe = pathlib.Path("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio")
    machine = pathlib.Path("/x/BBL/machine/Bambu Lab P1S 0.4 nozzle.json")
    have = slicing.user_presets(exe, "process", machine)
    assert sorted(have) == ["Strong"]
    # It flattens through the slicer's own system copy, and keeps what the person changed.
    full = slicing._flatten(have["Strong"])
    assert (full["sparse_infill_density"], full["layer_height"]) == ("25%", "0.2")
    with pytest.raises(slicing.Unavailable, match='no print preset called "Gone"'):
        slicing.own_preset(exe, "process", "Gone", machine)
    assert slicing.own_preset(exe, "process", None, machine) is None


def test_a_created_filament_finds_its_base_and_the_base_finds_the_system(tmp_path, monkeypatch):
    """Bambu Studio's Create Filament writes a base into filament/base/, and the presets
    it makes per printer inherit that base, which inherits a system filament."""
    home(monkeypatch, tmp_path)
    root = tmp_path / "Library" / "Application Support" / "BambuStudio"
    system = root / "system" / "BBL" / "filament"
    system.mkdir(parents=True)
    (system / "Generic PA-CF.json").write_text(json.dumps(
        {"name": "Generic PA-CF", "instantiation": "true", "filament_type": ["PA-CF"],
         "compatible_printers": ["Bambu Lab H2C 0.6 nozzle"]}
    ))
    saved = root / "user" / "123" / "filament"
    (saved / "base").mkdir(parents=True)
    (saved / "base" / "Shop PA-CF.json").write_text(json.dumps(
        {"from": "User", "name": "Shop PA-CF", "inherits": "Generic PA-CF", "nozzle_temperature": ["290"]}
    ))
    (saved / "Shop PA-CF @BBL H2C 0.6 nozzle.json").write_text(json.dumps(
        {"from": "User", "name": "Shop PA-CF @BBL H2C 0.6 nozzle", "inherits": "Shop PA-CF"}
    ))
    exe = pathlib.Path("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio")
    machine = pathlib.Path("/x/BBL/machine/Bambu Lab H2C 0.6 nozzle.json")

    have = slicing.user_presets(exe, "filament", machine)

    assert sorted(have) == ["Shop PA-CF @BBL H2C 0.6 nozzle"]
    assert slicing._flatten(have["Shop PA-CF @BBL H2C 0.6 nozzle"])["nozzle_temperature"] == ["290"]


def test_the_layer_height_comes_from_the_settings_not_the_name(tmp_path, monkeypatch):
    home(monkeypatch, tmp_path)
    _saved_presets(tmp_path)
    exe = pathlib.Path("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio")
    machine = pathlib.Path("/x/BBL/machine/Bambu Lab P1S 0.4 nozzle.json")
    assert slicing.layer_height(slicing.user_presets(exe, "process", machine)["Strong"]) == "0.2"
    assert slicing.layer_height(tmp_path / "missing.json") is None


def test_a_saved_print_preset_keeps_its_own_infill_and_walls():
    from build123d import Box

    settings, notes = slicing.tuned(Box(10, 10, 10), own="Strong")
    assert "sparse_infill_pattern" not in settings and "wall_loops" not in settings
    assert notes == ['print settings "Strong"']


def test_the_prusa_preset_for_a_nozzle_names_its_size():
    assert slicing.prusa_nozzle("Original Prusa MK4S 0.4 nozzle", "0.6") == "Original Prusa MK4S 0.6 nozzle"
    assert slicing.prusa_nozzle("Original Prusa MK4S 0.4 nozzle", "0.4") == "Original Prusa MK4S 0.4 nozzle"
    # The MINI's 0.4 preset carries no size, and every other size is named.
    mini = "Original Prusa MINI & MINI+ Input Shaper"
    assert slicing.prusa_nozzle(mini, "0.4") == mini
    assert slicing.prusa_nozzle(mini, "0.6") == f"{mini} 0.6 nozzle"


@pytest.mark.skipif(sys.platform == "win32", reason="the fake PrusaSlicer is a shell script")
def test_prusa_totals_are_read_past_the_config_dump(tmp_path):
    """PrusaSlicer prints its totals and then several thousand config lines."""
    exe = _fake_prusa(tmp_path, "; some_setting = 1\\n" * 3000)
    presets = slicing.prusa_presets(exe, "Original Prusa MK4S 0.4 nozzle")
    model = tmp_path / "part.stl"
    model.write_text("solid part\nendsolid part\n")
    (seconds, grams), out = slicing.prusa_run(model, tmp_path / "part.gcode", exe, presets)
    assert (seconds, grams) == (3723, 8.92)
    assert out.is_file() and not (tmp_path / ".part.slicing").exists()


def test_a_part_in_its_own_material_leaves_the_project_s_saved_filament(tmp_path, monkeypatch):
    # "My PETG" is the project's plastic; the ASA bracket slices on stock ASA.
    (tmp_path / "printer.toml").write_text('profile = "bambu_p1s"\nmaterial = "petg"\nfilament = "My PETG"\n')
    monkeypatch.setattr(slicing, "app", lambda search=None, printer=None, nozzle=None: tmp_path / "slicer")
    monkeypatch.setattr(slicing, "vendors", lambda exe: tmp_path)
    monkeypatch.setattr(slicing, "machine", lambda bundle, name, nozzle="0.4": tmp_path / "machine.json")
    monkeypatch.setattr(slicing, "profiles_for", lambda m, layer="0.20", filament="PLA": (tmp_path / "p.json", tmp_path / f"{filament}.json"))
    monkeypatch.setattr(slicing, "own_preset", lambda exe, kind, name, m: name and tmp_path / f"{name}.json")
    assert slicing.kit(tmp_path)[0][2].name == "My PETG.json"
    assert slicing.kit(tmp_path, "asa")[0][2].name == "ASA.json"


@pytest.mark.skipif(not sys.platform.startswith("linux"), reason="PrusaSlicer is looked up on PATH only on Linux")
def test_a_linux_prusaslicer_on_path_is_found_with_its_shared_profiles(tmp_path, monkeypatch):
    """A distro package: the command in bin/, Prusa's bundle under share/PrusaSlicer."""
    exe = tmp_path / "usr" / "bin" / "prusa-slicer"
    exe.parent.mkdir(parents=True)
    exe.write_text("#!/bin/sh\n")
    exe.chmod(0o755)
    profiles = tmp_path / "usr" / "share" / "PrusaSlicer" / "profiles"
    profiles.mkdir(parents=True)
    (profiles / "PrusaResearch.ini").write_text(PRUSA_INI)
    monkeypatch.setattr(slicing, "PRUSA", ())
    monkeypatch.setattr(slicing, "SLICERS", ())
    monkeypatch.setenv("PATH", str(exe.parent))
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    monkeypatch.delenv("XDG_CONFIG_HOME", raising=False)
    assert slicing.installed() == [("PrusaSlicer", exe)]
    assert slicing.prusaslicer() == exe
    (name, printer), _, _ = slicing.prusa_presets(exe, "Original Prusa MK4S 0.4 nozzle")
    assert name == "Original Prusa MK4S 0.4 nozzle" and printer["printer_model"] == "MK4S"


# --- OrcaSlicer 2.5's packed profiles -------------------------------------------


def _pack(path, vendor_name, presets, version=2):
    """A `<vendor>.opc` in OrcaSlicer's own layout (PresetCacheFormat.cpp), from
    {kind: [(name, {key: (type, value)}, inherits, includes)]}."""
    import struct
    import zlib

    def s(text):
        raw = text.encode()
        return struct.pack("<Q", len(raw)) + raw

    def ss(items):
        return struct.pack("<Q", len(items)) + b"".join(s(i) for i in items)

    keys, types = [], []
    for entries in presets.values():
        for _, config, _, _ in entries:
            for key, (kind, _) in config.items():
                if key not in keys:
                    keys.append(key)
                    types.append(kind)
    enums = ["", "gyroid"]
    body = struct.pack("<I", version) + s(vendor_name) + s("2.8.0.16")
    body += ss(keys) + struct.pack(f"<Q{len(types)}H", len(types), *types) + ss(enums)
    model = s("A1M") + s("Bambu Lab A1 mini") + s("") + b"\x00" + s("") + ss(["0.4"]) + ss([]) + ss([]) + s("") * 9
    body += struct.pack("<Q", 1) + s(vendor_name) + s(vendor_name) * 2 + s("2.8.0") + s("") * 2
    body += struct.pack("<Q", 1) + model + ss([]) + ss([])
    for kind in ("process", "filament", "machine"):
        entries = presets.get(kind, [])
        body += struct.pack("<I", len(entries))
        for name, config, inherits, includes in entries:
            body += s(name) + s(f"{kind}/{name}.json") + struct.pack("<I", len(config))
            for key, (type_, value) in config.items():
                body += struct.pack("<H", keys.index(key))
                if type_ == 3:  # string
                    body += s(value)
                elif type_ == 1:  # float
                    body += struct.pack("<d", value)
                elif type_ == 1 + 0x4000:  # floats
                    body += struct.pack(f"<Q{len(value)}d", len(value), *value)
                elif type_ == 3 + 0x4000:  # strings
                    body += ss(value)
                elif type_ == 6 + 0x4000:  # points
                    body += struct.pack("<Q", len(value)) + b"".join(struct.pack("<dd", *xy) for xy in value)
                elif type_ == 9:  # enum, by its name's index
                    body += struct.pack("<IH", 1, enums.index(value))
            instantiation = "false" if "template" in name or name.startswith("fdm") else "true"
            body += s(inherits) + ss(includes) + s("") + s(instantiation) + s("") + s("") + ss([])
    body += struct.pack("<Q", 0)
    header = b"ZCRO" + struct.pack("<IQI", version, len(body), zlib.crc32(body))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(header + body)


A1M = "Bambu Lab A1 mini 0.4 nozzle"
PACK = {
    "machine": [
        ("fdm_common", {"printable_height": (1, 250.0), "machine_start_gcode": (3, "G28")}, "", []),
        (f"{A1M} template machine_start_gcode", {"machine_start_gcode": (3, "G28 ; A1 mini")}, "", []),
        (
            A1M,
            {"printable_area": (6 + 0x4000, [(0, 0), (180, 0), (180, 180), (0, 180)]), "printable_height": (1, 180.0)},
            "fdm_common",
            [f"{A1M} template machine_start_gcode"],
        ),
    ],
    "process": [
        (
            "0.20mm Standard @BBL A1M",
            {"compatible_printers": (3 + 0x4000, [A1M]), "layer_height": (1, 0.2), "sparse_infill_pattern": (9, "gyroid")},
            "",
            [],
        ),
    ],
    "filament": [
        ("Bambu PLA Basic @BBL A1M", {"compatible_printers": (3 + 0x4000, [A1M]), "nozzle_temperature": (1 + 0x4000, [220.0])}, "", []),
    ],
}


def test_orcaslicer_25_packed_profiles_are_read_as_the_json_they_replaced(tmp_path, monkeypatch):
    # Issue #597: OrcaSlicer 2.5 keeps each vendor as one .opc, in the app and in the
    # cache it writes after first launch alike, and the machine was "out of 0".
    home(monkeypatch, tmp_path / "home")
    monkeypatch.setenv("NURB_HOME", str(tmp_path / "nurb"))
    system = pathlib.Path(os.environ["XDG_CONFIG_HOME"]) / "OrcaSlicer" / "system"
    _pack(system / "BBL.opc", "BBL", PACK)
    exe = tmp_path / "squashfs-root" / "OrcaSlicer"
    exe.parent.mkdir(parents=True)
    exe.write_text("#!/bin/sh\n")
    exe.chmod(0o755)

    bundle = slicing.vendors(exe)
    machine_path = slicing.machine(bundle, "Bambu Lab A1 mini")
    process, filament = slicing.profiles_for(machine_path)
    assert (process.stem, filament.stem) == ("0.20mm Standard @BBL A1M", "Bambu PLA Basic @BBL A1M")

    full = slicing._flatten(machine_path)
    # The parent, then the include over it, then the preset's own settings on top.
    assert full["machine_start_gcode"] == "G28 ; A1 mini"
    assert full["printable_height"] == "180"
    assert full["printable_area"] == ["0x0", "180x0", "180x180", "0x180"]
    assert full["name"] == A1M and full["instantiation"] == "true"
    assert "include" not in full and "inherits" not in full
    assert slicing._flatten(process)["sparse_infill_pattern"] == "gyroid"
    assert slicing._flatten(filament)["nozzle_temperature"] == ["220"]
    assert slicing.vendors(exe) == bundle  # unpacked once, then reused


def test_a_folder_with_no_machines_is_passed_over_for_one_with_them(tmp_path, monkeypatch):
    home(monkeypatch, tmp_path / "home")
    exe = tmp_path / "squashfs-root" / "OrcaSlicer"
    (exe.parent / "resources" / "profiles").mkdir(parents=True)  # covers and STLs only
    exe.write_text("#!/bin/sh\n")
    system = pathlib.Path(os.environ["XDG_CONFIG_HOME"]) / "OrcaSlicer" / "system"
    (system / "BBL" / "machine").mkdir(parents=True)
    (system / "BBL" / "machine" / f"{A1M}.json").write_text(json.dumps({"name": A1M}))
    assert slicing.vendors(exe) == system


def test_a_pack_in_a_format_this_nurb_does_not_read_is_left_out(tmp_path, monkeypatch):
    from nurb import opc

    _pack(tmp_path / "profiles" / "BBL.opc", "BBL", PACK, version=3)
    with pytest.raises(opc.Unreadable):
        opc.read(tmp_path / "profiles" / "BBL.opc")
    tree = opc.unpacked(tmp_path / "profiles", tmp_path / "into")
    with pytest.raises(slicing.Unavailable, match="out of 0 machines"):
        slicing.machine(tree, "Bambu Lab A1 mini")


def test_packed_profile_cleanup_is_scoped_and_skips_recent_reads(tmp_path, monkeypatch):
    from nurb import opc

    monkeypatch.setenv("NURB_HOME", str(tmp_path / "home"))
    root = tmp_path / "profiles"
    other = tmp_path / "other"
    now = 1_800_000_000
    monkeypatch.setattr(opc, "time", SimpleNamespace(time=lambda: now))

    def update(folder, version):
        _pack(folder / "BBL.opc", "BBL" + "x" * version, PACK)
        return slicing._tree(folder)

    unrelated = update(other, 0)
    first = update(root, 0)
    recent = update(root, 1)
    pending = first.with_name(first.name + ".worker.tmp")
    pending.mkdir()
    foreign = first.with_name("keep")
    foreign.mkdir()
    now += 2 * 86400
    # A request for a previously cold tree must renew it before handing out paths.
    machine = slicing.machine(slicing._tree(root), "Bambu Lab A1 mini")
    current = update(root, 2)
    assert not first.exists()
    assert unrelated.is_dir() and pending.is_dir() and foreign.is_dir()
    assert machine.is_relative_to(recent)
    assert slicing._flatten(machine)["printable_height"] == "180"
    assert slicing.machine(current, "Bambu Lab A1 mini").stem == A1M

    now += 2 * 86400
    assert slicing._tree(root) == current
    assert not recent.exists()
    assert unrelated.is_dir() and pending.is_dir() and foreign.is_dir()


def test_rollback_can_rebuild_while_the_old_copy_is_being_deleted(tmp_path, monkeypatch):
    import concurrent.futures
    import threading

    from nurb import opc

    root, into = tmp_path / "profiles", tmp_path / "into"
    pack = root / "BBL.opc"
    _pack(pack, "BBL", PACK)
    original = opc.unpacked(root, into)
    stamp = pack.stat().st_mtime_ns
    os.utime(original, (1, 1))
    os.utime(pack, ns=(stamp, stamp + 10_000_000_000))
    deleting, resume = threading.Event(), threading.Event()
    rmtree = opc.shutil.rmtree

    def pause(path, *args, **kwargs):
        if pathlib.Path(path) == original.with_suffix(".retired"):
            deleting.set()
            assert resume.wait(10)
            return  # Simulate a failed deletion. The next sweep can retry it.
        rmtree(path, *args, **kwargs)

    monkeypatch.setattr(opc.shutil, "rmtree", pause)
    with concurrent.futures.ThreadPoolExecutor() as pool:
        update = pool.submit(opc.unpacked, root, into)
        try:
            assert deleting.wait(10)
            os.utime(pack, ns=(stamp, stamp))
            monkeypatch.setattr(opc.shutil, "rmtree", rmtree)
            restored = pool.submit(opc.unpacked, root, into).result(timeout=10)
        finally:
            resume.set()
        newer = update.result()
    assert restored == original and newer != original
    assert not original.with_suffix(".retired").exists()
    for tree in (restored, newer):
        assert slicing.machine(tree, "Bambu Lab A1 mini").stem == A1M


def test_warm_packed_profile_hit_skips_cleanup_and_unpack(tmp_path, monkeypatch):
    from nurb import opc

    root = tmp_path / "profiles"
    _pack(root / "BBL.opc", "BBL", PACK)
    tree = opc.unpacked(root, tmp_path / "into")
    monkeypatch.setattr(opc, "read", lambda *_: pytest.fail("unpacked again"))
    monkeypatch.setattr(opc, "_prune", lambda *_: pytest.fail("scanned cache"))
    assert opc.unpacked(root, tmp_path / "into") == tree


def test_threads_unpacking_the_same_packs_do_not_trip_over_each_other(tmp_path):
    # NURB-DESKTOP-G and -H: the serve is one process, so two requests on its threads
    # shared one `<stamp>.<pid>.tmp` and removed or recreated each other's folder.
    import concurrent.futures

    from nurb import opc

    _pack(tmp_path / "profiles" / "BBL.opc", "BBL", PACK)
    for attempt in range(20):
        into = tmp_path / f"into{attempt}"
        with concurrent.futures.ThreadPoolExecutor(8) as pool:
            trees = list(pool.map(lambda _: opc.unpacked(tmp_path / "profiles", into), range(8)))
        assert len(set(trees)) == 1
        assert slicing.machine(trees[0], "Bambu Lab A1 mini").stem == A1M
        assert [p for p in trees[0].parent.iterdir() if p.is_dir()] == [trees[0]]  # no .tmp left behind


def test_templates_scanned_once_per_directory_and_fresh_on_next_read(tmp_path, monkeypatch):
    leaf = tmp_path / "leaf.json"
    leaf.write_text('{"inherits":"base [A]"}')
    (tmp_path / "base [A].json").write_text('{}')
    (tmp_path / "base A template wrong.json").write_text('{"wrong":true}')
    scans = []
    glob = pathlib.Path.glob

    def traced(path, pattern):
        scans.append(path)
        return glob(path, pattern)

    monkeypatch.setattr(pathlib.Path, "glob", traced)
    assert slicing._flatten(leaf) == {}
    assert scans == [tmp_path]
    (tmp_path / "base [A] template new.json").write_text('{"speed":40}')
    assert slicing._flatten(leaf) == {"speed": 40}


def test_nested_parenthesized_and_capitalized_vendor_profiles_are_found(tmp_path):
    """OrcaSlicer puts Elegoo in nested folders, Snapmaker/K1 in parentheses, and
    Flashforge 5M with capitalized `Nozzle` — all three resolve and flatten cleanly."""
    # Elegoo nested machine + process + filament + top-level parent in machine/
    ecc_dir = tmp_path / "Elegoo" / "machine" / "ECC"
    ecc_dir.mkdir(parents=True)
    (tmp_path / "Elegoo" / "machine" / "fdm_elegoo_common.json").write_text(
        json.dumps({"name": "fdm_elegoo_common", "printable_height": "256"})
    )
    (ecc_dir / "Elegoo Centauri Carbon 0.4 nozzle.json").write_text(
        json.dumps({"name": "Elegoo Centauri Carbon 0.4 nozzle", "inherits": "fdm_elegoo_common", "instantiation": "true"})
    )
    proc_dir = tmp_path / "Elegoo" / "process" / "ECC"
    proc_dir.mkdir(parents=True)
    (proc_dir / "0.20mm Standard @Elegoo CC.json").write_text(
        json.dumps({"name": "0.20mm Standard @Elegoo CC", "instantiation": "true", "compatible_printers": ["Elegoo Centauri Carbon 0.4 nozzle"]})
    )
    fil_dir = tmp_path / "Elegoo" / "filament" / "ECC"
    fil_dir.mkdir(parents=True)
    (fil_dir / "Elegoo PLA @ECC.json").write_text(
        json.dumps({"name": "Elegoo PLA @ECC", "instantiation": "true", "compatible_printers": ["Elegoo Centauri Carbon 0.4 nozzle"]})
    )

    found = slicing.machine(tmp_path, "Elegoo Centauri Carbon")
    assert found.name == "Elegoo Centauri Carbon 0.4 nozzle.json"
    assert slicing._flatten(found)["printable_height"] == "256"
    proc, fil = slicing.profiles_for(found)
    assert proc.stem == "0.20mm Standard @Elegoo CC"
    assert fil.stem == "Elegoo PLA @ECC"

    # Snapmaker parenthesized nozzle
    snap_dir = tmp_path / "Snapmaker" / "machine"
    snap_dir.mkdir(parents=True)
    (snap_dir / "Snapmaker U1 (0.4 nozzle).json").write_text(json.dumps({"name": "Snapmaker U1 (0.4 nozzle)", "instantiation": "true"}))
    (snap_dir / "Snapmaker U1 (0.6 nozzle).json").write_text(json.dumps({"name": "Snapmaker U1 (0.6 nozzle)", "instantiation": "true"}))
    assert slicing.machine(tmp_path, "Snapmaker U1", "0.4").stem == "Snapmaker U1 (0.4 nozzle)"
    assert slicing.machine(tmp_path, "Snapmaker U1", "0.6").stem == "Snapmaker U1 (0.6 nozzle)"

    # Flashforge capitalized Nozzle
    ff_dir = tmp_path / "Flashforge" / "machine"
    ff_dir.mkdir(parents=True)
    (ff_dir / "Flashforge Adventurer 5M 0.4 Nozzle.json").write_text(json.dumps({"name": "Flashforge Adventurer 5M 0.4 Nozzle", "instantiation": "true"}))
    assert slicing.machine(tmp_path, "Flashforge Adventurer 5M", "0.4").stem == "Flashforge Adventurer 5M 0.4 Nozzle"


def test_custom_slicer_is_preferred_by_opener_and_slices_when_orca_compatible(tmp_path, monkeypatch):
    from nurb import workshop

    home(monkeypatch, tmp_path / "home")
    monkeypatch.setattr(slicing, "APPLICATIONS", tmp_path / "empty_apps")
    monkeypatch.setattr(slicing, "SLICERS", ())
    monkeypatch.setattr(slicing, "PRUSA", ())

    # Fake macOS-style custom Orca fork with bundled Snapmaker profile
    app_bundle = tmp_path / "Snapmaker Orca.app"
    exe = app_bundle / "Contents" / "MacOS" / "Snapmaker Orca"
    exe.parent.mkdir(parents=True)
    exe.write_text("#!/bin/sh\n")
    exe.chmod(0o755)
    snap_m = app_bundle / "Contents" / "Resources" / "profiles" / "Snapmaker" / "machine"
    snap_m.mkdir(parents=True)
    (snap_m / "Snapmaker U1 (0.4 nozzle).json").write_text(json.dumps({"name": "Snapmaker U1 (0.4 nozzle)", "instantiation": "true"}))

    # Also a plain open-only custom slicer (no profiles)
    cura_app = tmp_path / "UltiMaker Cura.app"
    cura_exe = cura_app / "Contents" / "MacOS" / "UltiMaker Cura"
    cura_exe.parent.mkdir(parents=True)
    cura_exe.write_text("#!/bin/sh\n")
    cura_exe.chmod(0o755)

    snap_id = workshop.save_custom_slicer({"label": "Snapmaker Orca", "path": str(app_bundle)})
    cura_id = workshop.save_custom_slicer({"label": "UltiMaker Cura", "path": str(cura_app)})

    info = {s["name"]: s for s in slicing.slicers_info()}
    assert info[snap_id]["custom"] is True and info[snap_id]["slices"] is True
    assert info[cura_id]["custom"] is True and info[cura_id]["slices"] is False

    assert slicing.app(printer="Snapmaker U1", preferred=snap_id) == exe
    assert slicing.opener("Snapmaker U1", "Snapmaker", preferred=cura_id) == (cura_id, cura_app)
    assert slicing.opener("Snapmaker U1", "Snapmaker", preferred=snap_id) == (snap_id, app_bundle)


BED = ["0x0", "256x0", "256x256", "0x256"]
# An X1's start: calibration lines drawn up to 12 mm in from the front edge, then a
# templated move and relative nudges, none of which say where on the bed they land.
X1_START = """G90
G0 X231 Y12 Z0.2 E0.577
G0 X226 Y1.5 Z0.2 E0.577
G0 X{first_layer_x} Y{first_layer_y} E2
G91
G1 Y80 E3
G90
G1 X128 Y128 Z10
"""


def test_the_arrange_keeps_clear_of_the_lines_a_printer_draws_along_its_front():
    corner = ["0x0", "18x0", "18x28", "0x28"]
    x1 = {"printer_model": "Bambu Lab X1 Carbon", "printable_area": BED, "machine_start_gcode": X1_START}
    assert slicing.keep_clear(dict(x1, bed_exclude_area=corner)) == corner + ["18x0", "256x0", "256x15", "18x15"]
    assert slicing.keep_clear(x1) == ["0x0", "256x0", "256x15", "0x15"]
    p1 = dict(x1, printer_model="Bambu Lab P1S", machine_start_gcode="G1 X240 Y1.5 E15")
    assert slicing.keep_clear(p1) == ["0x0", "256x0", "256x4.5", "0x4.5"]
    off_bed = "G90\nG1 X-13 Y10 E5\nG1 X128 Y250 Z5\n"
    assert slicing.keep_clear(dict(x1, bed_exclude_area=corner, machine_start_gcode=off_bed)) == corner


def test_a_side_purge_does_not_reserve_the_front_of_the_bed():
    ender = {
        "printer_model": "Creality Ender-3 V2",
        "printable_area": ["0x0", "220x0", "220x220", "0x220"],
        "bed_exclude_area": ["0x0"],
        "machine_start_gcode": "G90\nG1 X2 Y10\nG1 Y140 E10\nG1 X2.3\nG1 Y10 E10",
    }
    assert slicing.keep_clear(ender) == ["0x0"]


def test_front_band_ignores_exclusion_outside_the_printable_area(tmp_path):
    # The CR-6 Max uses 0x0 for no exclusion, but its printable bed starts at 5x5.
    path = tmp_path / "machine.json"
    path.write_text(json.dumps({"printable_area": ["5x5", "395x5", "395x395", "5x395"], "bed_exclude_area": ["0x0"]}))
    assert slicing.front_band(path) == 0


def test_rows_leave_the_deepest_point_of_a_keep_clear_area_that_starts_at_the_front(tmp_path):
    def band(**fields):
        path = tmp_path / "machine.json"
        path.write_text(json.dumps({"printer_model": "Bambu Lab X1 Carbon", "printable_area": BED, **fields}))
        return slicing.front_band(path)

    corner = ["0x0", "18x0", "18x28", "0x28"]
    # The X1's strip is 15 mm deep, its corner 28: rows across the bed clear both.
    assert band(bed_exclude_area=corner, machine_start_gcode=X1_START) == 28
    assert band(machine_start_gcode=X1_START) == 15
    assert band() == 0
    # An area at the back is the slicer's to step around, not the rows'.
    assert band(bed_exclude_area=["0x230", "30x230", "30x256", "0x256"]) == 0


@pytest.mark.parametrize("installed_slicer", [{"search": ("BambuStudio",)}], indirect=True)
def test_bambu_can_slice_the_arranged_tiles_with_the_stock_corner_restored(installed_slicer, tmp_path):
    import subprocess
    import zipfile

    from build123d import Box, Pos
    from nurb import builder

    exe = installed_slicer
    machine = slicing.machine(slicing.vendors(exe), "Bambu Lab X1 Carbon")
    model = tmp_path / "tiles.3mf"
    tiles = [Pos(x, y, 1) * Box(110, 110, 2) for x in (0, 115) for y in (0, 115)]
    builder.write_3mf(tiles, model)
    slicing.write_project(model, model, machine, *slicing.profiles_for(machine), exe, timeout=60)
    with zipfile.ZipFile(model) as archive:
        settings = json.loads(archive.read("Metadata/project_settings.config"))
        assert settings["bed_exclude_area"] == slicing._flatten(machine)["bed_exclude_area"]
    command = slicing._cli_command(exe, tmp_path, model)
    subprocess.run([*command, "--slice", "0", "--outputdir", str(tmp_path), str(model)], check=True, timeout=60)


def test_a_multicolor_part_uses_the_total_or_adds_the_tools():
    assert slicing._grams(
        "; filament used [g] = 0.48, 0.26, 0.34, 0.43\n"
        "; total filament used [g] = 1.52\n"
    ) == 1.52
    assert slicing._grams("; total filament weight [g] : 16.35,15.27\n") == pytest.approx(31.62)
    assert slicing._grams("; total filament length [mm] : 900.5,20.1\n; filament_density: 1.24,1.24\n; filament_diameter: 1.75,1.75\n") is None


@pytest.mark.skipif(sys.platform == "win32", reason="the fake PrusaSlicer is a shell script")
def test_prusa_weighs_every_piece_or_none(tmp_path):
    """It skips a piece that is off the bed and still succeeds."""
    from build123d import Box, Pos

    from nurb import builder

    model = tmp_path / "pair.3mf"
    builder.write_3mf([Box(10, 10, 10), Pos(20, 0, 0) * Box(10, 10, 10)], model)
    for printed in (1, 2):
        names = ",".join('{"name":"a"}' for _ in range(printed))
        exe = _fake_prusa(tmp_path / str(printed), f'; objects_info = {{"objects":[{names}]}}\n')
        presets = slicing.prusa_presets(exe, "Original Prusa MK4S 0.4 nozzle")
        if printed == 2:
            assert slicing.prusa_run(model, tmp_path / "pair.gcode", exe, presets)[0] == (3723, 8.92)
        else:
            with pytest.raises(slicing.Unavailable, match="every piece"):
                slicing.prusa_run(model, tmp_path / "pair.gcode", exe, presets)


@pytest.mark.skipif(sys.platform == "win32", reason="the fake slicer is a shell script")
def test_a_piece_the_slicer_left_out_gives_no_weight(tmp_path):
    """Bambu Studio drops a piece too big for the plate and still says Success."""
    from build123d import Box, Pos

    from nurb import builder

    model = tmp_path / "pair.3mf"
    builder.write_3mf([Box(10, 10, 10), Pos(20, 0, 0) * Box(10, 10, 10)], model)
    presets = []
    for kind in ("machine", "process", "filament"):
        presets.append(tmp_path / f"{kind}.json")
        presets[-1].write_text(json.dumps({"name": kind}))

    def slice_with(result, gcode="", **more):
        exe = tmp_path / "slicer"
        exe.write_text(
            "#!/bin/sh\nwhile [ \"$1\" != \"--outputdir\" ]; do shift; done\n"
            f"cat > \"$2/result.json\" <<'END'\n{json.dumps(result)}\nEND\n"
            f"cat > \"$2/plate_1.gcode\" <<'END'\n; total filament weight [g] : 18.28\n{gcode}\nEND\n")
        exe.chmod(0o755)
        return slicing.run(model, tmp_path / "pair.gcode", *presets, exe, **more)[0][1]

    with pytest.raises(slicing.Unavailable, match="left out a piece"):
        slice_with({"sliced_plates": [{"objects": [{}]}]})
    assert slice_with({"sliced_plates": [{"objects": [{}, {}]}]}, counted=True) == 18.28
    assert slice_with({}, "; OBJECT_ID: 1\n; OBJECT_ID: 2\n; OBJECT_ID: 1", counted=True) == 18.28
    # No count keeps an ordinary estimate, and a saving may not rest on it.
    assert slice_with({}) == 18.28
    with pytest.raises(slicing.Unavailable, match="every piece"):
        slice_with({}, counted=True)


WORKS = "end = time.process_time() + {}\nwhile time.process_time() < end: pass\n"
STUDIO = "/Applications/BambuStudio.app/Contents/MacOS/BambuStudio"


def stand_in(tmp_path, does):
    """A slicer that is only a clock: what it does, and how often it was started."""
    out = tmp_path / "a (1)"
    starts = tmp_path / "starts"
    count = f"import os, signal, time\nwith open({str(starts)!r}, 'a') as f: f.write('x')\nstart = os.path.getsize({str(starts)!r})\n"
    return [sys.executable, "-c", count + does, "--outputdir", str(out)], out, lambda: len(starts.read_text())


@pytest.mark.skipif(sys.platform != "darwin", reason="only macOS asks")
def test_a_slicer_that_waits_for_an_answer_gets_a_second_try_and_then_the_words(tmp_path, monkeypatch):
    """After a crash macOS asks a slicer about its old windows, where nobody sees it, and it waits for good."""
    monkeypatch.setattr(slicing, "IDLE", 0.8)
    monkeypatch.setattr(slicing.os, "getloadavg", lambda: (1.0, 1.0, 1.0))
    command, out, starts = stand_in(tmp_path, WORKS.format(0.2) + "time.sleep(60)")
    with pytest.raises(slicing.Waiting, match="Open Bambu Studio once, answer its question, then print again$"):
        slicing._start(command, STUDIO, out, 30)
    assert starts() == 2


@pytest.mark.skipif(sys.platform != "darwin", reason="only macOS asks")
@pytest.mark.parametrize("does, starts", [
    ("time.sleep(3)\n" + WORKS.format(0.2), 1),  # the system reads or checks it first
    (WORKS.format(1.1) + "time.sleep(3)", 1),  # quiet once it has begun
    (WORKS.format(0.2) + "os.kill(os.getpid(), signal.SIGSTOP)", 1),  # held, and let go on late
    (WORKS.format(0.2) + "if start == 1: time.sleep(60)", 2),  # stuck once, and fine the next time
])
def test_a_slicer_that_is_only_slow_finishes_and_nobody_hears_of_it(tmp_path, monkeypatch, does, starts):
    import subprocess
    import threading

    monkeypatch.setattr(slicing, "IDLE", 0.8)
    monkeypatch.setattr(slicing.os, "getloadavg", lambda: (1.0, 1.0, 1.0))
    command, out, started = stand_in(tmp_path, does)
    if "SIGSTOP" in does:
        threading.Timer(3, lambda: subprocess.Popen(["/usr/bin/pkill", "-CONT", "-P", str(os.getpid()), "-f", "SIGSTOP"]).wait()).start()
    assert slicing._start(command, STUDIO, out, 30).returncode == 0
    assert started() == starts


@pytest.mark.skipif(sys.platform != "darwin", reason="only macOS asks")
@pytest.mark.parametrize("busy, asleep", [(True, False), (False, True)])
def test_a_busy_mac_gets_more_patience_and_time_asleep_does_not_count(tmp_path, monkeypatch, busy, asleep):
    """Said by the clock and the load alone, so that no test has to make a Mac busy or put it to sleep."""
    import itertools

    monkeypatch.setattr(slicing, "IDLE", 0.8)
    monkeypatch.setattr(slicing.os, "getloadavg", lambda: (200.0 if busy else 1.0, 1.0, 1.0))
    if asleep:
        hours = itertools.count(0, 3600)
        monkeypatch.setattr(slicing, "_clock_now", lambda: next(hours))
    command, out, started = stand_in(tmp_path, WORKS.format(0.2) + "time.sleep(2.5)")
    monkeypatch.setattr(slicing.os, "cpu_count", lambda: 8)
    assert slicing._start(command, STUDIO, out, 30).returncode == 0
    assert started() == 1
