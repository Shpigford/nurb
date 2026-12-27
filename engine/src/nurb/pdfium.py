"""PDFium, which draws and reads every page nurb makes, one thread at a time.

It isn't made for threads: two that use it at the same moment end the whole process, also with a document each. The serve
answers requests in threads, so a page and a picture asked for together took nurb down with them.
"""

import ctypes
import functools
import threading

_lock = threading.RLock()  # Python may close an old document in the middle of a call, in the same thread


def _alone(call):
    @functools.wraps(call, assigned=("__name__",))
    def alone(*args):
        with _lock:
            return call(*args)

    return alone


def one_at_a_time():
    """From here on every call into PDFium in this process waits for the one before. Everything in pypdfium2 looks its
    calls up in this one module, so nothing that uses it has to know."""
    import pypdfium2.raw as raw

    with _lock:
        for name, call in list(vars(raw).items()):
            if isinstance(call, ctypes._CFuncPtr):
                setattr(raw, name, _alone(call))
