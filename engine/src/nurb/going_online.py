"""What a board's program may do on the internet, by its text alone. Nothing here runs or connects.

- It goes online only through nurb's ready piece `online`, exactly as nurb wrote it. That one checks certificates, waits only
  so long, and goes on without a network.
- The design names every address in runs(talks_to=...). One that isn't named, or that is put together while the program
  runs, is refused. That finds mistakes, and is no wall: whoever hides something is stopped by the person's yes.
- Where something moves or gets hot, only nurb's own relay may be named, so nothing from outside can start a motor.
- A password is never in a program. It says the name of one, like nurb_private.WIFI_PASSWORD, and the person types it as the
  code goes on the board.
"""

import ast
import hashlib
import re

OPEN = False  # nurb refuses all of this until the app can ask for a password in a window of its own

PIECE, PRIVATE, LIST = "online", "nurb_private", "nurb_list"
RELAY = "relay.nurb.app"
HOST = re.compile(r"(?=.{4,100}\Z)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}")
MOST = 8  # addresses
SAYS = 20  # sentences, as many as the relay takes
# The piece as nurb has ever written it. A project keeps the one it began with, so a hash is never taken away.
PIECES = frozenset({
    "0c5d3c1deaba6464a950ee6184df1ba75899ace079f4dc42ad2e0579396bc3fd",
})
WIFI, THING = ("WIFI_NAME", "WIFI_PASSWORD"), ("THING_KEY", "THING_ROOM")
NAME = re.compile(r"[A-Z][A-Z0-9_]{1,39}")
GETS = "get"  # what fetches an address: online.get("https://...")


def is_piece(name, source):
    return name == PIECE and hashlib.sha256(source.encode()).hexdigest() in PIECES


def hosts(given):
    """The addresses of runs(talks_to=...) as the record keeps them. Raises ValueError with what is wrong."""
    given = [given] if isinstance(given, str) else given
    if not isinstance(given, (list, tuple)) or len(given) > MOST or not all(isinstance(one, str) and HOST.fullmatch(one) for one in given):
        raise ValueError(f'talks_to is up to {MOST} addresses, only the part after https://, like talks_to=("{RELAY}", "api.open-meteo.com")')
    return list(dict.fromkeys(given))


def said(given):
    """The addresses as somebody reads them."""
    return [re.sub(r"^(?:api|www|relay)\.(?=[^.]+\.)", "", one) for one in given]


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


def sentences(says):
    """[(state, its sentence)] that a thing can send to a phone. The first has number 1 at the relay, so this order is everybody's."""
    return list(says.items())[:SAYS]


def list_py(list_id, says):
    """The file beside a program that says which list of sentences it sends from. It holds no secret and none of the sentences."""
    if not re.fullmatch(r"[0-9a-f]{32}", list_id):
        raise ValueError(f"not a list: {list_id!r}")
    return f"# Written by nurb: the states this thing can tell a phone, in the order of their numbers.\nLIST = {list_id!r}\nSAYS = {tuple(state for state, _ in sentences(says))!r}\n"


def private(sources, talks_to):
    """The names of the private words a person types for these programs, in order. The Wi-Fi comes first."""
    own = [name for source in sources for _, name in _uses(ast.parse(source), PRIVATE)[0]]
    return list(dict.fromkeys([*WIFI, *(THING if RELAY in talks_to else ()), *own])) if talks_to else list(dict.fromkeys(own))


def check(one, tree, brings, network, talks_to, moves):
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
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and getattr(n.func, "id", None) == "print" and any(isinstance(a, ast.Attribute) and getattr(a.value, "id", None) == PRIVATE for a in ast.walk(n)):
            found.append(("private_use", f"Line {n.lineno} of {one}.py prints a private word, and nurb shows what a board prints."))
    if PIECE not in brings:
        return found
    taken, odd = _uses(tree, PIECE)
    calls = {id(n.func): n for n in ast.walk(tree) if isinstance(n, ast.Call)}
    fixed, reached = _fixed(tree), []
    gets = [n for n in ast.walk(tree) if isinstance(n, ast.Attribute) and n.attr == GETS and isinstance(n.value, ast.Name) and (n.lineno, GETS) in taken]
    if odd:
        found.append(("address_unclear", f"Line {odd[0]} of {one}.py uses {PIECE} in a way nurb can't follow. Write import {PIECE}, and call what it has by its name, like {PIECE}.{GETS}(...)."))
    for n in gets:
        call = calls.get(id(n))
        text = _starts(call.args[0], fixed) if call and call.args and not isinstance(call.args[0], ast.Starred) else ("", False)
        at = re.match(r"https://([^/?#]*)([/?#]|\Z)", text[0])
        if not at or not (at[2] or text[1]) or not HOST.fullmatch(at[1]):
            found.append(("address_unclear", f"Line {n.lineno} of {one}.py: nurb can't read which address this is. Write its beginning out, like {PIECE}.{GETS}(\"https://api.open-meteo.com/v1/...\"), with https and up to the first / after it."))
        else:
            reached.append((n.lineno, at[1]))
    for line, host in reached:
        if host not in talks_to:
            found.append(("not_named", f"Line {line} of {one}.py goes to {host}, and the design doesn't name it. Add it: runs(..., talks_to=(\"{host}\",)). The person is asked about each."))
    if moves and gets:
        found.append(("motor_listens", f"{one}.py fetches something from the internet, and this design has something that moves or gets hot. Nothing from outside may decide about that, so it can only send: name {RELAY} alone."))
    return found
