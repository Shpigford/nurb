"""Why a part did not build, said to the person looking at it.

A run stores the whole traceback, because the agent that fixes the part needs it. The
person dragging a slider does not: the kernel says `gp_Dir2d() - input vector has zero
norm` and Python says `IndexError`, and neither tells them what to change. So the app
gets one plain sentence, and the traceback stays in the run for the agent to read.
"""

import re

UNKNOWN = "The shape can't be made this way. A size may be too big or too small for what sits next to it."
SILENT = "This did not build, and the part gave no reason."
MISTAKE = "There's a mistake in this part's design."
FAULT = "nurb hit a problem of its own and couldn't build this. Your design is saved."
HELD = "Another program is using this design's files, so nurb couldn't build it. Your design is saved. Ask nurb to build it again."
# For the agent, in the stored traceback, and how `said` knows whose fault it was.
OURS = (
    "This failed inside nurb, not in the part's code. Do not change the part to work around it: "
    "tell the person that nurb could not build it."
)

# What the kernel and build123d say, in words about the part. The first match wins.
_KNOWN = (
    (r"creating a chamfer", "A beveled edge doesn't fit. It needs a smaller bevel, or more room around it."),
    (r"creating a fillet", "A rounded edge doesn't fit. It needs a smaller radius, or more room around it."),
    (r"^width and height must be > 2\*radius", "A rounded corner is too big for the shape it's on. It needs a smaller radius, or more room."),
    (r"offset distance is zero", "A wall or offset is set to zero. It needs a size above zero."),
    (
        r"zero norm|zero length|U1 == U2|division by zero|^A line requires two different points",
        "Part of the shape shrank to nothing. A size may be zero, or too small for what sits next to it.",
    ),
    (
        r"^(?:offset|hollow) Error, an alternative kind|^Error applying thicken|^Unable to offset (?:Face|Shell) by|^Offsetting by \S+ collapsed",
        "A wall can't be made this thick here. It needs a thinner wall, or smoother corners.",
    ),
    (r"^2D offset failed|^Unexpected result type", "An outline can't be offset this far. It needs a smaller offset, or a flat outline."),
    (r"^\[Errno 1\] Operation not permitted|^\[Errno 13\] Permission denied: '(?:/|[A-Za-z]:)|^\[WinError 5\]|A part can only read files in its own project", "This part tried to open a file outside its project. Attach the file to the chat, so the part can use it."),
    (r"build exceeded the", "This took too long to build, so it was stopped."),
    (r"CAD engine stopped.*exit code -(?:9|15)\)", "Your computer stopped this build, maybe because it ran out of memory. Your design is saved. Ask nurb to build it again."),
    (r"CAD engine stopped.* in \w+\.fillet", "A rounded edge doesn't fit. It needs a smaller radius, or more room around it."),
    (r"CAD engine stopped.* in \w+\.chamfer", "A beveled edge doesn't fit. It needs a smaller bevel, or more room around it."),
    (r"CAD engine stopped", "The shape crashed the build."),
)

_EXCEPTION = re.compile(r"^([A-Za-z_][\w.]*)(?:: (.*))?$")
_KERNEL = re.compile(r"\b(?:OCP|nanocct|Standard_|StdFail|BRep|TopoDS|Geom|gp_)")
_FRAME = re.compile(r'^  File "([^"]+)"')


def said(error):
    """One sentence for the person, from a run's stored error."""
    text = (error or "").strip()
    if not text:
        return SILENT
    if OURS in text:
        return FAULT
    lines = text.splitlines()
    frames = [i for i, line in enumerate(lines) if _FRAME.match(line)]
    # Past the last frame, the source line and its carets are indented. The exception is
    # the first line after them that reads like one; a hint for the agent can sit between.
    tail = [line for line in lines[frames[-1] + 1 :] if line[:1].strip()] if frames else lines[:1]
    kind, message = next(((m[1], m[2] or "") for m in map(_EXCEPTION.match, tail) if m), ("", ""))
    if not frames and not re.search(r"(?:Error|Exception|Failure|Exit)$", kind):
        kind, message = "", lines[0]  # a refusal, which is already a sentence

    for pattern, sentence in _KNOWN:
        if re.search(pattern, message):
            return sentence
    if _KERNEL.search(f"{kind} {message}"):
        return UNKNOWN
    if not kind:
        return message
    # A part that raises ValueError says why in its own words, and so does nurb. The same
    # type out of Python itself ("math domain error") comes from a line that raises nothing.
    raised = not frames or any(line.strip().startswith("raise ") for line in lines[frames[-1] + 1 :])
    if raised and message and kind.rpartition(".")[2] in ("ValueError", "RuntimeError", "Rejected", "Lost"):
        return message
    return MISTAKE
