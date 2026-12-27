"""The card's AUTO block: what a build measures, written back next to the prose.

A card is the readable, months-later context for a part. Most of it is hand-authored,
and one fenced region is not: the facts that only come from actually building the thing.

Two rules make the block trustworthy. It is regenerated, never hand-edited, so it cannot
disagree with the geometry. And it carries no timestamp, so regenerating it on unchanged
geometry produces no diff, which is what makes a regeneration safe to run at any time and a
stale card visible in `git diff`.

It deliberately does not repeat the parameters. Keyword defaults are the parameters and
the part file is readable text, so copying them here would be the parallel `PARAMS` dict
the contract forbids, one level removed. The block holds what you cannot get by reading
the source.
"""

import pathlib
import re

from . import checks

# The block is found by MARK, not by the whole opening line. Matching the exact wording
# would mean that changing it once duplicates the block in every card already on disk,
# since the old opener would no longer be recognised as one.
MARK = "<!-- AUTO"
OPEN = f"{MARK}: regenerated on every build. Do not hand-edit. -->"
CLOSE = "<!-- /AUTO -->"

REQUIRED = ("## What it is", "## Design notes", "## Don't", "## Changelog")


def facts(shape, ctx=None, findings=None, variants=None):
    """The lines of an AUTO block, in reading order.

    Every line stays ASCII, which is what `checks.py` already does in its own messages.
    A card's hand-written prose is free to say mm² because a human wrote it once. A
    generated line cannot: written on a cp1252 machine, mm³ comes back as invalid UTF-8
    everywhere else, and then nothing can read the card at all.
    """
    ctx = ctx or checks.Context()
    box = shape.bounding_box()
    solids = len(shape.solids())
    size = (
        f"Size: {box.size.X:.2f} x {box.size.Y:.2f} x {box.size.Z:.2f} mm, "
        f"{shape.volume:.1f} mm3, {solids} solid{'s' if solids != 1 else ''}, "
        f"{len(shape.faces())} faces"
    )
    lines = [size]

    # Counted on what the sliver rule reads, so a card never reports glyph faces the
    # checks deliberately leave to the text rule.
    small = [f for f in checks.judged(shape, cosmetic=True).faces() if f.area < ctx.sliver_area]
    if small:
        lines.append(
            f"Slivers: {len(small)} under {ctx.sliver_area}mm2, "
            f"smallest {min(f.area for f in small):.3f}mm2, "
            f"{ctx.accepted.get('sliver', 0)} accepted"
        )

    reaching = checks.projection(shape, ctx)
    if reaching:
        reach, height, ratio = reaching
        lines.append(
            f"Projection: {reach:.1f}mm over a {height:.1f}mm back, "
            f"ratio {ratio:.2f} against a {ctx.projection_limit:.1f} limit"
        )

    lines.append(f"Checks: {_verdict(findings)}")

    # One line per variant, because a variant is a shipped configuration and a card that
    # only described the defaults would leave the other three quarters of a family
    # unrecorded. A variant that stops building shows up here as a diff.
    for name, built, its_ctx, its_findings in variants or []:
        box = built.bounding_box()
        solids = len(built.solids())
        small = [f for f in checks.judged(built, cosmetic=True).faces() if f.area < its_ctx.sliver_area]
        lines.append(
            f"Variant {name}: {box.size.X:.2f} x {box.size.Y:.2f} x {box.size.Z:.2f} mm, "
            f"{built.volume:.1f} mm3, {solids} solid{'s' if solids != 1 else ''}, "
            f"{len(built.faces())} faces, {len(small)} under {its_ctx.sliver_area}mm2, "
            f"{_verdict(its_findings)}"
        )
    return lines


def _verdict(findings):
    if findings is None:
        return "not run"
    if not findings:
        return "clean"
    counted = {}
    for f in findings:
        counted.setdefault(f.severity, []).append(f.rule)
    parts = [
        f"{len(rules)} {severity} ({', '.join(sorted(set(rules)))})"
        for severity, rules in sorted(counted.items())
    ]
    return f"{len(findings)} finding{'s' if len(findings) != 1 else ''}: " + ", ".join(parts)


def render(lines):
    return "\n".join([OPEN, *lines, CLOSE])


def graft(text, lines):
    """Put the block into a card, replacing any block already there.

    Inserted under the title when absent, so a hand-written card needs no placeholder.
    """
    block = render(lines)
    if MARK in text and CLOSE in text:
        head, rest = text.split(MARK, 1)
        return head + block + rest.split(CLOSE, 1)[1]
    body = text.lstrip("\n")
    if body.startswith("# "):
        title, _, rest = body.partition("\n")
        rest = rest.lstrip("\n")
        return f"{title}\n\n{block}\n\n{rest}" if rest else f"{title}\n\n{block}\n"
    return f"{block}\n\n{body}"


def thin(text):
    """Required sections that are missing or have nothing under them.

    `## Don't` is the one that matters and the one most likely to be left empty. It is
    the only place that records what was tried and rejected, and without it the next
    agent helpfully re-adds the chamfer that was deliberately retired.
    """
    out = []
    for heading in REQUIRED:
        if heading not in text:
            out.append(heading)
            continue
        after = text.split(heading, 1)[1]
        body = after.split("\n## ", 1)[0]
        if not body.strip():
            out.append(heading)
    return out


# --- what changed since the card was written ---------------------------------

# The Size line's own grammar, parsed back. It lives here rather than in a reader
# somewhere else because a format and the thing that reads it drift the moment they
# stop being visible to each other, and `facts` writes this line four lines up.
# Unanchored, and searched rather than matched, because a variant line opens with the
# variant's name and then says exactly the same thing. A variant is a shipped
# configuration, so a chamfer it quietly loses matters as much as one the defaults do.
SIZE = re.compile(
    r"(?P<x>[\d.]+) x (?P<y>[\d.]+) x (?P<z>[\d.]+) mm, "
    r"(?P<volume>[\d.]+) mm3, (?P<solids>\d+) solids?, (?P<faces>\d+) faces"
)


def recorded(part_path):
    """The AUTO block a card is carrying, as lines. None when it has no block yet."""
    card = pathlib.Path(part_path).with_suffix(".md")
    if not card.is_file():
        return None
    text = card.read_text(encoding="utf-8")
    if MARK not in text or CLOSE not in text:
        return None
    block = text.split(MARK, 1)[1].split(CLOSE, 1)[0]
    return [line for line in block.splitlines()[1:] if line.strip()]


def _keyed(lines):
    """Lines by their leading label, which is what makes two blocks comparable."""
    return {line.split(":", 1)[0]: line for line in lines if ":" in line}


def _moved(was, now):
    """A measured line's numbers, named, where they differ. Empty if it did not move."""
    before, after = SIZE.search(was), SIZE.search(now)
    if not before or not after:
        return None  # an older card, or a line this parser no longer recognises
    out = []
    for field in ("x", "y", "z", "volume", "faces", "solids"):
        a, b = float(before[field]), float(after[field])
        if abs(a - b) < 0.005:
            continue
        if field in ("faces", "solids"):
            out.append(f"{field}: {a:.0f} -> {b:.0f}")
        elif field == "volume":
            pct = f", {(b - a) / a * 100:+.1f}%" if a else ""
            out.append(f"volume: {a:.1f} -> {b:.1f} mm3{pct}")
        else:
            out.append(f"{field}: {a:.2f} -> {b:.2f} mm ({b - a:+.2f})")
    # Whatever the line carries past the measurements: a variant's sliver count, then
    # its verdict. Named fields alone would drop a variant that went red, and reporting
    # the tail whole would print the unchanged half of it on both sides of the arrow.
    for a, b in zip(_tail(was[before.end() :]), _tail(now[after.end() :])):
        if a == b:
            continue
        out.append(f"{a} -> {b}" if a and b else f"gained {b}" if b else f"lost {a}")
    return out


# The sliver clause, which is the only part of a tail that is not the verdict. The
# verdict carries commas of its own, so splitting on them would take it apart.
SLIVERS = re.compile(r"^(\d+ under [\d.]+mm2), ")


def _tail(rest):
    """What follows the measurements, as (slivers, verdict). Either can be empty."""
    rest = rest.strip(" ,")
    said = SLIVERS.match(rest)
    return (said[1], rest[said.end() :]) if said else ("", rest)


def compare(was, now):
    """What moved between two AUTO blocks, in reading order.

    The card is where a part's measurements were last written down, so it is already
    the baseline an edit should be read against: no second state file, nothing to
    remember to snapshot first, and a comparison that stays meaningful across a commit
    because the card is committed with the part.

    The face count is the line that earns this. Losing a chamfer to a parameter change
    is silent everywhere else, since the part still builds, still checks clean and still
    looks right from the angle you were watching, and the only trace is four faces that
    stopped existing.
    """
    old, new = _keyed(was), _keyed(now)
    out = []
    for label in dict.fromkeys([*old, *new]):
        before, after = old.get(label), new.get(label)
        if before == after:
            continue
        if before is None:
            out.append(f"gained {after}")
            continue
        if after is None:
            out.append(f"lost {before}")
            continue
        moved = _moved(before, after)
        if moved is None:
            out.append(f"{label}: {before.split(': ', 1)[-1]} -> {after.split(': ', 1)[-1]}")
        else:
            # The defaults answer as themselves; a variant says which one moved.
            where = "" if label == "Size" else f"{label.split(' ', 1)[-1]} "
            out.extend(f"{where}{line}" for line in moved)
    return out


def write(part_path, shape, ctx=None, findings=None, variants=None):
    """Regenerate a part's AUTO block. Returns (card_path, changed, thin_sections)."""
    card = pathlib.Path(part_path).with_suffix(".md")
    # Explicit utf-8 both ways. A card's prose says mm², so the locale default would read
    # it wrong on a machine that is not utf-8 and write back something nothing can read.
    was = card.read_text(encoding="utf-8") if card.is_file() else f"# {card.stem}\n"
    now = graft(was, facts(shape, ctx, findings, variants))
    if now != was:
        card.write_text(now, encoding="utf-8", newline="\n")
    return card, now != was, thin(now)


def with_material(text, material):
    """The card `text` with its settings block naming `material` for this part alone,
    or naming none when `material` is None, so the part prints in its project's."""
    return _with_setting(text, "printer", "material", f'"{material}"' if material else None)


def with_side(text, up):
    """The card `text` with its settings block saying which way is up when this part prints,
    or saying nothing when `up` is None, so it prints the way it was modeled."""
    return _with_setting(text, "part", "up", f"[{', '.join(f'{v:g}' for v in up)}]" if up else None)


def with_in_place(text, together):
    """The card `text` with its settings block saying whether the assembly prints in place."""
    return _with_setting(text, "part", "in_place", "true" if together else "false")


def _with_setting(text, home, name, value):
    """The card `text` with `name` set to `value`, already written as TOML, in the table
    `home`, and gone from every other table; None takes it out.

    Edited as lines rather than re-serialized, because the block is hand-written TOML
    with comments and a person's ordering, and tomllib only reads.
    """
    import tomllib

    opening = f"```{checks.CARD_SETTINGS}"
    if not text or opening not in text:
        if value is None:
            return text
        fence = f"{opening}\n[{home}]\n{name} = {value}\n```\n"
        return f"{text.rstrip()}\n\n{fence}" if text and text.strip() else fence
    head, rest = text.split(opening, 1)
    block, tail = rest.split("```", 1)
    out, table = [], None
    header = re.compile(r"^\[\s*([^\[\]]+?)\s*\]\s*(#.*)?$")
    for line in block.split("\n"):
        stripped = line.strip()
        if found := header.match(stripped):
            table = found.group(1)
        # `_apply` reads a setting from either table, so both lose it.
        elif table in ("printer", "part") and re.match(rf"{name}\s*=", stripped):
            continue
        out.append(line)
    if value is not None:
        at = next((i for i, line in enumerate(out) if (h := header.match(line.strip())) and h.group(1) == home), None)
        if at is not None:
            out.insert(at + 1, f"{name} = {value}")
        else:
            while out and not out[-1].strip():
                out.pop()
            out += ["", f"[{home}]", f"{name} = {value}", ""]
    block = "\n".join(out)
    try:
        tomllib.loads(block)
    except tomllib.TOMLDecodeError as exc:
        raise ValueError(f"the card's settings block is not valid TOML ({exc})") from None
    return f"{head}{opening}{block}```{tail}"
