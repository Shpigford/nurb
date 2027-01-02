"""What a thing on a list is, by its name alone: "Solder, 0.8 mm, with a rosin core" is solder, and "LED holder, 5 mm" is a holder.

In English what a thing is stands at the end of its name's first phrase, and everything before it only says which one. So
only all of that phrase counts and never a word somewhere in it, or a tape measure is tape. The line below a name says what
the thing does, and is never asked: a resistor that "limits what the LED draws" is a resistor. A name that isn't sure gets
None, because a wrong picture sends somebody to the wrong shelf.
"""

import re

COLORS = ("red", "green", "blue", "yellow", "white", "orange", "pink", "purple", "black", "brown", "gray")
# These say nothing about what it is.
PLAIN = re.compile(rf"({'|'.join(COLORS)}|grey|clear|small|mini|tiny|thin|thick|soft|short|long|standard|generic|plain|regular|cheap|spare|normal|flexible|any|new|good|bright|superbright)")
UNIT = r"mm|cm|m|in|inch|ft|v|volts?|ma|a|w|watts?|ohms?|ω|k|awg|gauge|ga|[µμu]f|nf|pf|x|×"
SIZED = re.compile(rf"[\d.,/×x½¼¾⅜⅝⅞-]+({UNIT}|r)?")
BEHIND = re.compile(r"\s*[,;:|]\s*|(?<![\d½¼¾⅜⅝⅞])\s+in\s+|\s+(?:for|with|without|from|of|at|on|like|that)\s+|\s+a\s+bit\s+|(?<=cable)\s+to\s+|(?<=cables)\s+to\s+")
PACK = re.compile(r"\s+(kit|set|pack|assortment|pieces|pcs|bag|roll|spool)$")


def head(name):
    """The words that say what it is: "screw" of "M3 × 8 mm screw, with a hex socket", without count, size and color."""
    text = re.sub(r"\([^)]*\)", " ", name.casefold().replace("‑", "-").replace("–", "-")).strip()
    text = re.sub(r"^((an?|the|your|some|one|two|three|four)\s+|\d+\s*[x×]\s+(?=[a-z]))", "", text)
    text = PACK.sub("", BEHIND.split(text, maxsplit=1)[0].strip())
    if nine := re.match(r"(?:\d+\s+)?9[ -]?v(?:olts?)?\b(.*)", text):  # the one thing whose volts are its name
        return f"9v{nine[1]}"
    words = text.split()
    sized = lambda word: SIZED.fullmatch(word) or re.fullmatch(UNIT, word)  # noqa: E731
    while len(words) > 1 and (sized(words[-1]) or re.search(r"\d", words[-1]) and not re.fullmatch(r"cr\d{4}", words[-1])):
        words.pop()
    while len(words) > 1 and (sized(words[0]) or re.fullmatch(r"#?\d\S*|m\d[\d.]*", words[0]) and not re.match(r"\d[x×]?aa", words[0]) or PLAIN.fullmatch(words[0])):
        words.pop(0)
    return " ".join(words)


# ---------------------------------------------------------------- what a name says besides


def color(name):
    return next((word for word in COLORS if re.search(rf"\b{word}\b", name.replace("grey", "gray"), re.I)), None)


def _many(name, most, other=1):
    found = re.search(r"\b(\d+)\s*[x×]?\s*(?=aaa?\b)", name, re.I) or re.match(r"\s*(\d+)\s", name) or re.search(r"\bx(\d+)\b|\b(\d+)-pack", name, re.I)
    many = int(next(filter(None, found.groups()))) if found else other
    return many if 0 < many <= most else other


def _pins(name, most, other=2):
    found = re.search(r"\b(\d+)[- ]?(pins?|way|positions?|pos)\b", name, re.I)
    return min(most, max(2, int(found[1]))) if found else other


def _capacitor(name):
    if re.search(r"\b(ceramic|disc)\b", name, re.I):
        return "ceramic_capacitor"
    if re.search(r"\belectrolytic\b", name, re.I):
        return "electrolytic_capacitor"
    found = re.search(r"([\d.,]+)\s*([µμu]f|nf|pf)\b", name, re.I)
    return None if not found else "ceramic_capacitor" if found[2].lower() in ("nf", "pf") or float(found[1].replace(",", ".").strip(".")) < 1 else "electrolytic_capacitor"


def _cells(name):
    kind = "aaa" if re.search(r"(\b|\d\s?[x×]?)aaa\b", name, re.I) else "aa" if re.search(r"(\b|\d\s?[x×]?)aa\b", name, re.I) else None
    return ("battery_box", {"cell": kind, "many": _many(name, 8, 2)})


def _usb(name):
    """Somebody finds the cable by its plugs. What goes into a computer or a charger is the wide one, unless it says C to C."""
    found = {"micro": "micro", "mini": "mini"}.get(next(iter(re.findall(r"\b(micro|mini)\b", name.casefold())), None)) or ("c" if re.search(r"\b(usb|type)[- ]?c\b", name, re.I) else None)
    return ("usb_cable", {"ends": ["c" if re.search(r"\bc\s*(?:to|-)\s*(?:usb[- ]?)?c\b", name, re.I) else "a", found]}) if found else "usb_cable"


def _cable(name):
    """What is at its other end is how it is told from the next. One with the small plug always has four wires."""
    if not re.search(r"\b(qwiic|stemma|small)\b|\bfour (single )?(sockets|pins)\b", name, re.I):
        return "plug_to_sockets" if re.fullmatch(r"((sensor|driver|data|3-wire) )?cables?", head(name)) else None
    if re.search(r"\bsockets?\b|\bfemale\b", name, re.I):
        return "plug_to_sockets_4" if not re.search(r"\b(three|3)\b", name, re.I) else "plug_to_sockets"
    return "plug_to_pins" if re.search(r"(?<!-)\bpins\b(?! at)|\bmale\b", name, re.I) else "plug_to_plug"


def _marked(kind):
    """With the number that is printed on the real one."""
    def of(name):
        found = re.search(r"\b(\d?[A-Z]{1,4}\d{2,}[A-Z]*|78\d\d)\b", name)
        return kind, {"says": found[1]} if found else {}
    return of


# (all of the head: the kind, or what finds the kind in the whole name). The first that fits, and a kind of None is a no.
KINDS = [
    (r"(kit |carbon film |metal film |pull-?(up|down) )?resistors?", "resistor"),
    (r"(common (cathode|anode) )?rgb leds?", "rgb_led"), (r"(status |indicator |diffused )*(leds?|light-emitting diodes?)", lambda n: ("led", {"color": color(n) or "red"})),
    (r"(electrolytic |ceramic |disc |decoupling |smoothing )*capacitors?", _capacitor), (r"(rectifier |schottky |flyback |silicon |1n\d+ )*diodes?", "diode"),
    (r"(npn|pnp)( [a-z]+\d+\w*| \d?n\d+\w*)? transistors?", _marked("transistor")), (r"(n-channel |p-channel |logic[- ]level |power |ir\w+\d\w* )*mosfets?", lambda n: None if re.search(r"2n7000|\bbss|\bao34|\bsot|\bsmd", n, re.I) else _marked("power_transistor")(n)),
    (r"(linear )?voltage regulators?", lambda n: _marked("power_transistor")(n) if re.search(r"78\d\d|lm317|to-?220", n, re.I) else None),
    (r"photoresistors?|ldrs?|light[- ]dependent resistors?", "photoresistor"), (r"(rotary |linear )?potentiometers?", "potentiometer"),
    (r"(tactile |tact )(push ?)?(buttons?|switch(es)?)", "button"), (r"(panel(-mount| mount)?|arcade|metal) (push ?)?buttons?", "panel_button"),
    (r"(momentary )?push ?buttons?|buttons?", lambda n: "panel_button" if re.search(r"\bpanel\b|\b(1[6-9]|2\d) ?mm", n, re.I) else None if re.search(r"\bcap\b|\bmomentary\b", n, re.I) else "button"),
    (r"(spdt )?slide switch(es)?", "slide_switch"), (r"(spdt |spst |dpdt )?toggle switch(es)?", "toggle_switch"), (r"rocker switch(es)?", "rocker_switch"),
    (r"(piezo |active |passive |piezoelectric )*(buzzers?|beepers?)", "buzzer"), (r"speakers?", "speaker"),
    (r"(lithium )?(cr ?\d{4} )?(coin|button)[ -](cells?|batter(y|ies))|(lithium )?cr ?\d{4}( batter(y|ies)| cells?)?", lambda n: ("coin_cell", {"says": found[0].upper().replace(" ", "")} if (found := re.search(r"cr ?\d{4}", n, re.I)) else {})),
    (r"((cr ?\d{4}|coin|button|cell|battery) )+(holders?|sockets?|clips?)", lambda n: "coin_holder" if re.search(r"cr ?\d{4}|\bcoin\b|\bbutton\b", n, re.I) else _cells(n)),
    (r"(alkaline |rechargeable |nimh )*aaa (alkaline |rechargeable |nimh )*(batter(y|ies)|cells?)", lambda n: ("battery", {"cell": "aaa", "many": _many(n, 4)})),
    (r"(alkaline |rechargeable |nimh )*aa (alkaline |rechargeable |nimh )*(batter(y|ies)|cells?)", lambda n: ("battery", {"cell": "aa", "many": _many(n, 4)})),
    (r"(\d?[x×]?aaa? )?battery (holders?|box(es)?|cases?|packs?)", _cells), (r"holders?", lambda n: _cells(n) if re.search(r"\baaa?\b.*\bbatter", n, re.I) else None),
    (r"(protected |rechargeable |flat )*(lithium([- ]?(ion|polymer))?|li-?(ion|po(ly)?)|lipo(ly)?)( polymer)? (batter(y|ies)|packs?)", "lithium_battery"),
    (r"9v( alkaline)? (batter(y|ies)|block)", "nine_volt"), (r"9v( battery)? (clips?|snaps?|connectors?)", "nine_volt_clip"),
    (r"(usb )?power ?banks?|portable charger", "power_bank"), (r"(\d+v |\d+a )*(usb([- ][ac])? |phone |wall )+(chargers?|power (supply|supplies|adapters?)|wall adapters?|plug)|chargers?", "charger"),
    (r"(.*\b)?(usb|micro)\b.*\bcables?", _usb), (r"(dc )?(barrel|power) jacks?|dc jacks?", "barrel_jack"),
    (r"screw terminals?( blocks?)?|terminal blocks?", lambda n: ("screw_terminal", {"many": _pins(n, 3)})), (r"jst(-?(ph|xh|sh|gh))? (connectors?|plugs?)", lambda n: ("jst", {"many": _pins(n, 4)})),
    (r"(female |socket )(pin )?headers?|header sockets?|rows? of 20 sockets|rows?", lambda n: "sockets" if not re.match(r"\s*\d* ?rows?\b", n, re.I) or re.search(r"\brows? of 20 sockets\b", n, re.I) else None),
    (r"(male )?(pin |pins )?headers?( pins?| strips?)?", lambda n: "sockets" if re.search(r"\b(female|sockets?)\b", n, re.I) else "pin_header"), (r"strips?", lambda n: "pin_header" if re.search(r"\bstrips? of 40 pins\b", n, re.I) else None),
    (r"((fe)?male[ /-](to[ -])?(fe)?male )?(dupont |jumper |breadboard )(jumper )?(wires?|cables?|leads?)", "jumper_wires"), (r"servo( adapter)? cables?", "servo_cable"),
    (r"(.*\b)?cables?", _cable),
    (r"(circuit |own )?boards?", lambda n: "own_board" if re.search(r"\b(your|own) (circuit )?boards?\b|\bcircuit board\b", n, re.I) else None), (r"(perf|strip|proto|prototyping |prototype )-?boards?", "perfboard"),
    (r"(stranded |solid |solid[- ]core |silicone |hook-?up |connection |insulated )+wires?", lambda n: ("hookup_wire", {"color": found} if (found := color(n)) else {})),
    (r"(rosin[- ]core |lead-?free |leaded |tin |electronics |flux[- ]core )*solder( wire)?", "solder"), (r"(de)?solder(ing)? (wick|braid)", "solder_wick"), (r"(rosin |no-clean )?flux pens?", "flux_pen"),
    (r"(heat[- ]?)?shrink(ing)? ?tub(e|es|ing)|heat[- ]?shrinks?", "heat_shrink"), (r"(removable |double-sided |mounting |foam |sticky )+tapes?|tapes?", lambda n: "tape" if not re.search(r"\b(measure|electrical|insulat)", n, re.I) else None), (r"(electrical |insulating |insulation )tapes?", "electrical_tape"),
    (r"(zip|cable) ties?", "zip_ties"), (r"(.*[ -])?(?<!eye )(?<!thumb )(?<!set )(?<!lead )screws?", lambda n: ("screws", {"many": _many(n, 4, 4)})), (r"(brass |threaded |heat[- ]set )*inserts?", "inserts"), (r"(hex |lock |steel |brass )*nuts?", "nuts"),
    (r"(brass |hex |nylon )*(standoffs?)", "standoffs"), (r"(round |disc |neodymium |strong )*magnets?", "magnets"),
    (r"(dc |hobby |toy )+motors?", "dc_motor"), (r"(submersible |water |aquarium |micro )+pumps?", "pump"), (r"stepper( motors?)?", lambda n: "stepper" if re.search("28byj", n, re.I) else None), (r"(.*\b)?(led|light|neopixel) (light )?strips?", "light_strip"),
    (r"relay (modules?|boards?)", lambda n: None if re.search(r"\b([2-9]|1\d)[- ]?channel", n, re.I) else "relay"), (r"(micro |hobby |sg90 )*servos?( motors?)?", lambda n: "servo" if re.search(r"sg90|\bmicro\b|\b9 ?g\b", n, re.I) else None), (r"servo arms?", "servo_arms"),
    (r"soldering irons?", "soldering_iron"), (r"wire strippers?", "wire_stripper"), (r"(wire|side|flush|diagonal) cutters?", "wire_cutter"), (r"(phillips |flat |flathead |slotted |precision |torx |cross )*screwdrivers?", lambda n: ("screwdriver", {"flat": bool(re.search(r"\b(flat|flathead|slotted)\b", n, re.I))})),
    (r"multimeters?", "multimeter"), (r"(hex|allen) (keys?|wrench(es)?)", "hex_key"), (r"drill bits?", "drill_bit"), (r"(hex )?(spanners?|wrench(es)?)", "wrench"),
    (r"(silicone |vinyl |pvc |water |air |aquarium )*(tub(e|es|ing)|hoses?)", "tube"), (r"(drinking |water )?glass(es)?", "glass"), (r"saucers?", "saucer"), (r"(glass |jam )?jars?", "jar"),
]
KINDS = [(re.compile(words), what) for words, what in KINDS]


def kind(name):
    """(what it is, what the name says besides, like its color), or None when nurb isn't sure."""
    said = head(name)
    for words, what in KINDS:
        if words.fullmatch(said):
            found = what(name) if callable(what) else what
            return None if not found else found if isinstance(found, tuple) else (found, {})
    return None
