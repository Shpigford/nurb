"""A pretend CircuitPython board: what its drive looks like."""

UID = "4C5E1A2B3D4F6071"
OUT = "Adafruit CircuitPython {} on 2026-11-30; Adafruit CLUE nRF52840 Express with nRF52840\r\nBoard ID:{}\r\nUID:{}\r\n"


def fill(folder, version="11.0.1", board="clue_nrf52840_express", uid=UID, **files):
    folder.mkdir(parents=True, exist_ok=True)
    text = OUT.format(version, board, uid) if uid else OUT.partition("UID")[0].format(version, board)
    (folder / "boot_out.txt").write_text(text, newline="")
    for name, said in files.items():
        (folder / f"{name}.py").write_text(said)
    return folder
