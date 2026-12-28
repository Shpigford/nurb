"""One local subscription per connected machine, owned by the serve loop."""

import asyncio
import contextlib
import time

from . import bambu, machines

OFFLINE = dict(state="not_reachable", percent=None, minutes_left=None, layer=None, file_name=None, job=None, error=None)
# The MCP dispatcher reads these immutable snapshots from its worker thread.
_latest = {}


def current(key):
    seen, status = _latest.get(key, (0, OFFLINE))
    return status if time.time() - seen < bambu.STALE else OFFLINE


class Readers:
    def __init__(self, deliver):
        self.deliver = deliver
        self.tasks = {}
        self.active = set()

    def update(self, key, status):
        previous = _latest.get(key)
        _latest[key] = time.time(), status
        if not previous or previous[1] != status:
            event = {"kind": "workshop", "id": key, "project_id": None, "status": status}
            state = status["state"]
            if state in ("printing", "paused"):
                self.active.add(key)
            elif state in ("idle", "finished", "failed") and key in self.active:
                # A reconnect may repeat the terminal report. Only a new job arms another alert.
                self.active.remove(key)
                if state != "idle":
                    with contextlib.suppress(OSError, ValueError):
                        if machine := machines.read().get(key):
                            event["print_alert"] = machine["name"]
            self.deliver(event)

    async def watch(self, key, config, stream=None):
        while True:
            try:
                async with contextlib.aclosing(stream or bambu.reports(config)) as reports:
                    while True:
                        async with asyncio.timeout(bambu.STALE):
                            status, _ = await anext(reports)
                        self.update(key, status)
            except (OSError, EOFError, ValueError, StopAsyncIteration, RecursionError):
                self.update(key, OFFLINE)
            stream = None
            await asyncio.sleep(10)

    def stop(self, key):
        if task := self.tasks.pop(key, None):
            task.cancel()
        self.active.discard(key)
        _latest.pop(key, None)

    def start(self, key, config, stream=None):
        self.stop(key)
        self.tasks[key] = asyncio.create_task(self.watch(key, config, stream))

    async def close(self):
        pending = list(self.tasks.values())
        for key in list(self.tasks):
            self.stop(key)
        await asyncio.gather(*pending, return_exceptions=True)
