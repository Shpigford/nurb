"""Photo-relative observations stay with the message, never with a build or measurement."""

import json
import re

from . import db

DIRECTIONS = ("left", "right", "up", "down", "unclear")


def is_photo(name):
    return isinstance(name, str) and name.lower().endswith((
        ".png", ".jpg", ".jpeg", ".gif", ".webp", ".heic", ".heif", ".tif", ".tiff", ".bmp", ".avif",
    ))


def save(conn, project_id, message_id, readings):
    row = conn.execute(
        "SELECT payload FROM messages WHERE project_id = ? AND id = ? AND role = 'user'",
        (project_id, message_id),
    ).fetchone()
    payload = json.loads(row["payload"] or "{}") if row else {}
    files = payload.get("files", [])
    agent = payload.get("agent")
    if not isinstance(agent, str) or not agent or not isinstance(files, list):
        raise ValueError
    if not isinstance(readings, list) or not 1 <= len(readings) <= 2:
        raise ValueError
    seen = set()
    for reading in readings:
        if not isinstance(reading, dict) or reading.keys() != {"index", "sha256", "opening", "reader"}:
            raise ValueError
        index = reading["index"]
        if (
            type(index) is not int or not 0 <= index < len(files) or index in seen
            or not is_photo(files[index])
            or reading["reader"] != f"{agent}-v1" or reading["opening"] not in DIRECTIONS
            or not isinstance(reading["sha256"], str) or not re.fullmatch("[a-f0-9]{64}", reading["sha256"])
        ):
            raise ValueError
        seen.add(index)
    if "photo_readings" in payload:
        if payload["photo_readings"] != readings:
            raise ValueError
        return
    payload["photo_readings"] = readings
    with db.transaction(conn):
        conn.execute("UPDATE messages SET payload = ? WHERE id = ?", (json.dumps(payload), message_id))
    db.changed("message", message_id, project_id)


# Only unambiguous statements. Keep the original words in the conversation.
CORRECTION = re.compile(
    r"(?:no[, ]+|actually[, ]+|correction[: ]+)?(?:it opens|(?:the )?(?:clip|slot|hook) opens|(?:the )?opening (?:is|faces)) "
    r"(?:(?:on|to|toward) (?:the )?)?(left|right|up|down)(?: side)?[.!]?", re.I,
)


def latest(conn, project, part_name):
    """Never apply a prior reading to a replacement photo, even if its name matches."""
    rows = conn.execute(
        "SELECT part, content, json_extract(payload, '$.files') AS files,"
        " json_extract(payload, '$.photo_readings') AS readings FROM messages"
        " WHERE project_id = ? AND role = 'user' ORDER BY sequence_number DESC, created_at DESC",
        (project["id"],),
    )
    corrections, seen, results = {}, set(), []
    for row in rows:
        part = row["part"]
        if part in seen or (project["folder"] and part_name is not None and part != part_name):
            continue
        match = CORRECTION.fullmatch((row["content"] or "").strip())
        if match:
            corrections.setdefault(part, match[1].lower())
        if not row["files"] or not any(map(is_photo, json.loads(row["files"]))):
            continue
        seen.add(part)
        if row["readings"]:
            item = {"part": part, "photos": json.loads(row["readings"])}
            if part in corrections:
                item["user_opening"] = corrections[part]
            results.append(item)
        if not project["folder"] or part_name is not None or len(results) >= 8:
            break
    return results
