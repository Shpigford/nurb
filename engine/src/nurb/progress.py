"""What the engine is busy with, said by the work itself so a page that waits can show it.

The build worker sets `listener` and passes each line on. Work in the serve process itself is
`heard` for as long as it runs, on its own thread. Everywhere else nobody listens and `say`
does nothing."""

import contextlib
import threading

listener = None
_here = threading.local()


@contextlib.contextmanager
def heard(tell):
    """Tells `tell` what this thread's work says, until it is over."""
    before = vars(_here).copy()
    _here.listener = tell
    try:
        yield
    finally:
        del _here.listener
        vars(_here).update(before)  # one piece of work can be part of another
        tell(None)


def say(doing, name=None, done=None, total=None):
    """`doing` is a step `progressWords` in the workbench's `progress.ts` has words for. `name` is the
    part it is about, and `done` of `total` counts this one, only when both are really known."""
    tell = getattr(_here, "listener", listener)
    if tell is not None:
        tell({"doing": doing, "name": name, "done": done, "total": total})
