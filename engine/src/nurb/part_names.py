"""What a part without a title is called where a person reads it: usb_hub_mount is "USB hub mount".

Only what is shown. The file keeps its name, and a title wins: the one a person typed, or the one its design has (`given`). The page has the same words in
packages/ui/src/partNames.ts, and tests/part_names.json holds them together, so change both."""

import ast
import re

LONG = 100

CAPITALS = set(
    "ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb"
    " sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split()
)


def spoken(name):
    """The words of a file name in the order they stand there: nobody can tell from one which word is the thing."""
    said = " ".join({"wifi": "Wi-Fi"}.get(word, word.upper()) if word in CAPITALS or re.fullmatch(r"m\d+", word) else word for word in name.split("_") if word)
    return said[:1].upper() + said[1:]


def given(source):
    """The title a design gives itself in a plain line, `TITLE = "Calipers holder"`, or None. An older nurb reads past it."""
    if "TITLE" not in (source or ""):
        return None
    try:
        for node in ast.parse(source).body:
            if isinstance(node, ast.Assign) and any(isinstance(one, ast.Name) and one.id == "TITLE" for one in node.targets):
                said = ast.literal_eval(node.value)
                return " ".join(said.split())[:LONG] or None if isinstance(said, str) else None
    except (SyntaxError, ValueError):
        pass
    return None


def called(part):
    return part["title"] or spoken(part["name"])
