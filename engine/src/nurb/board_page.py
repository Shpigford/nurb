"""What the step "Order your board" of Assemble shows and does: the board and its numbers, who makes it, the file of an older
one, and why there is none. Which board somebody has a file of is in `board_orders`, and the page only shows what is said here.

Every picture is drawn from finished files, so it can be held against the one on the company's page.
"""

import collections
import dataclasses
import functools
import json

from . import board_files, board_makers, board_orders, board_picture, circuit, own_board

SAVED = "save_board_files"  # the line in the chat that a file leaves behind, and what "Go back to board 1" goes back to


def _made(record, size=None):
    if size:
        record = {**record, "own_board": {**record["own_board"], "size": list(size)}}
    return own_board.made(record)


@functools.lru_cache(maxsize=16)
def _packed(record, title, number, size, last):
    """The ZIP as it is drawn, before anybody checked it. With `last` it lacks the place of its last part."""
    record = json.loads(record)
    made = _made(record, size)
    if last:
        laid, row = made.laid, record["own_board"]["rows"][-1]
        pins = {hole.at for hole in laid.holes if hole.part == row["called"]}
        # The words of a place stand together, its pins first and then its title, and it is the last one.
        made = dataclasses.replace(
            made, traces=tuple(trace for trace in made.traces if not pins & {tuple(at) for at in trace.points}),
            laid=dataclasses.replace(laid, holes=tuple(hole for hole in laid.holes if hole.part != row["called"]), words=laid.words[: -len(row["pins"]) - 1], frames=laid.frames[:-1]))
    return board_files.packed(board_files.write(made, title, number))


def _file(record, title, number, size=None, last=False):
    return _packed(json.dumps(record, sort_keys=True), title, number, size and tuple(size), last)


def _refused(record):
    try:
        own_board.made(record)
    except own_board.Refused as no:
        return no
    return None


def _titles(record):
    return [row["title"] for row in record["own_board"]["rows"]]


def _then(conn, revision_id):
    """The record of the design that an older file is of, or None when no build of it is kept."""
    rows = conn.execute("SELECT stats FROM build_runs WHERE revision_id = ? AND stats IS NOT NULL ORDER BY started_at DESC", (revision_id,))
    return next((it for row in rows if "own_board" in (it := json.loads(row["stats"]).get("_circuit") or {})), None)


def _changed(then, now):
    """(a line about the board before, one about this one): what it has or lacks, in the names that are printed on it."""
    said = lambda names: circuit._and([f"the {name.lower()}" for name in names])  # noqa: E731
    first = lambda text: text[:1].upper() + text[1:]  # noqa: E731
    if then:
        old, new = _titles(then), _titles(now)
        more, gone = [name for name in new if name not in old], [name for name in old if name not in new]
        plugs = lambda names: "goes in here" if len(names) == 1 else "go in here"  # noqa: E731
        if more or gone:
            return (f"No place for {said(more)}" if more else f"{first(said(gone))} {plugs(gone)}"), (f"{first(said(more))} {plugs(more)}" if more else f"No place for {said(gone)}")
        a, b = then["own_board"]["size"], now["own_board"]["size"]
        if a != b:
            return f"{a[0]:g} × {a[1]:g} mm", f"{b[0]:g} × {b[1]:g} mm"
    return "Made for the design before", "Made for the design as it is now"


def told(conn, part, record, title):
    """Everything the step says, in one answer. A board that can't be made has `refused` and no more."""
    size = record["own_board"]["size"]
    if no := _refused(record):
        return {"size": size, "refused": {"why": no.people, "size": list(no.size) if no.size else None, "part": no.part}}
    state = board_orders.state(conn, part["id"], record)
    laid = own_board.made(record).laid
    places = sorted(record["own_board"]["rows"], key=lambda row: min(hole.at[0] for hole in laid.holes if hole.part == row["called"]))
    groups = collections.Counter(len(row["pins"]) for row in places)
    before = state["before"]
    if before:
        row = next(row for row in board_orders._all(conn, part["id"]) if row["id"] == before["id"])
        was, now = _changed(_then(conn, row["revision_id"]), record)
        before = {"number": before["number"], "ordered": before["ordered"], "file": row["name"], "said": was, "now": now}
    return {
        "size": size, "number": state["number"], "file": board_files.called(title, state["number"]), "saved": state["saved"], "ordered": state["ordered"], "before": before,
        "words": [row["title"] for row in places] + [own_board._short(record["devices"][record["own_board"]["module"]]["runs"])],
        "corners": len(laid.screws), "holes": len(board_picture.holes(_file(record, title, state["number"]))), "thick": own_board.THICK,
        "rows": ["2 long rows"] + [f"{many} {'group' if many == 1 else 'groups'} of {pins}" for pins, many in sorted(groups.items())],
        "pins": sorted(own_board.pins(record)), "wires": [row["title"] for row in places if "solder" in row], "missing": _titles(record)[-1] if len(places) > 1 else None,
        "makers": board_makers.told(size),
    }


def picture(conn, part, record, title, which, wide, color="green", hole=None):
    """One of its pictures, `wide` pixels across: `front`, `back`, `missing` (the same without its last part), `now` (with what
    is new in it marked) or `before`, the newest file of another board. LookupError when there is none."""
    no = _refused(record)
    if which not in ("front", "back", "missing", "now", "before") or no and (which != "front" or not no.size):
        raise LookupError("there is no board to draw")
    state = None if no else board_orders.state(conn, part["id"], record)
    marks = ()
    if which == "before":
        if not state["before"]:
            raise LookupError("there is no file of another board")
        data = next(row["file"] for row in board_orders._all(conn, part["id"]) if row["id"] == state["before"]["id"])
    else:
        data = _file(record, title, state["number"] if state else 1, no.size if no else None, which == "missing")
    if which == "now" and state["before"]:
        row = next(row for row in board_orders._all(conn, part["id"]) if row["id"] == state["before"]["id"])
        if then := _then(conn, row["revision_id"]):
            marks = [frame for frame, name in zip(own_board.made(record).laid.frames, _titles(record)) if name not in _titles(then)]
    return board_picture.drawn(data, wide / board_picture.size(data)[0], color, which == "back", hole, marks).pixels(1.0)


def draw(page, board, width, height):
    """The board in the middle of a picture, for the step on paper: see `board_solder.Picture`."""
    scale = min((width - 24) / board.w, (height - 24) / board.h)
    board.draw(page, (width - board.w * scale) / 2, (height - board.h * scale) / 2, scale)


# How somebody gets the files: with nurb, and from the files of a project. Those can lack them, so nurb stays the other way.
IN_NURB = "Open this step in nurb. It saves the ZIP and leads you through the order."
BY_HAND = "Upload circuit-board.zip from the project’s files to a company that makes circuit boards. If it isn’t there, open this step in nurb, which saves it."


def on_paper(record):
    """What somebody checks on the company's page, for the page they print."""
    if _refused(record):
        return "This board can't be made as it is. nurb says why in this step."
    size, many = record["own_board"]["size"], sum(own_board.pins(record))
    return (f"{IN_NURB} On the company's page, compare the picture with this one and check {size[0]:g} × {size[1]:g} mm, 2 layers, "
            f"{len(board_picture.holes(_file(record, '', 1)))} holes and {own_board.THICK:g} mm thick. The board comes bare: you also need 2 rows of 20 sockets{f' and {many} pins' if many else ''}.")


def said(conn, part, number):
    """The line in the chat that the file of this board left, or None: from there the whole project can be brought back."""
    rows = conn.execute("SELECT id, payload FROM messages WHERE project_id = ? AND part IS ? AND role = 'event' ORDER BY sequence_number DESC", (part["project_id"], part["name"]))
    return next((row["id"] for row in rows if (it := json.loads(row["payload"] or "{}")).get("tool") == SAVED and it.get("board") == number), None)
