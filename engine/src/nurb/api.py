"""The vocabulary a part file gets, printed with signatures.

`from nurb import *` hands a part file the whole build123d namespace plus a handful of
names of nurb's own. The doctrine names those in prose and gives no signatures, so an
agent that wants to know what `concave_edges` returns goes and reads the installed
source to find out. In one recorded session that was ten of thirty-eight shell commands,
and reading source is the most expensive way for a model to answer a question it could
have been told in thirty lines.

Nurb's own names are derived, never listed: they are whatever `__init__` adds on top of
build123d, so this cannot drift from what a part file can actually call. The signatures
and the summaries come off the functions themselves for the same reason.
"""

import inspect
import re

# Named by the doctrine rather than by nurb. `new_edges` is the one build123d selector
# the doctrine mandates ("prefer new_edges over geometric selectors"), and a part file
# that follows that rule needs its argument order. The rest of build123d is its own
# documentation and does not belong here.
BORROWED = ("new_edges",)


def _summary(obj):
    """The first line of a docstring that says something.

    Skipping a first line that is only the function's own name, which is build123d's
    convention and would otherwise render `new_edges` as documented by the word
    "new_edges".
    """
    name = getattr(obj, "__name__", "")
    for line in (inspect.getdoc(obj) or "").splitlines():
        line = line.strip()
        if line and line != name:
            return line
    return ""


def _signature(obj):
    try:
        # A part file has every name star-imported, so `build123d.topology.one_d.Edge` reads as `Edge`.
        return re.sub(r"\b(?:[a-z_]\w*\.)+(?=[A-Za-z_])", "", f"{obj.__name__}{inspect.signature(obj)}")
    except (TypeError, ValueError):  # a C function, or anything without one
        return getattr(obj, "__name__", str(obj))


def _b3d_names(build123d):
    return set(getattr(build123d, "__all__", ()) or dir(build123d))


def own_names():
    """What `nurb` adds to build123d, in the order `__init__` declares it."""
    import build123d

    import nurb

    return [n for n in nurb.__all__ if n not in _b3d_names(build123d)]


def shadowed_names():
    """build123d names that `nurb` replaces with its own.

    Found by identity, not by a list, for the same reason `own_names` uses subtraction:
    wrapping one more of them should show up here without anyone remembering to say so.
    A part file calls these believing they are build123d's, so an agent reading `nurb
    api` is entitled to know which ones are not.
    """
    import build123d

    import nurb

    return sorted(
        n
        for n in _b3d_names(build123d)
        if hasattr(nurb, n) and getattr(nurb, n) is not getattr(build123d, n)
    )


# typing's own docstring describes type theory, not what a part file does with it.
SAID = {
    "FilamentColor": (
        "FilamentColor",
        'Annotate a filament parameter, `body_color: FilamentColor = "#e8704a"`, so another color is one edit.',
    ),
    "Font": (
        "Font",
        'Annotate a font parameter, `font: Font = "Standard"`, which takes every font `add_text` draws with: the ones nurb ships and the ones installed on this computer.',
    ),
    "Artwork": (
        "Artwork",
        'Annotate a parameter that names project artwork, `logo: Artwork = "logo"`, so another drawing is one edit.',
    ),
    "Layout": (
        "Layout",
        'Annotate a compartment layout, `layout: Layout = "AAB/CDB"`, so another split is one edit.',
    ),
    "Literal": (
        'Literal["raised", "flush"]',
        'Annotate a parameter with its options, `style: Literal["raised", "flush"] = "raised"`, and any other value is refused.',
    ),
    "Annotated": (
        "Annotated[float, Group(\"Size\")]",
        "Carries a Group or a description on a parameter, alongside a Literal or FilamentColor when it has one.",
    ),
    "Group": (
        'Group("Size")',
        'Say what a parameter belongs to, for whoever reads the part, `width: Annotated[float, Group("Size")] = 40.0`.',
    ),
    "sdf": (
        "sdf.sphere(r), sdf.union(a, b, blend=4), field.displace(sdf.noise(5), 0.5), field.mesh(detail=0.4)",
        "Organic shapes as distance fields: blobs blended together, stone and bark textures, wavy vases, gyroids.",
    ),
    "Main": (
        "Main",
        'Older parts mark a parameter with it. It changes nothing any more, so leave it out of new ones.',
    ),
}


def _row(nurb, name):
    from . import electronics  # its words come with an import of their own

    # build123d has a wire and a pad of its own, which a star import of nurb leaves out and getattr would find.
    own = getattr(electronics if name in electronics.__all__ else nurb, name)
    return SAID.get(name) or (_signature(own), _summary(own))


def topic_rows(names):
    """The signature rows for the names a topic documents, read with the topic itself."""
    import nurb

    return _section("  Its vocabulary:", [_row(nurb, n) for n in names])


def entries():
    """(signature, summary) rows for each of the three groups a part file should know."""
    import build123d

    import nurb

    own = [_row(nurb, n) for n in own_names()]
    shadowed = [
        (_signature(o), _summary(o)) for o in (getattr(nurb, n) for n in shadowed_names())
    ]
    borrowed = [
        (_signature(o), _summary(o))
        for o in (getattr(build123d, n, None) for n in BORROWED)
        if o is not None
    ]
    return own, shadowed, borrowed


def _section(title, rows):
    lines = ["", title, ""]
    for sig, summary in rows:
        lines.append(f"  {sig}")
        if summary:
            lines.append(f"    {summary}")
    return lines


def report():
    """The vocabulary. A name a topic documents is listed under that topic, whose read
    carries its signature, so the helper cannot be called without its rules."""
    from . import guide

    claimed = guide.claimed()
    own, shadowed, borrowed = entries()
    lines = ["  from nurb import *  gives a part file all of build123d, plus:", ""]
    for name, (sig, summary) in zip(own_names(), own):
        if name in claimed:
            continue
        lines.append(f"  {sig}")
        if summary:
            lines.append(f"    {summary}")
    if claimed:
        lines += ["", '  And these, each documented in a topic. Read it first, with read_guide(topic="<name>"):', ""]
        for slug, (functions, _, _) in guide.topics().items():
            if functions:
                lines.append(f"  {slug}: {', '.join(functions)}")
    if shadowed:
        lines += _section(
            "  And it replaces these build123d names with its own. Read the summary:", shadowed
        )
    if borrowed:
        lines += _section("  From build123d, because the doctrine mandates it:", borrowed)
    lines += [
        "",
        "  The design rules above are when to reach for these, and a build's inspect",
        "  measures the built part in the same units the rules report.",
    ]
    return lines
