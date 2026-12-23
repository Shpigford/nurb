"""What the engine is busy with, said by the work itself so a page that waits can show it.

The build worker sets `listener` and passes each line on. Everywhere else nobody listens and
`say` does nothing. A listener may also raise, which is how work nobody asked for yet stops
between two pieces when somebody asks for something."""

listener = None


def say(doing, name=None, done=None, total=None):
    """`doing` is one of building, drawing, turning, checking and laying. `name` is the part
    it is about, and `done` of `total` counts this one, only when both are really known."""
    if listener is not None:
        listener({"doing": doing, "name": name, "done": done, "total": total})
