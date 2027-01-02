"""Every file somebody needs to make a design, from one build: what each tool cuts, what to print, how it goes
together and what its boards run. Make, Assemble and Export save one of them at a time through the functions
in the first half, and `collect` gives all of them at once, so a file has one way to be made.

Each file says in words for somebody who never saw nurb what it is and what it is for: they are made for the
tools of whoever designed it. A file nurb can't make is named with its reason, and the others are still there.
"""

import functools
import itertools
import json
import re
import unicodedata
from dataclasses import dataclass, field, replace

from . import board_files, board_page, circuit, cnc, consent, cutlist, cutter, db, engine_run, failures, goes_with, going_online, laser, leather_files, making, moving, ordered, origin, own_board, part_names, progress, programs, sheets, sketches, systems, true_size, typed, units, weeks
from .board_finding import called
from .lettered import letter

Refused = sheets.Refused
NOTE = 400  # characters, as docs/people/PROTOCOL.md has it
PAPERS = {"letter": "US Letter", "a4": "A4"}


NOT_PICKED = "Pick it in Make first."  # how every refusal ends that only waits for the name of a machine


class Miswired(Refused):
    """A check of the wiring fails, so there are no steps to follow."""


def titled(part):
    return part_names.called(part)


# ---- what one build gives each tool ----


def _uses(run, how):
    return any(row["how"] == how for row in (json.loads(run["stats"] or "{}").get("making") or {}).get("rows", ()))


def _checked(run, how, made, say, what):
    """A checked plan: None when nothing in the build is made that way, and False, or why with `say`, when nurb won't give one."""
    if not _uses(run, how):
        return None
    try:
        # Laying odd shapes out can take seconds, and nothing else has to wait for it.
        with engine_run.store_released():
            return made(json.loads(run["stats"]), json.loads(run["findings"] or "[]"), run["glb"])
    except Refused as why:
        if say:
            raise
        print(f"no {what}: {why}", flush=True)
        return False


def sheets_of(run, have, *, say=False):
    """The cut plan of a build for the saw."""
    return _checked(run, "sheet", lambda *build: sheets.made(*build, have), say, "cut list")


def laser_of(run, have, *, say=False):
    return _checked(run, "laser", lambda *build: laser.made(*build, have), say, "laser file")


def cutter_of(run, have, *, say=False):
    return _checked(run, "cutter", lambda *build: cutter.made(*build, have), say, "cutting file")


def cnc_of(run, have, *, say=False):
    return _checked(run, "cnc", lambda *build: cnc.made(*build, have), say, "CNC file")


def leather_of(run, have, *, say=False):
    return _checked(run, "leather", lambda *build: leather_files.made(*build, have), say, "leather pattern")


def order_of(run, have, name=None):
    """(unit, rows) of what a build orders, each checked. With `name`, that one row or a refusal."""
    unit, rows = ordered.made(json.loads(run["stats"] or "{}"), json.loads(run["findings"] or "[]"), run["glb"], have)
    if name is not None:
        row = next((row for row in rows if row["name"] == name), None)
        if row is None:
            raise Refused("The design changed, and that piece is no longer in it.")
        if "refused" in row:
            raise Refused(row["refused"])
        return unit, row
    if not rows:
        raise Refused("Nothing in this design is ordered.")
    return unit, rows


def wires_of(conn, part, run):
    """The electronics of a build for its steps, or None. Refused while a check of the wiring fails: nobody is led
    into connecting something that breaks."""
    stats = json.loads(run["stats"] or "{}")
    if not stats.get("_circuit"):
        return None
    bad = circuit.problems(stats["_circuit"])
    told = None if bad else circuit.of_part(conn, part, stats)
    bad = bad or [{"message": f["plain"]} for f in told["findings"] if f["severity"] == circuit.FAIL and f["rule"] != "no_board"]  # the step for the board says that one itself
    if bad:
        raise Miswired(bad[0]["message"])  # the words Design has for it
    return {**weeks.with_dry(told, stats["_circuit"]), "own": all(row["own"] for row in told["programs"]), **({"check_first": told["check_first"]} if told.get("check_first") else {})}


# ---- one file ----


def sheet_file(tool, plan, number, title):
    """(its name, the SVG) of one sheet or mat. `tool` is `laser`, `cnc` or `cutter`."""
    sheet = next((sheet for sheet in plan["sheets"] if sheet["number"] == number), None) if plan else None
    if sheet is None:
        raise Refused(f"The design changed, and that {'mat' if tool is cutter else 'sheet'} is no longer in it.")
    return tool.filename(plan, sheet, title), sheet["file"]


def on_paper(row, title, unit, paper):
    """An ordered piece at true size."""
    return true_size.pdf(row, row["outer"], row["inner"], title, ordered.line(row, unit), paper, [(u, v, wide, f"{kind} {sheets.exact(wide, unit)} {unit}") for u, v, wide, kind in ordered.mouths(row)])


def all_on_paper(rows, title, unit, paper):
    """(the pages of every ordered piece in one file, the names on them, why the others have none)."""
    body, names, left = None, [], []
    for row in rows:
        if "refused" in row:
            left.append(row["refused"])
            continue
        try:
            page = on_paper(row, title, unit, paper)
        except Refused as why:
            left.append(str(why))  # one too big for paper doesn't keep the others from it
            continue
        body = cutlist.before(body, page) if body else page
        names.append(row["name"])
    if body is None:
        raise Refused(" ".join(left))
    return body, names, left


@dataclass
class Together:
    """What the steps of a build are made from, read in one go."""

    run_id: str
    title: str
    glb: bytes
    names: dict
    hardware: list
    again: tuple  # what draws a build from before a build said where each part and screw goes
    waiting: dict
    cut: object = None
    beam: object = None
    blade: object = None
    bit: object = None
    wires: dict = None
    hides: dict = None
    source: str = None
    findings: list = ()
    needs: str = None  # what else somebody prints, because it can't be used without

    def steps(self):
        from . import instructions, wiring_steps  # trimesh and the page fonts, only when asked

        glb = engine_run.picture_geometry(*self.again) if instructions.outdated(self.glb) else self.glb
        with progress.heard(engine_run._telling(self.waiting)):
            plan = instructions.assembly_plan(
                glb, self.title, lambda name: self.names.get(name, part_names.spoken(name)), hardware=self.hardware,
                source=self.source, findings=self.findings, sawn=self.cut, beamed=self.beam, bladed=self.blade, routed=self.bit, wired=self.wires and wiring_steps.of(self.wires), hides=self.hides,
            )
        if self.needs and plan:  # the page has them in its own list
            plan[0]["on_paper"] = " ".join(filter(None, [plan[0].get("on_paper"), self.needs]))
        return plan


def names_in(conn, project_id):
    """{a part's own name: what people call it}"""
    return {row["name"]: titled(row) for row in conn.execute("SELECT name, title FROM parts WHERE project_id = ?", (project_id,))}


def together(conn, part, run, **plans):
    """`plans` are the ones already worked out, by their names in `Together`."""
    have = units.having(conn, part["project_id"])
    plans = plans or {"cut": sheets_of(run, have), "beam": laser_of(run, have), "blade": cutter_of(run, have), "bit": cnc_of(run, have), "wires": wires_of(conn, part, run)}
    names = names_in(conn, part["project_id"])
    return Together(
        run["id"], names.get(part["name"], part["name"]), run["glb"], names, json.loads(run["stats"] or "{}").get("hardware") or [],
        (engine_run.part_identity(conn, part["id"]), json.loads(run["overrides"] or "null")), {"project_id": part["project_id"], "part_name": part["name"]}, **plans, hides=(kept := json.loads(run["stats"] or "{}").get("_leather")) and {**kept, "laser": laser.machine_of(have) is not None},
        findings=json.loads(run["findings"] or "[]"), source=(row := conn.execute("SELECT source FROM part_revisions WHERE id = ?", (run["revision_id"],)).fetchone()) and row["source"],
        needs=goes_with.too((needs := goes_with.Needs(conn, part["project_id"])).told(needs.of(part["name"], json.loads(run["stats"] or "{}").get("fits") or []))) if systems.OPEN else None,
    )


def steps_pdf(steps, title, cut, number=1):
    """The steps to print, after the cut list, because the cutting comes first."""
    from . import document, instructions

    packed = functools.partial(document.pack, quality=document.quality_of(len(steps)))
    body = document.pdf(instructions.drawn(steps, title, number, packed), len(steps))
    return cutlist.before(cutlist.pdf(cut, title, "letter"), body) if cut else body


WITH_NURB = "Get nurb, a free app for your computer, from nurb.app. Open this project in it, plug in the board, and press “Put the code on the board”. nurb asks for your Wi-Fi and connects your phone, so it can message you."
MESSAGES = "For messages on your phone, put the code on with nurb, free at nurb.app: it also sets up the Wi-Fi. Copied by hand, it does everything else."


def without_nurb(steps, boards):
    """The steps for somebody who has the files and not nurb. What nurb does on the way by itself, like checking a wire on
    the real board, isn't there, and the code goes on by hand."""
    from . import wiring_steps

    out, powered = [], False
    for step in steps:
        step, test = {k: v for k, v in step.items() if k != "ask"}, (step.get("check") or {}).get("test")
        if test and test != "unplug" or test == "unplug" and not powered:
            continue
        if "first" in step:  # which way its wheels turn is found out with nurb, and its code waits for that
            step["on_paper"] = step.get("on_paper", "")
        elif step.get("board"):
            step["on_paper"] = step["on_paper"].replace(board_page.IN_NURB, board_page.BY_HAND)
        elif step.get("code"):
            by_hand, powered = " ".join(_by_hand(board, len(boards) > 1) for board in boards), True
            if any(board.get("messages") for board in boards):  # only nurb knows the Wi-Fi and the phone, so its way comes first
                step["more"], step["on_paper"] = step.get("more", "").replace(wiring_steps.ONLINE, ""), WITH_NURB
                step["notes"] = [*step.get("notes", ()), {"title": "Or without nurb.", "text": f"It does its work, only without messages on your phone. {by_hand}"}]
            else:
                step["on_paper"] = by_hand
        elif test == "unplug":
            powered = False
        elif "turn" in step:
            step["on_paper"] = "This one takes nurb, which is free at nurb.app: open the project there and go to this step."
        elif "watch" in step:
            step["more"] = step["more"].replace(", so that nurb can show you what it does", "")
        elif "try" in step:
            step.pop("more", None)
            step["on_paper"] = step["on_paper"].replace(" If it doesn’t, ask in the chat.", "")
        out.append(step)
    numbers = itertools.count(1)
    return [{**step, "heading": str(next(numbers)) if step["heading"].isdigit() else step["heading"]} for step in out]


def _saved(name, board, several):
    """What a board's file is called beside the ones of the other boards: each has a code.py and a wiring.py of its own."""
    stem, _, ends = name.rpartition(".")
    return f"{stem}_{board['device']}.{ends}" if several and stem in ("code", programs.WIRING) else name


def _by_hand(board, several):
    """How the code gets on a board without nurb, in a few sentences."""
    if sketches.WIRING in board["files"]:
        return _with_the_ide(board, several)
    kind, files = called(board["runs"]), [*board["files"], "code.py"]
    renamed = [f"{_saved(name, board, several)} there {name}" for name in files if _saved(name, board, several) != name]
    clock = " For the clock, also make a text file nurb_time.txt there with the time now, like 2027 01 31 18 05 00." if "clock.py" in files else ""
    return (
        f"Plug the {kind}{f' called {board['device']}' if several else ''} into your computer. If no drive called CIRCUITPY shows up, put CircuitPython on it first: circuitpython.org/board/{board['runs']}. "
        f"Then copy {_and([_saved(name, board, several) for name in files])} onto that drive, {_saved('code.py', board, several)} last.{f' Call {_and(renamed)}.' if renamed else ''}{_drivers(board)}{clock}"
    )


def _with_the_ide(board, several):
    """The same for a board that takes its program from Arduino's own app, which wants both files in a folder of the program's name."""
    kind, code = called(board["runs"]), board["code"]
    which = f" called {board['device']}" if several else ""
    renamed = f", and call {_saved(sketches.WIRING, board, several)} there {sketches.WIRING}" if several else ""
    return (
        f"Put {code}.ino and {_saved(sketches.WIRING, board, several)} into a folder called {code}{renamed}. Open {code}.ino in the Arduino IDE, from arduino.cc/en/software. "
        f"Plug in the {kind}{which}, choose it under Tools, Board and its port under Tools, Port, and press Upload."
    )


def _drivers(board):
    """Where the drivers come from that nurb puts on by itself."""
    from . import board_drivers

    names = board_drivers.needed(board.get("drivers", ()), board["runs"])
    return f" The code also needs {_and(names)}: get CircuitPython's bundle from circuitpython.org/libraries, and copy {'it' if len(names) == 1 else 'them'} from there into the folder lib on that drive." if names else ""


def prints_called(pieces, names):
    """{(make, name): the piece with its `label`}: what the assembly steps call each printed piece. `names` is {name: title}."""
    makes = {(p["make"], p["name"]): {**p, "label": names.get(p["name"], p["name"])} for p in pieces if "make" in p}
    letter([makes[n] for n in sorted(makes)], lambda a, b: (a["make"], a["name"]) == (b["make"], b["name"]))
    return makes


def print_called(piece, makes):
    """One printed piece by that name, and which piece of it when its part comes in several. None for one nothing calls anything."""
    if "make" not in piece:
        return piece["piece"]
    return makes[piece["make"], piece["name"]]["label"] + (f", piece {piece['piece']}" if piece.get("piece") else "")


# ---- all of them ----


@dataclass
class File:
    path: str
    kind: str
    label: str
    note: str
    data: bytes = field(repr=False)
    # `for`, `paper`, `unit`, `number` and `of`, `copies`, where they fit.
    about: dict = field(default_factory=dict)

    def told(self):
        return {"path": self.path, "kind": self.kind, "label": self.label, "note": self.note, **self.about, "bytes": len(self.data)}


@dataclass
class Design:
    """One build and everything around it that a file is made from. `read` it under the store's lock, `make` without."""

    part: dict
    key: str
    title: str
    values: dict
    stats: dict
    names: dict
    identity: tuple
    plans: dict  # {"cut", "beam", "blade", "bit", "leather", "wires": the plan, None for nothing, False for a refusal}
    order: tuple
    together: Together
    boards: list  # [{"device", "runs", "code", "files"}]
    lost: list  # [(what, why)]
    _steps: list = None
    _prints: dict = None

    def steps(self):
        """The steps as data, for the PDF and for every list that is read off them. Worked out once."""
        if self._steps is None and self.together is not None and self.stats.get("assembles"):
            self._steps = without_nurb(self.together.steps(), self.boards)
        return self._steps or []

    def prints(self):
        """Every plate and piece as `engine_run.print_geometry` makes them for any printer, or None. Made once."""
        if self._prints is None and not making.nothing_printed(self.stats):
            self._prints = engine_run.print_geometry(self.identity, overrides=self.values or None, want="files")
        return self._prints


CHANGED = "The design changed while its files were made. Try again."


def _key(conn, part, values):
    return engine_run._key_now(conn, part, values or None)


def _reason(why):
    return " ".join(str(why).split())


def read(conn, part, run):
    """What `make` needs of this build, or Refused when nothing can be made from it."""
    if run is None or run["status"] != "ok" or run["glb"] is None:
        raise Refused(failures.said(run["error"]) if run is not None and run["error"] else "This isn't built yet, so there are no files.")
    if typed.not_saved(conn, part, run):
        raise Refused("This has sizes that aren't saved. Save or undo them first.")
    values, stats, have = json.loads(run["overrides"] or "{}"), json.loads(run["stats"] or "{}"), units.having(conn, part["project_id"])
    key = _key(conn, part, values)
    if run["revision_id"] != part["current_revision_id"] or stats.get("_build_key", key) != key:
        raise Refused("The design changed since it was built. Build it again first.")
    lost, plans, order = [], {}, None

    def tried(what, work):
        try:
            return work()
        except Refused as why:
            lost.append((what, _reason(why)))
            return False

    plans["cut"] = tried("Cut list", lambda: sheets_of(run, have, say=True))
    plans["bit"] = tried("CNC files", lambda: cnc_of(run, have, say=True))
    plans["beam"] = tried("Laser files", lambda: laser_of(run, have, say=True))
    plans["blade"] = tried("Cutting files", lambda: cutter_of(run, have, say=True))
    if _uses(run, "ordered"):
        order = tried("Files for the cutting service", lambda: order_of(run, have)) or None
    wires = tried("Wiring, code and steps", lambda: wires_of(conn, part, run))
    plans["wires"] = wires or None
    boards = _boards(conn, part, stats, wires, lost) if wires else []
    steps = None if wires is False else together(conn, part, run, **plans)
    plans["leather"] = tried("Leather pattern", lambda: leather_of(run, have, say=True))
    return Design(
        dict(part), key, titled(part), values, stats, names_in(conn, part["project_id"]), engine_run.part_identity(conn, part["id"]),
        plans, order, steps, boards, lost,
    )


def _boards(conn, part, stats, wires, lost):
    """What goes on each board, or why it can't be handed out."""
    out = []
    code = circuit.code_of(conn, part["project_id"])
    told = circuit.told(stats["_circuit"], code)
    for row in told["programs"]:
        if row.get("missing"):
            lost.append(("Code", f"The program {row['code']} isn't written yet."))
            continue
        if moving.drives(row["signals"]):
            lost.append(("Code", "What drives gets its code from nurb, in Assemble: on its stand it shows first which way each wheel turns, and a copy made by hand wouldn't know that."))
            continue
        given = consent.bundle(conn, part["project_id"], row["code"], row["signals"], row["runs"])
        if given["ask"] == "which":
            lost.append(("Code", consent.WHICH.format(row["code"])))
            continue
        out.append({"device": row["device"], "runs": row["runs"], "code": row["code"], "files": given["files"], "drivers": given["drivers"], "messages": bool(going_online.OPEN and row.get("tells"))})
    return out


def unchanged(conn, design):
    part = conn.execute("SELECT * FROM parts WHERE id = ?", (design.part["id"],)).fetchone()
    return part is not None and _key(conn, part, design.values) == design.key


def collect(conn, part, run):
    """(files, [(what there is no file for, why)]) of one build. Called with the store's lock held, it lets go of it while it works."""
    design = read(conn, part, run)
    with engine_run.store_released():
        files, lost = make(design)
    if not unchanged(conn, design):
        raise Refused(CHANGED)
    return files, lost


def for_anybody(design):
    """The same for people nobody knows. What goes online says what a design takes and never what its maker owns, and leather
    takes a knife and a printed pattern."""
    if not (design.together and design.together.hides):
        return design
    machines = (design.plans["leather"] or {}).get("machines") or {}
    hides = {**design.together.hides, "laser": False, "by_hand": {"laser": "plan" in machines.get("laser", {})}}
    return replace(design, together=replace(design.together, hides=hides))


def make(design):
    """The files of a design as `read` found it. Whatever fails is named, and the rest goes on."""
    from . import raster

    files, lost, taken = [], list(design.lost), set()

    def add(called, end, kind, label, note, data, **about):
        slug = _slug(called) or kind
        if kind == "code":
            path = f"code/{called}.{end}"
            if path in taken:
                return  # two boards share it, and it is one file
        else:
            path = f"files/{slug}.{end}"
        n = 1
        while path in taken:
            path, n = f"files/{slug}-{n + 1}.{end}", n + 1
        taken.add(path)
        files.append(File(path, kind, label[:100], _short(note), data, {k: v for k, v in about.items() if v not in (None, [], ())}))

    for what, work in (
        ("Cut list", _cut_lists), ("CNC files", _cnc_files), ("Laser files", _laser_files), ("Cutting files", _cutter_files), ("Leather pattern", _leather_pattern), ("Leather files", _leather_files), ("Print files", _print_files),
        ("Files for the cutting service", _order_files), ("Circuit board", _own_board), ("Building steps", _steps), ("Shopping list", _shopping), ("Wiring", _wiring), ("Code", _code),
    ):
        try:
            work(design, add, lambda why, what=what: lost.append((what, _reason(why))))
        except (ValueError, raster.Unrenderable) as why:
            lost.append((what, _reason(why)))
    return files, lost


def as_page(design, tell=None):
    """(what `plan.json` says, {the name of a picture: its PNG}): the same plan as in the files, for a page that shows it.
    `tell` hears how far it is, when somebody counts it together with other work."""
    from . import project_plan

    waiting = {"project_id": design.part["project_id"], "part_name": design.part["name"]}
    with progress.heard(tell or engine_run._telling(waiting)):
        return project_plan.plan(design)


def _slug(text):
    plain = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", plain).strip("-")[:60].strip("-")


def _short(note):
    """As many whole sentences as a note has room for. The first ones say the most."""
    said = re.split(r"(?<=[.!?]) (?=[A-Z])", note)
    fits = next((n for n in range(len(said), 1, -1) if len(" ".join(said[:n])) <= NOTE), 1)
    return " ".join(said[:fits])[:NOTE]


def _and(words):
    words = list(dict.fromkeys(words))
    return words[0] if len(words) == 1 else f"{', '.join(words[:-1])} and {words[-1]}"


def _cap(text):
    return text[:1].upper() + text[1:]


def _an(text):
    return f"{'an' if re.match(r'8|1[18](?![0-9])|[aeio]', text, re.I) else 'a'} {text}"


def _thick(stock, unit):
    """"3/4 in plywood, 0.719 in thick": a sheet is sold by one number and is another, and the joints are cut for that one."""
    return stock["material"] if ordered.says(stock["material"], stock["thick"]) else f"{stock['material']}, {sheets.measured(stock['thick'], unit)} {unit} thick"


def _cut_lists(design, add, lose):
    plan = design.plans["cut"]
    if not plan:
        return
    unit = plan["unit"]
    blade = plan["blade_said"] or f"{sheets.measured(plan['blade'], unit)} {unit}"
    note = " ".join([f"For {_an(stock['sheet_said'])} {stock.get('thing', 'sheet')} of {_thick(stock, unit)}." for stock in plan["stocks"]] + [f"The saw blade cuts {blade} wide.", "Measure yours before you cut: the page says where."])
    for paper, words in PAPERS.items():
        add(f"cut list {paper}", "pdf", "cut-list", f"Cut list, {words}", note, cutlist.pdf(plan, design.title, paper), **{"for": [p["name"] for p in plan["panels"]]}, unit=unit, paper=paper)


def _sheets(design, add, tool, plan, kind_of_sheet, says):
    shown, many = tool.shown(plan), len(plan["sheets"])
    for sheet, told in zip(plan["sheets"], shown["sheets"]):
        n = sheet["number"]
        names = {p["letter"]: p["name"] for p in shown["pieces"]}
        label = f"{'CNC' if tool is cnc else 'Laser' if tool is laser else 'Cutting'} file, {sheet['material']}{f', {kind_of_sheet} {n} of {many}' if many > 1 else ''}"
        where = f"{'cnc' if tool is cnc else 'laser' if tool is laser else 'cut'} {sheet['material']}{f' {kind_of_sheet} {n}' if many > 1 else ''}"
        size = f"Check its size in your program: {told['selected']} for all of it."
        add(where, "svg", "svg", label, " ".join([*says(sheet, told), size, *told["notes"]]), sheet["file"],
            **{"for": list(dict.fromkeys(names[p["letter"]] for p in told["pieces"]))}, unit=plan["unit"], **({"number": n, "of": many} if many > 1 else {}))


def _unknown(machine, what):
    if machine["models"]:
        raise Refused(f"nurb doesn't know which {what} this is for. {NOT_PICKED}")


def _laser_files(design, add, lose, plan=None, first=()):
    """`first` is what to know before the rest of the note."""
    plan = plan or design.plans["beam"]
    if not plan:
        return
    unit, does = plan["unit"], {"engrave": "engrave black", "score": "score blue", "inside": "cut red first", "outside": "cut magenta last"}
    _unknown(laser.shown(plan)["laser"], "laser")

    def says(sheet, told):
        stock = sheet["stock"]
        yield from first
        yield f"For {_thick(stock, unit)}. {_cap(', '.join(does[c['kind']] for c in told['colors']))}."
        kerf = f"{sheets.measured(stock['kerf'], unit)} {unit}"
        yield f"Drawn for a cut {kerf} wide{', a guess' if stock['kerf_guess'] else ''}, so turn kerf off{' and try one joint in scrap' if plan['joined'] else ''}."

    _sheets(design, add, laser, plan, "sheet", says)


def _cnc_files(design, add, lose):
    plan = design.plans["bit"]
    if not plan:
        return
    unit = plan["unit"]
    shown = cnc.shown(plan)
    if plan["machine"]["origin"]:
        names = {p["letter"]: p["name"] for p in shown["pieces"]}
        for sheet, told in zip(plan["sheets"], shown["files"]):
            name = names[told["letter"]]
            add(f"origin {told['letter']} {name}", "svg", "svg", f"Shaper Origin file, {name}", f"{origin.step(sheet, design.title, unit)} Drawn for {_an(shown['machine']['bit'])} {unit} bit.", sheet["file"], **{"for": [name]}, unit=unit)
        return
    _unknown(shown["machine"], "CNC router")

    def says(sheet, told):
        kinds = told["kinds"]
        yield f"For {_thick(sheet['stock'], unit)} and {_an(shown['machine']['bit'])} {unit} bit."
        does = [*([f"clear the gray pockets {told['deep']} deep"] if "pocket" in kinds else []), *(["drill the small holes"] if "drill" in kinds else []), *(["cut inside the lines of slots and holes"] if "inside" in kinds else []), "cut outside the outlines last"]
        yield f"{_cap(', '.join(does))}. The lines are the finished edges, so let your program move the bit to the side."
        if "inside" in kinds:
            yield "The corners of joints are cleared for that bit. A wider one doesn't fit into them."

    _sheets(design, add, cnc, plan, "sheet", says)


def _cutter_files(design, add, lose, plan=None, first=()):
    plan = plan or design.plans["blade"]
    if not plan:
        return
    shown = cutter.shown(plan)
    _unknown(shown["machine"], "cutting machine")

    def says(sheet, told):
        yield from first
        yield f"For {sheet['material']} on {_an(shown['machine']['mat'])} mat."
        if sheet["mirrored"]:
            yield "Turn Mirror on before you cut: this file isn't mirrored yet, and without it everything comes out backward."
        else:
            yield "Leave Mirror off."
        if told["folds"]:
            yield "Set the fold lines to score, and attach them to the outline."

    _sheets(design, add, cutter, plan, "mat", says)


def _leather_pattern(design, add, lose):
    if not (plan := design.plans["leather"]):
        return
    names, left = [row["name"] for row in plan["rows"]], []
    for paper, words in PAPERS.items():
        body, left = leather_files.paper(plan, design.title, paper)
        add(f"leather pattern {paper}", "pdf", "true-size", f"Leather pattern, {words}", "Print it at 100% and measure the bar on it. Every piece at real size, with its stitching holes and folds.", body, **{"for": names}, paper=paper)
    for why in left:
        lose(why)


def _leather_files(design, add, lose):
    if not (plan := design.plans["leather"]):
        return
    unit = plan["unit"]
    for row in plan["rows"]:
        count = len(row["pieces"])
        note = f"The clean outline for whoever makes a cutting die, without stitching holes. The file is in {'inches' if unit == 'in' else 'mm'}. Cut {count} of {row['material']}, {row['thick']:g} mm thick."
        add(f"die {row['name']}", "dxf", "dxf", f"Die outline, {row['name']}", note, leather_files.for_die(row, unit), **{"for": [row["name"]]}, unit=unit, copies=count)
    for way, files, first in (("laser", _laser_files, "Lay the leather with its smooth side down."), ("cutter", _cutter_files, "It has no stitching holes: punch those through the paper pattern.")):
        # Nothing is missing without one: the paper pattern is how leather is cut, and Make says why a machine can't.
        if ready := (plan["machines"].get(way) or {}).get("plan"):
            files(design, add, lose, ready, [first])


def on_the_bed(design):
    """[(its name, the solid, how it prints)] for every different piece, in the words of a page about all of them."""
    from .project_pages import whole_grams

    made, out = design.prints(), []
    pieces, called_ = made["pieces"], prints_called(made["pieces"], {**design.names, design.part["name"]: design.title})
    for solid in made["solids"]:
        i = solid["piece"]
        piece, pauses = pieces[i], sorted({at for plate in made["plates"] if i in plate["pieces"] for at in plate["pauses"]})
        name = print_called(piece, called_) or f"Piece {i + 1}"
        out.append((name, solid, " ".join([
            f"{(piece['material'] or 'pla').upper()}, roughly {whole_grams(piece['grams'])} g{' each' if solid['count'] > 1 else ''}.", "Turn on supports." if piece["supports"] else "No supports.",
            *([f"Some plates pause at {_and([f'{at:g} mm' for at in pauses])}, to put in the hardware."] if pauses else []),
        ])))
    return out


def _print_files(design, add, lose):
    if not (made := design.prints()) or not made["pieces"]:
        return
    pieces, called_ = made["pieces"], prints_called(made["pieces"], {**design.names, design.part["name"]: design.title})
    alone = len(pieces) == 1
    name = lambda i: print_called(pieces[i], called_) or f"Piece {i + 1}"  # noqa: E731
    bed = " × ".join(f"{v:g}" for v in made["bed"][:2])
    asks = [line.split(" Check the pause")[0].rstrip(".") + "." for line in design.stats.get("print_settings") or () if not line.startswith("Pause at")]

    def says(some, pauses=()):
        if plastics := [pieces[i]["material"].upper() for i in some if pieces[i]["material"]]:
            yield f"For {_and(plastics)}."
        if held := [name(i) for i in some if pieces[i]["supports"]]:
            yield "Turn on supports." if len(some) == len(held) else f"Turn on supports for {_and(held)}."
        if pauses:
            yield f"Pause at {_and([f'{at:g} mm' for at in pauses])} to put in the hardware."
        yield from asks

    many = len(made["plates"])
    for n, plate in enumerate(made["plates"], 1):
        label = "Print file" + (f", plate {n} of {many}" if many > 1 else "")
        on = plate["pieces"]
        if plate["3mf"] is None:
            lose(f"{_and([name(i) for i in on])} doesn't fit on a {bed} mm bed.")
            continue
        note = [f"Laid out for a bed of {bed} mm. Open it in your slicer and pick your own printer.", *says(on, plate["pauses"])]
        if len(plate["colors"]) > 1:
            note.append(f"It has {len(plate['colors'])} colors, so give each one its filament.")
        if plate["nozzle"] and len({p["nozzle"] for p in made["plates"]}) > 1:
            note.append(f"This plate is for a {plate['nozzle']} mm nozzle.")
        add("print" + (f" plate {n}" if many > 1 else ""), "3mf", "3mf", label, " ".join(note), plate["3mf"], **{"for": list(dict.fromkeys(name(i) for i in on))}, unit="mm", **({"number": n, "of": many} if many > 1 else {}))
    for solid in made["solids"]:
        i, count = solid["piece"], solid["count"]
        note = ["In mm, lying the way it prints best.", *([f"Print {count} of them."] if count > 1 else []), *says([i])]
        add(name(i), "stl", "stl", design.title if alone else name(i), " ".join(note), solid["stl"], **{"for": [name(i)]}, unit="mm", copies=count)


def _order_files(design, add, lose):
    if not design.order:
        return
    unit, rows = design.order
    for row in (row for row in rows if "refused" in row):
        lose(f"{row['name']}: {row['refused']}")
    if not (good := [row for row in rows if "refused" not in row]):
        return
    for row in good:
        count = len(row["pieces"])
        note = f"To upload to a service that cuts metal, plastic or wood. {_cap(ordered.line(row, unit).split('. Seen from')[0])}. The file is in {'inches' if unit == 'in' else 'mm'}. Order {count}."
        add(row["name"], "dxf", "dxf", row["name"], " ".join([note, *ordered._notes(row, unit)]), row["file"], **{"for": [row["name"]]}, unit=unit, copies=count)
    for paper, words in PAPERS.items():
        body, names, left = all_on_paper(good, design.title, unit, paper)
        add(f"true size {paper}", "pdf", "true-size", f"True size, {words}", "Print it at 100% and lay it on the real thing before you order.", body, **{"for": names}, paper=paper)
    for why in left:
        lose(why)


def _own_board(design, add, lose):
    record = design.stats.get("_circuit") or {}
    if not design.plans["wires"] or "own_board" not in record:
        return
    try:
        data = board_files.saved(record, design.title, 1)  # the number that is on it in the steps, too
    except own_board.Refused as no:
        raise Refused(no.people) from None
    w, h = record["own_board"]["size"]
    add("circuit board", "zip", "board", "Circuit board", f"{w:g} × {h:g} mm, 2 layers, {own_board.THICK:g} mm thick. Upload the ZIP as it is to a company that makes circuit boards. It comes bare: what goes on it is on the shopping list.", data, unit="mm")


def _steps(design, add, lose):
    from . import instructions

    try:
        steps = design.steps()
    except instructions.Nothing:
        return  # it needs none, so none are missing
    if not steps:
        return
    try:
        body = steps_pdf(steps, design.title, None)
    except ValueError as why:  # said to an agent that writes a page, and says nothing to anybody else
        print(f"a project without its steps to print: {why}", flush=True)
        return lose("One of its steps can’t be drawn on a page.")
    add("building steps", "pdf", "steps", "Building steps", "Every step with a picture, and what it takes.", body, paper="letter")


def _shopping(design, add, lose):
    from . import project_pages

    groups = project_pages.shopping(design)
    # Filament and a printer, or a piece to order, is no trip to a shop.
    if any(group["title"] == "Buy" for group in groups) or any(design.plans[tool] for tool in ("cut", "bit", "beam", "blade")):
        add("shopping list", "pdf", "shopping", "Shopping list", "What it's made of, what to buy and which tools it takes, for one.", project_pages.shopping_pdf(groups, design.title), paper="letter")


def _wiring(design, add, lose):
    from . import project_pages

    if design.plans["wires"]:
        add("wiring", "pdf", "wiring", "Wiring", "Every wire in the order it goes in, by the names printed on the parts.", project_pages.wiring_pdf(design, project_pages.wiring(design), design.title), paper="letter")


STARTER = "# Starts {0}.py, which is the program.\nimport {0}\n"


def _code(design, add, lose):
    several = len(design.boards) > 1
    for board in design.boards:
        kind = called(board["runs"])
        if sketches.WIRING in board["files"]:
            for name, text in board["files"].items():
                saved = _saved(name, board, several)
                says = "Which pin each wire goes to." if name == sketches.WIRING else "The program."
                add(saved.rpartition(".")[0], saved.rpartition(".")[2], "code", saved, f"{says} {_with_the_ide(board, several)}", text.encode())
            continue
        files = {"code.py": STARTER.format(board["code"]), **board["files"]}
        note = f"For the {kind}{f' called {board['device']}' if several else ''}, with CircuitPython on it. Copy {_and(files)} onto its drive CIRCUITPY, code.py last.{_drivers(board)}"
        if board.get("messages"):
            note = f"{MESSAGES} {note}"
        if "clock.py" in files:
            note += " Also make a text file nurb_time.txt there with the time now, like 2027 01 31 18 05 00, which sets the clock."
        for name, text in files.items():
            says = {"code.py": "The board starts with this one.", f"{programs.WIRING}.py": "Which pin each wire goes to."}.get(name, "The program." if name == f"{board['code']}.py" else "A piece of the program.")
            if (saved := _saved(name, board, several)) != name:
                says += f" On the board it is called {name}."
            add(saved[:-3], "py", "code", saved, f"{says} {note}", text.encode())
