"""Which unit a person reads a project's sizes in, and nurb's own sentences said in it.

`written_in` is the one place that decides: by the person's own words in the project, and only by those. Everybody who
writes no inches reads mm. What nurb works out stays in mm everywhere, and `say` turns a finished sentence into inches on
its way to the person, so nothing that is built, checked or saved ever comes from a rounded inch.
"""

import functools
import math
import re

INCH = 25.4

# ---- what the person writes ----

_WORD = {"in": r"(?:inches|inch|imperial)", "mm": r"(?:mm|cm|millim(?:eter|etre)s?|centim(?:eter|etre)s?|metric)"}
_UNIT = rf"(?:{_WORD['in']}|{_WORD['mm']})"
_OUTER = r"wide|width|tall|high|height|deep|depth|long|length|thick|thickness|across|diameter|radius|apart"
_NUMBER = r"(?:\d+[-\s]\d+/\d+|\d+/\d+|\d+(?:[.,]\d+)?|[½¼¾⅛⅜⅝⅞]|\d+[½¼¾⅛⅜⅝⅞])"
# "2 in white" is a color and "4 in wide" is a size.
_SIZE = re.compile(
    rf"(?P<n>{_NUMBER})(?:[\s-]*(?P<inch>inch(?:es)?\b|ft\b|foot\b|feet\b)"
    rf"|[\s-]*(?P<short>in\b)(?=\s*$|\s*[.,;:)x×?!]|\s+(?:{_OUTER}|square|round|by|and|or|on|for|from|with|vinyl|mat|sheet|plywood|gap|hole|holes|wall|walls)\b)"
    r"|\s?(?P<mark>[\"″”])|[\s-]*(?P<metric>mm\b|cm\b|millim\w+|centim\w+)|\s?(?P<meter>m\b(?!\d)))", re.I)
_SPELLED = re.compile(r"\b(?:an?|half|quarter|one|two|three|four|five|six|seven|eight|nine|ten|twelve|few|couple of|several|many)\s+(?:an?\s+)?(?:(?P<inch>inch(?:es)?|foot|feet)|(?P<metric>millim\w+|centim\w+))\b", re.I)
# Things that are sold by a size, which is their name and not how somebody measures: M3, a 1.3 inch screen, a 6 mm magnet.
_NAMED = re.compile(
    r"^(?:oled|lcd|led|leds|tft|e-?ink|e-?paper|displays?|screens?|monitors?|tvs?|televisions?|tablets?|ipads?|laptops?|macbooks?|phones?|touch\w*|racks?|drives?|ssds?|hdds?|"
    r"floppy|floppies|jacks?|plugs?|audio|headphones?|films?|lens|lenses|fans?|nozzles?|filaments?|layers?|lines?|screws?|bolts?|nuts?|washers?|inserts?|hex|allen|bits?|sockets?|"
    r"wrench|wrenches|headers?|pitch|magnets?|bearings?|rods?|dowels?|pins?|zip|ties|o-?rings?|bumpers?|boards?|tyres?|tires?|bikes?|bicycles?|standoffs?|tags?|tubes?|tubing|"
    r"lumber|studs?|2x4s?|nails?|staples?)$", re.I)
_GOES_ON = re.compile(r"^(?:for|with|and|or|of|by|to|from|on|in|at|x|so|that|which|the|a|an|my|your|our|its|it|is|are|was|has|have|but|then|please|made|" + _OUTER + r")$", re.I)
_SCREEN = re.compile(r"\b(?:screen|display|oled|lcd|tv|monitor|laptop|tablet|phone)\b[^.,;]{0,12}$", re.I)
_THREAD = re.compile(r"(?:\bM\d+(?:[.,]\d+)?|#\s?\d+(?:-\d+)?)\s*[x×*]?\s*$", re.I)
_QUOTED = re.compile(r"https?://\S+|(?<!\S)\"(?=\S)[^\"\n]+\"|“[^”\n]*”")

_REFUSED = re.compile(rf"\b(?:not|no|stop using|don['’]?t (?:use|want)|instead of|rather than|convert(?:ed)? from|than)\s+(?:in\s+)?(?P<unit>{_UNIT})\b", re.I)
_ASKED = re.compile(
    rf"(?<![\d/.])(?<!\d\s)\b(?:in|to|use|using|prefer|with|as)\s+(?:only\s+|just\s+)?(?P<a>{_UNIT})\b(?!\s*(?:screws?|bolts?|threads?|hardware|nuts?|inserts?|plywood|filament)\b)"
    rf"|(?<![\d/.])(?<!\d\s)\b(?P<b>{_UNIT}),?\s+(?:please|pls|only|instead)\b|^\W*(?P<c>{_UNIT})\W*$", re.I)
# "How much is that in mm?" asks for one number, and "the drawing is in mm" is about the drawing.
_ABOUT = re.compile(r"\bhow (?:much|many|big|long|wide|tall|deep|thick)\b|\bwhat(?:['’]s| is| are| would)\b|\b(?:drawing|datasheet|file|stl|step|dxf|svg|scan|model|mesh|calipers?|ruler|manual|page|website|site|listing|box)\b", re.I)


def _of(word):
    return "in" if re.fullmatch(_WORD["in"], word, re.I) else "mm"


# The library asks for every project at once, so a message with no unit in it costs next to nothing.
_ANY = re.compile(r"inch|imperial|metric|mm\b|cm\b|met(?:er|re)|foot|feet|ft\b|\d[\s-]*in\b|\d\s?m\b|\d\s?[\"″”]|[½¼¾⅛⅜⅝⅞]\s?in", re.I)
_ASKS = re.compile(rf"\b(?:in|to|use|using|prefer|with|as|not|no|of|than|from|only|just|want)\s+{_UNIT}\b|\b{_UNIT},?\s+(?:please|pls|only|instead)\b|^\W*{_UNIT}\W*$", re.I | re.M)


@functools.lru_cache(maxsize=20000)
def _asked(text):
    """The unit the message asks for, or None."""
    asked = None
    if not _ASKS.search(text):
        return None
    text = _QUOTED.sub(" ", text)
    for clause in re.split(r"(?<=[.!?;])\s+|\n", text):
        if _ABOUT.search(clause):
            continue
        refused = [_of(found["unit"]) for found in _REFUSED.finditer(clause)]
        for found in _ASKED.finditer(_REFUSED.sub(" ", clause)):
            asked = _of(found["a"] or found["b"] or found["c"])
        if refused:
            asked = "mm" if refused[-1] == "in" else "in"
    return asked


@functools.lru_cache(maxsize=20000)
def _measured(text):
    """The unit most sizes in the message are in, or None."""
    text = _QUOTED.sub(" ", text)
    weight, first = {"in": 0, "mm": 0}, None
    for found in sorted([*_SIZE.finditer(text), *_SPELLED.finditer(text)], key=lambda one: one.start()):
        groups = found.groupdict()
        unit = "mm" if groups.get("metric") or groups.get("meter") else "in"
        if groups.get("meter") == "M":
            continue
        after, before = text[found.end():], text[:found.start()]
        outer = re.match(rf"\s*(?:{_OUTER})\b|\s*[x×]\s*\d", after, re.I) or re.search(r"\d\s*[x×]\s*$", before)
        if not outer and (_named(after) or unit == "in" and _SCREEN.search(before)) or _THREAD.search(before):
            continue
        first = first or unit
        weight[unit] += 2 if outer else 1
    return first if weight["in"] == weight["mm"] else max(weight, key=weight.get)


def _named(after):
    """Is this the size in the name of a thing? Then the thing comes within three words, before the sentence goes on."""
    for word in re.findall(r"^[\s-]*[\w-]+|(?<=[\w-])\s+[\w-]+", re.split(r"[.,;:!?()\n]", after)[0])[:3]:
        word = word.strip(" -")
        if _NAMED.match(word):
            return True
        if _GOES_ON.match(word):
            return False
    return False


def written_in(texts):
    """"in", "mm" or None: what the person writes sizes in, by their messages with the oldest first. The first one that has
    a size of theirs settles it, and later only their asking for the other unit changes it."""
    unit = None
    for text in texts:
        text = text[:4000]
        if _ANY.search(text):
            unit = _asked(text) or unit or _measured(text)
    return unit


def having(have, texts):
    """What the person has, with the unit their words in this project settle. Without any it stays what they chose or had."""
    unit = written_in(texts)
    return {**have, "units": unit} if unit else have


# ---- what they read ----


def number(mm):
    """28-9/16, or 0.012: the nearest sixteenth where that is less than half a percent off, a finer fraction only where it is
    the size, and else decimals. The page says it the same way (`inches` in format.ts)."""
    if mm < 0:
        return f"-{number(-mm)}"
    size = mm / INCH
    for parts in (16, 64) if mm >= 1.5 else ():
        near = round(size * parts)
        if abs(near / parts - size) <= (size * 0.005 if parts == 16 else 0.0004):
            whole, over = divmod(near, parts)
            while over and over % 2 == 0:
                over, parts = over // 2, parts // 2
            return "-".join([str(whole)] * bool(whole or not over) + [f"{over}/{parts}"] * bool(over))
    return f"{size:.{4 if mm < 0.25 else 3}f}".rstrip("0").rstrip(".")


_N = r"\d+(?:\.\d+)?"
_MM = re.compile(rf"(?<![\w.,/#-])(?P<list>{_N}(?:(?:\s?[x×–]\s?|\s(?:x|by|to|and|or)\s){_N})*)(?P<gap>[\s\u00a0]?)-?(?P<unit>mm|cm)(?P<power>[23²³]?)(?![\w/])(?P<too>\s\((?:about )?(?P<inches>[\d./-]+ ?(?:in|inch|inches))\))?")
# What a printer, a slicer or a shop calls by its mm.
_THEIRS = re.compile(r"\b(?:nozzles?|layers?|slicers?|filaments?|pauses?)\b", re.I)


def _said(found):
    text, unit = found.string, found["unit"]
    start = max(text.rfind(end, 0, found.start()) for end in (". ", "; ", "\n")) + 1
    stop = min([at for end in (". ", "; ", "\n") if (at := text.find(end, found.end())) >= 0] or [len(text)])
    if _THEIRS.search(text[start:stop]) or _THREAD.search(text[:found.start()]) or _named(text[found.end():]) or re.search(r"\bin \($", text[:found.start()]):
        return found[0]
    if found["too"]:
        return found["inches"]
    scale = 10.0 if unit == "cm" else 1.0
    if found["power"]:
        power = 2 if found["power"] in "2²" else 3
        return f"{float(found['list']) * (scale / INCH) ** power:.2g} in{'²³'[power - 2]}" if re.fullmatch(_N, found["list"]) else found[0]
    return re.sub(_N, lambda one: number(float(one[0]) * scale), found["list"]) + " in"


def say(text, unit="in"):
    """A sentence of nurb's own in the person's unit. Names keep theirs: an M3 × 10 mm screw, a 0.4 mm nozzle."""
    return _MM.sub(_said, text) if unit == "in" and ("mm" in text or "cm" in text) else text


# The keys of what nurb sends that hold sentences, and not a name, a source or a number.
SENTENCES = {"message", "plain", "error", "refused", "trouble", "text", "more", "wrong", "say", "says", "why", "note", "notes", "detail", "question", "criterion",
             "reason", "tell", "asks", "measure", "description", "change", "group_change"}
_ROLL = re.compile(r", (\d+) cm$")  # wire off a roll, by its length
_OBJECT = re.compile(r"\bObject (?=\d+ × \d+ × \d+ mm\b)")  # what nurb calls a thing shown beside a design that has no name


def told(value, unit, titles=False, key=None):
    """An answer to a page or a phone in the person's unit: each sentence in it, and nothing else. `titles` are the ones of steps,
    which nurb writes, and never the name somebody gave a design."""
    if unit != "in":
        return value
    if isinstance(value, str):
        if key in SENTENCES or titles and key == "title":
            return say(value)
        if key not in ("name", "uses", "use", "label", "pictures"):
            return value
        return say(value) if _OBJECT.search(value) else _ROLL.sub(lambda found: f", {math.ceil(int(found[1]) / 2.54)} in", value)
    if isinstance(value, dict):
        return {k: told(v, unit, titles, k) for k, v in value.items()}
    if type(value) in (list, tuple):
        return type(value)(told(v, unit, titles, key) for v in value)
    return value
