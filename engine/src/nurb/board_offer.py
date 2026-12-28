"""The one time nurb offers a circuit board of their own by itself: somebody makes several of something with wires. It is
said once in a project, with what it costs, how long it takes and how much there is to solder, and with two answers of the
same weight. Whoever asks for one gets it anyway, and whoever doesn't want to solder is never asked.
"""

import json

from . import board_makers, db, footprints, known_parts, own_board, owned, plate

SEVERAL = 2
SIZE = (60, 46)  # mm: with two or three things on it
SHOW, KEEP = "Show me with a circuit board of its own.", "Keep the wires."


def _plugs(record):
    """(the Pico, how many pins each thing has that plugs into a board), or None without a Pico or with something that can't."""
    hub = next((d for d, it in record["devices"].items() if it.get("runs") in footprints.MODULES), None)
    if hub is None or "own_board" in record:
        return None
    out = {}
    for join in record["joins"]:
        for a, b in join["pairs"]:
            for (d, p), (other, there) in ((a, b), (b, a)):
                name = record["devices"][d]["name"]
                if other == hub and there in known_parts.USED:
                    if name not in (*footprints.BLOCKS, *footprints.CABLES, known_parts.known("servo_cable").name):
                        return None
                    out.setdefault(d, set()).add(p)
    return hub, [len(pins) for pins in out.values()]


def due(conn, project_id):
    """{"part", "part_name", "many", "say"} when the offer fits now and was never made in this project, or None."""
    if not own_board.OPEN or conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND json_extract(payload, '$.offered_board') IS NOT NULL", (project_id,)).fetchone():
        return None
    settings, rows, _ = plate.items(conn, project_id)
    for row in rows:
        many = next(count if on else 0 for variant, count, on in plate.choices(settings, row) if variant is None)
        run = db.latest_ok_run(conn, row["id"]) if many >= SEVERAL else None
        record = json.loads(run["stats"] or "{}").get("_circuit") if run else None
        found = _plugs(record) if record else None
        if not found or not found[1] or not owned.solders(db.said_in(conn, project_id)):
            continue
        wires, joints = sum(found[1]), 40 + sum(found[1])
        price = next((about for maker in board_makers.table()["makers"] if (about := board_makers.about(maker, SIZE, many))), None)
        cost = f"about ${round(price[1])} for the boards, for somebody in the US, and no price for anybody else, " if price else ""
        return {"part": row["id"], "part_name": row["name"], "many": many, "say": (
            f"Offer them a circuit board of its own now, once, as the last short paragraph of your answer: for {many}, a board each could be worth it, {len(found[1])} {'plug' if len(found[1]) == 1 else 'plugs'} instead of {wires} wires. "
            f"Say what it takes: {cost}one to three weeks of waiting for the mail, and {joints} joints to solder for each. Don't push, and ask nothing: two buttons with their answers stand under it. "
            f'When they want it, read_guide(topic="own-board"). After "Keep the wires" never bring it up again.')}
    return None


def waiting(conn, part):
    """Whether it was offered for this part and nobody said anything since, so its two answers stand in the chat."""
    if not own_board.OPEN:
        return False
    row = conn.execute("SELECT sequence_number FROM messages WHERE project_id = ? AND json_extract(payload, '$.offered_board') = ? ORDER BY sequence_number DESC LIMIT 1", (part["project_id"], part["id"])).fetchone()
    return row is not None and not conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND role = 'user' AND sequence_number > ?", (part["project_id"], row["sequence_number"])).fetchone()


def answers():
    return [{"id": "own_board", "label": "Show me with a board", "say": SHOW}, {"id": "keep_wires", "label": "Keep the wires", "say": KEEP}]
