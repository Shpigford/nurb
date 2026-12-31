"""What a part without a title is called where a person reads it: holder_calipers is "Calipers holder".

Only what is shown. The file keeps its name, and a title that a person or the agent gives wins. The page has the same words in
packages/ui/src/partNames.ts, and tests/part_names.json holds them together, so change both."""

import re

# Named first so that files of a kind lie together, and said last.
KINDS = set("holder hook mount bin shelf rack stand hanger bracket clip tray".split())
# After one of those alone it's a piece of it: a shelf bracket holds a shelf.
PIECES = KINDS | set("plate lid base body arm cover insert spacer pin screw half frame foot cap door panel wall side top bottom front back end set test coupon".split())
# Between two things the order is right already: hook for headphones.
JOINING = set("for with and of to on in without from".split())
CAPITALS = set(
    "ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb"
    " sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split()
)
SIZE = re.compile(r"v?\d+(x\d*)*(mm|cm|in)?|[a-z]")


def spoken(name):
    words = [word for word in name.split("_") if word]
    after = len(words)
    while after > 1 and SIZE.fullmatch(words[after - 1]):
        after -= 1
    words, sizes = words[:after], words[after:]
    if len(words) > 1 and words[0] in KINDS and not JOINING & set(words) and not (len(words) == 2 and words[1] in PIECES):
        words = [*words[1:], words[0]]
    said = " ".join({"wifi": "Wi-Fi"}.get(word, word.upper()) if word in CAPITALS or re.fullmatch(r"m\d+", word) else word for word in [*words, *sizes])
    return said[:1].upper() + said[1:]


def called(part):
    return part["title"] or spoken(part["name"])
