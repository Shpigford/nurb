"""The two names of a part: its title, which a person reads and which may be anything, and its file's name, which other parts and programs go by.

Without a title the file's name is said in words: usb_hub_mount is "USB hub mount". A title wins: the one a person typed, or the one its design
has (`given`). The page has the same words in packages/ui/src/partNames.ts, and tests/part_names.json holds them together, so change both."""

import ast
import keyword
import re
import unicodedata

from .platform_support import portable_component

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


# What a design calls itself. A part with one of these names would hide the word from its own code.
TAKEN = {"part", "assembly", "import_step", "use"}


def plain(words):
    """The words in the letters a file's name has: "Türhaken 2" is turhaken_2. Empty when that would lose any, as with "Полка 2", where 2 says nothing."""
    bare = "".join(ch for ch in unicodedata.normalize("NFKD", words) if not unicodedata.combining(ch))
    if any(ch.isalnum() and not ch.isascii() for ch in bare):
        return ""
    return re.sub(r"[^a-z0-9]+", "_", bare.lower()).strip("_")


def file_name(words):
    """The name for the file of a part that a person calls this, or None when nothing plain is left of it."""
    name = plain(words)[:60].strip("_")
    if name and (name[0].isdigit() or keyword.iskeyword(name) or name in TAKEN or not portable_component(name)):
        return f"part_{name}"
    return name or None


def exported(part):
    """What a file of this part is called on somebody's disk: as its own file, or as its title when that one says something else."""
    if not part["title"] or file_name(part["title"]) == part["name"]:
        return part["name"]
    said = " ".join(re.sub(r'[\\/:*?"<>|\x00-\x1f]', " ", unicodedata.normalize("NFC", part["title"])).split())
    said = said.encode()[:180].decode(errors="ignore").strip(". ")  # a disk takes 255 bytes, and a size or a number may follow
    return said if portable_component(said) else part["name"]
