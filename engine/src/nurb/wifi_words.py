"""What the app's own window says when a thing somebody made goes on their Wi-Fi, one screen for each case.

Only what a board can know is said as known. CircuitPython tells three things apart: a password that was refused, a name it
doesn't hear, and anything else, without a reason. A network that only works at 5 GHz looks like one that isn't there, so
that is a question. "Online" is said after nurb.app has answered the thing, never for being on the Wi-Fi alone.

A screen is plain values for `private_line`: {"title", "picture", "before", "fields", "after", "buttons", "working"}. A line of
`before` and `after` is a list of [words, whether they are bold].
"""

import base64
import re

AGAIN = "nurb didn’t keep what you typed, so please type all of it again."
UNPLUG = [["Unplug it when you’re done:", True], [" while it’s plugged in, other programs on this computer could read the password.", False]]
OF = re.compile(r"\b(for|with|of|that|which|in|on|at|by|to|from|and)\b", re.I)
SMALL = re.compile(r"[A-Z]?[a-z’'-]+")
FAST = re.compile(r"[ _-]*\(?(5|5\s*g|5\s*ghz)\)?$", re.I)


def called(title):
    """("freezer alarm", "alarm"): how a design's own title is said in a sentence, whole and short."""
    whole = " ".join(re.sub(r"[^\w’' -]", " ", title.replace("_", " ")).split())
    words = [word.lower() if SMALL.fullmatch(word) else word for word in whole.split()][:5]
    head = OF.split(" ".join(words))[0].split()
    if not head or not any(c.isalpha() for c in head[-1]) or len(" ".join(words)) > 40:
        return "thing", "thing"
    return " ".join(words), head[-1]


def pictured(device):
    """The board as a picture for the window, or None for one that nurb can't draw as it looks."""
    from . import needed

    if "face" not in device:
        return None
    return "data:image/png;base64," + base64.b64encode(needed.picture({"name": device["name"], "face": device["face"]})).decode()


def _line(*parts):
    return [[part, False] if isinstance(part, str) else part for part in parts]


def _bold(words):
    return [words, True]


def _picture(title, air, board):
    return {"air": air, "name": f"Your {called(title)[0]}", **({"board": board} if board else {})}


def _button(act, label, look="plain", **more):
    return {"act": act, "label": label, "look": look, **more}


NOT_NOW = _button("leave", "Not now")
CLOSE = _button("leave", "Close")


def _password(label, wrong=None):
    return {"name": "password", "label": label, "secret": True, **({"wrong": wrong} if wrong else {})}


SECRET = re.compile(r"KEY|TOKEN|PASS|SECRET|PIN$")


def _own(name, question, wrong=None):
    """A word of the design's own, with the design's question for it."""
    return {"name": name, "label": question, **({"secret": True} if SECRET.search(name) else {}), **({"wrong": wrong} if wrong else {})}


def _trying(title, board):
    _, it = called(title)
    return {"title": "Going online…", "picture": _picture(title, "trying", board), "before": [_line(f"Your {it} is trying the password. This can take half a minute. Leave the cable in.")]}


def ask(title, hosts, network="", heard=(), messages=False, stranger=False, board=None, wrong=None, asks=None):
    """Before the first try. `asks` is {name: question} for what else the design asks for. `wrong` is {field: what no Wi-Fi has}, when that was typed. `heard` are the names the board hears right now: one that is missing there says nothing, because
    a board can miss some. `hosts` is whom the program talks to."""
    whole, it = called(title)
    name = {"name": "network", "label": "Name of your Wi-Fi", "value": network, "heard": {"names": sorted(set(heard)), "says": f"Your {it} can hear this network."}, **({"wrong": wrong["network"]} if wrong and "network" in wrong else {})}
    only = messages and tuple(hosts) == ("nurb.app",)
    return {
        "title": f"Connect your {whole} to your Wi-Fi", "picture": _picture(title, "to_board", board),
        "fields": [name, _password("Its password", (wrong or {}).get("password")), *(_own(word, question, (wrong or {}).get(word)) for word, question in (asks or {}).items())],
        "after": [
            _line(_bold("Somebody else wrote its program."), " It can read the password and send it on.") if stranger else _line(_bold(f"The password stays on the {it},"), " not in nurb or the chat."),
            # What the design asks for is there to be used, like a town for its weather, so nobody may promise that it stays.
            [*_goes(it, hosts, only and not stranger), *([[" It can send your answer there, and nurb doesn’t keep it." if len(asks) == 1 else " It can send your answers there, and nurb doesn’t keep them.", False]] if asks and not stranger else [])],
            UNPLUG],
        "buttons": [NOT_NOW, _button("connect", "Connect it to my Wi-Fi", "accent")], "working": _trying(title, board)}


def _goes(it, hosts, only):
    return _line(_bold(f"The {it} only goes online to message you,"), " through nurb.app.") if only else _line(_bold(f"The {it} goes online"), f" to {_listed(hosts)}.")


def again(title, hosts, messages=False, stranger=False, board=None):
    """The project's program changed, and the password is on the board already: a press, and nobody types anything."""
    whole, it = called(title)
    return {
        "title": f"Put the code on your {whole}?", "picture": _picture(title, "to_board", board),
        "before": [_line(_bold(f"Your Wi-Fi password stays on the {it}."), " You don’t type it again."),
                   *([_line(_bold("Somebody else wrote its program."), " It can read the password and send it on.")] if stranger else []),
                   _goes(it, hosts, messages and tuple(hosts) == ("nurb.app",) and not stranger)],
        "buttons": [_button("another", "Type another password"), _button("keep", "Put the code on it", "accent")],
        "working": {"title": "Putting the code on it…", "picture": _picture(title, "trying", board), "before": [_line("This can take a minute. Leave the cable in.")]}}


def _listed(names):
    names = list(names)
    return names[0] if len(names) == 1 else f"{', '.join(names[:-1])} and {names[-1]}"


def refused(title, network, other_reason=False, board=None, wrong=None):
    """The router didn't take the password, or what was typed next is none (`wrong` says why). `other_reason` for a board that says the same when the router's kind of security doesn't fit."""
    _, it = called(title)
    more = [_line(f"Sure it’s right? Then your router may use a kind of security your {it} can’t.")] if other_reason else []
    return {
        "title": "The password doesn’t seem right", "picture": _picture(title, "no", board),
        "before": [_line(f"Big and small letters count. {AGAIN}"), *more], "fields": [_password(f"Password of “{network}”", wrong)],
        "buttons": [NOT_NOW, _button("connect", "Try this one", "accent")], "working": _trying(title, board)}


def sibling(network, heard):
    """The network that is probably the same one for this board: "Birkenweg" for "Birkenweg 5G", when it was really heard."""
    plain = FAST.sub("", network)
    return next((name for name in sorted(heard) if name != network and name and name == plain), None) if plain != network else None


def not_heard(title, network, heard=(), board=None, wrong=None):
    _, it = called(title)
    fast = f"Is it a 5\u00a0GHz network? Your {it} only hears the other kind, 2.4\u00a0GHz."
    out = {"title": f"Your {it} can’t find “{network}”", "picture": _picture(title, "no", board), "working": {**_trying(title, board), "title": "Looking for it…", "before": [_line(f"Your {it} is listening for your Wi-Fi. Leave the cable in.")]}}
    if other := sibling(network, heard):
        return {**out, "before": [_line(fast), _line("It can hear ", _bold(f"“{other}”"), ". That’s often the same Wi-Fi, with the same password.")],
                "buttons": [_button("rename", "Type another name"), _button("use", f"Use “{other}”", "accent")]}
    return {**out, "fields": [{"name": "network", "label": "Name of your Wi-Fi", "value": network, "wrong": wrong or "Is it spelled like on your phone?"}],
            "after": [_line(f"Spelled right? Then move the {it} and this computer closer to your router, and look again."), _line(fast)],
            "buttons": [_button("anyway", "Use this name anyway"), _button("look", "Look again", "ink")]}


def no_reason(title, board=None):
    """Not refused and not missing: too far, a full or a stuck router. The board doesn't tell these apart, and the password is on
    it, so nobody types it again."""
    _, it = called(title)
    return {
        "title": f"Your {it} didn’t get online", "picture": _picture(title, "no", board),
        "before": [_line("It doesn’t say why. Try it closer to your router."), _line("Still nothing? Unplug your router, wait ten seconds, plug it in again, and give it a few minutes.")],
        "buttons": [NOT_NOW, _button("retry", "Try again", "ink")], "working": _trying(title, board)}


def no_answer(title, board=None):
    """On the Wi-Fi, and nurb.app didn't answer it."""
    _, it = called(title)
    return {
        "title": f"Your {it} is on your Wi-Fi, but not online yet", "picture": _picture(title, "no", board),
        "before": [_line("It can’t reach nurb.app. Does your phone get online on the same Wi-Fi? Then wait a minute and try again.")],
        "buttons": [NOT_NOW, _button("retry", "Try again", "ink")], "working": _trying(title, board)}


def online(title, messages=False, board=None):
    whole, it = called(title)
    return {
        "title": f"Your {whole} is online", "picture": _picture(title, "on", board),
        "before": [_line(f"{'See if a message arrives. Then take' if messages else 'Take'} the {it} where it belongs and plug it into a phone charger there. It has to stay plugged in."), _line("After a power cut it’s online again by itself.")],
        "buttons": [CLOSE, _button("test", "Send a test message to my phone", "ink")] if messages else [_button("leave", "Close", "ink")]}


def tested(title, came, phones=0, board=None):
    """After "Send a test message": "sent" to so many phones, "nobody" when none has said yes, "quiet" when the relay hasn't heard
    from the thing lately, or anything else when it didn't work. That one was sent says nothing about when it arrives."""
    whole, it = called(title)
    head, line, air = {
        "sent": ("The test message is on its way", f"It went to {'your phone' if phones == 1 else f'{phones} phones'}. It can take a minute.", "on"),
        "nobody": ("No phone has said yes yet", f"Open nurb on your phone and say yes to messages from your {whole}. Then try again.", "on"),
        "quiet": (f"nurb.app hasn’t heard from your {it} lately", "Is it plugged in? Give it a minute, then try again.", "no"),
    }.get(came, ("The test message didn’t go out", "Is this computer online? Then try again in a minute.", "no"))
    again = [_button("test", "Try again", "ink")] if came != "sent" else []
    return {"title": head, "picture": _picture(title, air, board), "before": [_line(line)], "buttons": [CLOSE, *again] if again else [_button("leave", "Close", "ink")]}


def take_off(title, messages=False, board=None):
    _, it = called(title)
    return {
        "title": f"Take your Wi-Fi off the {it}?", "picture": _picture(title, "trying", board),
        "before": [_line(f"nurb deletes the password from it. The {it} stops{', and sends no more messages' if messages else ''}. Your phone and computer stay online."),
                   _line("Giving it away? Then change your Wi-Fi password too: an expert could still find the deleted one.")],
        "buttons": [_button("leave", "Leave it on"), _button("off", "Take my Wi-Fi off it", "accent")],
        "working": {"title": "Taking it off…", "picture": _picture(title, "trying", board), "before": [_line("Leave the cable in.")]}}


def is_off(title, board=None):
    _, it = called(title)
    return {
        "title": f"Your Wi-Fi is off the {it}", "picture": _picture(title, "off", board),
        "before": [_line(f"The {it} is stopped. To use it again, put the code on it in nurb and type the password.")], "buttons": [_button("leave", "Close", "ink")]}
