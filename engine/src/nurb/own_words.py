"""A project's own sentences for what its board says: "guarding" is "The fox is watching the cookies."

Whoever designs it writes them beside the program, in runs(), and a stranger's design brings a stranger's. Those the page and
the chat show in quotes and with the state they stand for, so that nobody takes them for nurb's. In a person's own project
(`own`, which only the engine says) they stand alone. A sentence is used only while the board says that state, and a number in it only comes from the board: it is a {name} from the
program's line, and one written out is refused.
"""

import math
import re

MOST = 40  # states, and names of numbers
LONG = 120
NAME = re.compile(r"[a-z][a-z0-9_]{0,39}")
SLOT = re.compile(r"\{([^{}]*)\}")
UNITS = {"c": "°C", "f": "°F", "cm": "cm", "mm": "mm", "lux": "lux", "percent": "%", "volts": "V"}


def plain(state):
    """A state as it is compared: "wire_loose?" and "wire loose" are one."""
    return re.sub(r"[_\s]+", " ", state).strip(" ?!.").lower()


def _fault(text, most):
    """Why these can't be words on the page, or None."""
    if not isinstance(text, str) or not text.strip() or len(text) > most or not text.isprintable():
        return f"is up to {most} letters on one line"
    if re.search(r"[<>\[\]*_`|\\#]|://|\bwww\.", text):
        return "is plain words, without marks or links"
    if re.search(r"\bnurb\b", text, re.I):
        return "is the project's words, so it can't speak of nurb"
    return None


def fault(says, numbers):
    """What is wrong with these, in one sentence for the agent, or None."""
    if not isinstance(says, dict) or not isinstance(numbers, dict) or len(says) > MOST or len(numbers) > MOST:
        return f'says is up to {MOST} states with a sentence each, like says={{"guarding": "The fox is watching the cookies."}}'
    for state, sentence in says.items():
        if not isinstance(state, str) or not plain(state) or len(state) > 60:
            return f"{state!r} is no state a program prints"
        # The names of numbers may have a line in them, and words may not.
        bare = SLOT.sub("", sentence) if isinstance(sentence, str) else ""
        if why := _fault(sentence and bare + "." * (len(sentence) - len(bare)) if isinstance(sentence, str) else None, LONG):
            return f"the sentence for {state!r} {why}"
        if "{" in bare or "}" in bare or not all(NAME.fullmatch(name) for name in SLOT.findall(sentence)):
            return f"the sentence for {state!r}: a number is its name in the program's line, like {{barks}}"
        if any(c.isnumeric() for c in bare):
            return f"the sentence for {state!r} has a number written out. Use one the board prints, like {{barks}}, so that it is never another one"
    for name, called in numbers.items():
        two = called if isinstance(called, (list, tuple)) else [called]
        if not isinstance(name, str) or not NAME.fullmatch(name) or len(two) not in (1, 2):
            return 'numbers is what a number is called and its unit, like numbers={"temp_c": ("Freezer", "°C")}'
        for text, most in zip(two, (30, 12)):
            if why := _fault(text, most):
                return f"the words for {name!r}: each {why}"
    return None


def untried(tries, says):
    """What is wrong with how somebody tries it, in one sentence for the agent, or None."""
    if not isinstance(tries, (list, tuple)) or len(tries) not in (2, 3):
        return 'tries is what somebody does, what happens then, and the state the program prints for it, like tries=("Cover the small window with your hand and walk past.", "The front glows.", "glowing")'
    for text in tries[:2]:
        if why := _fault(text, LONG) or ("is plain words, without numbers of the board" if "{" in text or "}" in text else None):
            return f"tries: each sentence {why}"
    if len(tries) == 3 and (not isinstance(tries[2], str) or plain(tries[2]) not in map(plain, says)):
        return f"tries: {tries[2]!r} has no sentence in says, so nobody would see it come"
    return None


def kept(says, numbers, tries=None):
    """All as the record keeps them. Raises ValueError with the sentence of what is wrong."""
    if why := fault(says, numbers) or (tries is not None and untried(tries, says)):
        raise ValueError(why)
    out = {"says": {plain(state): sentence.strip() for state, sentence in says.items()}, "numbers": {name: [text.strip() for text in (called if isinstance(called, (list, tuple)) else [called])] for name, called in numbers.items()},
           "tries": [*(text.strip() for text in tries[:2]), *map(plain, tries[2:])] if tries else None}
    return {k: v for k, v in out.items() if v}


def said(program, values):
    """The project's sentence for what the board says right now, its numbers filled in, or None. One without its number is not said."""
    sentence = program.get("says", {}).get(plain(values.get("state") or ""))
    if sentence is None:
        return None

    def number(slot):
        name, text = slot[1], str(values.get(slot[1], ""))
        try:
            if not math.isfinite(float(text)):
                raise ValueError
        except ValueError:
            raise LookupError(name) from None
        given = program.get("numbers", {}).get(name)
        unit = (given[1] if len(given) > 1 else "") if given else UNITS.get(name.rpartition("_")[2], "")
        # The design may have written the unit into its sentence.
        if re.match(rf"\s*{re.escape(unit)}(?![^\W\d_])", sentence[slot.end():]):
            unit = ""
        return f"{text.replace('-', '−')} {unit}".strip()

    try:
        return SLOT.sub(number, sentence)
    except LookupError:
        return None
