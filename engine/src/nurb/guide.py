"""The one document a model reads before it writes a part: doctrine, vocabulary, kernel.

Assembled at call time rather than cached, because the doctrine and the vocabulary are
the tool's own files and a stale copy would teach the wrong rules after an upgrade.
"""

import pathlib
import re

from . import __version__, systems

DOCTRINE = pathlib.Path(__file__).with_name("doctrine.md")

# A feature's how-to, read on demand so the core stays small enough to take in at once.
# Each file opens with a `functions:` line naming the helpers it documents, an optional
# `rules:` line naming the checks whose findings it answers, and a `covers:` line for
# the index, then a blank line and the text. Functions point an agent at a topic before
# it writes a part, and rules point it there when a build finds that problem, so a
# remedy is read when it is needed instead of riding in the core on every call.
TOPICS = pathlib.Path(__file__).with_name("topics")
# One bought part to a page, read by the name known() has for it: "electronics-parts/air", or several at once with commas.
PARTS = "electronics-parts"
# One of CircuitPython's drivers to a page, or the ones that some words can mean: "electronics-drivers/bme280".
DRIVERS = "electronics-drivers"
# Nobody is told of these while `systems.OPEN` is closed.
FOR_SYSTEMS = ("around-something",)

# Cards describe work this contract has no tool for, so they would read as instructions
# the model cannot follow. Assemblies stay: they are written with write_part_source.
DROPPED = ("Cards",)

PREAMBLE = (
    "The doctrine is binding. Call get_project before writing part source. "
    "When a new part has no sketch on the stage yet, and it is not something nurb refuses (see "
    "sketch_part), call sketch_part before you read on: the "
    "person looks at an empty stage until you do. "
    "For a real choice of construction, read_guide(topic=\"design-choices\") "
    "and use compare_designs before saving either."
)

# The one way a new thing starts without a sketch. Said only while nurb does electronics.
ELECTRONICS_FIRST = (
    "A new thing with a board, a motor, a sensor or lights in it starts another way: no sketch and no question first, but "
    "read_guide(topic=\"electronics-start\"), then show_things_needed, which puts on the stage what it takes, and then your answer. "
    "A board, sensor or motor they only name or show in a photo starts with read_guide(topic=\"electronics-new\")."
)

# Every line was measured against build123d 0.15.0, which is what nurb pins. A part
# file has no shell to read site-packages with, so the reference rides in the guide.
BUILD123D_SHEET = """# build123d reference

`from nurb import *` gives a part file the vocabulary above plus all of build123d in
algebra mode. Use only names listed here or above. Never assume a signature: a wrong
guess costs a build. Everything is millimetres, +Z is up, the bed is Z=0.

Runtime environment: parts build inside nurb's own Python worker with no package installer. On macOS a part can only read its own project's files, and it has no network, subprocesses or writes outside its temporary folder. For a file from anywhere else, ask the person to attach it to the chat, or use add_object or import_artwork, then read it by its project name. Windows and Linux have process isolation for crashes and timeouts, but part code still has the person's own filesystem and network permissions. Part code must only compute geometry and must not access the network, start programs or read unrelated files. Only `nurb` (build123d), `numpy`, `PIL` (Pillow), `trimesh`, and the Python standard library are available, plus the project's own shared modules. Never install or import external third-party packages (such as shapely or manifold3d) or rely on another Python environment or shell scripts: the part will fail to build in nurb and cannot be continued by another agent.

Solids (centred on the origin unless align says otherwise):
  Box(length, width, height, align=Align.CENTER)    length is X, width is Y, height is Z
  Cylinder(radius, height, align=Align.CENTER)      axis along Z
  Cone(bottom_radius, top_radius, height)           Sphere(radius)
  align=Align.MIN puts the shape's minimum corner at the origin. Per axis:
  Box(10, 20, 5, align=(Align.CENTER, Align.MIN, Align.MIN))

Sketches are 2D on Plane.XY and become solids by extruding:
  Rectangle(width, height)   Circle(radius)   Polygon(*pts, align=None)   pts are (x, y)
  make_face(Polyline((0, 0), (10, 0), (10, 5), (0, 0)))   a closed polyline as a face
  extrude(sketch, amount)          along the sketch plane's normal, +Z for Plane.XY
  extrude(sketch, amount, both=True)   revolve(sketch, axis=Axis.Y)   loft([a, b])
  Draw a side profile on another plane, then extrude across:
    Plane.YZ * Polygon(...)   local (x, y) land on world (Y, Z); extrude runs along +X
    Plane.XZ * Polygon(...)   local (x, y) land on world (X, Z); extrude runs along -Y
  Plane.XY.offset(d) shifts a plane along its normal by d.

Placing (transforms compose right to left: the one nearest the shape applies first):
  Pos(x, y, z) * shape                   translate
  Rot(x_deg, y_deg, z_deg) * shape       rotate about the world axes through the origin
  Pos(0, 0, 10) * Rot(0, 0, 45) * shape  rotate, then lift
  Box(10, 2, 1, rotation=(0, 0, 90)) rotates a primitive as it is made.

Booleans: a + b union, a - b cut, a & b intersect. A part must end as one solid:
  len(body.solids()) == 1. Overlap unions; touching at an edge is not joined.

Measuring and selecting (these are all methods with parentheses):
  bb = shape.bounding_box(); bb.min.Z, bb.max.X, bb.size.Y, bb.center().Z
  face.center(), face.area, face.normal_at(), edge.length, shape.volume
  shape.faces().filter_by(GeomType.PLANE).filter_by(Axis.Z)  flat faces facing Z (Axis alone takes curved ones too)
  shape.edges().filter_by(Axis.Z)    edges parallel to Z
  shape.faces().sort_by(Axis.Z)[-1]  the top face; [0] the bottom
  shape.edges().group_by(Axis.Z)[-1] the edges at the top
  .filter_by(lambda e: e.length > 5) any callable works
  new_edges(a, b, combined=a + b)    the edges a boolean created
  concave_edges(shape) returns a plain list: wrap it, ShapeList(concave_edges(shape)),
  before calling filter_by or sort_by on it.

Edges: fillet(edges, radius), chamfer(edges, size), polish(shape, edges, size).
Also available: split(shape, bisect_by=Plane.XY, keep=Keep.TOP), mirror(shape,
about=Plane.YZ), offset(shape, amount), Location, Vector, Axis.X/Y/Z, Hole,
CounterBoreHole, SlotCenterToCenter, RegularPolygon, Text.
"""


def condensed_doctrine():
    text = _now(DOCTRINE.read_text(encoding="utf-8")).strip()
    sections = []
    for section in _split_sections(text):
        if any(section.startswith(f"## {title}\n") for title in DROPPED):
            continue
        sections.append(section)
    return "".join(sections).strip()


def _split_sections(text):
    """The doctrine split before each `## ` heading, preamble first."""
    sections, current = [], []
    for line in text.splitlines(keepends=True):
        if line.startswith("## ") and current:
            sections.append("".join(current))
            current = []
        current.append(line)
    if current:
        sections.append("".join(current))
    return sections


def _now(text):
    """A page as nurb is today. A line that begins with [open] counts once boards may go online, and one with [closed] until then.
    [systems] and [no systems] are the same for `systems.OPEN`, and [play] is there only while nurb plays out jobs."""
    from . import going_online, systems, trying

    mine, other = zip(("[open]", "[closed]") if going_online.OPEN else ("[closed]", "[open]"), ("[systems]", "[no systems]") if systems.OPEN else ("[no systems]", "[systems]"))
    if trying.OPEN:
        text = text.replace("\n[play]", "\n")
    else:
        other = *other, "[play]"
    return "".join(line.removeprefix(mine[0]).removeprefix(mine[1]) for line in text.splitlines(keepends=True) if not line.startswith(other))


def _heads():
    """{slug: (header fields, body)} for every topic, in name order."""
    from . import board_arduino, going_online, own_board, systems, trying

    found = {}
    for path in sorted(TOPICS.glob("*.md")):
        if path.stem in ("systems", "own-system", "ways-to-hold", "from-parts") and not systems.OPEN:
            continue
        if path.stem == "playing-it-out" and not trying.OPEN:
            continue
        if path.stem == "electronics-online" and not going_online.OPEN:
            continue  # what nurb refuses isn't taught
        if path.stem == "electronics-arduino" and not board_arduino.OPEN or path.stem == "own-board" and not own_board.OPEN:
            continue
        head, _, body = _now(path.read_text(encoding="utf-8")).partition("\n\n")
        fields = {key: value.strip() for key, _, value in (line.partition(":") for line in head.splitlines())}
        found[path.stem] = (fields, body.strip())
    return found


def page(*slugs):
    """The text of these topics, for a tool that hands them over with its answer."""
    heads = _heads()
    return "\n\n".join(heads[slug][1] for slug in slugs if slug in heads)


def _names(field):
    return [n.strip() for n in field.split(",") if n.strip()]


def topics():
    """{slug: (functions, covers, body)} for every topic, in name order."""
    return {
        slug: (_names(fields["functions"]), fields["covers"], body)
        for slug, (fields, body) in _heads().items()
        if systems.OPEN or slug not in FOR_SYSTEMS
    }


def answers():
    """{rule: [slugs of the topics that answer its findings]}."""
    rules = {}
    for slug, (fields, _) in _heads().items():
        for rule in _names(fields.get("rules", "")):
            rules.setdefault(rule, []).append(slug)
    return rules


def for_findings(findings):
    """What to read about these findings: one line per topic, naming the rules it answers.

    `findings` are build findings as stored, dicts with a `rule`. Empty when no topic
    answers any of them, which is most builds.
    """
    claims = answers()
    wanted = {}
    for finding in findings:
        for slug in claims.get(finding.get("rule"), ()):
            wanted.setdefault(slug, []).append(finding["rule"])
    return [
        f'read_guide(topic="{slug}") for {" and ".join(dict.fromkeys(rules))}'
        for slug, rules in wanted.items()
    ]


def claimed():
    """{function name: [slugs of the topics that document it]}."""
    names = {}
    for slug, (functions, _, _) in topics().items():
        for name in functions:
            names.setdefault(name, []).append(slug)
    return names


def index():
    lines = [
        "# Topics",
        "",
        "Each feature's how-to is a topic. Before a part uses a feature below, or one of the words in brackets, read its topic with `read_guide(topic=\"<name>\")`: their rules and signatures are there, not here. When a build's `guides` names a topic for a finding, read it before you fix that finding.",
        "",
    ]
    lines += [f"- {slug}{' (' + ', '.join(functions) + ')' if functions else ''}: {covers}" for slug, (functions, covers, _) in topics().items()]
    return "\n".join(lines)


def parts():
    """{name: (what it is for, its page)} for every bought part nurb knows, in the order an agent chooses in."""
    from . import board_arduino, moving

    found = {}
    for path in (TOPICS / "parts").glob("*.md"):
        if path.stem in moving.PARTS and not moving.OPEN or path.stem in board_arduino.PARTS and not board_arduino.OPEN:
            continue
        head, _, body = _now(path.read_text(encoding="utf-8")).partition("\n\n")
        fields = {key: value.strip() for key, _, value in (line.partition(":") for line in head.splitlines())}
        found[path.stem] = (int(fields["place"]), fields["covers"], body.strip())
    return {name: (covers, body) for name, (_, covers, body) in sorted(found.items(), key=lambda one: one[1][0])}


def _parts_text(names):
    from . import known_parts, learned

    known = parts()
    # A cable or a charger is on the page of what it belongs to.
    on = lambda name: next((page for page, (_, body) in known.items() if f'known("{name}"' in body), name) if name in known_parts.KNOWN and name not in known else name  # noqa: E731
    wanted = list(dict.fromkeys(on(name.strip()) for name in names.split(",") if name.strip()))
    # Every board of the book has a page too, by its id or by what somebody calls it.
    boards = {name: page for name in wanted if name not in known and (page := known_parts.board_page(name))}
    # And what somebody looked up for this person comes first.
    for name in wanted:
        if name not in known and (mine := learned.find(name)):
            boards[name] = "\n\n".join(map(learned.page, mine[:2]))
    if not wanted or (lost := [name for name in wanted if name not in known and name not in boards]):
        raise LookupError(f"There is no page for {', '.join(lost) if wanted else 'that'}. The parts are: {', '.join(known)}. For one the person has, look it up: read_guide(topic=\"electronics-new\").")
    pages = []
    for name in wanted:
        if name in boards:
            pages.append(boards[name])
            continue
        body = known[name][1]
        sizes = [known_parts.measures(one) for one in dict.fromkeys(re.findall(r'known\("(\w+)"', body)) if one == name or one not in known]
        pages += [body, *filter(None, sizes)]
    return "\n\n".join([f"# nurb {__version__} guide: {PARTS}", *pages])


# Said with the first answer once these boards are open: what they can't do decides whether the wish fits.
ARDUINO = (
    "### They have an Arduino Uno or a Nano\n\nRead `read_guide(topic=\"electronics-arduino\")` before you answer: it starts with what these can't do. When the wish needs one of those things, say so in one sentence and name what would do it. "
    "Never design something smaller without a word. To buy, take a Pico."
)


def topic_text(slug):
    """One topic, with the signatures of the helpers it documents."""
    from . import api, board_arduino

    if slug.startswith(f"{PARTS}/"):
        return _parts_text(slug.partition("/")[2])
    if slug.startswith(f"{DRIVERS}/"):
        from . import board_drivers, board_finding, db

        try:
            return f"# nurb {__version__} guide: {DRIVERS}\n\n{board_drivers.page(slug.partition('/')[2], db.home() / 'board-files')}"
        except board_finding.Trouble as wrong:
            raise LookupError(wrong.plain) from None
    functions, _, body = topics()[slug]
    if slug == PARTS:
        body = body.replace("PAGES", "\n".join(f"- `{name}`: {covers}" for name, (covers, _) in parts().items()))
        from . import learned

        if mine := learned.index():
            body += f"\n\n**Looked up for this person before,** each with its page here too:\n\n{mine}"
    if slug == "electronics-start" and board_arduino.OPEN:
        body += f"\n\n{ARDUINO}"
    if slug == "grip-lids":
        from . import starters

        body += "\n\n```python\n" + starters.source("grip_lid") + "```"
    return "\n\n".join(
        [f"# nurb {__version__} guide: {slug}", body, "\n".join(api.topic_rows(functions)).strip("\n")]
    )


# ChatGPT's own program (Codex) cuts what a script prints at 10,000 tokens (40,000 letters), and its models keep only the beginning and the end of an
# answer they find long. So it gets the guide in parts that come whole, and each says first what it is.
PART = 33_000


def parts_of(text):
    """The guide in parts of at most PART letters, cut at its headings."""
    out = [""]
    for section in re.split(r"(?m)^(?=#{1,3} [A-Za-z])", text):
        if out[-1] and len(out[-1]) + len(section) > PART:
            out.append("")
        out[-1] += section
    return out


def part(number):
    """One of them, with what to do with it at both ends."""
    every = parts_of(text())
    if not 1 <= number <= len(every):
        raise LookupError(f"The guide has {len(every)} parts.")
    body, more = every[number - 1].strip(), number < len(every)
    then = f"call read_guide with part={number + 1} before you design" if more else "that is all of it"
    return (
        f"READ ALL OF THIS: part {number} of {len(every)} of nurb's guide, {len(body):,} letters. Each of its rules decides whether the design works, and nothing repeats them later. "
        f"Print it whole, text(all of it) in a script of its own, never its beginning and end or a search in it. It fits in one answer. Then {then}.\n\n{body}\n\n"
        f"End of part {number} of {len(every)}. If you printed less than all of it, print the rest now. Then {then}."
    )


def text():
    from . import api

    return "\n\n".join(
        [
            f"# nurb {__version__} guide",
            f"{PREAMBLE} {ELECTRONICS_FIRST}",
            condensed_doctrine(),
            index(),
            "# nurb vocabulary\n" + "\n".join(api.report()),
            BUILD123D_SHEET.strip(),
        ]
    )
