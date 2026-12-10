"""Part registration. A part is a function; its defaults are its parameters."""

import inspect
import re
import typing
from dataclasses import dataclass, field

from .color import COLOR_TAG, HEX


@dataclass
class PartDef:
    fn: callable
    name: str
    params: dict
    accepts_draft: bool
    docs: dict
    choices: dict = field(default_factory=dict)
    colors: set = field(default_factory=set)
    artworks: set = field(default_factory=set)
    layouts: set = field(default_factory=set)
    fonts: set = field(default_factory=set)
    groups: dict = field(default_factory=dict)
    main: set = field(default_factory=set)


@dataclass(frozen=True)
class Group:
    """Puts a parameter under a heading in the panel: `Annotated[float, Group("Size")]`.

    Metadata on the keyword default rather than a list kept beside the signature, so
    adding a parameter cannot leave it out of a table nobody remembered to edit.
    """

    name: str


class _Main:
    def __repr__(self):
        return "Main"


# The parameters a person changes on almost every print: `Annotated[str, Main]`. They
# lead the panel, and the rest fold away under their groups or "More".
Main = _Main()


def declared(fn):
    """The parameters a function declares, and whether it takes `draft`.

    This is the one place the keyword-defaults-are-parameters convention is read
    off a signature. Parts and assemblies both register through it, so they cannot
    drift on what counts as a parameter.
    """
    params = {}
    accepts_draft = False
    for name, p in inspect.signature(fn).parameters.items():
        if name == "draft":
            accepts_draft = True
            continue
        params[name] = None if p.default is inspect.Parameter.empty else p.default
    return params, accepts_draft


def parameter_controls(fn, params):
    """Choice options, color controls, font pickers and artwork pickers declared by the signature.

    The annotation sits on the same keyword default, so a font or a style picker is
    still one declaration: `style: Literal["raised", "flush"] = "raised"`. A default
    outside its own options would show a picker with nothing selected, so that one
    stays an ordinary parameter rather than a choice that lies. A hex string needs
    the color annotation, since the same string can also be the words on a label. A
    `Font` parameter is a choice over every font nurb ships, so a part never lists them;
    its default may also name a font installed on this computer, which the picker adds,
    an `Artwork` parameter names a logo or drawing kept with the project, and a `Layout`
    parameter is a grid of compartments the panel draws to split and merge.
    """
    from .compartments import LAYOUT_TAG
    from .drawings import ARTWORK_TAG
    from .text import FONT_TAG, FONTS

    try:
        hints = typing.get_type_hints(fn, include_extras=True)
    except Exception:  # an annotation naming something the file never imported
        hints = getattr(fn, "__annotations__", {})
    choices = {}
    colors = set()
    fonts = set()
    artworks = set()
    layouts = set()
    for name, default in params.items():
        hint = hints.get(name)
        tags = ()
        if typing.get_origin(hint) is typing.Annotated:
            # Annotated nests flat, so `Annotated[FilamentColor, Group("Colors")]` arrives
            # as str with both tags, and the color is read off the tags, not identity.
            hint, *tags = typing.get_args(hint)
        if COLOR_TAG in tags and isinstance(default, str) and HEX.fullmatch(default):
            colors.add(name)
            continue
        if FONT_TAG in tags and isinstance(default, str):
            choices[name] = list(FONTS)
            fonts.add(name)
            continue
        if ARTWORK_TAG in tags and isinstance(default, str):
            artworks.add(name)
            continue
        if LAYOUT_TAG in tags and isinstance(default, str):
            layouts.add(name)
            continue
        if typing.get_origin(hint) is typing.Literal:
            options = list(typing.get_args(hint))
            if options and all(isinstance(o, str) for o in options) and default in options:
                choices[name] = options
    return choices, colors, fonts, artworks, layouts


def parameter_layout(fn, params):
    """Which heading each parameter sits under, and which ones lead the panel.

    Read off `Group` and `Main` in the same `Annotated` that carries a choice or a
    color, so the signature stays the one declaration. A part that tags nothing gets
    empty answers and the panel it always had.
    """
    try:
        hints = typing.get_type_hints(fn, include_extras=True)
    except Exception:
        hints = getattr(fn, "__annotations__", {})
    groups, main = {}, set()
    for name in params:
        hint = hints.get(name)
        if typing.get_origin(hint) is not typing.Annotated:
            continue
        for tag in typing.get_args(hint)[1:]:
            if isinstance(tag, Group):
                groups[name] = tag.name
            elif tag is Main:
                main.add(name)
    return groups, main


def param_docs(fn, params):
    """Per-parameter descriptions, read off `name: text` lines in the docstring.

    The docstring is where a function explains itself, so a slider's tooltip comes
    from the same place a reader would look rather than from a parallel declaration.
    Any line opening with a declared parameter's name and a colon counts, which is
    what a Google-style Args section already writes; a deeper-indented line continues
    the one above it, and a name the signature does not declare is ordinary prose.
    """
    docs = {}
    current, indent = None, 0
    for line in (inspect.getdoc(fn) or "").splitlines():
        m = re.match(r"(\s*)([A-Za-z_]\w*)\s*(?:\([^)]*\))?:\s+(\S.*)", line)
        if m and m.group(2) in params:
            current, indent = m.group(2), len(m.group(1))
            docs[current] = m.group(3).strip()
        elif current and line.strip() and len(line) - len(line.lstrip()) > indent:
            docs[current] += " " + line.strip()
        else:
            current = None
    return docs


class Rejected(Exception):
    """A part refusing a configuration, raised by `reject`.

    Its own type, subclassing nothing that gets caught by accident, so the server
    and the CLI can tell a designed refusal from a part that actually broke.
    """

    def __init__(self, message, param=None):
        super().__init__(message)
        self.param = param


def reject(message, param=None):
    """Refuse to build a configuration the part knows cannot work.

    For guards on parameter values: a holder whose hole is narrower than the tool
    it holds should refuse, not build. Say what is wrong and what value fixes it,
    and pass `param` naming the offending parameter so the viewer can mark its
    slider. A refusal is shown as a limit of the design, never as a failure.
    """
    raise Rejected(message, param)


def part(fn):
    """Mark a function as a part.

    The function's keyword defaults are the part's parameters. That's the whole
    convention -- one declaration feeds the CLI, the viewer sliders and the tests.

    An optional `draft` parameter is passed by the runtime, not the caller: when
    it's True the part should skip its polish pass (chamfers, fillets) so the
    live rebuild stays fast.
    """
    params, accepts_draft = declared(fn)
    choices, colors, fonts, artworks, layouts = parameter_controls(fn, params)
    groups, main = parameter_layout(fn, params)
    fn._nurb = PartDef(
        fn=fn,
        name=fn.__name__,
        params=params,
        accepts_draft=accepts_draft,
        docs=param_docs(fn, params),
        choices=choices,
        colors=colors,
        fonts=fonts,
        groups=groups,
        main=main,
        artworks=artworks,
        layouts=layouts,
    )
    return fn
