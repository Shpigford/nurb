"""Which tool a step of a project with electronics needs, with its size and its tip.

The steps say it, and every list of what to get reads it from the steps, so no list can miss one: "Get these ready",
what Make says to buy, and what the first list lacked.
"""

import re

PHILLIPS, FLAT = "Small Phillips screwdriver", "Small flat screwdriver"
IRON, STRIPPER, CUTTER = "Soldering iron", "Wire stripper", "Wire cutter"
# mm across, for M screws with a hex socket: a cap by ISO 4762, a flat head by ISO 10642 and a button by ISO 7380, and the wrench for a nut by ISO 4032.
CAP = {"1.6": "1.5", "2": "1.5", "2.5": "2", "3": "2.5", "4": "3", "5": "4", "6": "5", "8": "6"}
LOW = {"2": "1.3", "2.5": "1.5", "3": "2", "4": "2.5", "5": "3", "6": "4", "8": "5"}
NUT = {"2": "4", "2.5": "5", "3": "5.5", "4": "7", "5": "8", "6": "10", "8": "13"}
IS = re.compile(r"\b(screwdriver|hex key|allen (key|wrench)|wrench|drill( bit)?|hammer|mallet|soldering iron|wire stripper|wire cutter)s?\b", re.I)


DRIVE = re.compile(r"\b(phillips|cross|slotted|slot head|torx|hex|allen|socket)\b", re.I)


def spelled(name):
    """A screw's name with what turns it, for every list. "M3 × 10 mm flat-head screw" is sold both ways, and somebody
    stood there with the wrong one: nurb draws M screws with a socket or a flat head with a hex socket, and any other is a Phillips."""
    if not re.search(r"\bscrews?\b", name, re.I) or re.search(r"\bscrew (board|terminal|anchor)|\b(comes?|came) with\b|\bthumb screw|\bsmall screws$", name, re.I):
        return name
    if re.match(r"\s*M\d", name) and re.search(r"\b(flat|button)[ -]head\b", name, re.I) and not re.search(r"self.tapping|\b(phillips|cross|slotted|torx|hex)\b", name, re.I):
        return f"{name}, with a hex socket"
    return name if DRIVE.search(name) else f"{name}, Phillips"


def of(names, printed=()):
    """The tools these screws take, each once. The ones in `printed` have their hole already."""
    from .instructions import PILOTS

    out = []
    for name in names:
        low = spelled(name).lower()
        size = re.search(r"\bm(\d+(?:\.\d+)?)\b", low) or re.match(r"\s*(\d+(?:\.\d+)?)\s*(?:mm\s*)?[×x]", low)
        size, gauge = size[1] if size else None, re.search(r"#\s*(\d+)\b", low)
        if re.search(r"\b(nut|bolt)s?\b", low):
            out.append(f"{NUT[size]} mm wrench" if size in NUT else "Wrench")
        if re.search(r"\b(nail|brad)s?\b", low):
            out.append("Hammer")
        if re.search(r"\bdowels?\b", low):
            out += ["Drill", "Mallet"]
        if not re.search(r"\bscrews?\b", low) or re.search(r"\bscrew (board|terminal|anchor)", low):
            continue
        if re.search(r"\bcomes? with\b", low):  # the bag of a servo
            out.append(PHILLIPS)
            continue
        if name not in printed and not re.search(r"\b(machine|cap|set|thumb) screw|^\s*m\d", low):
            bit = PILOTS.get(int(gauge[1])) if gauge else f"{round(float(size) * 1.3) / 2:g} mm" if size and 2 < float(size) < 9 else None
            out += ["Drill", f"{bit} drill bit" if bit else "Drill bit a bit thinner than the screw"]
        if re.search(r"\btorx\b", low):
            out.append("Torx screwdriver")
        elif re.search(r"\b(slotted|slot head)\b", low):
            out.append(FLAT)
        elif re.search(r"\b(socket|hex|allen|cap screw)", low) and not re.search(r"\b(phillips|cross)", low):
            across = (LOW if re.search(r"\b(button|flat)", low) else CAP).get(size)
            out.append(f"{across} mm hex key" if across else "Hex key")
        elif not re.search(r"\bthumb screw", low):
            out.append(PHILLIPS if (float(size) <= 3.5 if size else int(gauge[1]) <= 6 if gauge else True) else "Phillips screwdriver")
    return list(dict.fromkeys(out))


def said(tools):
    """"Drill, 2.5 mm drill bit, small Phillips screwdriver", or None without any."""
    return ", ".join([tools[0], *(one if one[:1].isdigit() or one.startswith("Phillips") else one[0].lower() + one[1:] for one in tools[1:])]) if tools else None


def among(steps):
    """Every tool these steps ask for, each once, in the order somebody picks them up."""
    return list(dict.fromkeys(tool for step in steps for tool in step.get("tools", ())))


def same(tool, name):
    """Is this the tool that a list calls `name`? A screwdriver with both tips is each of them, and a set of hex keys has every size."""
    a, b = tool.lower(), name.lower()
    if "screwdriver" in a:
        return "screwdriver" in b and ("torx" in a) == ("torx" in b) and ("flat" in b or "slotted" in b or "phillips" not in b if "flat" in a else "phillips" in b or not re.search(r"\b(flat|slotted|torx)\b", b))
    if "hex key" in a:
        size = re.search(r"\d+(\.\d+)?", a)
        return bool(re.search(r"\b(hex|allen) (key|wrench)", b)) and (" set" in b or not size or re.search(rf"(?<![\d.]){re.escape(size[0])}(?![\d.])", b) is not None)
    if "drill" in a:  # a drill is no bit, and a bit says its size only once the screw is known
        return ("bit" in a) == bool(re.search(r"\bbits?\b", b)) and "drill" in b
    return IS.search(a)[0].rstrip("s") in b
