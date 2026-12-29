"""How somebody hears that a thing can message their phone, without asking for it in the right words: nurb says it in its
first answer, with two buttons, and later there is a step for a thing that notices something worth telling. All of it waits
for going_online.OPEN.
"""

import json
import re

from . import going_online, needed

OFFERS = "offers_messages"  # what show_things_needed is told, and what its line in the chat keeps
ARGUMENT = {
    "type": "boolean",
    "description": "true when your answer offers a message on their phone: an alarm, a reminder or a sensor that has to reach them, and they didn't ask for the message themselves. Never for a light, a toy or a thing that does its whole job where it stands.",
}
ALSO = "It can also message your phone, for when nobody's home to hear it."
SAY = (
    f"Say this in your answer, in one sentence: \"{ALSO}\" When it doesn't beep, end it with what fits. Say too that this takes their Wi-Fi and the nurb app. "
    "Two buttons with their answers stand under it, so ask nothing else and end your turn. The list stays as it is, whatever they answer."
)
NO_WIFI = "To offer a message on their phone the list needs a board with Wi-Fi from the start, because they may order at once: pico_w_bare, or the board they have when it has Wi-Fi. Put it on the list, or leave offers_messages out."
YES, BEEP, NO = "Yes, message my phone.", "The beep is enough.", "No messages, please."

WIFI = re.compile(r"\b(wi-?fi|pico (2 )?wh?|esp32)\b", re.I)
SOUNDS = re.compile(r"\b(buzzer|beeper|speaker)s?\b", re.I)
# What reads something that somebody away from it wants to hear of. A sensor for people or for light alone is mostly a lamp's.
NOTICES = re.compile(r"\b(soil|moisture|water level|leak|temperature|humidity|CO2|door|reed|shak(?:e|ing)|vibration|scale|load cell|distance)\b", re.I)
DRIVES = re.compile(r"\b(wheel|gear motor)s?\b", re.I)  # a robot feels its way, and has nothing to tell
ASK = "I want it to message my phone. Change nothing yet: first show me the exact sentences it would send, and say whether my board has Wi-Fi."


def with_argument(tools):
    """The tools as an agent is told of them: show_things_needed can say that an answer makes the offer."""
    out = []
    for tool in tools:
        if tool.name == needed.TOOL:
            schema = {**tool.input_schema, "properties": {**tool.input_schema["properties"], OFFERS: ARGUMENT}}
            tool = tool.model_copy(update={"input_schema": schema})
        out.append(tool)
    return out


def has_wifi(things):
    return any(one.get("known", "").startswith(("pico_w", "pico_2_w")) or WIFI.search(f"{one['name']} {one.get('note', '')}") for one in things)


def answers(conn, part):
    """The two answers while the offer waits for one, or None. Whatever they write in place of a press ends it too."""
    if not going_online.OPEN:
        return None
    row = conn.execute(
        "SELECT sequence_number, payload FROM messages WHERE project_id = ? AND json_extract(payload, '$.tool') = ? AND json_extract(payload, '$.for_part') = ? ORDER BY sequence_number DESC LIMIT 1",
        (part["project_id"], needed.TOOL, part["id"]),
    ).fetchone()
    said = json.loads(row["payload"]) if row else {}
    if not said.get(OFFERS) or conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND role = 'user' AND sequence_number > ?", (part["project_id"], row["sequence_number"])).fetchone():
        return None
    beeps = any(SOUNDS.search(one["name"]) for one in said["things"])
    return [{"id": "message_phone", "label": YES.rstrip("."), "say": YES}, {"id": "no_messages", "label": (BEEP if beeps else "No messages").rstrip("."), "say": BEEP if beeps else NO}]


def step(circuit, said):
    """The step for a thing they have already, or None: it notices something worth telling, says nothing on a phone yet, and
    nobody turned that down. `said` is what the person wrote in the project."""
    if not going_online.OPEN or not circuit or any(row.get("tells") for row in circuit["programs"]) or {BEEP, NO} & {words.strip() for words in said}:
        return None
    names = [device["name"] for device in circuit["devices"]]
    if not circuit["programs"] or not any(NOTICES.search(name) for name in names) or any(DRIVES.search(name) for name in names):
        return None
    return {"id": "message_phone", "label": "Message my phone", "say": ASK}


def sentences(record):
    """Every sentence a design can send to a phone, once each: `record` is its circuit as the build keeps it."""
    return list(dict.fromkeys(sentence for row in record.get("tells", {}).values() for _, sentence in row["says"])) if going_online.OPEN else []
