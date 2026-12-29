"""What a board's program may do on the internet, by its text alone. Nothing here runs or connects.

- It goes online only through nurb's ready piece `online`, exactly as nurb wrote it. That one checks certificates, waits only
  so long, and goes on without a network.
- The design names every address in runs(talks_to=...). One that isn't named, or that is put together while the program
  runs, is refused. That finds mistakes, and is no wall: whoever hides something is stopped by the person's yes.
- Where something moves or gets hot, only nurb's own relay may be named, so nothing from outside can start a motor.
- What it can say on a phone is in the design too: runs(called=..., tells={state: sentence}). A program names one of those
  states, written out, and nothing else can be sent.
- A password is never in a program. It says the name of one, like nurb_private.WIFI_PASSWORD, and the person types it as the
  code goes on the board. For a word of its own the design has the question that they read then: runs(asks={NAME: question}).
"""

import ast
import hashlib
import re

from . import own_words

OPEN = False  # nurb refuses all of this until the app can ask for a password in a window of its own

PIECE, PRIVATE, LIST = "online", "nurb_private", "nurb_list"
RELAY = "relay.nurb.app"
HOST = re.compile(r"(?=.{4,100}\Z)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}")
MOST = 8  # addresses
SAYS = 20  # sentences, as many as the relay takes
ASKS, QUESTION = 4, 60  # words of a design's own that a person types, and the letters of the question for one
# The piece as nurb has ever written it. A project keeps the one it began with, so a hash is never taken away.
PIECES = frozenset({
    "4dc8ccc5e7ff419363e6c35fa6aae85bd4d054f8b51f0ea7e91fc7b1967cf913",
    "79d60bb51062899daf06b632b662dd9012520dc4c3ed73bf8f21a701022c76a8",  # the same without its comments: what a published project brings
})
WIFI, THING = ("WIFI_NAME", "WIFI_PASSWORD"), ("THING_KEY", "THING_ROOM")
NAME = re.compile(r"[A-Z][A-Z0-9_]{1,39}")
GETS = "get"  # what fetches an address: online.get("https://...")
TELLS = "tell"  # what says one of the design's sentences on a phone: online.tell("too_warm")
CALLED = 40  # letters, as many as a phone shows


def is_piece(name, source):
    return name == PIECE and hashlib.sha256(source.encode()).hexdigest() in PIECES


def hosts(given):
    """The addresses of runs(talks_to=...) as the record keeps them. Raises ValueError with what is wrong."""
    given = [given] if isinstance(given, str) else given
    if not isinstance(given, (list, tuple)) or len(given) > MOST or not all(isinstance(one, str) and HOST.fullmatch(one) for one in given):
        raise ValueError(f'talks_to is up to {MOST} addresses, only the part after https://, like talks_to=("{RELAY}", "api.open-meteo.com")')
    return list(dict.fromkeys(given))


def said(given):
    """The addresses as somebody reads them, each house once: geocoding-api.open-meteo.com is open-meteo.com too."""
    return list(dict.fromkeys(re.sub(r"^(?:(?:[a-z0-9-]+-)?api|www|relay)\.(?=[^.]+\.)", "", one) for one in given))


def _starts(node, names, deep=5):
    """(how a text begins as far as the program writes it out, whether that is all of it)."""
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value, True
    if isinstance(node, ast.JoinedStr):
        text = ""
        for one in node.values:
            if not isinstance(one, ast.Constant):
                return text, False
            text += one.value
        return text, True
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        text, whole = _starts(node.left, names, deep)
        if not whole:
            return text, False
        more, whole = _starts(node.right, names, deep)
        return text + more, whole
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mod):
        return _starts(node.left, names, deep)[0].split("%")[0], False
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format":
        return _starts(node.func.value, names, deep)[0].split("{")[0], False
    if isinstance(node, ast.Name) and deep and names.get(node.id) is not None:
        return _starts(names[node.id], names, deep - 1)
    return "", False


def _fixed(tree):
    """{name: what it is} for each name that gets something only once in the whole program, at its top."""
    top = {t.id: n.value for n in tree.body if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name)}
    bound = [n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and not isinstance(n.ctx, ast.Load)] + [n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)]
    return {name: value for name, value in top.items() if bound.count(name) == 1}


def _uses(tree, module):
    """([(line, name)] of what is taken from a module by a plain `module.name`, [the lines that use it in any other way])."""
    called, taken, other, plain = set(), [], [], set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            called |= {a.asname or a.name for a in n.names if a.name == module}
            other += [n.lineno for a in n.names if a.name.startswith(f"{module}.")]
        elif isinstance(n, ast.ImportFrom) and n.module and n.module.split(".")[0] == module:
            other.append(n.lineno)
    for n in ast.walk(tree):
        if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id in called:
            plain.add(id(n.value))
            (taken if isinstance(n.ctx, ast.Load) else other).append((n.lineno, n.attr) if isinstance(n.ctx, ast.Load) else n.lineno)
    other += [n.lineno for n in ast.walk(tree) if isinstance(n, ast.Name) and n.id in called and id(n) not in plain]
    return taken, sorted(other)


def sentences(called, tells):
    """What a thing can say on a phone, as the record keeps it: {"called", "says": [[state, sentence], ...]}. The first has
    number 1 at the relay, so this order is everybody's. Raises ValueError with what is wrong."""
    called = " ".join(called.split()) if isinstance(called, str) else ""
    if not called.startswith("the ") or len(called) > CALLED or own_words._fault(called, CALLED):
        raise ValueError(f'called is what somebody calls this thing in a sentence, up to {CALLED} letters, like called="the freezer alarm"')
    if not isinstance(tells, dict) or not 1 <= len(tells) <= SAYS:
        raise ValueError(f'tells is 1 to {SAYS} states with the sentence a phone shows for each, like tells={{"too_warm": "The freezer is getting warm."}}')
    if why := own_words.fault(tells, {}):
        raise ValueError(f"tells: {why}")
    if odd := next((state for state, sentence in tells.items() if "{" in sentence), None):
        raise ValueError(f"tells: the sentence for {odd!r} has a number in it, and only the sentence itself reaches a phone. Say it without")
    says = [[own_words.plain(state), " ".join(sentence.split())] for state, sentence in tells.items()]
    if len({state for state, _ in says}) < len(says):
        raise ValueError("tells has two sentences for one state")
    return {"called": called, "says": says}


def questions(asks):
    """{name: the question somebody reads} for the words of its own that a design asks for. Raises ValueError with what is wrong."""
    if not isinstance(asks, dict) or not 1 <= len(asks) <= ASKS or not all(isinstance(name, str) and NAME.fullmatch(name) for name in asks):
        raise ValueError(f'asks is up to {ASKS} words that the program takes from {PRIVATE}, each with the question somebody reads, like asks={{"PLACE": "Which town is the weather for?"}}')
    if known := next((name for name in asks if name in (*WIFI, *THING)), None):
        raise ValueError(f"asks: nurb asks for {known} itself. Leave it out")
    for name, question in asks.items():
        if why := own_words._fault(question, QUESTION):
            raise ValueError(f"asks: the question for {name} {why}")
    return {name: " ".join(question.split()) for name, question in asks.items()}


def offer(project, board, tells):
    """What the app needs to ask a phone about this thing: things.rs, `Offer`."""
    name = tells["called"][4:]
    return {"project": project, "board": board, "name": name[:1].upper() + name[1:], "called": tells["called"], "says": [sentence for _, sentence in tells["says"]]}


def list_py(list_id, tells, moves=True):
    """The file beside every program that goes online: which list of sentences it sends from, or None for a thing without messages, and
    whether anything in the design `moves` or gets hot (circuit.net). It holds no secret and none of the sentences."""
    if (list_id is None) != (not tells) or list_id is not None and not re.fullmatch(r"[0-9a-f]{32}", list_id):
        raise ValueError(f"not a list: {list_id!r}")
    return f"# Written by nurb: the states this thing can tell a phone, in the order of their numbers.\nLIST = {list_id!r}\nSAYS = {tuple(state for state, _ in tells["says"]) if tells else ()!r}\nMOVES = {bool(moves)!r}\n"


def pretended(sources, net):
    """{name: text} of the two files nurb puts beside a program, for a pretend week. `net` is `circuit.net`. No word in them is anybody's."""
    words = {name: "10.0" if name not in (*WIFI, *THING) else "pretended" for name in private(list(sources), net["talks_to"])}
    tells = net.get("tells")
    return {PRIVATE: "".join(f"{name} = {word!r}\n" for name, word in words.items()), LIST: list_py("0" * 32 if tells else None, tells, net["moves"])}


def private(sources, talks_to):
    """The names of the private words a person types for these programs, in order. The Wi-Fi comes first."""
    own = [name for source in sources for _, name in _uses(ast.parse(source), PRIVATE)[0]]
    return list(dict.fromkeys([*WIFI, *(THING if RELAY in talks_to else ()), *own])) if talks_to else list(dict.fromkeys(own))


def _calls(tree, what):
    """[(line, the call or None)] for each place that has online.<what>."""
    calls = {id(n.func): n for n in ast.walk(tree) if isinstance(n, ast.Call)}
    plain = _uses(tree, PIECE)[0]
    return [(n.lineno, calls.get(id(n))) for n in ast.walk(tree) if isinstance(n, ast.Attribute) and n.attr == what and isinstance(n.value, ast.Name) and (n.lineno, what) in plain]


def told(tree):
    """[(line, the state it tells a phone, or None when it isn't written out)]."""
    out, fixed = [], _fixed(tree)
    for line, call in _calls(tree, TELLS):
        text, whole = _starts(call.args[0], fixed) if call and len(call.args) == 1 and not call.keywords else ("", False)
        out.append((line, own_words.plain(text) if whole and text else None))
    return out


def unsaid(trees, tells):
    """[(rule, what is odd)] about all files of a program together: what the design promises a phone, and no program does."""
    states = {state for tree in trees for _, state in told(tree)}
    if None in states:
        return []
    out = [("never_told", f'The design has a sentence for "{state}", and the program never sends it: {PIECE}.{TELLS}("{state.replace(" ", "_")}").') for state, _ in tells["says"] if state not in states]
    if not any(_calls(tree, "fine") for tree in trees):
        out.append(("never_fine", f"The program never calls {PIECE}.fine(), so the phone will say that nothing was heard from it. Call it in each round in which the sensors give sensible values."))
    return out


# What only a design can answer. A program is often written before it, and is not wrong for that.
WAITS = ("not_named", "no_sentence", "no_question")


def check(one, tree, brings, network, talks_to, moves, tells=None, asks=None):
    """[(rule, what is wrong)] with the way this program goes online. `brings` is all it imports, also through a driver, and
    `network` what of that is a network."""
    found = []
    if network:
        found.append(("own_network", f"{one}.py uses a network itself ({', '.join(sorted(network))}). Go online only with nurb's ready piece: save_code(name=\"{PIECE}\", source=\"ready\"), and never change it."))
    names, odd = _uses(tree, PRIVATE)
    if odd:
        found.append(("private_use", f"Line {odd[0]} of {one}.py uses {PRIVATE} in a way nurb can't follow. Write import {PRIVATE}, and take each word by its name, like {PRIVATE}.PLACE."))
    for line, name in names:
        if name in (*WIFI, *THING):
            found.append(("private_use", f"Line {line} of {one}.py takes {name}, which only the piece {PIECE} needs."))
        elif not NAME.fullmatch(name):
            found.append(("private_use", f"Line {line} of {one}.py: a private word has a name in capitals, like {PRIVATE}.PLACE."))
        elif name not in (asks or {}):
            found.append(("no_question", f'Line {line} of {one}.py takes {name}, and the design doesn\'t say what to ask the person for it. Add the question they read: runs(..., asks={{"{name}": "Which town is the weather for?"}}), in your own words.'))
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and getattr(n.func, "id", None) == "print" and any(isinstance(a, ast.Attribute) and getattr(a.value, "id", None) == PRIVATE for a in ast.walk(n)):
            found.append(("private_use", f"Line {n.lineno} of {one}.py prints a private word, and nurb shows what a board prints."))
    if PIECE not in brings:
        return found
    odd = _uses(tree, PIECE)[1]
    fixed, reached = _fixed(tree), []
    gets = _calls(tree, GETS)
    if odd:
        found.append(("address_unclear", f"Line {odd[0]} of {one}.py uses {PIECE} in a way nurb can't follow. Write import {PIECE}, and call what it has by its name, like {PIECE}.{GETS}(...)."))
    for line, call in gets:
        text = _starts(call.args[0], fixed) if call and call.args and not isinstance(call.args[0], ast.Starred) else ("", False)
        at = re.match(r"https://([^/?#]*)([/?#]|\Z)", text[0])
        if not at or not (at[2] or text[1]) or not HOST.fullmatch(at[1]):
            found.append(("address_unclear", f"Line {line} of {one}.py: nurb can't read which address this is. Write its beginning out, like {PIECE}.{GETS}(\"https://api.open-meteo.com/v1/...\"), with https and up to the first / after it."))
        else:
            reached.append((line, at[1]))
    for line, host in reached:
        if host not in talks_to:
            found.append(("not_named", f"Line {line} of {one}.py goes to {host}, and the design doesn't name it. Add it: runs(..., talks_to=(\"{host}\",)). The person is asked about each."))
    if moves and gets:
        found.append(("motor_listens", f"{one}.py fetches something from the internet, and this design has something that moves or gets hot. Nothing from outside may decide about that, so it can only send: say what with tells=."))
    has = [state for state, _ in tells["says"]] if tells else []
    for line, state in told(tree):
        if state is None:
            found.append(("state_unclear", f'Line {line} of {one}.py: nurb can\'t read which sentence this sends. Write the state out, like {PIECE}.{TELLS}("too_warm"), once for each.'))
        elif state not in has:
            found.append(("no_sentence", f'Line {line} of {one}.py sends "{state}" to a phone, and the design has no sentence for it{" (it has " + ", ".join(has) + ")" if has else ""}. Add it: runs(..., called="the freezer alarm", tells={{"{state.replace(" ", "_")}": "..."}}).'))
    return found
