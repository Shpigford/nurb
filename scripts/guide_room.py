"""How long each text of the guide may get, for the pull request that changes it: `git diff --name-only ... | python3 scripts/guide_room.py`.

Every design pays for the doctrine, and each opened topic costs its length. So they have limits, and who writes there makes the room.
It looks only at the files it is given and never runs on main: two pull requests that each fit can go past a limit together, and
then the next one who writes in that text shortens it, and nobody else is stopped. What ChatGPT's program can take in one answer
is a limit of another kind, and tests/test_guide.py holds it everywhere."""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parents[1]
GUIDE = "engine/src/nurb/"
TOPIC, PART = 15_000, 2_700  # letters of a topic, and of the page of a bought part
OF_A_TOPIC = {"electronics": 8_500, "electronics-parts": 5_700, "electronics-online": 6_000, "electronics-arduino": 9_000}
# The doctrine and the list of topics together, which every design reads. With the vocabulary, the build123d sheet and the first words,
# another 7,700 letters, that is a core of about 48,000. Whoever wants more there takes something out.
CORE = 40_300
DROPPED = "## Cards"  # guide.DROPPED: in the file, and no agent is told
SECTION = 1_500  # of the doctrine, when it isn't named here
OF_A_SECTION = {
    "The part contract": 3_600, "Printability": 1_800, "Fasteners": 5_200, "Polish pass": 3_500, "Kernel rules": 2_000, "Measurements": 4_600,
    "Cards": 3_000, "Variants": 2_000,
}


def sections(text):
    """{heading: letters} of the doctrine."""
    return {part.split("\n")[0].strip("# "): len(part) for part in re.split(r"(?m)^(?=##+ )", text) if part.startswith("##")}


def core(text):
    """The letters every design reads of this doctrine and of the line each topic has in the list."""
    told = "".join(part for part in re.split(r"(?m)^(?=## )", text) if not part.startswith(DROPPED))
    lines = 0
    for topic in (ROOT / GUIDE / "topics").glob("*.md"):
        head = dict(line.split(":", 1) for line in topic.read_text(encoding="utf-8").split("\n\n")[0].splitlines())
        lines += len(topic.stem) + len(head["functions"]) + len(head["covers"]) + 6
    return len(told) + lines


def too_long(file, text):
    """What is too long in this file, in sentences."""
    if file == f"{GUIDE}doctrine.md":
        rows = [(f'"{name}" in {file}', many, OF_A_SECTION.get(name, SECTION)) for name, many in sections(text).items()]
        rows.append((f"What every design reads, {file} with the list of topics,", core(text), CORE))
    elif match := re.fullmatch(rf"{GUIDE}topics/(parts/)?([\w-]+)\.md", file):
        rows = [(file, len(text), PART if match[1] else OF_A_TOPIC.get(match[2], TOPIC))]
    else:
        rows = []
    return [f"{what} has {many:,} letters and may have {most:,}. Say what is there twice only once, or move a fact to the page where it is used. What keeps somebody safe stays." for what, many, most in rows if many > most]


def main(files):
    said = [line for file in files if (ROOT / file).is_file() for line in too_long(file, (ROOT / file).read_text(encoding="utf-8"))]
    print("\n".join(said) or "The guide's texts that changed have room.")
    return bool(said)


if __name__ == "__main__":
    sys.exit(main(sys.stdin.read().split()))
