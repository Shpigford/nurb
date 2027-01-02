"""The one process that owns the database, behind one port.

Everything else talks to it: an agent's tools arrive at `/mcp`, and a viewer fetches geometry from `/glb`. A file lock makes "one process" true rather than hoped for, and `serve.json` is how the others find the port and the token.

Every route rejects non-loopback Host headers so DNS rebinding cannot expose local state. The MCP endpoint also requires a bearer token to keep a page in the user's own browser from driving their tools.
"""

import asyncio
import base64
import concurrent.futures
import hashlib
import contextlib
import datetime
import faulthandler
import json
import math
import os
import pathlib
import re
import secrets
import signal
import socket
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import traceback
import urllib.parse
import uuid
from dataclasses import dataclass

from . import bambu, board_files, board_link, board_offer, board_online, board_orders, board_page, board_picture, board_story, callouts, chat_repair, photo_readings, printer_status, publication, requirements, revision_compare
from . import __version__, around, board_finding, circuit, cnc, consent, costs, crew, cutlist, cutter, db, edit, engine_run, failures, family, finished, first_set, fit_rooms, fit_tests, fit_versions, follow, found, found_photo, from_parts, goes_with, in_use, inches, inside, joining, labels, laser, learned, leather_files, library_story, machines, main_things, making, materialize, mcp_server, message_offer, needed, nest, next_steps, og, on_hand, ordered, others, own_board, owned, pages, part_names, pdfium, pick_joint, places, plate, print_compare, private_line, products, project_files, publish_desk, published, refit, reports, sandbox, saved_beds, saved_sizes, share, share_dependencies, shared, sheets, showing, sketch, spec, step_tools, sticks, sync, system_desk, system_on, system_routes, system_sending, system_start, systems, trials, trying, turntable, typed, units, variants, wholes, workshop
from .platform_support import HeldOpen, migrate_windows_home, patiently, take_lock, temporary_folder

STATE = "serve.json"
PRIVATE = {}  # what the app may ask for over `private_line`: {kind: (look, do)}
PRIVATE_NOW = {}  # and what it may have told or called off without the modal: {kind: do}
LOCK = "serve.lock"
CONNECT = "connect.json"

# Where the serve listens unless something else already holds the port.
DEFAULT_PORT = 7373

# What the download button can hand over.
EXPORTS = {
    "3mf": "model/3mf",
    "stl": "model/stl",
    "step": "application/step",
    "glb": "model/gltf-binary",
    "gif": "image/gif",
}

# The layer height a print estimate assumes. Named here rather than in the page, so
# what it says cannot drift from what was sliced. The material and the nozzle are the
# project's own, the same ones the 3MF download embeds.
LAYER = "0.20"

# The page itself: Vite writes it here from packages/workbench, and the wheel carries
# it. It is not in git, so a checkout that has never run npm has no page to serve.
WORKBENCH = pathlib.Path(__file__).parent / "workbench"
NO_BUNDLE = "the workbench is not built; run: npm install && npm run build --workspace packages/workbench"


# The desktop webview's origins: tauri://localhost on macOS and Linux, the HTTP(S)
# tauri.localhost origin on Windows, and the Vite dev server. Never "*": a page on
# the web must stay unable to read this.
DESKTOP_ORIGINS = ["tauri://localhost", "http://tauri.localhost", "https://tauri.localhost", "http://localhost:1420"]

# How long a connection nobody uses stays open, in seconds. The page has to be the one that hangs up:
# a click that lands as the engine closes a connection goes out on it and is lost, and WebKit never
# sends a POST twice. uvicorn's own 5 seconds made that "Load failed" in Make, about as long as it
# takes to look at a part and click. Everything that connects is on this computer, so what a program
# leaves behind closes when it ends.
IDLE_CONNECTION = 24 * 60 * 60

# The methods a page may send cross-origin without asking first.
READ_METHODS = {"GET", "HEAD", "OPTIONS"}


def _may_write(origin, host):
    """Whether a page at `origin` may drive a write to the serve reached as `host`."""
    if origin in DESKTOP_ORIGINS:
        return True
    where = urllib.parse.urlsplit(origin)
    # The workbench itself, open in a browser on the loopback port. Only that port: a
    # page on any other local port is another origin, like a dev server or a notebook.
    return (
        where.scheme == "http"
        and where.hostname in ("127.0.0.1", "localhost")
        and where.netloc.rpartition(":")[2] == host.rpartition(":")[2]
    )


def _named(filename):
    """The header that names a download. A header holds only Latin letters, so other names go beside a plain one."""
    try:
        filename.encode("latin-1")
        return f'attachment; filename="{filename}"'
    except UnicodeEncodeError:
        plain = " ".join(filename.encode("ascii", "ignore").decode().split())
        return f"attachment; filename=\"{plain}\"; filename*=UTF-8''{urllib.parse.quote(filename)}"


def _header(scope, wanted):
    return next(
        (value.decode("latin-1") for name, value in scope["headers"] if name == wanted),
        "",
    )


class SameOrigin:
    """Refuse a write, or a socket, opened by a page on some other origin.

    CORS gates reads, not writes: a simple POST of text/plain runs the handler and only
    the answer is withheld, so /api/import and /api/open would be any web page's to
    call. It gates no socket at all, so without this /ws would stream one user's
    projects to whatever tab is open. Requests with no Origin, like curl and the stdio
    proxy, come from no page.
    """

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "websocket":
            origin = _header(scope, b"origin")
            if origin and not _may_write(origin, _header(scope, b"host")):
                # Before accept, so uvicorn answers the handshake with 403.
                await send({"type": "websocket.close", "code": 1008})
                return
        if scope["type"] == "http" and scope["method"] not in READ_METHODS:
            origin = _header(scope, b"origin")
            if origin and not _may_write(origin, _header(scope, b"host")):
                said = b"this page may not change the workbench"
                await send(
                    {
                        "type": "http.response.start",
                        "status": 403,
                        "headers": [
                            (b"content-type", b"text/plain; charset=utf-8"),
                            (b"content-length", str(len(said)).encode()),
                        ],
                    }
                )
                await send({"type": "http.response.body", "body": said})
                return
        await self.app(scope, receive, send)


class HearsOut:
    """Take in the rest of a request before hanging up.

    A refusal is often sent before all of the request has arrived. Uvicorn then closes the connection when it wasn't
    to be kept, and closing one with something unread resets it: the caller reads "connection reset" and never the
    answer. On Windows two bytes at the wrong moment are enough. So the answer goes out at once, and its end waits.
    """

    PATIENT = 5  # seconds for a caller that never sends the rest

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        # One that asks before it sends (Expect) has nothing on its way.
        if scope["type"] != "http" or _header(scope, b"content-length") in ("", "0") and not _header(scope, b"transfer-encoding") or _header(scope, b"expect"):
            return await self.app(scope, receive, send)
        heard, asking = False, 0

        async def listen():
            nonlocal heard, asking
            asking += 1
            try:
                message = await receive()
            finally:
                asking -= 1
            heard = heard or message["type"] != "http.request" or not message.get("more_body", False)
            return message

        async def answer(message):
            if message["type"] != "http.response.body" or message.get("more_body", False) or heard or asking:
                return await send(message)
            import anyio

            await send({**message, "more_body": True})
            with anyio.move_on_after(self.PATIENT):
                while not heard:
                    await listen()
            await send({"type": "http.response.body", "body": b"", "more_body": False})

        await self.app(scope, listen, answer)


class AlreadyServing(Exception):
    """Another engine process holds the database. It answers at `url`."""

    def __init__(self, url):
        super().__init__(f"the nurb engine is already running at {url}")
        self.url = url


def state_file():
    return db.home() / STATE


def read_state():
    """What the running serve published, or None. A stale file outlives a crash, so a
    reader confirms with GET /health and the pid before believing it."""
    try:
        return json.loads(state_file().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _take_lock(home):
    return take_lock(home / LOCK)


# How long a second serve waits for the lock holder to either publish a live port or
# finish shutting down and release serve.lock. Matches the desktop supervisor's busy
# probe window so a slow cold start or final sync does not fail a racing startup.
LOCK_WAIT_TIMEOUT = 10.0


def _acquire_lock_or_url(home, timeout=LOCK_WAIT_TIMEOUT):
    """Take serve.lock, or wait until the holder publishes a live port or releases it.

    A starting serve can hold the lock for several seconds while opening the database
    and binding its port, and a stopping serve holds it through its final sync after
    closing its port. A dead predecessor's serve.json may still exist while its
    replacement starts, so only a live pid-matching health response is adopted.
    """
    fd = _take_lock(home)
    if fd is not None:
        return fd, None
    deadline = time.monotonic() + timeout
    while True:
        state = read_state()
        if state and state.get("url") and _state_alive(state):
            return None, state["url"]
        fd = _take_lock(home)
        if fd is not None:
            return fd, None
        if time.monotonic() >= deadline:
            raise SystemExit(
                f"  another process holds {home / LOCK} but published no port.\n"
                f"  Check {home / 'serve.log'}, or kill it and start again."
            )
        time.sleep(0.05)


def _state_alive(state, timeout=2.0):
    """Probe the loopback URL without honoring ambient proxy variables."""
    import urllib.request

    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(f"{state['url']}/health", timeout=timeout) as response:
            return response.status == 200 and json.load(response).get("pid") == state["pid"]
    except Exception:
        return False


def _listening(port):
    """A socket that has this port from now on, or None when somebody else has it."""
    held = socket.socket()
    if sys.platform != "win32":  # there it would take a port that another program listens on
        held.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        held.bind(("127.0.0.1", port))
        held.listen()  # Linux lets two bind the same port, and only one listen
        return held
    except OSError:
        held.close()
        return None


def _take_port(asked, remembered=None):
    """(port, its socket): the port asked for, else the one this home used last, else the next free one.

    A connect command a user pasted into an agent names a port, so moving after a
    restart breaks it. The remembered port is tried first and only walked past when
    something else holds it. The socket is kept, so that two serves that start in the
    same moment never have the same one.
    """
    if asked is not None:
        if (held := _listening(asked)) is None:
            raise SystemExit(f"  port {asked} is in use by another program")
        return asked, held
    for port in (*([remembered] if remembered else []), *range(DEFAULT_PORT, DEFAULT_PORT + 40)):
        if (held := _listening(port)) is not None:
            return port, held
    raise SystemExit(f"  no free port between {DEFAULT_PORT} and {DEFAULT_PORT + 39}")


def read_connect(home):
    """The token and port this home hands an agent, minted on the first serve.

    serve.json says where the live process is and dies with it. This outlives it, so
    a command copied into an agent yesterday still connects today. `kept` is false when
    another program would not let go of the file: then the token is for this run only,
    and the one in the file must not be written over.
    """
    kept = True
    try:
        saved = json.loads(patiently(lambda: (home / CONNECT).read_text(encoding="utf-8")))
    except HeldOpen:
        saved, kept = {}, False
    except (OSError, ValueError):
        saved = {}
    token = saved.get("token")
    port = saved.get("port")
    return {
        "token": token if isinstance(token, str) and token else secrets.token_urlsafe(24),
        "port": port if type(port) is int and 0 < port < 65536 else None,
        "kept": kept,
        "saved": saved,
    }


def _write_connect(home, token, port):
    """Only ever as a whole: a file cut short would lose the token every connected agent has."""
    try:
        _replace(home / CONNECT, {"token": token, "port": port})
    except HeldOpen:
        print(f"  another program has {CONNECT} open, so port {port} is not remembered", file=sys.stderr, flush=True)


def _publish(home, payload):
    try:
        _replace(home / STATE, payload)
    except HeldOpen:
        _write_over(home / STATE, payload, 10)  # the app waits to read it


def _withdraw(home):
    """Takes serve.json away, or empties it where another program has it open. One that stays as it was does no harm:
    whoever reads it asks the process it names before believing it."""
    try:
        patiently(lambda: (home / STATE).unlink(missing_ok=True))
    except HeldOpen:
        _write_over(home / STATE, {}, 0)


def _replace(file, payload):
    tmp = file.with_name(file.name + ".tmp")

    def swap():
        tmp.write_text(json.dumps(payload), encoding="utf-8", newline="\n")
        os.chmod(tmp, 0o600)  # it carries the token
        os.replace(tmp, file)

    patiently(swap)


def _write_over(file, payload, seconds):
    """What Windows still allows with most files that another program is reading."""
    try:
        patiently(lambda: file.write_text(json.dumps(payload), encoding="utf-8", newline="\n"), seconds)
    except HeldOpen as exc:
        print(f"  another program has {file.name} open: {exc}", file=sys.stderr, flush=True)


class _Bearer:
    """Guards one ASGI app with the token from serve.json."""

    def __init__(self, app, token):
        self.app = app
        self.token = token
        self.used = None

    def used_lately(self):
        """An AI holds no connection while it thinks, so a half hour counts as still using them."""
        return self.used is not None and time.monotonic() - self.used < 1800

    async def __call__(self, scope, receive, send):
        from starlette.responses import PlainTextResponse

        # Bytes on both sides: compare_digest refuses non-ASCII str, and a stranger's
        # header is not the thing that should crash the guard.
        header = dict(scope["headers"]).get(b"authorization", b"")
        offered = header[7:] if header[:7].lower() == b"bearer " else b""
        if not secrets.compare_digest(offered, self.token.encode()):
            await PlainTextResponse("bad token", status_code=401)(scope, receive, send)
            return
        self.used = time.monotonic()
        await self.app(scope, receive, send)


class _Agents:
    """The tools, for the agents that ask over HTTP. What they are served with takes as long to load as everything the first
    page needs of nurb's own, so it comes once the library is on screen, or with the first agent that asks."""

    def __init__(self, make):
        """`make` gives the MCP server."""
        import anyio

        self.make, self.app = make, None
        self.wanted, self.ready = anyio.Event(), anyio.Event()

    async def __call__(self, scope, receive, send):
        self.wanted.set()
        await self.ready.wait()
        await self.app(scope, receive, send)

    def _load(self):
        from mcp.server.streamable_http_manager import StreamableHTTPASGIApp, StreamableHTTPSessionManager
        from mcp.server.transport_security import TransportSecuritySettings

        manager = StreamableHTTPSessionManager(
            app=self.make(),
            stateless=True,
            json_response=True,
            security_settings=TransportSecuritySettings(
                enable_dns_rebinding_protection=True,
                allowed_hosts=["127.0.0.1:*", "localhost:*"],
                allowed_origins=["http://127.0.0.1:*", "http://localhost:*"],
            ),
        )
        self.app = StreamableHTTPASGIApp(manager)
        return manager

    @contextlib.asynccontextmanager
    async def serving(self):
        import anyio

        async def serve():
            with anyio.move_on_after(3):  # a serve that no page opens
                await self.wanted.wait()
            # Without run() every request answers "Task group is not initialized".
            async with (await anyio.to_thread.run_sync(self._load)).run():
                self.ready.set()
                await anyio.sleep_forever()

        async with anyio.create_task_group() as tasks:
            tasks.start_soon(serve)
            yield
            tasks.cancel_scope.cancel()


def _glb_url(project_id, name, run_id):
    return f"/glb/{project_id}/{name}.glb?run={run_id}"


def _render_url(project_id, name, run_id):
    return f"/render/{project_id}/{name}.png?run={run_id}"


def _thumbnail_url(project_id, name, run_id):
    return f"/thumbnail/{project_id}/{name}.png?run={run_id}&from=8"  # what `raster` draws changed: a page keeps a picture for a year by its address, and a phone by its name in phone/ops.rs


def _run_source(conn, project_id, name, run_id):
    """The source that run was built from, or the part's own when its checks are still going."""
    row = conn.execute("SELECT r.source FROM build_runs b JOIN part_revisions r ON r.id = b.revision_id WHERE b.id = ?", (run_id,)).fetchone()
    row = row or next((one for one in db.parts_of(conn, project_id) if one["name"] == name), None)
    return row["source"] if row else None


def _run_glb(conn, project_id, name, run_id):
    """The GLB of one successful run of this part, or None. A run whose checks are still
    going has one too."""
    early = engine_run.SHAPES.get(run_id)
    if early and (early["project_id"], early["name"]) == (project_id, name):
        return early["glb"]
    row = conn.execute(
        "SELECT build_runs.glb FROM build_runs"
        " JOIN part_revisions ON part_revisions.id = build_runs.revision_id"
        " JOIN parts ON parts.id = part_revisions.part_id"
        " WHERE build_runs.id = ? AND parts.project_id = ? AND parts.name = ? AND build_runs.status = 'ok'",
        (run_id, project_id, name),
    ).fetchone()
    return row["glb"] if row else None


def _early_shape(run_id):
    """A shape whose checks are still running, for the page to draw at once: everything it
    needs is here, so it reads nothing back. None once the run is over without a result."""
    early = engine_run.SHAPES.get(run_id)
    if early is None:
        return None
    return {
        **{key: early[key] for key in ("part_id", "revision_id", "started_at", "overrides", "stats")},
        "glb_url": _glb_url(early["project_id"], early["name"], run_id),
        "render_url": None,
        "thumbnail_url": None,
    }


def _elapsed(started, finished):
    if not started or not finished:
        return None
    started = datetime.datetime.fromisoformat(started)
    return (datetime.datetime.fromisoformat(finished) - started).total_seconds()


def _build_stats(stats):
    named = {
        "size_mm": stats.get("finished_bbox", stats.get("bbox")),
        "volume_mm3": stats.get("volume"),
        "build_s": (stats["ms"] / 1000) if stats.get("ms") is not None else None,
        "render_error": stats.get("render_error"),
        # The files a mesh part was cut from, so the page can say what it started as.
        "meshes": stats.get("meshes") or None,
    }
    return {key: value for key, value in named.items() if value is not None}


def _build_event(conn, run, project_id, part_name, summary):
    """One build as the transcript draws it, from the stored row."""
    from . import requirements

    findings = finished.unprinted(conn, conn.execute("SELECT part_id FROM part_revisions WHERE id = ?", (run["revision_id"],)).fetchone()["part_id"], json.loads(run["findings"]))
    stats = json.loads(run["stats"])
    # Transcript cards describe this historical run, never the current target.
    findings.extend(requirements.notices(stats.get("_request", {}).get("results", [])))
    ok = run["status"] == "ok"
    failed = any(finding.get("severity") == "fail" for finding in findings)
    elapsed = _elapsed(run["started_at"], run["finished_at"])
    return {
        "id": run["id"],
        "part_name": part_name,
        "status": ("failed" if failed else "passed") if ok else "error",
        "started_at": run["started_at"],
        "elapsed_s": elapsed,
        "revision": db.revision_ordinal(conn, run["revision_id"]),
        "steps": [
            {
                "id": run["id"],
                "verb": "build",
                "object": part_name,
                "status": "done" if ok else "failed",
                "started_at": run["started_at"],
                "elapsed_s": elapsed,
                "output": summary,
            }
        ],
        # The card lists findings; the face is geometry only the viewer uses.
        "findings": [{k: v for k, v in f.items() if k not in ("face", "pieces")} for f in findings],
        "stats": _build_stats(stats),
        "error": None if ok else failures.said(run["error"]),
        "glb_url": _glb_url(project_id, part_name, run["id"]) if ok else None,
        "render_url": _render_url(project_id, part_name, run["id"]) if ok else None,
    }


def _step_payload(conn, row, payload):
    tool = payload.get("tool") or ""
    summary = payload.get("summary")
    if tool == "create_project":
        project = db.get_project(conn, row["project_id"])
        verb, what = "create", (project["name"] if project else summary)
    elif tool == "write_part_source":
        verb, what = "write", (payload.get("part_name") or payload.get("subject") or summary)
    else:
        verb, *rest = tool.split("_")
        what = payload.get("subject") or summary or " ".join(rest)
    return {
        "type": "step",
        "step": {
            "id": row["id"],
            "verb": verb,
            "object": what,
            "status": payload.get("status") or "done",
            "started_at": row["created_at"],
            "elapsed_s": payload.get("elapsed_s") or 0,
            "output": summary,
            **({"asks": asks} if (asks := system_start.in_words(payload)) else {}),
        },
    }


def _message_payload(conn, row, payload):
    if payload.get("type") == "part_written":
        return {"type": "part_written", "part_id": payload["part_id"]}
    run_id = payload.get("run_id")
    if run_id:
        run = conn.execute(f"SELECT {db.RUN_SUMMARY} FROM build_runs WHERE id = ?", (run_id,)).fetchone()
        if run is not None:
            build = _build_event(
                conn, run, row["project_id"], payload.get("part_name"), payload.get("summary")
            )
            return {"type": "build", "build": build, **({"change": payload["change"]} if payload.get("change") else {})}
    if payload.get("change"):
        return {"type": "change", "change": payload["change"]}
    if payload.get("type") == "spec_pinned":
        plan = payload.get("spec")
        for dim in (plan or {}).get("dimensions", []):
            if key := dim.get("callout"):
                dim["drawing"] = callouts.find(conn, row["project_id"], key, preview=True)
        return {"type": "spec", "spec": plan}
    if payload.get("type") == "code_change":
        # Only the newest change can be taken back, because a later one builds on it.
        now = conn.execute("SELECT current_revision_id FROM parts WHERE id = ?", (payload["program_id"],)).fetchone()
        return {"type": "code_change", "project_id": row["project_id"], **{k: payload[k] for k in ("program_id", "revision", "was")}, "undo": bool(now) and now[0] == payload["revision"]}
    if payload.get("type") == follow.KIND or payload.get("shared_revisions") and payload.get("checked_parts") and not row["content"]:
        return follow.told(conn, row, payload)
    if payload.get("type") == from_parts.KIND:
        return from_parts.line(conn, row, payload)
    if payload.get("type") == "sizes":
        return {"type": "sizes", "part_id": payload["part_id"]}
    if payload.get("type") == "saved_size":
        return {key: payload.get(key) for key in ("type", "part_id", "name", "values", "size_mm")}
    if payload.get("type") == "designs":
        return {"type": "designs", "designs": payload["designs"], "part_name": payload.get("part_name")}
    if payload.get("type") == "found":
        return found.for_page(conn, row, payload)
    if payload.get("type") == "tools":
        return {key: payload.get(key) for key in ("type", "state", "offered", "printers", "tools")}
    if payload.get("type") == "ask":
        ask = payload["ask"]
        kept = ("name", "measure", "why", "unit", "guess_mm", "state", "value_mm")
        if ask.get("state") == "open" and ask.get("diagram"):
            kept += ("diagram",)
        card = {key: ask.get(key) for key in kept}
        # Cards are answered by id. Keep the station-specific measurement key
        # for the model and show the person a short label above the diagram.
        if ask.get("label"):
            card["name"] = ask["label"]
        return {"type": "ask", "ask": {**card, "told": bool(ask.get("told"))}}
    name = payload.get("measurement")
    if name:
        current = conn.execute(
            "SELECT * FROM measurements WHERE project_id = ? AND name = ?",
            (row["project_id"], name),
        ).fetchone()
        return {
            "type": "measurement",
            "measurement": {
                "name": name,
                "value_mm": float(current["value"]) if current else None,
                "how": current["how"] if current else None,
                "provisional": bool(current["provisional"]) if current else False,
                "previous_value_mm": payload.get("previous_value_mm"),
                "stale_parts": payload.get("stale_parts") or [],
            },
        }
    if not payload.get("tool"):
        # A plain turn from the chat column carries no card.
        return None
    return _step_payload(conn, row, payload)


def _shaped(conn, row, payload):
    """The card shape, naming the tool behind it so a live step can find its row."""
    shaped = _message_payload(conn, row, payload)
    if shaped is not None and payload.get("tool"):
        shaped["tool"] = payload["tool"]
    return shaped


def _start_part(conn, project, content, asked, chat_id=None):
    """A part is in the library from the first thing said about it, not from the
    agent's first write, which can be many minutes later or never. A folder's new
    part is asked for; a part's own container starts one when it has none. Returns
    whether it started one, and the name to file the turn under: a container's
    turns carry no part name, so only a folder's new part has one."""
    if project["folder"]:
        if not asked:
            return False, None
    elif conn.execute(
        "SELECT 1 FROM parts WHERE project_id = ? AND kind = 'part'", (project["id"],)
    ).fetchone():
        return False, None
    _, name = db.create_draft_part(conn, project["id"], db.draft_title(content), part_id=chat_id)
    return True, name if project["folder"] else None


def _by_app(row, payload):
    said = row["role"] == "assistant" and row["content"]
    return bool(said and payload.get("scoped") and not payload.get("agent") and not payload.get("tool"))


def _message(conn, row, number=None):
    """A stored message in the shape @nurb/ui renders. `number` is the one the chat shows
    beside it, from db.message_numbers."""
    payload = json.loads(row["payload"] or "{}") or {}
    return {
        "id": row["id"],
        "number": number,
        "role": row["role"],
        "content": row["content"],
        "sequence_number": row["sequence_number"],
        "created_at": row["created_at"],
        "part": row["part"],
        "project_chat": row["part"] is None and bool(payload.get("scoped")),
        "agent": payload.get("agent"),
        **({"model": payload["model"]} if payload.get("model") else {}),
        # The app has signed every agent's words since before a chat had a scope, so an
        # unsigned line in one is nurb's own, about settings saved in a panel.
        **({"by_app": True} if _by_app(row, payload) else {}),
        "files": payload.get("files") or [],
        "thumbnails": payload.get("thumbnails") or [],
        **({"photo_readings": payload["photo_readings"]} if payload.get("photo_readings") else {}),
        # Said in the library chat, and kept here because it is about this part.
        **({"from_library": payload["from_library"]} if payload.get("from_library") else {}),
        "payload": _shaped(conn, row, payload),
    }


class _Refused(Exception):
    """What the page gets instead of an answer: a status and a sentence."""

    def __init__(self, status, said, ask=None):
        super().__init__(said)
        self.status = status
        self.said = said
        self.ask = ask  # what the agent can be asked to do about it


class _Miswired(_Refused):
    """A check of the wiring fails, so there are no steps to follow."""


def _asked_size(request):
    """Twice the room a page has for a picture of the wiring, in pixels, or a size that suits a phone and a page."""
    asked = [request.query_params.get(k, "") for k in ("w", "h")]
    return [2 * min(max(int(v), 240), 2400) for v in asked] if all(v.isascii() and v.isdecimal() and len(v) < 6 for v in asked) else (1432, 1300)


LARGE_DESIGN = 12  # pieces, from which on somebody would notice that the engine does nothing else while it works out the steps


def _sharp(request, width, height):
    """How many times more pixels each way than `width` by `height` a picture needs for the room it has on somebody's screen,
    in half steps, so that windows of nearly one size share a picture. A page that doesn't say gets the plain size."""
    room = request.query_params.get("room", "").split("x")
    if len(room) != 2 or not all(v.isascii() and v.isdecimal() and len(v) < 6 for v in room):
        return 1
    return min(max(math.ceil(2 * min(int(room[0]) / width, int(room[1]) / height)) / 2, 1), SHARPEST)


@dataclass
class _Bed:
    """A part's Print view: what `engine_run.print_geometry` laid out, and what it was laid
    out from. With plates of their own for a color or a nozzle it is also what `slice_part` prices."""

    key: str
    version: str
    made: dict
    identity: tuple
    meta: dict
    price: dict | None = None

    def finer_on(self):
        """The nozzle small letters have plates of their own for, or None."""
        finer = self.made.get("finer")
        return finer["nozzle"] if finer and finer["on"] else None

    def asked(self, nozzle=None):
        """What `engine_run.print_geometry` was asked for this bed, and for everything one nozzle prints."""
        return {"by_color": self.meta["by_color"], "finer": self.meta["finer"], "beside": self.meta["beside"], "nozzle": nozzle if self.by_nozzle() else None}

    def by_nozzle(self):
        """One file for each nozzle, however many plates that is, which the slicer lays out."""
        return bool(self.finer_on()) and not self.meta["by_color"]

    def files(self):
        """[(the plate's number, or None for all of a nozzle's, the nozzle)] for each file it comes to."""
        nozzles = [p.get("nozzle") for p in self.made["plates"]]
        return [(None, n) for n in dict.fromkeys(nozzles)] if self.by_nozzle() else list(enumerate(nozzles))

    def plates(self):
        return [(file, 1) for file in self.files()]


def _slicing_job(profile, wanted, preferred, material, nozzle, own_process=None, own_filament=None, *, finer=False):
    """How to slice for one printer with one nozzle: {job, settings, multicolor, layer, slicer}. `finer`
    is a nozzle that printer does not usually have on, so the person's own print preset is not for it.
    Raises `slicing.Unavailable`."""
    from . import checks, slicing

    # A Prusa slices in PrusaSlicer when it is here, the same slicer it opens in,
    # because Prusa's own profiles are the ones its owner prints with.
    preset = checks.profiles().get(profile, {}).get("prusaslicer")
    # A saved preset lives in Bambu Studio or OrcaSlicer, so naming one slices there.
    prusa = (slicing.prusaslicer(preferred=preferred) if preferred else slicing.prusaslicer()) if preset and not (own_process or own_filament) else None
    if prusa:
        preset = slicing.prusa_nozzle(preset, nozzle)
        presets = slicing.prusa_presets(prusa, preset, LAYER, material)

        def job(model, gcode, _colors, tuned, arrange):
            return slicing.prusa_run(model, gcode, prusa, presets, settings=tuned, arrange=arrange)

        return {"job": job, "multicolor": False, "layer": presets[1][1].get("layer_height"), "slicer": "PrusaSlicer",
                "settings": f"{profile} {nozzle} nozzle / {presets[1][0]} / {presets[2][0]}"}
    exe = slicing.app(printer=wanted, nozzle=nozzle, preferred=preferred) if preferred else slicing.app(printer=wanted, nozzle=nozzle)
    if exe is None:
        raise slicing.Unavailable(
            f"PrusaSlicer only slices Prusa printers here. Print time for {wanted} "
            "comes out of OrcaSlicer or Bambu Studio, both free."
        )
    bundle = slicing.vendors(exe)
    if bundle is None:
        # The app is here and its own profiles are not: a broken install.
        raise slicing.Unavailable(f"found {slicing.label(exe)} but not its profile bundle")
    machine = slicing.machine(bundle, wanted, nozzle)
    process, filament = slicing.profiles_for(machine, LAYER, material)
    process = slicing.own_preset(exe, "process", own_process, machine) or process
    if finer:
        filament = slicing.finer_filament(exe, own_filament, machine) if own_filament else filament
    else:
        filament = slicing.own_preset(exe, "filament", own_filament, machine) or filament

    def job(model, gcode, colors, tuned, arrange):
        return slicing.run(model, gcode, machine, process, filament, exe, settings=tuned, colors=colors, arrange=arrange)

    # A saved preset's name need not say its layer height, so the row reads
    # it from the settings, never out of a name the person wrote.
    layer = slicing.layer_height(process)
    named = f"{process.stem} ({layer}mm)" if own_process and layer else process.stem
    return {"job": job, "multicolor": True, "layer": layer, "slicer": slicing.label(exe),
            "settings": f"{profile} {nozzle} nozzle / {named} / {filament.stem} / {slicing.PLATE}"}


def _part_row(conn, part_id):
    row = conn.execute(
        "SELECT * FROM parts WHERE id = ? AND kind = 'part'", (part_id,)
    ).fetchone()
    if row is None:
        raise _Refused(404, "no such part")
    return row


# A kept mesh is rewritten into the build folder on every build, so this bounds that
# copy as well as the database. Model-site downloads are a few megabytes; a scan with
# millions of triangles can be measured but is not something a part should rebuild.
MESH_KEEP_LIMIT = 100 * 2**20
SHARPEST = 3  # times the plain size of a step's picture, enough for a window as large as a 6K screen


def _mesh_slot(conn, project_id, name, data):
    """(path, needs writing) for a mesh kept with a project, or None when it cannot be.

    The same file attached twice is kept once. A different file with a name already
    taken gets the next free one, because a part already built from the first must not
    change under the user when they attach a second. Taken means taken in any case:
    the build folder is on a case-insensitive disk, where holster.stl and Holster.stl
    are one file and the second would overwrite the first.
    """
    if db.get_project(conn, project_id) is None:
        return None
    plain = "".join(c if c.isascii() and (c.isalnum() or c in ".-_") else "-" for c in name).strip(".") or "mesh"
    stem, dot, suffix = plain.rpartition(".")
    stem, suffix = (stem, f".{suffix.lower()}") if dot and stem else (plain, "")
    for n in range(1, 1000):
        candidate = f"meshes/{stem}{'' if n == 1 else f'-{n}'}{suffix}"
        row = conn.execute(
            "SELECT path, content FROM project_files WHERE project_id = ? AND lower(path) = lower(?)",
            (project_id, candidate),
        ).fetchone()
        if row is None:
            return candidate, True
        if row["content"] == data:
            return row["path"], False
    return None


def _keep_mesh(project_id, name, data):
    """Keep an attached mesh on a connection of its own; None when that did not work.

    One transaction from choosing the name to writing it, so two attachments of one
    name at once cannot both choose it. Any failure, a busy store or a project deleted
    meanwhile, means the file is described without being kept, never a failed message.
    """
    conn = db.connect()
    try:
        with db.transaction(conn):
            slot = _mesh_slot(conn, project_id, name, data)
            if slot and slot[1]:
                db.add_project_file(conn, project_id, slot[0], data)
        return slot
    except Exception as exc:
        print(f"[mesh] not kept: {type(exc).__name__}: {exc}", flush=True)
        return None
    finally:
        conn.close()


def _forget_mesh(project_id, path):
    conn = db.connect()
    try:
        with db.transaction(conn):
            conn.execute("DELETE FROM project_files WHERE project_id = ? AND path = ?", (project_id, path))
    finally:
        conn.close()


def _printers():
    """The machines standing in the workshop, the default first."""
    from . import checks, workshop

    # A hand-written key that no shipped profile matches has no bed, and a printer
    # without a bed is a row the page cannot draw or check against.
    have = checks.profiles()
    return [name for name in workshop.workshop_printers() if name in have]


def _printer(printer_toml):
    """The machine this project prints on, as the page draws it.

    A project that never named one prints on the workshop default, which is what
    the rules and the slicer already resolve to, so the header must say the same.
    """
    from . import checks

    shown = mcp_server._printer_summary(printer_toml)
    name = shown["profile"]
    if not name:
        return None
    from . import slicing

    block = checks.profiles().get(name, {})
    # The sizes this machine has presets for in the slicer that is here, and always the
    # one already chosen, so an imported odd size still reads true in the picker.
    have = slicing.nozzle_sizes(block.get("slicer"), block.get("prusaslicer"))
    nozzles = [n for n in checks.NOZZLES if have is None or n in have or n == shown["nozzle"]]
    if shown["nozzle"] not in nozzles:
        nozzles.append(shown["nozzle"])
    return {
        "name": name,
        "id": shown.get("machine_id"),
        "label": shown.get("name", block.get("label", name)),
        "nozzle_override": bool(mcp_server.printer_block(printer_toml).get("nozzle")),
        "bed": block.get("bed"),
        "material": shown["material"],
        "nozzle": shown["nozzle"],
        "materials": sorted(checks.SHRINK),
        "nozzles": nozzles,
        "process": shown["process"],
        "filament": shown["filament"],
        **_own_presets(block.get("slicer"), shown["nozzle"]),
    }


def _own_presets(slicer, nozzle, preferred=None):
    """The presets the person saved in their slicer that fit this machine and nozzle,
    as the picker offers them. Empty lists when there are none, or no slicer knows the
    machine, and the picker then shows nothing for them."""
    from . import slicing

    try:
        options = {"preferred": preferred} if preferred else {}
        exe = slicing.app(printer=slicer, nozzle=nozzle, **options) if slicer else None
        bundle = slicing.vendors(exe) if exe else None
        machine = slicing.machine(bundle, slicer, nozzle) if bundle else None
    except slicing.Unavailable:
        machine = None
    if machine is None:
        return {"processes": [], "filaments": [], "available": False}
    return {
        "available": True,
        "processes": sorted(slicing.user_presets(exe, "process", machine)),
        "filaments": sorted(slicing.user_presets(exe, "filament", machine)),
    }



def _catalogue_entry(name, block):
    return {
        "name": name,
        "label": block.get("label") or name,
        "brand": block.get("brand") or "",
        "bed": block.get("bed"),
    }


def _opener(printer, slicers=None, have=None):
    """The slicer app a part for this nurb printer opens in, or None."""
    from . import checks, slicing

    block = checks.profiles().get(printer or "", {})
    preferred = block.get("slicer_app") or None
    if have is None:
        have = slicing.installed()
    found = slicing.opener(block.get("slicer"), block.get("brand"), preferred=preferred, have=have)
    if not found:
        return None
    name, path = found
    if slicers is None:
        slicers = slicing.slicers_info(have)
    slicer_map = {s["name"]: s for s in slicers}
    info = slicer_map.get(name)
    out = {"name": name, "path": _slicer_path(path)}
    if info:
        out["label"] = info["label"]
        if info.get("custom"):
            out["custom"] = True
    else:
        out["label"] = slicing.DISPLAY_NAMES.get(name, name)
    return out


def _slicer_path(found):
    """A slicer as one string: a path, or a Flatpak's command line."""
    return " ".join(found) if isinstance(found, tuple) else str(found)


def _workshop(printer=None):
    """Everything the printer panel draws: what is here, what could be, what slices.

    `opener` answers for `printer`, the machine the part on screen prints on, or the
    default when the page names none, because which slicer a file opens in follows it.
    """
    from . import checks, slicing

    shipped = checks.shipped_profiles()
    overrides = checks.user_printers()
    have = checks.profiles()
    mine = machines.listed(have)
    profiles = {}
    connections = workshop.connections()
    for entry in mine:
        name = entry["profile"]
        block = have[name]
        if entry["id"] in connections:
            entry["status"] = printer_status.current(entry["id"])
        elif block.get("brand") == "Bambu Lab":
            entry["status"] = None
        entry["label"] = block.get("label", name)
        entry["brand"] = block.get("brand", "")
        entry["nozzles"] = checks.NOZZLES
        entry["custom"] = name not in shipped
        entry["customized"] = name in shipped and name in overrides
        if name in shipped:
            entry["default_bed"] = shipped[name].get("bed")
        entry["slicer"] = block.get("slicer") or None
        entry["slicer_app"] = block.get("slicer_app") or None
        # Released desktops send name back as a profile key, including on DELETE.
        profiles.setdefault(name, {**entry, "name": name})
    opener = next((m["profile"] for m in mine if m["id"] == printer or not printer), printer)
    installed = slicing.installed()
    slicers = slicing.slicers_info(installed)
    return {
        "printers": list(profiles.values()),
        "machines": mine,
        "printer_discovery": True,
        # Shipped profiles in file order, grouped by brand, because the picker reads that way.
        "catalogue": [_catalogue_entry(name, block) for name, block in shipped.items()],
        "slicers": slicers,
        "opener": _opener(opener, slicers, installed),
    }


def _params_of(conn, part):
    return db.params_of(conn, part["id"])


def _values(conn, part, values):
    """The page's slider values, typed the way the part's signature declares them."""
    if values in (None, {}):
        return {}
    rows = _params_of(conn, part)
    if not rows:
        raise _Refused(400, f"build {part['name']} once before changing it")
    try:
        return edit.typed_values(rows, values, part["name"])
    except ValueError as exc:
        raise _Refused(400, str(exc)) from None


def _undo(run, shown):
    """The slider moves that broke a build, and the values that undo them. None when the
    revision changed too, or nothing moved: putting a slider back would not fix those."""
    if shown is None or run["status"] == "ok" or run["revision_id"] != shown["revision_id"]:
        return None
    defaults = {p["name"]: p.get("default") for p in json.loads(shown["params"])}
    good, bad = json.loads(shown["overrides"]), json.loads(run["overrides"])
    before, after = defaults | good, defaults | bad
    changed = [{"name": k, "from": before[k], "to": v} for k, v in after.items() if k in before and before[k] != v]
    return {"values": good, "changed": changed} if changed else None


def _run_row(conn, run_id):
    return conn.execute("SELECT * FROM build_runs WHERE id = ?", (run_id,)).fetchone()


def _run_for(conn, part, values):
    """The newest run of the part as it stands now, built at exactly these values.

    The revision has to match too. An older revision's geometry is what the viewer
    keeps on screen and marks stale, but a file to print or a load case about it would
    be an answer about source the user has already replaced.
    """
    run = db.latest_ok_run(conn, part["id"])
    if (
        run is not None
        and run["revision_id"] == part["current_revision_id"]
        and json.loads(run["overrides"]) == values
    ):
        return run
    run_id, _ = engine_run.run_build(conn, part["id"], overrides=values or None)
    return _run_row(conn, run_id)


def _result(run, column):
    value = run[column]
    return json.loads(value) if value else None


def _shown(conn, part, run):
    """The run whose geometry is on screen: this one, or the last that built."""
    if run is None:
        return None
    return run if run["status"] == "ok" else db.latest_ok_run(conn, part["id"])


def _wrong_wires(conn, part, record):
    """What is wrong with the wires for the person. A piece of a bigger design gets its power there."""
    found = circuit.problems(record)
    if any(f["rule"] in circuit.FROM_THE_WHOLE for f in found) and circuit.is_piece(conn, part):
        return [f for f in found if f["rule"] not in circuit.FROM_THE_WHOLE]
    return found


def _page_stats(conn, part, stats):
    """A build's stats as the page reads them, with its electronics checked against the project's programs as they are now."""
    wired = circuit.of_part(conn, part, stats)
    check = (wired or {}).get("check_first") if stats.get("making") else None
    tools = [{"how": "bought", "name": name, "count": 1} for name in (wired or {}).get("tools", ())] if stats.get("making") else []
    if wired:  # each screw with what turns it, as the steps say it
        spelled = lambda rows: [{**row, "name": step_tools.spelled(row["name"])} for row in rows]  # noqa: E731
        stats = {**stats, **({"making": {**stats["making"], "rows": spelled(stats["making"]["rows"])}} if stats.get("making") else {}), **({"hardware": spelled(stats["hardware"])} if stats.get("hardware") else {})}
    rows = [*stats["making"]["rows"], *tools] if stats.get("making") else []
    first = rows and needed.last_shown(conn, part["project_id"])
    if first:
        rows = needed.theirs(first, rows)
    if wired:
        rows, looking = costs.of_rows(rows, first, lambda: db.changed("project", part["project_id"], part["project_id"]))
    return {**{k: v for k, v in stats.items() if not k.startswith("_")}, **({"circuit": wired} if wired else {}),
            **({"making": {**stats["making"], "rows": rows, **({"check": check} if check else {}), **({"looking": True} if wired and looking else {})}} if rows and (wired or first) else {}),
            # Sewn or folded by hand: it has steps and no film (`instructions.assembly_plan`, `whole`).
            **({"no_film": True} if making.by_hand(stats) else {}),
            # Whether there is something to see in its case.
            **({"inside": True} if wired and any("front" in d for d in stats["_circuit"]["devices"].values()) else {})}


def _drawn(run):
    """The run whose picture this one has. Looked at again by a newer nurb, a design most often looks the same, and a page
    that already shows it has nothing to load."""
    return json.loads(run["stats"]).get("_drawn_as", run["id"]) if '"_drawn_as"' in run["stats"] else run["id"]


def _part_build(conn, project_id, part, run):
    from . import requirements

    if run is None:
        return None
    findings = finished.unprinted(conn, part["id"], json.loads(run["findings"]))
    ok = run["status"] == "ok"
    shown = _shown(conn, part, run)
    stats = json.loads(run["stats"])
    if not ok and shown is not None and (was := json.loads(shown["stats"]).get("assembles")) is not None:
        stats["assembles"] = was  # what is on screen can still be put together
    if not ok and shown is not None and (ways := json.loads(shown["stats"]).get("making")):
        stats["making"] = ways
    if not ok and shown is not None and (wires := json.loads(shown["stats"]).get("_circuit")):
        stats["_circuit"] = wires
    results = requirements.current(conn, part, run, stats)
    undo = _undo(run, shown)
    return {
        "id": run["id"],
        "status": run["status"],
        "passed": ok and not any(f.get("severity") == "fail" for f in findings),
        "started_at": run["started_at"],
        "finished_at": run["finished_at"],
        "error": None if ok else failures.said(run["error"]),
        # With the size of the shape on screen, which is where those values stand.
        "undo": undo and {**undo, "bbox": (was := json.loads(shown["stats"])).get("drawn_bbox") or was.get("bbox")},
        # With the face: the viewer glows the guilty triangles from it.
        # A wrong wire is one too: found before anybody buys a part, and it keeps nobody from printing.
        "findings": [*findings, *requirements.notices(results), *(_wrong_wires(conn, part, stats["_circuit"]) if ok and stats.get("_circuit") else [])],
        **({"requirements": results} if results else {}),
        "stats": _page_stats(conn, part, stats),
        # Measured from the geometry on screen, so it dies with it: a new good build
        # starts without it rather than carrying the last shape's numbers.
        "slice": _result(shown, "slice") if shown else None,
        # A failed build keeps the last good geometry on screen, the way v1 dimmed the
        # mesh in place; the URLs point at that run while the status says why.
        "glb_url": _glb_url(project_id, part["name"], _drawn(shown)) if shown else None,
        **({"motion": stats["_motion"]} if ok and stats.get("_motion") else {}),
        **({"played": played} if ok and not json.loads(run["overrides"] or "{}") and (played := trying.watched(conn, part)) else {}),
        "label_features": ok and bool(stats.get("_features")),
        "render_url": _render_url(project_id, part["name"], _drawn(shown)) if shown else None,
        "thumbnail_url": _thumbnail_url(project_id, part["name"], _drawn(shown)) if shown else None,
        "shown_revision": db.revision_ordinal(conn, shown["revision_id"]) if shown else None,
        "stale": run["revision_id"] != part["current_revision_id"]
        or (shown is not None and shown["id"] != run["id"]),
    }


def _revision_entry(project_id, part, row):
    """One row of the history list. Light: no source, no geometry, only what picks it."""
    return {
        "id": row["id"],
        "revision": row["ordinal"],
        "created_at": row["created_at"],
        "note": row["note"],
        # What to call it, and what to call the message's whole group of edits.
        "change": row["change"],
        "group_change": row["group_change"],
        "current": row["current"],
        "status": row["status"],
        # The chat message it was made for, and the oldest revision made for the same one.
        "prompt": row["prompt"][:200] if row["prompt"] else None,
        "message": row["message"],
        "group": row["group"],
        **({"variant": row["variant"]} if row.get("variant") else {}),
        # A version of the program this design runs on a board, and none of the design.
        **({"program": row["program"]} if row.get("program") else {}),
        "thumbnail_url": _thumbnail_url(project_id, part["name"], row["run_id"]) if row["run_id"] else None,
    }


def _revision_view(conn, project_id, part, revision):
    """One earlier revision as the stage draws it: its own geometry, findings and the
    values it was built at, and never a later revision's. A revision that did not build
    says why; one that was never built says that, and shows nothing in its place.

    `build` has the shape a part's own build has, so the page draws it with the same
    code; it is the run that shows the revision, never stale and never sliced."""
    move, _ = db.saved_move(conn, revision)
    run = db.shown_run(conn, part["id"], revision)
    attempt = db.latest_run(conn, part["id"], revision["id"])
    ordinal = db.revision_ordinal(conn, revision["id"])
    build, params = None, []
    if run is not None:
        overrides = json.loads(run["overrides"])
        findings = finished.unprinted(conn, part["id"], json.loads(run["findings"]))
        build = {
            "id": run["id"],
            "status": "ok",
            "passed": not any(f.get("severity") == "fail" for f in findings),
            "started_at": run["started_at"],
            "finished_at": run["finished_at"],
            "error": None,
            "findings": findings,
            "stats": _page_stats(conn, part, json.loads(run["stats"])),
            "slice": None,
            "glb_url": _glb_url(project_id, part["name"], run["id"]),
            "render_url": _render_url(project_id, part["name"], run["id"]),
            "thumbnail_url": _thumbnail_url(project_id, part["name"], run["id"]),
            "shown_revision": ordinal,
            "stale": False,
        }
        # The values on that build, read-only: the signature's default unless a drag
        # moved it, which the page then says. One that only drives a motion says nothing at rest.
        poses = _poses(run)
        sizes = units.shown(revision["source"], _said_in(conn, project_id, run).get("unit"))
        params = [
            {
                "name": p.get("name"),
                "kind": p.get("kind"),
                "value": overrides.get(p.get("name"), p.get("default")),
                "default": p.get("default"),
                **sizes.get(p.get("name"), {}),
            }
            for p in json.loads(run["params"])
            if p.get("name") not in poses or overrides.get(p["name"], p.get("default")) != p.get("default")
        ]
    return {
        "id": revision["id"],
        "revision": ordinal,
        "created_at": revision["created_at"],
        "note": revision["note"],
        "change": db.revision_change(conn, revision),
        "current": revision["id"] == part["current_revision_id"],
        "status": db.revision_status(run, attempt),
        # Comparing is between two versions of the design, and a saved size is neither.
        **({"variant": {"name": move["name"], "deleted": move["now"] is None}} if move else {"can_compare": run is not None}),
        "error": failures.said(attempt["error"]) if run is None and attempt is not None else None,
        "source": revision["source"],
        "build": build,
        "params": params,
    }


def _program_view(conn, project_id, part, program, revision):
    """One earlier version of a program. It changed no shape, so the stage keeps the design as it is now."""
    now = _revision_view(conn, project_id, part, db.get_revision(conn, part["id"], part["current_revision_id"]))
    now.pop("can_compare", None)
    now.pop("variant", None)
    first = revision["parent_id"] is None
    return {
        **now, "id": revision["id"], "revision": db.revision_ordinal(conn, revision["id"]), "created_at": revision["created_at"], "note": revision["note"],
        "change": db.program_change(program, revision, first), "current": revision["id"] == program["current_revision_id"],
        "source": revision["source"], "program": program["name"], "params": [],
    }


def _program_of_revision(conn, part, revision_id):
    """The program this design runs whose version this is, or None. A version of another project's is nobody's."""
    return next((row for row in db.programs_run_by(conn, part) if db.get_revision(conn, row["id"], revision_id)), None)


def _projects(conn):
    rows = conn.execute(
        "SELECT p.id, p.name, p.created_at, p.folder,"
        " (SELECT COUNT(*) FROM parts WHERE project_id = p.id AND kind = 'part' AND archived = 0) AS parts,"
        " (SELECT MAX(b.started_at) FROM build_runs b"
        "  JOIN part_revisions r ON r.id = b.revision_id"
        "  JOIN parts pa ON pa.id = r.part_id WHERE pa.project_id = p.id AND pa.archived = 0) AS last_built"
        " FROM projects p WHERE p.id != ? ORDER BY p.created_at", (db.LIBRARY_CHAT,)
    ).fetchall()
    # Every active part, the ones inside assemblies included, so a project of ten assemblies
    # does not read as ten parts.
    return [{**dict(row), "folder": bool(row["folder"]), **({"system": whole} if systems.OPEN and row["folder"] and (whole := _whole_card(conn, row["id"])) else {})} for row in rows]


def _for_phones(conn, entries):
    """What a phone's library shows besides the parts: what each project's card shows, and of a system its picture and its members. Each part
    that can't be used without others says so here (`needs`), in the page's words."""
    out, held = [], {}
    for entry in entries:
        if entry["folder"]:
            held.setdefault(entry["project_id"], []).append(entry)
    for project_id, parts in held.items():
        said = {"id": project_id, "main": [part["id"] for part in main_things.of(parts, parts[0]["project_name"])]}
        if engine_run.needs_approval(conn, project_id):  # so a phone says to trust it first, and not that a part can be made there
            said["needs_approval"] = True
        if systems.OPEN and wholes.of(conn, project_id) is not None:
            told = wholes.told(conn, project_id)
            said["system"] = {"members": list(told["parts"]), "picture": told["picture"]}
            names = {part["name"]: part["called"] for part in parts}
            for part in parts:
                if wanted := told["parts"].get(part["id"], {}).get("needs"):
                    part["needs"] = f"Needs {goes_with.said([{'name': names[name], 'count': many} for name, many in wanted.items()])}"
        out.append(said)
    return out


def _whole_card(conn, project_id):
    """What the library's card says of a system, or None for a project that isn't one."""
    if wholes.of(conn, project_id) is None:
        return None
    told = wholes.told(conn, project_id)
    base = told["base"]
    return {
        "parts": len(told["parts"]), "printed": sum(one["printed"] for one in told["parts"].values()), "picture": told["picture"],
        # What it goes on, when that was bought, and else how it holds.
        "says": base["name"] if base and base["how"] != "printed" else told["fits"][0]["says"],
    }


def _grouping(conn, project_id, rows=None):
    """Which parts are inside an assembly, and what each assembly places directly."""
    all_parts = [r for r in (rows or db.parts_of(conn, project_id)) if r["kind"] == "part"]
    all_sources = {r["name"]: r["source"] for r in all_parts}
    placed = {name: [n for n in shared.placed(src) if n in all_sources and n != name] for name, src in all_sources.items()}
    # An archived assembly does not hide active parts it placed.
    return shared.owners_of(all_parts), placed


def _rolled_up(names, owner):
    """Part names as the library shows them: a part inside an assembly is the assembly."""
    out = []
    for name in names:
        shown = owner.get(name, name)
        if shown not in out:
            out.append(shown)
    return out


def _newest_run(conn, part):
    """The part's last build. One that ran out of time while its size check is still owed
    is not the answer yet, so the build before it stands until the background one lands."""
    run = db.latest_run(conn, part["id"], summary=True)
    if run is not None and run["status"] == "error" and trials.owes(conn, part["id"]):
        return db.latest_ok_run(conn, part["id"])
    return run


def _poses(run):
    """The parameters that only drive a motion, from the sweep that checked it. A drive names its
    own, unless a printed piece changes shape with it, which makes it a size too."""
    tracks = json.loads(run["stats"]).get("_motion") or [] if run is not None else []
    return {t["name"] if "matrices" in t else t.get("param") for t in tracks if not t.get("reshapes")}


SAYS_MM = re.compile(rb"\d(?: |\xc2\xa0)?[mc]m\b")


def _said_in(conn, project_id, run, have=None):
    """{"unit": "in"} for a design whose sizes read in inches, and nothing for any other. `have` is from `units.having`,
    from a caller that asks for many parts of a project."""
    unit = units.design(json.loads(run["stats"]) if run is not None and '"making"' in run["stats"] else {}, have or units.having(conn, project_id))
    return {"unit": unit} if unit else {}


def _to_make(conn, part, build, shown):
    """{"makes": True} for a design that never built and says that some of it is not printed, which its first
    good build will say from then on."""
    if build is None or build["status"] == "ok" or shown is not None or not part["source"]:
        return {}
    try:
        modules, parts, files, *_ = share_dependencies.collect(conn, part, part["source"])
    except (SyntaxError, ValueError):
        modules, parts, files = [], [], []
    helpers = [*(row["source"] for row in modules), *(row["content"] for row in files if row["path"].endswith(".py"))]
    makes = any(making.would_make(text, helpers) for text in (part["source"], *(row["source"] for row in parts)))
    return {"makes": True} if makes else {}


def _part_entry(conn, project_id, part, grouping=({}, {}), project=None, have=None):
    """One part as a page draws it: its source, its sliders, and its last build."""
    owner, placed = grouping
    # Without a revision_id: a crashed edit still shows the last picture, stale.
    run = _newest_run(conn, part)
    params = (json.loads(run["params"]) or _params_of(conn, part)) if run else []
    build = _part_build(conn, project_id, part, run)
    revision = db.revision_ordinal(conn, part["current_revision_id"])
    uses = placed.get(part["name"], [])
    shown = _shown(conn, part, run)
    poses = _poses(shown)
    said = _said_in(conn, project_id, shown, have)
    # The numbers are the last build's, so its own source says their unit, and not one that still waits for a build.
    built = run and conn.execute("SELECT source FROM part_revisions WHERE id = ?", (run["revision_id"],)).fetchone()
    sizes = units.shown(built["source"], said.get("unit")) if built else {}
    links, loose = typed.shared_sizes(conn, part, project)
    return {
        "id": part["id"],
        "name": part["name"],
        "title": part["title"],
        "called": part_names.called(part),  # for a phone
        "file_name": part_names.exported(part),
        "kind": part["kind"],
        "archived": bool(part["archived"]),
        "created_at": part["created_at"],
        # Where somebody is who is building it.
        **({"place": place} if places.begun(place := places.of(conn, part["id"])) else {}),
        "revision_id": part["current_revision_id"],
        "revision": revision,
        "can_compare_print": True,
        "source": part["source"],
        "card_md": part["card_md"],
        # Its own material, when its card names one; None prints in the project's.
        "side": mcp_server.card_side(part["card_md"]),
        "material": mcp_server.card_material(part["card_md"]),
        # An assembly names the parts it places; a part inside one names the assembly.
        "uses": uses,
        "assembly": owner.get(part["name"]),
        "params": [
            {
                "name": p.get("name"),
                "kind": p.get("kind"),
                "default": p.get("default"),
                "description": p.get("doc"),
                **({"options": p["options"]} if p.get("options") else {}),
                **{k: p[k] for k in ("group", "main", "font") if p.get(k)},
                # A drive's slider spans exactly the range its sweep checks.
                **{k: p[k] for k in ("min", "max") if p.get(k) is not None},
                # It only says how far the thing has moved, which the page has a tool for.
                **({"pose": True} if p.get("name") in poses else {}),
                **sizes.get(p.get("name"), {}),
                # One several parts share, and which of them change with it.
                **({"shared": links[p["name"]]} if p.get("name") in links else {}),
            }
            for p in params
        ],
        # What the shared files set for this part and no size of its own stands for.
        **({"shared": loose} if loose else {}),
        # What the sliders are standing on: the values that last build used.
        "overrides": json.loads(run["overrides"]) if run is not None else {},
        # Those of them somebody typed or picked and the part does not have, so nothing is made from them unsaid.
        **({"not_saved": loose_sizes} if (loose_sizes := typed.not_saved(conn, part, run)) else {}),
        # The named sets of slider values saved on the part, for the picker.
        **saved_sizes.with_pictures(conn, part, params),
        "build": build,
        **said,
        **_to_make(conn, part, build, shown),
        "next_steps": next_steps.offered(part, revision, build, uses, fit_tests.is_coupon(part) or bool((build or {}).get("stats", {}).get("room_steps")),
                                         any(p.get("kind") == "color" for p in params),
                                         making=(build or {}).get("stats", {}).get("making"),
                                         inside=bool((build or {}).get("stats", {}).get("inside")),
                                         answers=board_offer.answers() if board_offer.waiting(conn, part) else message_offer.answers(conn, part) or from_parts.answers(conn, part),
                                         wired=next_steps.journey((build or {}).get("stats", {}).get("circuit"), print_compare.printed(conn, part["project_id"]),
                                                                  message_offer.step((build or {}).get("stats", {}).get("circuit"), db.said_in(conn, part["project_id"]))),
                                         sizes=sum(units.is_size(p) and p.get("name") not in poses for p in params) + sum(map(units.is_size, loose)),
                                         words=[p["name"] for p in params if p.get("kind") == "str" and p.get("default")],
                                         bolder=any(f.get("rule") == "text" and " too " in f.get("message", "") for f in (build or {}).get("findings") or ())
                                         and plate.only_bolder(conn, part["project_id"])),
        # What the plate and the overview add up: the part as it prints, at its defaults.
        "default_slice": json.loads(priced) if (priced := db.default_slice(conn, part["current_revision_id"])) else None,
        "fixed_copy": part["source"] == share.fixed_source(part["name"]),
        "share": _share_of(conn, part["id"], run),
        # Who to credit, when it was opened from a link.
        **({"origin": dict(came)} if (came := db.origin_of(conn, part["id"])) else {}),
        # Saved before its size check finished. The background builder is on it.
        "checking_sizes": trials.owes(conn, part["id"]),
        # The agent's rough shape, on the stage until a build takes its place.
        "sketch": sketch.of(part["id"], shown["revision_id"] if shown else None),
        # What an electronics project takes, on the stage until there is a shape.
        # The ways the pieces of a new system could hold each other, until one is picked.
        **({"joints": ways} if (ways := pick_joint.of(conn, part)) else {}),
        **({"system_offer": asked} if (asked := from_parts.of(conn, part)) else {}),
        **({} if shown is not None else {"base": base} if (base := around.of(conn, part)) else {"looked_up": found} if (found := learned.of(conn, part)) else {"needed": takes} if (takes := needed.of(conn, part)) else {}),
    }


def _share_of(conn, part_id, run):
    """The part's public link, if it has one. `current` is false once the part has
    built again since, so the page can offer to bring the link up to date."""
    row = conn.execute("SELECT * FROM shares WHERE part_id = ?", (part_id,)).fetchone()
    if row is None:
        return None
    current = run is not None and (run["id"] == row["run_id"] or row["run_id"] in json.loads(run["stats"]).get("_again", ()))
    if (
        not current
        and run is not None
        and row["run_id"]
        and not conn.execute("SELECT 1 FROM build_runs WHERE id = ?", (row["run_id"],)).fetchone()
    ):
        # A share synced from another computer carries that computer's run id, which
        # does not exist here; compare against the revision time instead.
        rev = conn.execute("SELECT created_at FROM part_revisions WHERE id = ?", (run["revision_id"],)).fetchone()
        current = rev is not None and rev["created_at"] <= row["shared_at"]
    return {
        "url": share.url_of(row["share_id"]),
        "shared_at": row["shared_at"],
        "snapshot": json.loads(row["snapshot"]) if row["snapshot"] else None,
        "current": current,
    }


def _card_entry(conn, project_id, part, grouping, project=None, have=None):
    """Only what a library card and the desktop tabs draw on each build event."""
    run = _newest_run(conn, part)
    shown = _shown(conn, part, run)
    build = None
    if run:
        stats = json.loads(run["stats"])
        build = {
            **{key: run[key] for key in ("id", "status", "started_at", "finished_at")},
            # So a card can say a part needs a fix, the same way the part's own build does.
            "passed": run["status"] == "ok"
            and not any(f.get("severity") == "fail" for f in json.loads(run["findings"] or "[]")),
            # And whether what it needs is making, not only printing.
            "stats": {"bbox": stats.get("bbox"), **{key: stats[key] for key in ("making", "assembles") if stats.get(key)}},
            "thumbnail_url": _thumbnail_url(project_id, part["name"], _drawn(shown)) if shown else None,
        }
    return {
        "id": part["id"],
        "name": part["name"],
        "title": part["title"],
        "called": part_names.called(part),  # for a phone
        "file_name": part_names.exported(part),
        "archived": bool(part["archived"]),
        "revision": db.revision_ordinal(conn, part["current_revision_id"]),
        "assembly": grouping[0].get(part["name"]),
        # So a project's card can lead with the whole thing.
        "uses": grouping[1].get(part["name"], []),
        "created_at": part["created_at"],
        # Preserve the draft marker while omitting the actual source.
        **({"source": None} if part["source"] is None else {}),
        **_said_in(conn, project_id, shown, have),
        "build": build,
    }


def _all_parts(conn, *, cards=False):
    """Every part in the store, which is what the library's one grid draws."""
    entry = _card_entry if cards else _part_entry
    opened, made = {row["part_id"] for row in conn.execute("SELECT part_id FROM origins")}, finished.every()
    public, owns = db.published_parts(conn), owned.read()
    out = []
    for row in conn.execute("SELECT * FROM projects WHERE id != ? ORDER BY created_at", (db.LIBRARY_CHAT,)).fetchall():
        rows = db.parts_of(conn, row["id"])
        grouping, have = _grouping(conn, row["id"], rows), units.having(conn, row["id"], owns)
        for part in rows:
            if part["kind"] != "part":
                continue
            out.append(
                {
                    **entry(conn, row["id"], part, grouping, have=have),
                    "project_id": row["id"],
                    "project_name": row["name"],
                    "folder": bool(row["folder"]),
                    **({"opened": True} if part["id"] in opened else {}),
                    **({"published": True} if part["id"] in public else {}),
                    **({"finished": made[part["id"]]} if part["id"] in made else {}),
                }
            )
    return out


def _fit_steps(run):
    stepped = fit_tests.steps(run)
    return {"name": stepped[0], "values": stepped[1]} if stepped else None


def _project(conn, project_id, part=None):
    """Everything one page draws, in one read: the project, its parts with their last
    build, and the transcript. Name a part to read only that part's side of the chat."""
    row = db.get_project(conn, project_id)
    if row is None:
        return None
    rows = db.parts_of(conn, project_id)
    grouping = _grouping(conn, project_id, rows)
    sources = typed.sources(rows)
    files = db.project_files_of(conn, project_id)
    reads = mcp_server._measurement_uses(rows, files)
    measurements = db.measurements_of(conn, project_id)
    changed = {m["name"]: m["value_changed_at"] or "" for m in measurements}
    plans = spec.by_part(conn, project_id)
    public, have = db.published_parts(conn), units.having(conn, project_id)
    parts = []
    for entry in rows:
        if entry["kind"] != "part":
            continue
        spots = db.labels_of(conn, entry["id"])
        coupon = fit_tests.is_coupon(entry)
        run = db.latest_run(conn, entry["id"], summary=True) if coupon else None
        part_data = _part_entry(conn, project_id, entry, grouping, sources, have)
        # A measurement changes the geometry without creating a source revision.
        build = part_data["build"]
        if build and any(changed.get(name, "") > build["started_at"] for name in reads[entry["id"]]):
            build["stale"] = True
        parts.append({
            **part_data,
            **({"published": True} if entry["id"] in public else {}),
            "set_by_plan": spec.locked(plans.get(entry["name"])),
            # The measurements it reads, so the page can tell a fit nobody has printed yet.
            "measures": sorted(reads[entry["id"]]),
            "fit_export_id": fit_tests.export_id(
                conn, entry, run, measurements, reads[entry["id"]], row["printer_toml"]
            ) if coupon else None,
            # The same for a whole system: what its test print tries, and what was chosen on this printer.
            **({"which_fits": asked} if (asked := fit_rooms.question(conn, entry, (part_data["build"] or {}).get("stats"))) else {}),
            # Once it went to the printer, what is next is its answer and never the same print again.
            **({"next_steps": []} if asked and all(one["export_id"] or one["chosen"] for one in asked["fits"]) else {}),
            # A stepped fit test's printed values, which the page offers as "Which one fit?".
            "fit_steps": _fit_steps(run),
            "views": db.views_of(conn, entry["id"]),
            # Only the part page draws labels, so the library's read never measures them.
            # Against the geometry on screen, the same run the build's glb_url names.
            "labels": labels.placed(
                spots, _shown(conn, entry, db.latest_run(conn, entry["id"]))
            ) if spots else [],
        })
    numbers = db.message_numbers(conn, project_id)
    if part is None:
        messages = conn.execute(
            "SELECT * FROM messages WHERE project_id = ? ORDER BY sequence_number, created_at", (project_id,)
        ).fetchall()
    else:
        messages = conn.execute(
            "SELECT * FROM messages WHERE project_id = ? AND part = ? ORDER BY sequence_number, created_at",
            (project_id, part),
        ).fetchall()
    return {
        "id": row["id"],
        "name": row["name"],
        "folder": bool(row["folder"]),
        **({"systems": True} if systems.OPEN else {}),
        "created_at": row["created_at"],
        # What everything about this project reads in, by the person's own words. Nothing means mm.
        **({"unit": unit} if (unit := units.project(conn, project_id)) else {}),
        # Someone else's code, waiting for the person to say it may run, and whether it is walled in when it does.
        "needs_approval": engine_run.needs_approval(conn, project_id),
        "walled": sandbox.walled(),
        "printer": _printer(row["printer_toml"]),
        "printers": _printers(),
        # The hardware saved in Settings, so a part's list marks what the person lacks. With another list connected, the page asks for each thing.
        "hardware": [] if on_hand.connected() else workshop.saved_hardware(),
        **({"on_hand": {"name": on_hand.NAME, "site": on_hand.SITE, "state": on_hand.state(), "offer": on_hand.offer(conn, project_id)}} if on_hand.OPEN else {}),
        **({"systems": True, **({"system": wholes.told(conn, project_id) | system_desk.whose(conn, project_id)} if row["folder"] and wholes.of(conn, project_id) else {}), **({"designs": many} if row["folder"] and (many := system_desk.many(conn, project_id)) else {})} if systems.OPEN else {}),
        **({"stands_on": below["title"]} if systems.OPEN and (below := system_on.below(conn, project_id)) else {}),
        # The print plate's settings, so a page showing the plate hears the agent change them.
        "plate": db.plate_of(conn, project_id),
        "spec": next(iter(plans.values()), None),
        # Only while there are systems: the first parts of a new one, and a test print that nurb just asked about.
        # Somebody else's system is no beginning of one's own, although only its first parts are here.
        **({"first_set": begun} if not system_desk.whose(conn, project_id) and (begun := first_set.of(conn, project_id, row["folder"])) else {}),
        **({"asks_fit": asked} if (asked := system_start.asks(conn, project_id)) else {}),
        "measurements": [
            {
                "name": m["name"],
                "value_mm": float(m["value"]),
                "unit": m["unit"],
                "how": m["how"],
                "provisional": bool(m["provisional"]),
                "value_changed_at": m["value_changed_at"],
                **({"fit_family": m["fit_family"]} if m["fit_family"] else {}),
            }
            for m in measurements
        ],
        "parts": parts,
        # The family's shared files and which parts import each, so the page can say
        # that one edit moves the set.
        "shared": [
            {
                "name": entry["name"],
                "tunable": bool(shared.panel_settings(entry["source"])),
                "used_by": _rolled_up([user["name"] for user in mcp_server.importers(conn, project_id, entry["id"])], grouping[0]),
            }
            for entry in rows
            if entry["kind"] == "module"
        ],
        "messages": [_message(conn, message, numbers.get(message["id"])) for message in messages],
    }


def _grouped_repeats(runs, limit=5):
    """One row per set of parts: two parts that repeat three stretches are one thing to
    lift, not three, so the stretches add up and their sources are kept together."""
    groups = {}
    for run in runs:
        group = groups.setdefault(tuple(run["parts"]), {"parts": run["parts"], "statements": 0, "source": []})
        group["statements"] += run["statements"]
        group["source"].append(run["source"])
    out = sorted(groups.values(), key=lambda g: -g["statements"])[:limit]
    for group in out:
        group["source"] = "\n\n".join(group["source"])
    return out


def _system(conn, project_id):
    """The project as a system: its shared files with their settings and pieces, and
    its measurements, each with the parts that would rebuild if it changed."""
    rows = list(db.parts_of(conn, project_id))
    parts = [row for row in rows if row["kind"] == "part" and not row["archived"]]
    owner = _grouping(conn, project_id, rows)[0]
    files = []
    for row in rows:
        if row["kind"] != "module":
            continue
        files.append(
            {
                "name": row["name"],
                "used_by": _rolled_up([user["name"] for user in mcp_server.importers(conn, project_id, row["id"])], owner),
                "settings": shared.panel_settings(row["source"]),
                "pieces": [
                    {
                        "name": piece,
                        "used_by": _rolled_up([p["name"] for p in parts if shared.uses(p["source"], row["name"], piece)], owner),
                    }
                    for piece in shared.pieces(row["source"])
                ],
            }
        )
    reads = mcp_server._measurement_uses(rows, db.project_files_of(conn, project_id))
    names = {row["id"]: row["name"] for row in parts}
    offers = fit_tests.printed_before(conn, project_id)
    return {
        "files": files,
        "version": family.version(conn, project_id),
        "undo": family.last_change(conn, project_id),
        # What sibling parts say twice: the moment a system is waiting to be lifted.
        "repeats": _grouped_repeats(shared.repeats({row["name"]: row["source"] for row in parts}, limit=20)),
        "measurements": [
            {
                "name": m["name"],
                "value_mm": float(m["value"]),
                "how": m["how"],
                "provisional": bool(m["provisional"]),
                # What a fit test on this printer in this material turned the same start into.
                "printed_before": offers.get(m["name"]),
                "used_by": _rolled_up(
                    [names[part_id] for part_id, used in reads.items() if part_id in names and m["name"] in used], owner
                ),
            }
            for m in db.measurements_of(conn, project_id)
        ],
    }


def _owned_run(conn, project_id, name, run_id):
    """One successful run with geometry, only if it is this part's. Anything else is
    None, never the newest run instead: a URL that names a run means that run."""
    return conn.execute(
        "SELECT b.* FROM build_runs b"
        " JOIN part_revisions r ON r.id = b.revision_id"
        " JOIN parts p ON p.id = r.part_id"
        " WHERE b.id = ? AND p.project_id = ? AND p.name = ? AND b.status = 'ok' AND b.glb IS NOT NULL",
        (run_id, project_id, name),
    ).fetchone()


def _composite(conn, project_id, name, run_id=None):
    """The named run's picture, or the part's newest, rendered now if the run has no stored picture."""
    if run_id:
        run = _owned_run(conn, project_id, name, run_id)
    else:
        row = conn.execute(
            "SELECT id FROM parts WHERE project_id = ? AND name = ? AND kind = 'part'",
            (project_id, name),
        ).fetchone()
        run = db.latest_ok_run(conn, row["id"]) if row else None
    if run is None:
        return None
    try:
        return mcp_server._render_of(conn, run)
    except Exception:
        # A build can be ok and still have no picture: the rasterizer failed and the
        # run kept a render_error. Retrying it here answers "no render", not a 500.
        return None


def _finite(value):
    """`value` with every NaN and infinity as null. A part may default a parameter to
    float("nan"), and a stored run reads it back, but JSON has no word for it, so one
    such number would otherwise fail the whole page's read."""
    if isinstance(value, float) and not math.isfinite(value):
        return None
    if isinstance(value, dict):
        return {key: _finite(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_finite(item) for item in value]
    return value


def _routes(conn, lock, server, token, pid, lent=None):
    import anyio
    from starlette import responses
    from starlette.responses import HTMLResponse, PlainTextResponse, Response
    from starlette.routing import Mount, Route, WebSocketRoute, request_response
    from starlette.staticfiles import StaticFiles
    from starlette.websockets import WebSocketDisconnect

    pdfium.one_at_a_time()

    class JSONResponse(responses.JSONResponse):
        def render(self, content):
            return super().render(_finite(content))

    agents = _Agents(server)

    async def query(work):
        """One read, on the thread and under the lock the tools use, so a read never
        races a build that is halfway through writing its rows."""

        def go():
            with lock, engine_run.holding(lock):
                return work(conn)

        return await anyio.to_thread.run_sync(go)

    one_slicer = threading.Lock()
    share_changes = anyio.Lock()
    fill_changes = anyio.Lock()

    def changing_shares(handler):
        async def route(request):
            # Keep the removal token attached until an upload and its record finish.
            # Reads and ordinary edits remain free while sharing is on the network.
            async with share_changes:
                return await handler(request)

        return route

    async def read(sql, args):
        return await query(lambda conn: conn.execute(sql, args).fetchall())

    async def in_their_unit(request, answer):
        """nurb's sentences in inches for somebody who writes in them. What gets published or shared stays in mm."""
        ids = request.path_params
        if type(answer) is not JSONResponse or not SAYS_MM.search(answer.body) or not ids.keys() & {"part_id", "project_id"} or re.search(r"/(publishing|share)\b", request.url.path):
            return answer

        def unit(conn):
            row = conn.execute("SELECT project_id FROM parts WHERE id = ?", (ids["part_id"],)).fetchone() if "part_id" in ids else {"project_id": ids["project_id"]}
            return row and units.project(conn, row["project_id"])

        if await query(unit) != "in":
            return answer
        kept = {k: v for k, v in answer.headers.items() if k not in ("content-length", "content-type")}
        return JSONResponse(inches.told(json.loads(answer.body), "in"), status_code=answer.status_code, headers=kept)

    def answering(handler):
        """Turn a route's refusal into the status and the sentence it named."""

        async def route(request):
            try:
                return await in_their_unit(request, await handler(request))
            except (_Refused, plate.PlateError) as refused:
                ask = getattr(refused, "ask", None)
                return await in_their_unit(request, JSONResponse({"error": refused.said, **({"ask": ask} if ask else {})}, status_code=refused.status))
            except engine_run.NeedsApproval as asked:
                # Not a failure: the page shows the question this answers.
                return JSONResponse({"error": str(asked), "needs_approval": True}, status_code=409)

        return route

    async def acted(work):
        """One write on the build thread. A work function with bytes to hand over
        returns its own Response; everything else is JSON."""
        payload = await query(work)
        return payload if isinstance(payload, Response) else JSONResponse(payload)

    def word(sent, key, said, most=None):
        """One string a route was sent. Anything else is the sentence it names."""
        value = sent.get(key)
        if value is not None and not isinstance(value, str):
            raise _Refused(400, said)
        value = (value or "").strip()
        if most is not None and len(value) > most:
            raise _Refused(400, f"{key} can be at most {most} characters")
        return value

    async def body_of(request):
        try:
            sent = await request.json()
        except ValueError:
            raise _Refused(400, "the request body must be JSON") from None
        if not isinstance(sent, dict):
            raise _Refused(400, "the request body must be a JSON object")
        return sent

    async def project_create(request):
        """A new empty project, named or not."""
        sent = await body_of(request)

        def work(conn):
            name = word(sent, "name", "name must be what to call the project", db.NAME_LIMIT) or mcp_server._placeholder_name(conn)
            folder = sent.get("folder", False)
            if not isinstance(folder, bool):
                raise _Refused(400, "folder must be true for a folder of parts, false for one part")
            # The asker may name the row, so an ask repeated after a lost answer finds the
            # project it already made.
            project_id = word(sent, "id", "id must name this project") or None
            if project_id is not None:
                if not re.fullmatch(r"[0-9a-f]{32}", project_id):
                    raise _Refused(400, "id must be 32 hexadecimal digits")
                made = db.get_project(conn, project_id)
                if made is not None:
                    return {"id": project_id, "name": made["name"], "folder": bool(made["folder"])}
            project_id = db.create_project(conn, name, folder=folder, project_id=project_id)
            return {"id": project_id, "name": name, "folder": folder}

        return await acted(work)

    async def project_import(request):
        """Read a folder of parts on disk into the database."""
        sent = await body_of(request)

        def work(conn):
            from . import folder

            path = word(sent, "path", "path must be the folder to import")
            if not path:
                raise _Refused(400, "path must be the folder to import")
            # A typed path can be "~/parts", and a path that is not there at all
            # deserves that sentence rather than one about a missing parts/.
            folder_path = pathlib.Path(path).expanduser()
            if not folder_path.is_dir():
                raise _Refused(400, f"no folder at {folder_path}")
            try:
                project_id, parts = folder.import_folder(conn, folder_path)
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            except OSError as exc:
                raise _Refused(400, f"cannot read {folder_path}: {exc.strerror}") from None
            return {"id": project_id, "name": db.get_project(conn, project_id)["name"], "parts": parts}

        return await acted(work)

    async def project_rewind(request):
        """Every part and shared file back as it stood at one chat message."""

        def work(conn):
            project_id = request.path_params["project_id"]
            message_id = request.path_params["message_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no such project")
            number = db.message_numbers(conn, project_id).get(message_id)
            if number is None:
                raise _Refused(404, "this chat has no such message")
            try:
                return mcp_server.rewind(conn, project_id, message_id, f"message {number}")
            except mcp_server.Refused as exc:
                raise _Refused(409, str(exc)) from None

        return await acted(work)

    async def library_messages(request):
        def transcript(conn):
            rows = conn.execute(
                "SELECT * FROM messages WHERE project_id = ? ORDER BY sequence_number, created_at",
                (db.LIBRARY_CHAT,),
            )
            return [_message(conn, row) for row in rows]

        return JSONResponse(await query(transcript))

    async def project_message(request):
        """One turn of the transcript, from whatever is driving the chat."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            role = word(sent, "role", "role must be user or assistant")
            content = word(sent, "content", "content must be what was said")
            if role not in ("user", "assistant"):
                raise _Refused(400, "role must be user or assistant")
            files = sent.get("files") or []
            if not isinstance(files, list) or not all(isinstance(name, str) for name in files):
                raise _Refused(400, "files must be the names of what was attached")
            # A photo alone is a legitimate message, so a file stands in for words.
            if not content and not files:
                raise _Refused(400, "content must be what was said")
            project = db.get_project(conn, project_id)
            library = project_id == db.LIBRARY_CHAT
            if library and (sent.get("part") or sent.get("chat_id") or sent.get("new_part")):
                raise _Refused(400, "the library conversation belongs to no part")
            if not library and project is None:
                raise _Refused(404, "no project")
            # The sender names the row, so a send repeated after a lost answer finds the
            # turn it already stored rather than saying it twice.
            message_id = word(sent, "id", "id must name this message", 64) or None
            if message_id is not None:
                row = conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone()
                if row is not None:
                    if row["project_id"] != project_id:
                        raise _Refused(409, "that message belongs to another project")
                    return JSONResponse({**_message(conn, row), "drafted": False, "repeated": True})
            agent = word(sent, "agent", "agent must name who is answering", 64) or None
            model = word(sent, "model", "model must name the agent's model", 120) or None
            part = word(sent, "part", "part must be the name of a part in this project") or None
            chat_id = word(sent, "chat_id", "chat_id must identify a part") or None
            if chat_id:
                if not re.fullmatch("[a-f0-9]{32}", chat_id) or not project["folder"]:
                    raise _Refused(400, "chat_id must identify a part in a project")
                owner = conn.execute(
                    "SELECT project_id, name, kind FROM parts WHERE id = ?", (chat_id,)
                ).fetchone()
                if role == "user" and sent.get("new_part") is True:
                    if owner or part:
                        raise _Refused(409, "this part already exists")
                elif not owner or owner["project_id"] != project_id or owner["kind"] != "part":
                    raise _Refused(404, "this part is no longer in this project")
                else:
                    part = owner["name"]
            if role == "assistant" and project and project["folder"] and part is None and not chat_id:
                # The part grew into a project during this turn, and no window was open on it to tell the
                # runner. The rest of the answer belongs under the question, not on the new Overview.
                asked = db.asked(conn, project_id)
                if asked and asked["part"] and not asked["scoped"]:
                    part = asked["part"]
            if part is not None and conn.execute(
                "SELECT 1 FROM parts WHERE project_id = ? AND name = ? AND kind = 'part'",
                (project_id, part),
            ).fetchone() is None:
                raise _Refused(400, f"no part called {part} in this project")
            # A part on its own has no chat id, and its turn goes on without one after a second
            # part has made a project of it. What it says belongs where its question went.
            if role == "assistant" and part is None and project and project["folder"]:
                turn = db.asked(conn, project_id)
                if turn and not turn["scoped"]:
                    part = turn["part"]
            # A small picture per file, in the same order, so the transcript can show a
            # photo rather than its name. Null for a file that is not a photo.
            thumbnails = sent.get("thumbnails") or []
            if (
                not isinstance(thumbnails, list)
                or len(thumbnails) not in (0, len(files))
                or not all(
                    thumb is None
                    or (isinstance(thumb, str) and thumb.startswith("data:image/") and len(thumb) <= 400_000)
                    for thumb in thumbnails
                )
            ):
                raise _Refused(400, "thumbnails must be one small image data URL or null per file")
            payload = {"files": files} if files else {}
            if any(thumbnails):
                payload["thumbnails"] = thumbnails
            if agent:
                payload["agent"] = agent
            if model:
                payload["model"] = model
            if project and "chat_id" in sent and project["folder"]:
                payload["scoped"] = True
            drafted = False
            with db.transaction(conn):
                if not library and role == "user" and part is None:
                    drafted, part = _start_part(conn, project, content, sent.get("new_part") is True, chat_id)
                message_id = db.add_message(conn, project_id, role, content, payload, part=part, message_id=message_id)
                if role == "user" and not (library or drafted or files):
                    fit_tests.feedback(conn, project, part, content)
                if library and role == "assistant":
                    library_story.follow(conn)
            row = conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone()
            # drafted: this turn started a part, which the app then gives a short name.
            result = {**_message(conn, row), "drafted": drafted}
            if role == "user" and not library:
                if story := library_story.told(conn, project_id, part, row["sequence_number"]):
                    result["library"] = story
                if did := db.done_by_person(conn, project_id, part, row["sequence_number"], _grouping(conn, project_id)[1].get(part, [])):
                    result["by_person"] = did
            if role == "user" and not files and not drafted and not library:
                previous = conn.execute(
                    "SELECT json_extract(payload,'$.drawing_question'), content, part, json_extract(payload,'$.agent') FROM messages"
                    " WHERE project_id=? AND part IS ? AND role='user' AND sequence_number<?"
                    " ORDER BY sequence_number DESC LIMIT 1", (project_id, part, row["sequence_number"])
                ).fetchone()
                if previous and previous[0] and previous[3] == agent:
                    result["drawing_followup"] = dict(question=previous[0], request=previous[1], part=previous[2])
            return JSONResponse(result, status_code=201)

        return await acted(work)

    async def project_import_chat(request):
        """A conversation an agent kept for itself, from before the app stored every
        agent's turns. One transaction, and ids made from the session, so a launch that
        died halfway brings it over again without saying anything twice."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            session = word(sent, "session", "session must name the conversation")
            agent = word(sent, "agent", "agent must name who was answering", 64)
            turns = sent.get("messages")
            if not session or not agent or not isinstance(turns, list):
                raise _Refused(400, "a conversation needs its session, its agent and its messages")
            for turn in turns:
                if (
                    not isinstance(turn, dict)
                    or turn.get("role") not in ("user", "assistant")
                    or not isinstance(turn.get("content"), str)
                    or not turn["content"].strip()
                ):
                    raise _Refused(400, "each message needs a role and what was said")
            added = 0
            with db.transaction(conn):
                for at, turn in enumerate(turns):
                    message_id = uuid.uuid5(uuid.NAMESPACE_URL, f"nurb:{project_id}:{agent}:{session}:{at}").hex
                    if conn.execute("SELECT 1 FROM messages WHERE id = ?", (message_id,)).fetchone():
                        continue
                    db.add_message(
                        conn, project_id, turn["role"], turn["content"].strip(), {"agent": agent}, message_id=message_id
                    )
                    added += 1
            return {"added": added}

        return await acted(work)

    async def project_part_link(request):
        """File a successful tool write in the conversation that requested it."""
        sent = await body_of(request)
        name = word(sent, "part_name", "part_name must name the part that was written")
        turn_id = word(sent, "turn_id", "turn_id must identify the originating turn")
        origin_id = word(sent, "origin_id", "origin_id must identify the originating part")
        project_id = request.path_params["project_id"]

        def work(conn):
            part = conn.execute(
                "SELECT id, name FROM parts WHERE project_id = ? AND name = ? AND kind = 'part'",
                (project_id, name),
            ).fetchone()
            if part is None:
                raise _Refused(404, f"no part called {name} in this project")
            origin = None
            payload = {"type": "part_written", "part_id": part["id"]}
            if turn_id:
                turn = conn.execute(
                    "SELECT part, json_extract(payload, '$.scoped') AS scoped FROM messages"
                    " WHERE id = ? AND project_id = ? AND role = 'user'",
                    (turn_id, project_id),
                ).fetchone()
                if turn is None:
                    raise _Refused(404, "the originating turn is no longer in the project")
                origin = turn["part"]
                if turn["scoped"]:
                    payload["scoped"] = True
            elif origin_id:
                row = conn.execute(
                    "SELECT name FROM parts WHERE id = ? AND project_id = ? AND kind = 'part'",
                    (origin_id, project_id),
                ).fetchone()
                if row is None:
                    raise _Refused(404, "the originating part is no longer in the project")
                origin = row["name"]
            if origin != part["name"]:
                db.add_message(conn, project_id, "event", None, payload, part=origin)
            return {"part_id": part["id"]}

        return await acted(work)

    async def project_draft_title(request):
        """A short name for the part a first prompt started, while it is still a draft."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            title = word(sent, "title", "title must be what to call the part", db.NAME_LIMIT)
            part = word(sent, "part", "part must be the draft's name") or None
            return {"named": db.title_draft(conn, project_id, part, title)}

        return await acted(work)

    async def project_turn_ended(request):
        """The desktop's agent stopped working here, so its sketches are no longer about to be."""
        sent = await body_of(request)
        turn = word(sent, "turn", "turn must name the message")
        chat = word(sent, "chat_id", "chat_id must name the conversation")
        completed = sent.get("completed") is True

        def work(conn):
            # A part on its own shares its project's one conversation, and a part in a
            # project has a conversation under its own id.
            parts = {chat} if chat else {row["id"] for row in db.parts_of(conn, request.path_params["project_id"])}
            unwritten = [row["id"] for row in conn.execute("SELECT id FROM parts WHERE current_revision_id IS NULL")]
            for part_id in sketch.end_turn(turn, parts, unwritten if completed else ()):
                if row := conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone():
                    db.changed("sketch", part_id, row["project_id"])
            # What the agent was pointing at goes too: at once when it broke off, or once it has been read.
            db.changed("show_over" if completed else "show_stopped", turn, request.path_params["project_id"])
            costs.turn_over(request.path_params["project_id"])
            return {"ok": True}

        return await acted(work)

    async def old_conversations(request):
        """Which chats the app should give their agent's old session back to, and which not after all."""

        def work(conn):
            return {"lost": chat_repair.old_conversations(conn), "undone": chat_repair.old_conversations(conn, chat_repair.UNDONE)}

        return JSONResponse(await query(work))

    async def project_review(request):
        from .review import review

        sent = await body_of(request)
        turn = word(sent, "id", "id must name this message", 64)
        name = word(sent, "part_name", "part_name must name the part")
        return await acted(lambda conn: review(conn, request.path_params["project_id"], turn, name, sent))

    # Keep raw pages out of transcripts, sync, checkout and find_photos. Bound pending reads
    # even if the reader disconnects half way through a turn.
    pending_drawings = {}
    rendering = asyncio.Lock()

    async def project_drawing(request):
        sent = await body_of(request)
        project = request.path_params["project_id"]
        message = word(sent, "id", "Name the message with the drawing.", 64)
        try:
            if "files" in sent:
                async with rendering:
                    pages = await asyncio.to_thread(callouts.render, sent["files"])
                    if len(pending_drawings) >= 4:
                        pending_drawings.pop(next(iter(pending_drawings)))
                    ticket = secrets.token_hex(16)
                    numbers = sent.get("numbers")
                    if not (isinstance(numbers, list) and len(numbers) == len(pages) and all(type(n) is int and n > 0 for n in numbers)):
                        numbers = None
                    pending_drawings[project, message, ticket] = pages, numbers
                    return JSONResponse({"pages": pages, "ticket": ticket, "prompt": callouts.prompt(len(pages))})
            pages, numbers = pending_drawings.pop((project, message, sent["ticket"]))
            return await acted(lambda conn: callouts.save(conn, project, message, pages, sent["rows"], sent.get("ask", True) is not False, numbers))
        except (ValueError, KeyError, TypeError, subprocess.TimeoutExpired):
            raise _Refused(400, "Couldn’t read the drawing. Send up to four clear pages with dimensions and units.") from None

    async def project_photo_readings(request):
        sent = await body_of(request)

        def work(conn):
            message_id = word(sent, "id", "id must name this message", 64)
            try:
                photo_readings.save(conn, request.path_params["project_id"], message_id, sent.get("readings"))
            except ValueError:
                raise _Refused(400, "The photo reading must match the original attachments.") from None
            return {"saved": True}

        return await acted(work)

    async def project_attachment(request):
        """Keep a photo from the chat with the project, so the next conversation can see it."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            name = word(sent, "name", "name must be the photo's file name")
            mime = word(sent, "mime", "mime must be the photo's type")
            if not name or pathlib.PurePosixPath(name).name != name or name == "..":
                raise _Refused(400, "name must be a file name, not a path")
            if not mime.startswith("image/"):
                raise _Refused(400, "only photos are kept with a project")
            try:
                data = base64.b64decode(word(sent, "data", "data must be base64"), validate=True)
            except ValueError:
                raise _Refused(400, "data must be base64") from None
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            db.add_attachment(conn, project_id, name, mime, data)
            return JSONResponse({"name": name}, status_code=201)

        return await acted(work)

    async def scan_views(request):
        """Open the original sheet from a phone scan in the conversation that kept it."""
        project_id = request.path_params["project_id"]
        name = request.path_params["name"]
        if re.fullmatch(r"scan-views-[0-9a-f]{32}\.jpg", name):
            rows = await read(
                "SELECT bytes FROM attachments WHERE project_id = ? AND name = ? AND mime = 'image/jpeg'",
                (project_id, name),
            )
            if rows and rows[0]["bytes"].startswith(b"\xff\xd8\xff"):
                return Response(rows[0]["bytes"], media_type="image/jpeg",
                                headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})
        raise _Refused(404, "These scan photos are unavailable.")

    async def project_object(request):
        """Keep a scan with the project as the object its parts are made for.

        Sent as a path on this computer (the app, which has the file) or as base64 bytes
        with a file name (a page, which does not). Read off the database lock: a dense
        scan takes seconds to load and thin.
        """
        from . import objects

        sent = await body_of(request)
        project_id = request.path_params["project_id"]
        path = word(sent, "path", "path must be the mesh file to keep")
        filename = word(sent, "filename", "filename must be the file's name")
        units = word(sent, "units", "units must be mm, cm, m or in") or None
        if units and units not in ("mm", "cm", "m", "in"):
            raise _Refused(400, "units must be mm, cm, m or in")
        if path:
            source = pathlib.Path(path).expanduser()
        else:
            if not filename or pathlib.PurePosixPath(filename).name != filename:
                raise _Refused(400, "filename must be a file name, not a path")
            try:
                source = base64.b64decode(word(sent, "data", "data must be base64"), validate=True)
            except ValueError:
                raise _Refused(400, "data must be base64") from None
            if not source:
                raise _Refused(400, "send path, or filename and data")
        try:
            name, mesh, found = await anyio.to_thread.run_sync(
                lambda: objects.read(source, filename or None, units)
            )
        except (ValueError, objects.ObjectError) as exc:
            raise _Refused(400, str(exc)) from None

        def work(conn):
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            kept = objects.free_name(conn, project_id, name, mesh)
            objects.keep(conn, project_id, kept, mesh)
            said = {**found, "name": kept}
            return JSONResponse({**said, "told": objects.told(said)}, status_code=201)

        return await acted(work)

    async def project_artwork(request):
        """Keep a logo or drawing with the project as artwork, from a path on this computer
        or, from another one, a file name and its bytes.

        Answers with the words for the agent and a picture of the outlines it became,
        so the agent sees what a part will get. Traced off the database lock.
        """
        from . import drawings

        sent = await body_of(request)
        project_id = request.path_params["project_id"]
        path = word(sent, "path", "path must be the artwork file to keep")
        filename = word(sent, "filename", "filename must be the file's name")
        if path:
            file = pathlib.Path(path).expanduser()
            filename = file.name
        else:
            # An app that uses this engine from another computer has the file there, so it
            # sends the bytes, and says whether they replace a drawing of the same name.
            if not filename or pathlib.PurePosixPath(filename).name != filename:
                raise _Refused(400, "send path, or filename and data")
            try:
                data = base64.b64decode(word(sent, "data", "data must be base64"), validate=True)
            except ValueError:
                raise _Refused(400, "data must be base64") from None
            if not data:
                raise _Refused(400, f"{filename} is empty")
        try:
            if path:
                data = await anyio.to_thread.run_sync(file.read_bytes)
            name, kind, data, drawing = await anyio.to_thread.run_sync(lambda: drawings.read(data, filename))
            picture = await anyio.to_thread.run_sync(drawings.picture, drawing)
        except OSError:
            raise _Refused(400, f"cannot read {filename}") from None
        except (ValueError, drawings.ArtworkError) as exc:
            raise _Refused(400, str(exc)) from None

        def work(conn):
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            kept = name if path or sent.get("replace") is True else drawings.free_name(conn, project_id, name, data)
            drawings.keep(conn, project_id, kept, kind, data)
            found = drawings.summary(kept, drawing)
            return JSONResponse(
                {**found, "told": drawings.told(found), "png": base64.b64encode(picture).decode()}, status_code=201
            )

        return await acted(work)

    async def pdf_read(request):
        """A PDF attached to a chat, as its words and pictures of the pages that show the most."""
        from . import attached_pdf

        sent = await body_of(request)
        try:
            data = base64.b64decode(word(sent, "data", "data must be base64"), validate=True)
            async with rendering:
                said = await anyio.to_thread.run_sync(attached_pdf.read, data)
            # Under this link the agent looks at its other pages, and closer.
            return JSONResponse({**said, "link": await anyio.to_thread.run_sync(pages.attach, data)})
        except ValueError:
            raise _Refused(400, "this PDF can't be opened") from None

    async def mesh_describe(request):
        """A mesh file attached to a chat, as its size in words and a four-view picture.

        With `project`, the file is also kept with that project under meshes/, so a part
        can open it with `load_mesh` in this conversation and every later one, and the
        words say where. All of it stays off the serve's lock, the keeping included,
        which uses its own connection: that lock is held for whole builds, and the app
        gives up on a description after 90 seconds and fails the person's message.
        """
        sent = await body_of(request)
        path = word(sent, "path", "path must be the mesh file to describe")
        filename = word(sent, "filename", "filename must be the file's name")
        project_id = word(sent, "project", "project must be the id of the project to keep it with") or None
        # A computer using this one's engine has the file and this one does not, so it
        # sends the bytes, which are read from a scratch copy under the file's own name.
        scratch = None
        if path:
            file = pathlib.Path(path).expanduser()
        else:
            if (
                not filename
                or filename in (".", "..")
                or pathlib.PurePosixPath(filename).name != filename
                or pathlib.PureWindowsPath(filename).name != filename
                or pathlib.PureWindowsPath(filename).drive
                or "\x00" in filename
                or (os.name == "nt" and os.path.isreserved(filename))
            ):
                raise _Refused(400, "send path, or filename and data")
            try:
                data = base64.b64decode(word(sent, "data", "data must be base64"), validate=True)
            except ValueError:
                raise _Refused(400, "data must be base64") from None
            scratch = tempfile.TemporaryDirectory(prefix="nurb-mesh-")
            file = pathlib.Path(scratch.name) / filename
        try:
            if scratch:
                try:
                    await anyio.to_thread.run_sync(file.write_bytes, data)
                except OSError:
                    raise _Refused(400, "cannot keep the attached mesh") from None
            return await _describe(file, project_id)
        finally:
            if scratch:
                scratch.cleanup()

    async def _describe(file, project_id):
        from . import attached

        kept, data = None, None
        # Keeping is a convenience on top of the description, so a file too large to
        # keep, or a project the store does not have, still gets described: refusing
        # here would fail the person's whole message over a file they only showed.
        if project_id is not None and file.is_file() and file.stat().st_size <= MESH_KEEP_LIMIT:
            data = await anyio.to_thread.run_sync(file.read_bytes)
            kept = await anyio.to_thread.run_sync(_keep_mesh, project_id, file.name, data)
        try:
            text, picture = await anyio.to_thread.run_sync(attached.describe, file, kept and kept[0])
        except ValueError as exc:
            if kept and kept[1]:
                # Kept a moment ago and unreadable after all: not worth a project's room.
                await anyio.to_thread.run_sync(_forget_mesh, project_id, kept[0])
            raise _Refused(400, str(exc)) from None
        return JSONResponse(
            {"text": text, "png": base64.b64encode(picture).decode(), "kept": kept and kept[0]}
        )

    async def project_rename(request):
        """Call a project something else. The name is a label, so nothing on disk moves."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            name = word(sent, "name", "name must be what to call the project", db.NAME_LIMIT)
            if not name:
                raise _Refused(400, "name must be what to call the project")
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            db.rename_project(conn, project_id, name)
            return next(row for row in _projects(conn) if row["id"] == project_id)

        return await acted(work)

    async def project_approve(request):
        """The person read who wrote this project's code and said to build it."""

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            db.approve_project(conn, project_id)
            pages.allow_project(conn, project_id)
            return {"ok": True}

        return await acted(work)

    async def project_system(request):
        """The project's shared files, settings, pieces and measurements."""
        project_id = request.path_params["project_id"]

        def work(conn):
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            return _system(conn, project_id)

        return await acted(work)

    async def project_setting(request):
        """Apply one checked batch. Older clients send a single setting."""
        sent = await body_of(request)
        project_id = request.path_params["project_id"]

        def work(conn):
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            try:
                family.settings(conn, project_id, sent)
            except family.Blocked as exc:
                return JSONResponse({"error": str(exc), "blocker": exc.blocker}, status_code=409)
            except engine_run.NeedsApproval:
                raise
            except trials.Refused as exc:
                raise _Refused(409, str(exc)) from None
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            return _system(conn, project_id)

        return await acted(work)

    async def project_measurement(request):
        """Correct a measurement or its provenance from the project panel."""
        sent = await body_of(request)
        project_id = request.path_params["project_id"]
        name = request.path_params["name"]
        how = word(sent, "how", "how must say where the number came from")

        def work(conn):
            row = conn.execute(
                "SELECT * FROM measurements WHERE project_id = ? AND name = ?", (project_id, name)
            ).fetchone()
            if row is None:
                raise _Refused(404, f"no measurement called {name}")
            provisional = sent.get("provisional", bool(row["provisional"]))
            if not isinstance(provisional, bool):
                raise _Refused(400, "provisional must be true or false")
            if "value_mm" not in sent:
                db.set_measurement(conn, project_id, name, row["value"], how or row["how"], row["unit"], provisional,
                                   fit_family=row["fit_family"], fit_axis=row["fit_axis"])
                return _system(conn, project_id)
            value = sent["value_mm"]
            try:
                valid = type(value) in (int, float) and math.isfinite(value)
            except OverflowError:
                valid = False
            if not valid:
                raise _Refused(400, "value_mm must be a finite number of millimetres")
            changed = row["value"] != value or row["unit"] != "mm"
            if sent.get("offer") and row["fit_origin"] and not changed and provisional:
                # A repeated click on an already applied suggestion changes nothing.
                return _system(conn, project_id)
            edited_fit = changed and row["how"].endswith((fit_tests.PROVENANCE, fit_tests.PRINTED))
            corrected = edited_fit or (changed and (row["fit_origin"] or row["fit_family"]))
            if edited_fit:
                provisional = True
            try:
                mcp_server.record_measurement(
                    conn, {
                        "project_id": project_id,
                        "name": name,
                        "value_mm": value,
                        "how": how or ("Edited by hand" if corrected else row["how"]),
                        "provisional": provisional,
                        "printed_before": sent.get("offer"),
                        "fit_family": row["fit_family"],
                        "fit_axis": row["fit_axis"],
                        "note": "Updated in Measurements",
                    }, "",
                )
            except mcp_server.Refused as exc:
                raise _Refused(409, str(exc)) from None
            if changed:
                # Every part that reads it, built or not: the panel promised them all.
                rows = list(db.parts_of(conn, project_id))
                reads = mcp_server._measurement_uses(rows, db.project_files_of(conn, project_id))
                engine_run.want_rebuild(
                    [r["id"] for r in rows if r["kind"] == "part" and not r["archived"] and name in reads.get(r["id"], [])], project_id
                )
            return _system(conn, project_id)

        return await acted(work)

    async def project_answer(request):
        """The person's answer to a card that asked for a size, or for their tools."""
        sent = await body_of(request)
        answer_id = word(sent, "id", "id must name this answer", 64)
        if "tools" in sent:
            return await tools_answered(request, sent, answer_id)
        if "product" in sent or "different" in sent:
            return await found_answered(request, sent, answer_id)
        size = word(sent, "size", "size must be what was typed", 40) or None
        unit = word(sent, "unit", "unit must be mm or in") or "mm"
        how = word(sent, "how", "how must be calipers, ruler, camera or lookup") or None
        if not answer_id or unit not in ("mm", "in") or how not in mcp_server.HOW:
            raise _Refused(400, "an answer needs its id, mm or in, and calipers, ruler, camera or lookup")
        # Not knowing is said out loud, so an empty field can never pass for it.
        skip = sent.get("skip") is True
        if [size is not None, sent.get("guess") is True, skip].count(True) != 1:
            raise _Refused(400, "type a size, say that you don't know it, or skip it")

        def work(conn):
            try:
                return mcp_server.answer_ask(
                    conn, request.path_params["project_id"], request.path_params["ask_id"], answer_id, size, unit, how, skip
                )
            except LookupError as exc:
                raise _Refused(409, str(exc.args[0])) from None
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None

        return await acted(work)

    def shown_in(sent):
        """The unit the page showed a machine's size in, kept because its name is saved without the size."""
        unit = word(sent, "shown_in", "shown_in must be in or mm") or None
        if unit not in ("in", "mm", None):
            raise _Refused(400, "shown_in must be in or mm")
        return unit

    def tools_ticked(rows):
        return isinstance(rows, list) and all(isinstance(row, (str, dict)) for row in rows)

    async def tools_answered(request, sent, answer_id):
        ticked, other = sent["tools"], word(sent, "other", "other must be what was typed", 200)
        if not answer_id or not tools_ticked(ticked):
            raise _Refused(400, "an answer needs its id and the tools that were ticked")
        unit = shown_in(sent)

        def work(conn):
            ids = request.path_params["project_id"], request.path_params["ask_id"]
            try:
                return mcp_server.answer_tools(conn, *ids, answer_id, ticked, other, sent.get("skip") is True, unit)
            except LookupError as exc:
                raise _Refused(409, str(exc.args[0])) from None
            except (ValueError, OSError) as exc:
                raise _Refused(400, str(exc)) from None

        return await acted(work)

    async def found_answered(request, sent, answer_id):
        picked, different = sent.get("product"), word(sent, "different", "different must be what was typed", 500)
        if not answer_id or (type(picked) is not int) == (not different):
            raise _Refused(400, "an answer needs its id, and which product it is or what's different")

        def work(conn):
            ids = request.path_params["project_id"], request.path_params["ask_id"]
            try:
                return found.answer(conn, *ids, answer_id, picked, different or None)
            except LookupError as exc:
                raise _Refused(409, str(exc.args[0])) from None
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None

        return await acted(work)

    async def found_picture(request):
        """The photo nurb drew anew for the card that asks "Is this the one?"."""
        ids = request.path_params
        here = await read("SELECT 1 FROM messages WHERE id = ? AND project_id = ?", (ids["card_id"], ids["project_id"]))
        jpeg = here and found_photo.of(ids["card_id"], ids["n"])
        if not jpeg:
            raise _Refused(404, "there is no photo of it")
        return Response(jpeg, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff"})

    async def project_close_asks(request):
        """A new conversation starts, and the one that asked for these is over."""

        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            part = mcp_server.ALL_CHATS
            if "chat_id" in sent:
                project = db.get_project(conn, project_id)
                if project is None:
                    return {"closed": []}
                # Like answer_ask, keep all cards for a standalone part together.
                part = None if project["folder"] else mcp_server.ALL_CHATS
                chat_id = word(sent, "chat_id", "chat_id must identify a part")
                if chat_id:
                    row = conn.execute(
                        "SELECT name FROM parts WHERE project_id = ? AND id = ?", (project_id, chat_id)
                    ).fetchone()
                    if not row:
                        return {"closed": []}
                    if project["folder"]:
                        part = row["name"]
            mcp_server._close_tool_cards(conn, project_id, part)
            found.close(conn, project_id, part)
            return {"closed": mcp_server._retire_asks(conn, project_id, lambda ask, at: True, part)}

        return await acted(work)

    def fit_inputs(conn, part, run):
        project_id = part["project_id"]
        if not fit_tests.is_coupon(part):
            return db.measurements_of(conn, project_id), json.loads(run["stats"]).get("_measurements_read", [])
        reads = mcp_server._measurement_uses(db.parts_of(conn, project_id), db.project_files_of(conn, project_id))
        return db.measurements_of(conn, project_id), reads[part["id"]]

    async def confirm_fit(request):
        sent = await body_of(request)
        export_id = word(sent, "export_id", "choose the downloaded fit test")
        value = sent.get("value_mm")

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            with db.transaction(conn):
                if not fit_tests.is_coupon(part):
                    raise _Refused(409, "Choose a downloaded fit test.")
                run = db.latest_run(conn, part["id"], summary=True)
                measurements, names = fit_inputs(conn, part, run)
                printer_toml = db.get_project(conn, part["project_id"])["printer_toml"]
                if not export_id or export_id != fit_tests.export_id(conn, part, run, measurements, names, printer_toml):
                    raise _Refused(409, "Download the current fit test at its saved dimensions and print it before confirming.")
                previous = conn.execute(
                    "SELECT CASE WHEN stepped THEN selected_mm END AS selected_mm, outcome"
                    " FROM fit_observations WHERE export_id = ?", (export_id,)
                ).fetchone()
                if previous is not None:
                    if previous["outcome"] != "fits" or previous["selected_mm"] != value or isinstance(value, bool):
                        raise _Refused(409, "This print already has a result. Correct the measurement or download a new test.")
                    return {"confirmed": True}
                stepped = fit_tests.steps(run)
                guesses = {row["name"]: row["value"] for row in measurements if row["provisional"] and row["name"] in names}
                chosen = None
                # The steps are the question only while the stepped value is still a guess;
                # once it is settled, the same print confirms whatever else it tests.
                if stepped and stepped[0] in guesses:
                    if value not in stepped[1] or isinstance(value, bool):
                        raise _Refused(400, f"choose which step fit: {', '.join(f'{v:g}' for v in stepped[1])}")
                    chosen = (stepped[0], float(value))
                elif value is not None and not stepped:
                    raise _Refused(400, "this fit test prints one size, so there is no step to choose")
                fit_tests.confirm(conn, part["project_id"], measurements, names, chosen, run)
            if chosen and chosen[1] != guesses[chosen[0]]:
                rows = list(db.parts_of(conn, part["project_id"]))
                reads = mcp_server._measurement_uses(rows, db.project_files_of(conn, part["project_id"]))
                engine_run.want_rebuild(
                    [r["id"] for r in rows if r["kind"] == "part" and not r["archived"] and chosen[0] in reads.get(r["id"], [])], part["project_id"]
                )
            return {"confirmed": True}

        return await acted(work)

    async def test_print(request):
        """The test print of a system from above, its numbers to read."""
        params = request.path_params
        glb = await query(lambda conn: _run_glb(conn, params["project_id"], params["part"], request.query_params.get("run", "")))
        if glb is None:
            raise _Refused(404, "that picture is gone")
        return Response(await anyio.to_thread.run_sync(lambda: fit_rooms.numbered(glb)), media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def fit_room(request):
        """Which place of a system's test print is right, or that none is. Every part of the system follows."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            run = db.latest_ok_run(conn, part["id"])
            try:
                if undo := word(sent, "undo", "undo is the answer to take back"):
                    return fit_rooms.undo(conn, undo)
                said = fit_rooms.answer(conn, part, json.loads(run["stats"]) if run else {}, word(sent, "fit", "fit is which of them") or None, sent.get("said"), word(sent, "export_id", "export_id is the file that was printed") or None)
                db.add_message(conn, part["project_id"], "event", said["event"], {"scoped": True})  # of the whole system, so in its own chat
                return said
            except fit_rooms.Refused as why:
                raise _Refused(409, str(why)) from None

        return await acted(work)

    async def part_label(request):
        """Name a spot the person clicked, or move the label of that name there."""
        sent = await body_of(request)
        part_id = request.path_params["part_id"]

        def work(conn):
            point = sent.get("point")
            if not (
                isinstance(point, list)
                and len(point) == 3
                and all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in point)
            ):
                raise _Refused(400, "point must be three numbers in mm")
            if sent.get("preview") is True:
                from . import features

                run = db.latest_ok_run(conn, part_id)
                if not run or run["id"] != sent.get("run_id"):
                    return {"role": None}
                feature = features.hit(labels.catalogue(run), point)
                return {"role": feature["kind"] if feature else None}
            name = word(sent, "name", "a label needs a name", db.NAME_LIMIT)
            if sent.get("role") is not None and not sent.get("run_id"):
                raise _Refused(400, "Pick the feature on the current build.")
            try:
                mcp_server.place_label(conn, part_id, name, point, sent.get("role"), sent.get("run_id"))
            except ValueError as exc:
                raise _Refused(400, str(exc))
            return {"ok": True}

        return await acted(work)

    async def part_label_rename(request):
        sent = await body_of(request)
        part_id = request.path_params["part_id"]

        def work(conn):
            to = word(sent, "name", "a label needs a name", db.NAME_LIMIT)
            try:
                db.rename_label(conn, part_id, request.path_params["name"], to)
            except ValueError as exc:
                raise _Refused(400, str(exc))
            return {"ok": True}

        return await acted(work)

    async def part_label_delete(request):
        def work(conn):
            try:
                db.delete_label(conn, request.path_params["part_id"], request.path_params["name"])
            except ValueError as exc:
                raise _Refused(404, str(exc))
            return {"ok": True}

        return await acted(work)

    async def part_view(request):
        """Keep the view the person is looking at under a name."""
        sent = await body_of(request)

        def work(conn):
            name = word(sent, "name", "a view needs a name", db.NAME_LIMIT)
            try:
                db.save_view(conn, request.path_params["part_id"], name, sent.get("at"), sent.get("from"), sent.get("across"), "person")
            except (TypeError, ValueError) as exc:
                raise _Refused(400, str(exc))
            return {"ok": True}

        return await acted(work)

    async def part_view_delete(request):
        def work(conn):
            try:
                db.delete_view(conn, request.path_params["part_id"], request.path_params["name"], "person")
            except ValueError as exc:
                raise _Refused(404, str(exc))
            return {"ok": True}

        return await acted(work)

    async def part_rename(request):
        """Call a part something else, in the words a person typed."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            try:
                db.call_part(conn, part["id"], word(sent, "name", "name must be what to call the part"))
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            now = _part_row(conn, part["id"])
            return {"id": part["id"], "name": now["name"], "title": now["title"], "was": part["name"]}

        return await acted(work)

    async def project_folder(request):
        """Promote a one-part container into a folder of parts, and name it."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            name = word(sent, "name", "name must be what to call the folder", db.NAME_LIMIT)
            if not name:
                raise _Refused(400, "name must be what to call the folder")
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            db.promote_to_folder(conn, project_id, name)
            return next(row for row in _projects(conn) if row["id"] == project_id)

        return await acted(work)

    async def part_move(request):
        """Carry a part into another project, its history and its chat with it, and the parts it places."""
        sent = await body_of(request)

        def work(conn):
            part_id = request.path_params["part_id"]
            project_id = word(sent, "project_id", "project_id must be the project to move the part into")
            if not project_id:
                raise _Refused(400, "project_id must be the project to move the part into")
            if conn.execute("SELECT 1 FROM parts WHERE id = ?", (part_id,)).fetchone() is None:
                raise _Refused(404, "no such part")
            target = db.get_project(conn, project_id)
            if target is None:
                raise _Refused(404, "no project")
            try:
                with db.transaction(conn):
                    before = conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0]
                    copies = db.move_design(conn, part_id, project_id)
                    reset = before != project_id and fit_tests.reset_suggestions(conn, project_id, target["printer_toml"])
            except ValueError as exc:
                raise _Refused(409, str(exc)) from None
            if reset:
                # The incoming material can also invalidate a gap shared with siblings.
                mcp_server.rebuild_print_checks(conn, project_id)
            if copies:
                # Nothing has built a copy yet, so it has no picture.
                engine_run.want_rebuild(list(copies.values()), project_id)
            return {"id": copies.get(part_id, part_id), "project_id": project_id}

        return await acted(work)

    async def take_down(links):
        """A deleted part's links come down with it: its token goes with the row, so
        nothing could take them down later. Best effort, because a delete offline
        still deletes."""
        for row in links:
            try:
                await anyio.to_thread.run_sync(lambda row=row: share.remove(row))
            except share.ShareError as exc:
                print(f"could not take down {share.url_of(row['share_id'])}: {exc}", flush=True)

    async def part_archive(request):
        """Hide a part without deleting it, or bring it back."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            archived = sent.get("archived", True)
            if not isinstance(archived, bool):
                raise _Refused(400, "archived must be true or false")
            was_archived = bool(part["archived"])
            project_id, flag = db.archive_part(conn, part["id"], archived=archived)
            # While archived, background rebuilds skip this part; if a shared file or
            # measurement changed since its last build, queue a rebuild on unarchive.
            if was_archived and not flag and part["current_revision_id"] is not None:
                run = db.latest_run(conn, part["id"], revision_id=part["current_revision_id"])
                if run is not None:
                    stale = mcp_server._measurement_stale(conn, project_id, part, run["started_at"])
                    if not stale:
                        mod_changed = conn.execute(
                            "SELECT MAX(r.created_at) FROM part_revisions r JOIN parts p ON p.id = r.part_id"
                            " WHERE p.project_id = ? AND p.kind NOT IN ('part', 'code')",
                            (project_id,),
                        ).fetchone()[0]
                        stale = bool(mod_changed and mod_changed > run["started_at"])
                    if stale:
                        engine_run.want_rebuild([part["id"]], project_id)
            return {"id": part["id"], "project_id": project_id, "archived": flag}

        return await acted(work)

    async def part_delete(request):
        links = []

        def work(conn):
            part_id = request.path_params["part_id"]
            links.extend(conn.execute("SELECT * FROM shares WHERE part_id = ?", (part_id,)).fetchall())
            try:
                project_id, whole = db.delete_part(conn, part_id)
                on_hand.warm(again=True)
                publish_desk.forget(part_id)
            except ValueError:
                raise _Refused(404, "no such part") from None
            return {"deleted": part_id, "project_id": project_id, "project_deleted": whole}

        response = await acted(work)
        await take_down(links)
        return response

    async def project_delete(request):
        links = []

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            links.extend(
                conn.execute(
                    "SELECT shares.* FROM shares JOIN parts ON parts.id = shares.part_id WHERE parts.project_id = ?",
                    (project_id,),
                ).fetchall()
            )
            db.delete_project(conn, project_id)
            publish_desk.forget(project_id)
            on_hand.warm(again=True)
            return {"deleted": project_id}

        response = await acted(work)
        await take_down(links)
        return response

    async def part_params(request):
        """Build at the values on the sliders, without touching the source."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if sent.get("expected_revision_id", part["current_revision_id"]) != part["current_revision_id"]:
                raise _Refused(409, "The part changed. Check the new size again.")
            values = _values(conn, part, sent.get("values"))
            if not typed.saving(part["id"]):
                trials.cancel(part["id"])
            try:
                run_id, result = engine_run.run_build(conn, part["id"], overrides=values or None, attempt=sent.get("attempt"))
            except engine_run.Unwanted as moved_on:
                raise _Refused(409, str(moved_on)) from None
            # Moving a guide invalidates a card for its old position. Slider
            # previews never post new questions to the conversation.
            fit = (result.get("stats") or {}).get("object_fit")
            if fit:
                current = {s["name"]: s for s in fit.get("spans", [])}
                mcp_server._retire_asks(
                    conn, part["project_id"],
                    lambda ask, _: ask.get("pocket") == part["id"] and ask["state"] == "open"
                    and (ask.get("section") or ask.get("projection"))
                    and mcp_server._outdated_card(ask, current.get(ask["name"])),
                )
            typed.tried(conn, run_id, names_in(sent, "typed"))
            run = _run_row(conn, run_id)
            return {"build": _part_build(conn, part["project_id"], part, run)}

        return await acted(work)

    def names_in(sent, key):
        names = sent.get(key) or []
        if not isinstance(names, list) or not all(isinstance(n, str) for n in names):
            raise _Refused(400, f"{key} takes a list of names")
        return names

    async def part_sizes(request):
        """The list of the part's sizes in its chat, for somebody who picked that question. nurb has the answer itself."""

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            row = mcp_server._part(conn, part["project_id"], part["name"])
            words, card = mcp_server.sizes_card(row, mcp_server.sizes_of(conn, row))
            return {"message": db.add_message(conn, part["project_id"], "assistant", words, {"tool": "show_sizes", **card}, part=part["name"])}

        return await acted(work)

    async def part_let_go(request):
        """The page has left the part, or just opened it: a size typed there and never saved goes."""
        return await acted(lambda conn: {"let_go": typed.let_go(conn, lambda: _part_row(conn, request.path_params["part_id"]))})

    async def part_open(request):
        """Somebody opened this part, so nurb gets its parts at hand while nothing else is asked for. Touches no store."""
        engine_run.want_warm(request.path_params["part_id"])
        return JSONResponse({"ok": True})

    async def part_params_call_off(request):
        """A newer size is waiting, so stop checking the one before it. With `stop` somebody stopped it, and it ends also
        where it has not begun. Touches no store."""
        sent = await body_of(request)
        if sent.get("stop") is True and isinstance(sent.get("attempt"), str):
            engine_run.stop(sent["attempt"])
            return JSONResponse({"called_off": True})
        return JSONResponse({"called_off": engine_run.call_off(sent.get("attempt"))})

    async def part_variant_save(request):
        """Save the slider values under a name on the part, or replace that variant's."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            params = _params_of(conn, part)
            values = variants.snapshot(params, _values(conn, part, sent.get("values")))
            try:
                name = variants.check_name(sent.get("name"))
                # The page asks for a new one by name. A copy of the page from before that replaces one of that name.
                warning = saved_sizes.save(conn, part, name, values, by=" by hand", new=sent.get("new") is True)
            except trials.Refused as exc:
                raise _Refused(409, str(exc)) from None
            except engine_run.NeedsApproval:
                raise
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            by_hand(conn, part, f"Saved {name}.")
            return {"name": name, "values": values, **warning}

        return await acted(work)

    def by_hand(conn, part, said):
        """A line in the chat about what the person did to the part's saved sizes, which the agent hears of too."""
        db.add_message(conn, part["project_id"], "event", said, {}, part=part["name"])

    async def part_variant_rename(request):
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            try:
                name = saved_sizes.rename(conn, part, request.path_params["name"], sent.get("name"))
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            by_hand(conn, part, f"Renamed {request.path_params['name']} to {name}.")
            return {"name": name}

        return await acted(work)

    async def part_variant_delete(request):
        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            try:
                saved_sizes.delete(conn, part, request.path_params["name"], by=" by hand")
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            by_hand(conn, part, f"Deleted {request.path_params['name']}.")
            return {"ok": True}

        return await acted(work)

    async def part_apply(request):
        """Write the slider values into the signature, as a new revision."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if sent.get("expected_revision_id", part["current_revision_id"]) != part["current_revision_id"]:
                raise _Refused(409, "The part changed. Check the new size again.")
            values = _values(conn, part, sent.get("values"))
            current = conn.execute(
                "SELECT source, card_md FROM part_revisions WHERE id = ?",
                (part["current_revision_id"],),
            ).fetchone()
            try:
                source, written, skipped = edit.apply_to_source(current["source"], values)
            except edit.EditError as exc:
                raise _Refused(400, str(exc)) from None
            skipped = [{"name": name, "why": typed.why_tied(conn, part, name)} for name, _ in skipped]
            if not written:
                # Nothing moved off its default, so there is nothing to commit and
                # nothing to rebuild. A revision here would be a diff of nothing.
                run = db.latest_run(conn, part["id"])
                return {
                    "revision_id": part["current_revision_id"],
                    "revision": db.revision_ordinal(conn, part["current_revision_id"]),
                    "written": [],
                    "skipped": skipped,
                    "build": _part_build(conn, part["project_id"], part, run),
                }
            try:
                trial = trials.check(conn, part, values, source=source)
            except trials.Refused as exc:
                raise _Refused(409, str(exc)) from None
            plan = spec.follow(conn, part["project_id"], part["name"], values, trial.get("requirements", []))
            # Spoken the way the page labels them: the transcript is read by
            # whoever owns the printer, not by whoever reads the signature.
            spoken = ", ".join(name.replace("_", " ") for name in written)
            note = f"Applied {spoken} by hand"
            revision_id = db.add_revision(
                conn, part["id"], source, card_md=current["card_md"], note=note
            )
            # Other sizes the person is trying and has not saved stay on the page.
            trying = _values(conn, _part_row(conn, part["id"]), sent.get("trying"))
            run_id, _ = engine_run.run_build(conn, part["id"], overrides=trying or None)
            run = _run_row(conn, run_id)
            part = _part_row(conn, part["id"])  # its current revision has moved
            build = _part_build(conn, part["project_id"], part, run)
            # The transcript draws this as a build, the same as one a tool ran, filed
            # under the part so a folder's per-part conversation shows it.
            db.add_message(
                conn,
                part["project_id"],
                "event",
                f"Saved by hand: {edit.changed(current['source'], source) or spoken}.",
                {
                    "tool": "apply_params",
                    "summary": f"{part['name']} built: {run['status']}, "
                    f"{len(build['findings'])} findings",
                    "run_id": run_id,
                    "part_name": part["name"],
                },
                part=part["name"],
            )
            if plan:
                # The last plan card in the conversation reads as the current plan.
                db.add_message(conn, part["project_id"], "assistant", None,
                               {"tool": "apply_params", "summary": f"updated the plan for {part['name']}",
                                "type": "spec_pinned", "spec": plan}, part=part["name"])
            return {
                "revision_id": revision_id,
                "revision": db.revision_ordinal(conn, revision_id),
                "written": written,
                "skipped": skipped,
                "build": build,
            }

        return await acted(work)

    async def part_size(request):
        """Save one size somebody typed, or put it back: `was` is what they saw there, and `variant` the saved set of
        sizes it belongs to. `refused` says why nothing was saved, and `why` which kind of no it is."""
        sent = await body_of(request)
        name, variant = word(sent, "name", "name must be a size on this part"), word(sent, "variant", "variant must be a saved name") or None

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if part["archived"]:
                raise _Refused(409, "This part is archived. Unarchive it to change it.")
            if "." in name:
                # A setting of a shared file that no size of this part stands for.
                value, was = sent.get("value"), sent.get("was")
                if any(type(v) not in (int, float) or not math.isfinite(v) for v in (value, was)) or variant:
                    raise _Refused(400, "a shared size takes a number")
            else:
                value, was = (_values(conn, part, {name: sent.get(key)})[name] for key in ("value", "was"))
            if request.url.path.endswith("/nearest"):
                grid = sent.get("grid")
                return {"value": typed.nearest(conn, part, name, value, was, variant=variant,
                                               grid=grid if type(grid) in (int, float) and 0 < grid < 1e6 else None)}
            return typed.save(conn, lambda: _part_row(conn, part["id"]), name, value, was, variant=variant, undo=sent.get("undo") is True, attempt=sent.get("attempt"),
                              typed=[n for n in names_in(sent, "typed") if n != name],
                              trying=lambda now: _values(conn, now, sent.get("trying")))

        return await acted(work)

    # Where each click could go, worked out while the person types a size. Memory only: a
    # click is about the part as it stands, and saving looks again.
    hand_plans = {}

    async def part_hand_plan(request):
        """Whether an edge can be rounded or a hole added where the person clicked, and what
        there is to choose. `piece` names the part clicked in an assembly: the change goes
        into that part's own design."""
        sent = await body_of(request)
        kind, piece = sent.get("kind"), word(sent, "piece", "piece must be a part's name")
        spots = [sent.get("at"), sent.get("normal")]
        if kind not in ("round", "hole") or not all(
            isinstance(s, list) and len(s) == 3 and all(type(v) in (int, float) and math.isfinite(v) for v in s) for s in spots
        ):
            raise _Refused(400, "Send kind, at and normal: what to do, where, and which way that face points.")

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            values = _values(conn, part, sent.get("values"))
            made = engine_run.by_hand(conn, part, "plan", attempt=sent.get("attempt"), name=part["name"], values=values, kind=kind,
                                      at=spots[0], normal=spots[1], piece=piece or None)
            if "refused" in made:
                return made
            target = mcp_server._part(conn, part["project_id"], made["part"])
            if target is None or target["source"] != made["source"]:
                return {"refused": "The part changed since you clicked. Click the spot again."}
            if target["archived"]:
                return {"refused": "This part is archived. Unarchive it to change it."}
            key = db.new_id()
            hand_plans[key] = (target["id"], target["current_revision_id"], values if target["id"] == part["id"] else None, made)
            while len(hand_plans) > 32:
                hand_plans.pop(next(iter(hand_plans)))
            return {"id": key, "part_id": target["id"], "part": target["name"], "size": made["size"], "asks": made["asks"]}

        return await acted(work)

    async def part_hand(request):
        """Save one worked out change: a named step in the part's source, built and checked
        here first, at these sizes and at others. `refused` says why it was not saved."""
        sent = await body_of(request)
        size, stay = sent.get("size"), sent.get("stay") or {}
        if type(size) not in (int, float) or not 0 < size < 1e6 or not isinstance(stay, dict):
            raise _Refused(400, "size takes a number of mm above zero")

        def work(conn):
            found = hand_plans.get(sent.get("plan"))
            if found is None:
                return {"refused": "nurb started again since you clicked. Click the spot again."}
            part_id, revision_id, values, made = found
            moved = {"refused": "The part changed since you clicked. Click the spot again."}
            part = _part_row(conn, part_id)
            if part["current_revision_id"] != revision_id:
                return moved
            full = mcp_server._part(conn, part["project_id"], part["name"])
            saved_sizes = [("at the part's saved sizes", {}), *(
                (f"in {v['name']}", v["values"]) for v in variants.of(full["card_md"], _params_of(conn, part)))]
            placed = _grouping(conn, part["project_id"])[1]
            done = engine_run.by_hand(conn, part, "write", made=made, size=size, stay=stay, saved=saved_sizes,
                                      assemblies=[name for name, uses in placed.items() if part["name"] in uses])
            if "refused" in done:
                return done
            try:
                late = trials.guard_sources(conn, part["project_id"], {("part", part["name"]): done["source"]})
            except trials.Refused as exc:
                return {"refused": str(exc)}
            part = mcp_server._part(conn, part["project_id"], part["name"])
            if part is None or part["current_revision_id"] != revision_id:
                return moved
            where = done["where"]
            hole = made["kind"] == "hole"
            note = f"{size:g} mm hole by hand" if hole else f"Rounded {size:g} mm by hand"
            with consent.from_here(conn, part["project_id"]):
                saved = db.add_revision(conn, part_id, done["source"], card_md=part["card_md"], note=note)
            if late:
                trials.unfinished(conn, [part_id])
            hand_plans.pop(sent.get("plan"), None)
            # At the sizes on the page, saved or not: a change by hand changes none of them.
            run_id, _ = engine_run.run_build(conn, part_id, overrides=values or None)
            run = _run_row(conn, run_id)
            part = _part_row(conn, part_id)
            build = _part_build(conn, part["project_id"], part, run)
            # Clicked in an assembly, the part has to be named: the chat is about all of them.
            whose = "" if part_id == request.path_params["part_id"] else f" of the {part['name'].replace('_', ' ')}"
            an = "an" if re.match(r"8|1[18](\D|$)", f"{size:g}") else "a"
            did = f"You added {an} {size:g} mm hole on {where}{whose}." if hole else f"You rounded an edge{whose} at {size:g} mm, {'between' if ' and ' in where else 'on'} {where}."
            db.add_message(conn, part["project_id"], "event", did, {
                "tool": "hand_edit", "summary": f"{part['name']} built: {run['status']}, {len(build['findings'])} findings",
                "run_id": run_id, "part_name": part["name"],
            }, part=part["name"])
            # The one on the page is built again by the page, at the position it shows.
            asked = request.path_params["part_id"]
            engine_run.want_rebuild([p["id"] for p in db.parts_of(conn, part["project_id"])
                                     if part["name"] in placed.get(p["name"], []) and p["id"] != asked and not p["archived"]], part["project_id"])
            return {"part_id": part_id, "revision_id": saved, "before": revision_id, "param": done["param"],
                    "problems": done["problems"], "later": done["later"]}

        return await acted(work)

    async def part_material(request):
        """Give this part its own material, or null to print in the project's, as a
        new revision of its card, and build it, since the warp check reads it."""
        sent = await body_of(request)

        def work(conn):
            row = _part_row(conn, request.path_params["part_id"])
            part = mcp_server._part(conn, row["project_id"], row["name"])
            try:
                revision_id = mcp_server.choose_part_material(conn, part, sent.get("material"))
            except mcp_server.Refused as exc:
                raise _Refused(400, str(exc)) from None
            if revision_id is not None:
                engine_run.run_build(conn, part["id"])
            part = mcp_server._part(conn, row["project_id"], row["name"])
            run = db.latest_run(conn, part["id"])
            return {
                "material": mcp_server.card_material(part["card_md"]),
                "build": _part_build(conn, part["project_id"], part, run),
            }

        return await acted(work)

    async def part_side(request):
        """Lay this part on another side to print: `normal` is the flat face that goes on the
        bed, read off the part as it stands with `up` as its build direction. Null puts it
        back the way it was designed. The checks read the side, so the part is built again."""
        sent = await body_of(request)
        normal, up = sent.get("normal"), sent.get("up") or [0, 0, 1]
        numbers = [v for side in (normal or [], up) for v in side] if all(isinstance(side, (list, type(None))) for side in (normal, up)) else ["?"]
        if (normal is not None and len(normal) != 3) or len(up) != 3 or not all(isinstance(v, (int, float)) and math.isfinite(v) for v in numbers) or (normal is not None and not any(normal)) or not any(up):
            raise _Refused(400, "normal must be the direction the face points, as three numbers, or null")

        def work(conn):
            from . import sides

            row = _part_row(conn, request.path_params["part_id"])
            part = mcp_server._part(conn, row["project_id"], row["name"])
            try:
                revision_id = mcp_server.choose_side(conn, part, sides.side_down(up, normal) if normal else None)
            except mcp_server.Refused as exc:
                raise _Refused(400, str(exc)) from None
            if revision_id is not None:
                _build_as_shown(conn, part)
            return {"side": mcp_server.card_side(mcp_server._part(conn, row["project_id"], row["name"])["card_md"])}

        return await acted(work)

    async def part_in_place(request):
        """Print this assembly in place, as one object, or as separate pieces. Its card keeps the
        choice, and the checks read it, so the assembly is built again."""
        sent = await body_of(request)

        def work(conn):
            row = _part_row(conn, request.path_params["part_id"])
            part = mcp_server._part(conn, row["project_id"], row["name"])
            try:
                revision_id = mcp_server.choose_in_place(conn, part, sent.get("in_place"))
            except mcp_server.Refused as exc:
                raise _Refused(400, str(exc)) from None
            if revision_id is not None:
                _build_as_shown(conn, part)
            return {"in_place": sent["in_place"]}

        return await acted(work)

    def _build_as_shown(conn, part):
        """Build again at the sizes on the page, saved or not: how it goes on the bed changes none of them."""
        was = db.latest_run(conn, part["id"], summary=True)
        engine_run.run_build(conn, part["id"], overrides=json.loads(was["overrides"] or "null") if was else None)

    # The Print views laid out last, newest last. By version, so one page splitting a part by
    # color never takes away the plates another is showing. Memory only, like the plates.
    beds = {}
    one_bed = asyncio.Lock()

    async def bed_of(part_id, values, by_color, along=False):
        """The part's Print view at these values, laid out again when anything it was laid
        out from has changed. `along` lays what it can't be used without beside it."""

        def prepare(conn):
            part = _part_row(conn, part_id)
            now = _values(conn, part, values)
            run = _run_for(conn, part, now)
            if run["glb"] is None:
                raise _Refused(409, failures.said(run["error"]))
            finer = plate.finer_of(conn, part["project_id"])
            # The steps of a design with wires put on nothing at the end, and with made() what is only shown is on no list anyway.
            stats = json.loads(run["stats"] or "{}")
            drawn = None if stats.get("_circuit") or stats.get("making") else (run["glb"], _run_source(conn, part["project_id"], part["name"], run["id"]))
            needed = list(goes_with.Needs(conn, part["project_id"]).of(part["name"], stats.get("fits") or []).items()) if along else []
            # Those are made of their own code too.
            theirs = [[name, many, *next([row["current_revision_id"], row["card_md"]] for row in db.parts_of(conn, part["project_id"]) if row["name"] == name)] for name, many in needed]
            return engine_run.part_identity(conn, part_id), now, finer, json.dumps([part_id, by_color, finer, fill_key(conn, part, now, None), *([theirs] if theirs else [])]), drawn, needed

        try:
            identity, now, finer, key, drawn, needed = await query(prepare)
            # Asked twice at once, for the plates and for their price, it is still one layout.
            async with one_bed:
                bed = next((b for b in beds.values() if b.key == key), None)
                if bed is None:
                    def work():
                        made = saved_beds.find(key)
                        if made is None:
                            from . import instructions

                            # The order of assembly takes a big one many seconds, so it is worked out from the build on the page while the worker lays the plates.
                            with concurrent.futures.ThreadPoolExecutor(1) as pool:
                                last = drawn and pool.submit(instructions.goes_on_last, *drawn)
                                made = engine_run.print_geometry(identity, overrides=now or None, by_color=by_color, finer=finer, beside=needed)
                                made["beside"] = engine_run.without_last(made["beside"], made.pop("shown"), last.result() if last else [])
                            saved_beds.keep(key, made)
                        return made

                    made = await anyio.to_thread.run_sync(work)
                    bed = _Bed(key, db.new_id(), made, identity, {"values": now, "by_color": by_color, "finer": finer, "beside": needed})
                    beds[bed.version] = bed
                    for old in list(beds)[:-FILLS_KEPT]:
                        beds.pop(old, None)
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        return bed

    async def part_print(request):
        """What the Print view shows: see `engine_run._print_in_process`."""
        sent = await body_of(request)
        part_id = request.path_params["part_id"]
        bed = await bed_of(part_id, sent.get("values"), sent.get("by_color") is True, sent.get("along") is True)
        def ids(conn):
            project_id = _part_row(conn, part_id)["project_id"]
            offered = bool(bed.made.get("finer")) and plate.offers_finer(conn, project_id)
            return offered, {row["name"]: (row["id"], part_names.called(row)) for row in db.parts_of(conn, project_id)}

        offered, named = await query(ids)
        # Called what the assembly steps call it.
        makes = project_files.prints_called(bed.made["pieces"], {name: title for name, (_, title) in named.items()})
        return JSONResponse({
            **{k: v for k, v in bed.made.items() if k in ("bed", "arranger", "colors", "beside", "in_place")},
            # A piece is laid on another side by its own part's id.
            "pieces": [{**piece, "id": named.get(piece["name"], (part_id, None))[0], "label": project_files.print_called(piece, makes)} for piece in bed.made["pieces"]],
            "price": bed.price,
            "finer": {**bed.made["finer"], "offered": offered} if bed.made.get("finer") else None,
            "files": len(bed.files()),
            "plates": [
                {"pieces": p["pieces"], "colors": p["colors"], "nozzle": p.get("nozzle"), "tower": p.get("tower"), "crowded": p.get("crowded", False), "glb_url": f"/api/parts/{part_id}/print/{bed.version}/{i}.glb"}
                for i, p in enumerate(bed.made["plates"])
            ],
        }, headers={"Cache-Control": "no-store"})

    async def part_print_glb(request):
        bed = beds.get(request.path_params["version"])
        index = request.path_params["index"]
        if bed is None or index >= len(bed.made["plates"]):
            return JSONResponse({"error": "that plate is out of date"}, status_code=404)
        return Response(bed.made["plates"][index]["glb"], media_type="model/gltf-binary", headers={"Cache-Control": "no-store"})

    async def part_print_export(request):
        """One color's plate, or all of one nozzle's, as a 3MF. The whole part goes out through `part_export`."""
        sent = await body_of(request)
        bed = await bed_of(request.path_params["part_id"], sent.get("values"), sent.get("by_color") is not False, sent.get("along") is True)
        files, index = bed.files(), sent.get("plate")
        if not isinstance(index, int) or isinstance(index, bool) or not 0 <= index < len(files):
            raise _Refused(400, "plate must be the plate's number, counting from 0")
        number, nozzle = files[index]
        try:
            made = await anyio.to_thread.run_sync(lambda: engine_run.print_geometry(
                bed.identity, overrides=bed.meta["values"] or None, want="3mf", plate=number, **bed.asked(nozzle),
            ))
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        headers = {"Content-Disposition": _named(await exported(request.path_params["part_id"], made["filename"])), "Cache-Control": "no-store"}
        if made["note"]:
            headers["X-Nurb-Print-Settings"] = " ".join(made["note"].split())
        return Response(made["bytes"], media_type=EXPORTS["3mf"], headers=headers)

    async def part_print_slice(request):
        """What every color's plate, or every nozzle's, costs together."""
        sent = await body_of(request)
        part_id = request.path_params["part_id"]
        bed = await bed_of(part_id, sent.get("values"), sent.get("by_color") is not False, sent.get("along") is True)
        if bed.price is None:
            price = await slice_part(part_id, bed)
            if price["kind"] != "slice":
                return JSONResponse(price)
            bed.price = price
        return JSONResponse(bed.price)

    # What the offer of a finer nozzle says, by what it is about, newest last. Seconds to make again.
    finer_offers = {}
    one_offer = asyncio.Lock()

    async def finer_offer(project_id, key, geometry):
        """How much longer the small pieces take through the finer nozzle, and the smallest of their letters
        drawn with each. None when no slicer can say, and then nothing is offered."""

        def prepare(conn):
            from . import checks, slicing

            block = mcp_server.printer_block(db.get_project(conn, project_id)["printer_toml"])
            choice, finer = machines.resolve(block), plate.finer_of(conn, project_id)
            model = checks.profiles().get(choice["profile"]) or {}
            if finer is None or not model.get("slicer"):
                return None
            setup = choice["profile"], model["slicer"], model.get("slicer_app") or None, (block.get("material") or "PLA").upper()
            try:
                return (_slicing_job(*setup, finer["now"], block.get("process"), block.get("filament")),
                        _slicing_job(*setup, finer["size"], None, block.get("filament"), finer=True), finer)
            except slicing.Unavailable:
                return None

        def work(usual, small, finer):
            from . import slicing, toolpaths

            with temporary_folder() as scratch:
                def through(made, slicer, name, arrange):
                    # The lock for one slice at a time, so a price somebody waits for goes in between.
                    with one_slicer:
                        return sliced(made, slicer, name, arrange)

                def sliced(made, slicer, name, arrange):
                    model = pathlib.Path(scratch) / f"{name}.3mf"
                    model.write_bytes(made["bytes"])
                    gcode = model.with_suffix(".gcode")
                    colors = made["colors"] if slicer["multicolor"] else None
                    try:
                        return slicer["job"](model, gcode, colors, made["tuned"]["settings"], arrange)[0][0], gcode
                    except slicing.Waiting:
                        return None, None
                    except slicing.Unavailable:
                        # The same way out as for a price: the time without the changes of filament.
                        return (slicer["job"](model, gcode, None, made["tuned"]["settings"], arrange)[0][0], gcode) if colors and arrange else (None, None)

                # The whole print against the whole print: small parts take less time beside
                # the rest than on a plate of their own, so by themselves they promise too little.
                took = []
                for nozzle, slicer in (("all", usual), (finer["now"], usual), (finer["size"], small)):
                    made = geometry("slice", finer, nozzle)
                    took.append(through(made, slicer, f"file{len(took)}", True)[0] if made["bytes"] else 0)
                if None in took:
                    return None
                pictures, close = None, geometry("closeup", finer, None)
                if close.get("window"):
                    drawn = [through(close, slicer, name, False)[1] for slicer, name in ((usual, "one_usual"), (small, "one_small"))]
                    if all(drawn):
                        made = [toolpaths.picture(g.read_text(encoding="utf-8", errors="replace"), close["window"], close["colors"] if s["multicolor"] else None, close["piece"]) for g, s in zip(drawn, (usual, small))]
                        pictures = [f"data:image/png;base64,{base64.b64encode(p).decode()}" for p in made] if all(made) else None
            return {"longer": slicing.longer(took[1] + took[2] - took[0]), "pictures": pictures}

        async with one_offer:
            if key not in finer_offers:
                said, ready = None, await query(prepare)
                if ready:
                    try:
                        said = await anyio.to_thread.run_sync(lambda: work(*ready))
                    except Exception:  # an offer that can't be made is no offer, and never an error on the page
                        said = None
                finer_offers[key] = said
                for old in list(finer_offers)[:-FILLS_KEPT]:
                    finer_offers.pop(old, None)
        return JSONResponse({"offer": finer_offers[key]}, headers={"Cache-Control": "no-store"})

    async def part_finer(request):
        """What the offer in a part's Print view says. The page asks once the plates and the price are there."""
        sent = await body_of(request)
        bed = await bed_of(request.path_params["part_id"], sent.get("values"), False)
        return await finer_offer(bed.identity[1], bed.key, lambda want, finer, nozzle: engine_run.print_geometry(
            bed.identity, overrides=bed.meta["values"] or None, want=want, finer=finer, nozzle=nozzle,
        ))

    async def project_finer(request):
        """The same for the project's print plate, for the project's own printer."""
        project_id = request.path_params["project_id"]
        plan = await query(lambda conn: plate.inputs(conn, project_id))
        chosen = plan.groups.get(plan.default) or []

        def key(conn):
            runs = [[p["id"], p["current_revision_id"], p["card_md"]] for p in db.parts_of(conn, project_id)]
            return json.dumps([project_id, chosen, runs, db.get_project(conn, project_id)["printer_toml"], plate.finer_of(conn, project_id)], default=str)

        return await finer_offer(project_id, await query(key), lambda want, finer, nozzle: engine_run.plate_geometry(
            plan.database, project_id, chosen, plan.names, fmt=want, finer=finer, nozzle=nozzle,
        ))

    async def project_finer_choice(request):
        """A yes to that offer, a no for good, or everything back on one nozzle."""
        sent = await body_of(request)
        project_id = request.path_params["project_id"]
        choice, count = sent.get("choice"), sent.get("count")
        if choice not in ("yes", "no", "back"):
            raise _Refused(400, "choice must be yes, no or back")
        some = f"{count} small part{'' if count == 1 else 's'}" if isinstance(count, int) and not isinstance(count, bool) and 0 < count < 1000 else "the small parts"

        def work(conn):
            finer = plate.finer_of(conn, project_id)
            if choice == "no":
                plate.decline_finer(conn, project_id)
            else:
                plate.change(conn, project_id, finer=choice == "yes")
            if finer:
                said = f"You put {some} on a plate for the {finer['size']} nozzle." if choice == "yes" else f"You kept everything on the {finer['now']} nozzle." if choice == "no" else f"You put everything back on the {finer['now']} nozzle."
                db.add_message(conn, project_id, "event", said, {}, part=word(sent, "part", "part must be a part's name") or None)
            return {"choice": choice}

        return await acted(work)

    async def part_prints(request):
        part_id = request.path_params["part_id"]
        if request.method == "GET":
            return await acted(lambda conn: {"downloads": print_compare.downloads(conn, _part_row(conn, part_id))})
        if request.headers.get("content-type") == "application/octet-stream":
            data = await request.body()
            if not data or len(data) > MESH_KEEP_LIMIT:
                raise _Refused(400, "Choose an STL scan up to 100 MB.")
            args = dict(scan_bytes=data, units="mm", export_id=request.query_params.get("export_id"))
        else:
            args = await body_of(request)
            if args.keys() - {"export_id", "axis", "measured_mm", "photo_sha256"}:
                raise _Refused(400, "Choose one measurement, photo or scan.")
        try:
            work = await query(lambda conn: print_compare.prepare(conn, _part_row(conn, part_id), args))
            return JSONResponse(await anyio.to_thread.run_sync(work))
        except ValueError as exc:
            raise _Refused(400, str(exc)) from None

    async def part_revisions(request):
        """The part's history, newest first."""

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            rows = db.list_revisions(conn, part["id"])
            if rows and units.project(conn, part["project_id"]):
                params = db.params_of(conn, part["id"])
                source = conn.execute("SELECT source FROM part_revisions WHERE id = ?", (part["current_revision_id"],)).fetchone()["source"]
                for row in rows:
                    row.update({key: units.moved(row[key], params, source) for key in ("change", "group_change") if row[key]})
            rows = db.with_programs(conn, part, rows)
            boards = board_orders.by_revision(conn, part["id"])
            return {"revisions": [{**_revision_entry(part["project_id"], part, row), **({"board": boards[row["id"]]} if row["id"] in boards else {})} for row in rows]}

        return await acted(work)

    async def part_revision(request):
        """One earlier revision, to look at. Reading it builds nothing and changes nothing."""

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            revision = db.get_revision(conn, part["id"], request.path_params["revision_id"])
            if revision is None and (program := _program_of_revision(conn, part, request.path_params["revision_id"])):
                return _program_view(conn, part["project_id"], part, program, db.get_revision(conn, program["id"], request.path_params["revision_id"]))
            if revision is None:
                raise _Refused(404, f"{part['name']} has no such revision")
            return _revision_view(conn, part["project_id"], part, revision)

        return await acted(work)

    async def part_compare(request):
        def read(conn):
            part = _part_row(conn, request.path_params["part_id"])
            try:
                return revision_compare.prepare(conn, part, request.path_params["revision_id"],
                                                request.path_params["other"])
            except ValueError as exc:
                raise _Refused(409, str(exc)) from None

        data, blobs = await query(read)
        try:
            result, glb = await anyio.to_thread.run_sync(lambda: revision_compare.compare(data, blobs, render=True))
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        return JSONResponse({**result, "glb": base64.b64encode(glb).decode()}, headers={"Cache-Control": "no-store"})

    def restored_program(conn, part, program, revision_id):
        """Only the program goes back, so nothing is built."""
        try:
            now = db.restore_program(conn, program["id"], revision_id)
        except ValueError:
            raise _Refused(400, "The code is already like that.") from None
        said = f"Restored rev {db.revision_ordinal(conn, revision_id)} of the program {program['name']}"
        db.add_message(conn, part["project_id"], "event", f"{said}.", {"tool": "restore_revision", "summary": said, "part_name": part["name"]}, part=part["name"])
        part = _part_row(conn, part["id"])
        build = _part_build(conn, part["project_id"], part, db.latest_run(conn, part["id"]))
        return {"revision_id": part["current_revision_id"], "revision": db.revision_ordinal(conn, now), "build": build, "program": program["name"]}

    async def part_restore(request):
        """Bring an earlier revision back as a new one, and build it."""
        sent = await body_of(request)

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            expected = word(sent, "expected_revision_id", "expected_revision_id must be a revision id") or None
            if request.url.path.endswith("/restore") and (program := _program_of_revision(conn, part, request.path_params["revision_id"])):
                return restored_program(conn, part, program, request.path_params["revision_id"])
            try:
                before = request.path_params["revision_id"]
                if request.url.path.endswith("/reapply"):
                    if expected != part["current_revision_id"]:
                        raise trials.Refused("The part changed. Compare the current revision again.")
                    revision_id = revision_compare.reapply(
                        conn, part, before, word(sent, "parameter", "Choose a dimension."), sent.get("comparison_key")
                    )
                else:
                    revision_id = trials.restore(conn, part, before, expected=expected)
            except LookupError as exc:
                raise _Refused(404, str(exc)) from None
            except (db.RevisionMoved, trials.Refused) as exc:
                raise _Refused(409, str(exc)) from None
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            # A saved size that came back is what the person wants to see.
            size = db.restored_size(conn, db.get_revision(conn, part["id"], before))
            saved = size and variants.find(db.get_revision(conn, part["id"], revision_id)["card_md"], size[0], _params_of(conn, part))
            run_id, _ = engine_run.run_build(conn, part["id"], overrides=saved["values"] if saved else None)
            run = _run_row(conn, run_id)
            part = _part_row(conn, part["id"])
            build = _part_build(conn, part["project_id"], part, run)
            note = db.get_revision(conn, part["id"], revision_id)["note"]
            # Filed under the part, so a folder's per-part conversation shows it.
            db.add_message(
                conn,
                part["project_id"],
                "event",
                f"{note}." if size else f"{note} of {part['name']}.",
                {
                    "tool": "restore_revision",
                    "summary": f"{part['name']} built: {run['status']}, {len(build['findings'])} findings",
                    "run_id": run_id,
                    "part_name": part["name"],
                },
                part=part["name"],
            )
            return {
                "revision_id": revision_id,
                "revision": db.revision_ordinal(conn, revision_id),
                "build": build,
                **({"variant": size[0]} if size else {}),
            }

        return await acted(work)

    async def part_export(request):
        """The part as a file, built at the values the page is holding."""
        sent = await body_of(request)
        name, fmt, body, note = await export_part(request.path_params["part_id"], sent.get("format"), sent.get("values"))
        headers = {
            "Content-Disposition": _named(f"{name}.{fmt}"),
            "Cache-Control": "no-store",
        }
        if note:
            # What the 3MF carries besides geometry, for the note under the button.
            # A header is one line, and a slicer's reason can run to several.
            headers["X-Nurb-Print-Settings"] = " ".join(note.split())
        return Response(body, media_type=EXPORTS[fmt], headers=headers)

    async def exported(part_id, filename):
        """The build worker's name for a file, which begins with the part's own, as somebody finds it on their disk."""
        part = await query(lambda conn: _part_row(conn, part_id))
        return part_names.exported(part) + filename.removeprefix(part["name"])

    async def export_part(part_id, wanted, sent_values):
        """(name, format, bytes, note): the part as a file, for the page's download and
        the agent's export_part alike, so both carry the same settings and say so."""

        def prepare(conn):
            """Everything the file needs that the store knows, and nothing slower."""
            part = _part_row(conn, part_id)
            fmt = str(wanted or "").lower()
            if fmt not in EXPORTS:
                raise _Refused(400, f"nurb exports {', '.join(EXPORTS)}, not {fmt!r}")
            values = _values(conn, part, sent_values)
            if fmt in ("glb", "gif"):
                # The viewer's geometry is already stored; only a different set of
                # values is worth a rebuild.
                run = _run_for(conn, part, values)
                if run["glb"] is None:
                    raise _Refused(409, failures.said(run["error"]))
                return part_names.exported(part), fmt, run["glb"], None, None, None, None
            # Only the part's identity under the lock. Exporting it is a round trip to
            # the build worker, which imports the CAD kernel when it is not warm yet,
            # and that is seconds of a held lock: a frozen app (issue #296).
            try:
                identity = engine_run.part_identity(conn, part["id"])
            except ValueError as exc:
                raise _Refused(409, str(exc)) from None
            record = None
            fit_export = None
            if fmt in ("3mf", "stl"):
                record = print_compare.snapshot(conn, part, fmt, values)
                run = db.latest_run(conn, part["id"], summary=True)
                if run and (fit_tests.is_coupon(part) or json.loads(run["stats"]).get("_fit_inputs")):
                    measured, names = fit_inputs(conn, part, run)
                    basis = fit_tests.basis(conn, part, run, measured, names) if fit_tests.default_values(run, values) else None
                    printer = db.get_project(conn, part["project_id"])["printer_toml"]
                    fit_export = (part["id"], run["id"], basis, fit_tests.print_machine(conn, part, printer))
            return part_names.exported(part), fmt, None, identity, values or None, fit_export, record

        name, fmt, body, identity, overrides, fit_export, record = await query(prepare)
        note = None
        if fmt == "gif":
            body = await anyio.to_thread.run_sync(lambda: turntable.gif(body))
        elif body is None:
            try:
                body, _, note, count = await anyio.to_thread.run_sync(
                    lambda: engine_run.export_geometry(identity, fmt, overrides=overrides, include_piece_count=True)
                )
            except ValueError as exc:
                raise _Refused(409, str(exc)) from None
            await query(lambda conn: fit_versions.handed_out(conn, conn.execute("SELECT project_id FROM parts WHERE id = ?", (part_id,)).fetchone()[0], [part_id]))
            # Gaps between pieces laid out on a bed are not part dimensions.
            if record is not None and count == 1 and len(body) <= MESH_KEEP_LIMIT:
                await query(lambda conn: print_compare.remember(conn, part_id, record, body))
        if fit_export is not None:
            part_id, run_id, basis, machine = fit_export

            def remember(conn):
                part = conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone()
                run = db.latest_run(conn, part_id, summary=True) if part is not None else None
                if run is None or run["id"] != run_id:
                    return
                measured, names = fit_inputs(conn, part, run)
                current = fit_tests.basis(conn, part, run, measured, names)
                payload = {"id": db.new_id(), "values": basis, "machine": machine} if basis is not None and basis == current else None
                db.set_run_result(conn, run_id, "fit_export", payload)

            await query(remember)
        return name, fmt, body, note

    # The assemblies' steps that were looked at last, each from one run. Memory only: made again in seconds.
    plans = {}

    def steps_in(run_id):
        """The steps of this run, which count as looked at now, or none. By when they were made, eight designs opened elsewhere took them from the page somebody was in."""
        if run_id not in plans:
            return []
        plans[run_id] = plans.pop(run_id)
        return plans[run_id][1]

    # A page asks again whenever anything about its part may have moved, and does not call off
    # what it asked before. Each of those once worked the same steps out for itself, twenty at a
    # time beside a big assembly, and none of them ever finished.
    # A picture for a window as large as a 6K screen takes a gigabyte of memory while it's drawn, so those take turns. All others come
    # three times sooner side by side.
    one_plan, one_sharp, one_moving = asyncio.Lock(), asyncio.Lock(), threading.Lock()
    # The designs that wait until nurb looks for their ways in.
    wanted = []
    # {run id: how the pieces of those steps move, or how far nurb is with working it out}
    step_moving = {}

    async def plan_of(request):
        """(run id, title, steps): how this goes together, read off its build at the values
        the page is holding. The page shows these steps and the PDF prints them."""
        its, steps = await steps_of(request)
        return its.run_id, its.title, steps

    async def steps_of(request, *, on_a_phone=False):
        """A phone gets the steps of the shape it shows, also when the source has moved on since or doesn't build now."""
        sent = await body_of(request)

        def prepare(conn):
            part = _part_row(conn, request.path_params["part_id"])
            run = _shown(conn, part, db.latest_run(conn, part["id"])) if on_a_phone else None
            run = run or _run_for(conn, part, _values(conn, part, sent.get("values")))
            if run["glb"] is None:
                raise _Refused(409, failures.said(run["error"]))
            try:
                return project_files.together(conn, part, run)
            except project_files.Miswired as why:
                raise _Miswired(409, str(why)) from None

        its = await query(prepare)
        cut, beam, blade, bit = its.cut, its.beam, its.blade, its.bit
        # Another sheet or saw is another plan, though the build is the same.
        basis = its.names, cut and (cut["unit"], [s["sheet_said"] for s in cut["stocks"]], len(cut["sheets"])), beam and [(s["material"], s["size"]) for s in beam["sheets"]], blade and [(s["material"], s["mirrored"]) for s in blade["sheets"]], bit and [(s["material"], s["size"], s["bit"]) for s in bit["sheets"]]
        basis = *basis, its.wires and json.dumps(its.wires, sort_keys=True), its.needs
        async with one_plan:
            kept = plans.get(its.run_id)
            if not kept or kept[0] != basis:
                await make_plan(its, basis, quietly=bool(sent.get("ahead")))
            return its, steps_in(its.run_id)

    async def make_plan(its, basis, quietly=False):
        from . import instructions, raster, step_moves

        def make():
            key = hashlib.sha256(its.glb).hexdigest()
            known = step_moves.facts(key)
            if not known and its.glb.count(b'"mesh"') > LARGE_DESIGN and not instructions.outdated(its.glb):
                known = step_moves.measured(its, engine_run._telling(its.waiting), quietly)
                if known:
                    step_moves.keep_facts(key, known)
            instructions.recall(known)
            try:
                return its.steps()
            finally:
                if (new := instructions.remembered()).keys() - known.keys():
                    step_moves.keep_facts(key, new)

        try:
            steps = await anyio.to_thread.run_sync(make)
        except (ValueError, raster.Unrenderable) as exc:
            raise _Refused(409, str(exc)) from None
        except Exception:
            traceback.print_exc()
            raise _Refused(409, "nurb couldn't work out the steps for this design. That is a fault in nurb, not in the design.") from None
        run_id = its.run_id
        plans[run_id] = (basis, steps)
        for old in list(plans)[:-FILLS_KEPT]:
            plans.pop(old, None)
        for old in [key for key in step_moving if key not in plans]:
            step_moving.pop(old)
        step_moving[run_id] = {"done": 0, "total": 0, "shapes": [], "key": hashlib.sha256(its.glb).hexdigest() + json.dumps(basis, sort_keys=True, default=str)}

    UNASKED = 10  # s. A page asks every few seconds for as long as it is open

    def work_out_moves(run_id, row, steps):
        """How the pieces move in these steps, beside everything else and only once a page asked: it has their pictures already."""
        from . import step_moves

        def say(done, total):
            if step_moving.get(run_id) is not row:
                raise step_moves.Outdated
            if wanted and time.monotonic() - row["asked"] > UNASKED:
                raise TimeoutError  # nobody looks at these any more, and somebody waits for others
            row.update(done=done, total=total)

        ids, eyes = places.ids(steps), {}

        def answer(found, more=False):
            told, shapes = found
            if told:
                # The first of several is for somebody who waits for the film, which goes on from no picture.
                if not (more and not row["shapes"]):
                    eyes.update(eyes or told.get("eyes") or step_moves.eyes(steps, ids))
                told = {**told, "eyes": eyes, "n": len(row["shapes"]), **({"more": True} if more else {})}
            row["shapes"].append(shapes)
            row.update(told=told, over=not more)

        try:
            found = step_moves.find(row["key"])
            if found is None:
                if not row.get("told"):  # for a film right away, whatever else nurb is looking for
                    answer(step_moves.first(steps, ids), more=True)
                wanted.append(row)
                with one_moving:
                    wanted.remove(row)
                    say(0, 0)
                    found = step_moves.beside(steps, ids, say, lambda: time.monotonic() - row["asked"] < 5, lambda some: answer(some, more=True), lambda: ids.index(row["at"]) if row.get("at") in ids else None)
                answer(found)
                step_moves.keep(row["key"], ({**found[0], "eyes": eyes}, found[1]) if found[0] else found)
            else:
                answer(found)
        except step_moves.Outdated:
            pass
        except TimeoutError:
            row.pop("asked")  # the next page that asks starts it again
        except Exception:
            traceback.print_exc()  # what was found until then stays, and a film of pieces that appear in their places is there in any case
            try:
                if row.get("told"):
                    row.update(told={k: v for k, v in row["told"].items() if k != "more"}, over=True)
                else:
                    answer(step_moves.at_once(steps, ids))
            except Exception:
                traceback.print_exc()  # the steps keep their pictures
                row.update(told=None, over=True)

    async def part_steps(request):
        """The assembly steps for the page to show, each with where its pictures are."""
        try:
            run_id, title, steps = await plan_of(request)
        except _Miswired as why:
            return JSONResponse({"title": "", "needs": {"pieces": [], "things": []}, "steps": [], "trouble": why.said})
        url, names = f"/api/parts/{request.path_params['part_id']}/steps/{run_id}", places.ids(steps)
        place, unit = await query(lambda conn: (places.carried(conn, request.path_params["part_id"], steps), units.project(conn, _part_row(conn, request.path_params["part_id"])["project_id"])))
        steps = inches.told(steps, unit, titles=True)
        return JSONResponse({"title": title, "place": place, "needs": steps[0]["needs"], **({"moves": f"{url}/moves", "shapes": f"{url}/shapes"} if "whole" in steps[-1] else {}), "moving": hashlib.sha256(step_moving[run_id]["key"].encode()).hexdigest()[:16], **({"wires": steps[0]["wires"]} if "wires" in steps[0] else {}), "steps": [
            {
                **({"groups": step["groups"]} if "groups" in step else {}),
                **({"use": step["use"]} if "use" in step else {}),
                **({"careful": True} if step.get("careful") else {}),
                **{k: step[k] for k in ("more", "wrong", "wire", "draws", "says", "check", "code", "notes", "watch", "turn", "joints", "compare", "board", "arrived", "first") if step.get(k)},
                **({"wires": step["wires"]} if "wires" in step else {}),
                **({"try": step["try"]} if "try" in step else {}),
                **({"feels": step["feels"]} if "feels" in step else {}),
                "id": names[n], "heading": step["heading"], "text": step["text"], "uses": step["uses"],
                "pictures": [{"url": f"{url}/{n}/{k}.png", "label": label, **({"fits": True} if hasattr(shot, "pixels") else {})} for k, (shot, _, label) in enumerate(step["pictures"])],
                "hardware": [
                    {"url": f"{url}/{n}/{k}.png", "count": count, "name": name}
                    for k, (_, count, name) in enumerate(step["hardware"], len(step["pictures"]))
                ],
                **({"things": [{**({"url": f"{url}/{n}/{k}.png"} if getattr(shot, "what", True) else {}), "count": count, "name": name} for k, (shot, count, name) in enumerate(step["things"], len(step["pictures"]) + len(step["hardware"]))]} if step.get("things") else {}),
            }
            for n, step in enumerate(steps) if not step.get("paper")
        ]})

    async def part_step_moves(request):
        """How the pieces move in these steps, as `step_moves.told` has it: `state` is "working" until something is known, which starts with the first page that asks, and "none" when there is nothing to put together.
        With `more` nurb still looks for better ways, at the step `at` first, and `n` says which shapes belong to this answer."""
        row = step_moving.get(request.path_params["run_id"])
        if row is None:
            return JSONResponse({"error": "those steps are out of date"}, status_code=404)
        steps = steps_in(request.path_params["run_id"])
        if not row.get("over"):
            new, row["asked"] = "asked" not in row, time.monotonic()
            row["at"] = request.query_params.get("at") or row.get("at")  # the page that only looks ahead doesn't know
            if new:
                threading.Thread(target=work_out_moves, args=(request.path_params["run_id"], row, steps), name="moves", daemon=True).start()
            if not row.get("told") or request.query_params.get("after") == str(row["told"]["n"]):  # the page has that one
                return JSONResponse({"state": "working", "done": row["done"], "total": row["total"]})
        return JSONResponse({"state": "ready", **row["told"]} if row["told"] else {"state": "none"})

    async def part_played(request):
        """One recorded run of the job a design has to do: see `trying.film`."""
        asked = request.path_params
        said = await query(lambda conn: trying.film(conn, _part_row(conn, asked["part_id"]), asked["key"], asked["job"], asked["which"]))
        return JSONResponse(said or {"error": "there is no such run of this design"}, status_code=200 if said else 404)

    async def part_step_shapes(request):
        """The corners and triangles of what moves, for the numbers in `part_step_moves`."""
        row = step_moving.get(request.path_params["run_id"])
        n = request.query_params.get("n", "")
        if row is None or not n.isdecimal() or int(n) >= len(row["shapes"]):
            return JSONResponse({"error": "those steps are out of date"}, status_code=404)
        return Response(row["shapes"][int(n)], media_type="application/octet-stream", headers={"Cache-Control": "no-store"})  # the same run can get another plan, with other shapes

    async def part_step_way(request):
        """The way of a step's wire on its picture of the same size, for the page to draw it once."""
        params = request.path_params
        steps = steps_in(params["run_id"])
        if params["step"] >= len(steps) or not steps[params["step"]].get("draws"):
            return JSONResponse({"error": "no wire is drawn here"}, status_code=404)
        width, height = _asked_size(request)
        return JSONResponse(steps[params["step"]]["pictures"][0][0].way(width / 2, height / 2))

    async def part_step_picture(request):
        from . import instructions, raster, seat

        params = request.path_params
        steps = steps_in(params["run_id"])
        if params["step"] >= len(steps) or params["picture"] >= sum(len(steps[params["step"]].get(k, ())) for k in ("pictures", "hardware", "things")):
            return JSONResponse({"error": "those steps are out of date"}, status_code=404)
        step = steps[params["step"]]
        big = params["picture"] < len(step["pictures"])
        # Twice what the page shows it at. Several share the page, so they are drawn smaller.
        width, height = (instructions.STEP_PICTURE if len(step["pictures"]) == 1 else instructions.SEVERAL) if big else (240, 180)
        dark = request.query_params.get("theme") == "dark"
        if big and isinstance(step["pictures"][params["picture"]][0], seat.Spot):
            width, height = seat.SIZE
        if big and hasattr(step["pictures"][params["picture"]][0], "pixels"):
            # One of the wiring lays itself out for the room it gets, and its words stay readable in it.
            width, height = _asked_size(request)
        sharp = _sharp(request, width, height) if big else 1
        bare = bool(step.get("draws")) and big and request.query_params.get("bare") == "1"
        shot, look = step["pictures"][params["picture"]][0] if big else None, None
        if hasattr(shot, "painted"):
            # A board of their own looks like the one they ordered: in its company's color, with its name and number.
            def name(conn):
                part = _part_row(conn, params["part_id"])
                try:
                    return project_files.titled(part), board_orders.state(conn, part["id"], shot.record)["number"]
                except own_board.Refused:
                    return project_files.titled(part), 1

            color = request.query_params.get("board")
            look = color if color in board_picture.COLORS else "green", *await query(name)
            step = {**step, "pictures": [(shot.painted(*look), None, "") if n == params["picture"] else one for n, one in enumerate(step["pictures"])]}
        async with one_sharp if sharp > 1 else contextlib.nullcontext():
            if await request.is_disconnected():
                return Response(status_code=204)  # went on to another step while this one waited
            try:
                body = await anyio.to_thread.run_sync(lambda: raster.encode_png(instructions.picture(step, params["picture"], width, height, dark, bare, sharp)))
            except raster.Unrenderable as exc:
                raise _Refused(409, str(exc)) from None
        return Response(body, media_type="image/png", headers={"Cache-Control": "private, max-age=86400"})

    # The last few sets of steps for phones, by the name of the set: {a picture's name: what draws it}.
    phone_sets = {}

    async def part_phone_steps(request):
        """The steps as a phone keeps them, with a name for the set that never means another one."""
        from . import phone_steps

        try:
            its, steps = await steps_of(request, on_a_phone=True)
        except _Miswired as why:
            raise _Refused(409, why.said) from None

        def look(conn):
            """How a board of their own is painted: with its number."""
            own, number = next((shot for step in steps for shot, *_ in step["pictures"] if hasattr(shot, "painted")), None), 1
            if own:
                with contextlib.suppress(own_board.Refused):
                    number = board_orders.state(conn, request.path_params["part_id"], own.record)["number"]
            return ("green", its.title, number), places.carried(conn, request.path_params["part_id"], steps)

        painted, place = await query(look)
        unit = await query(lambda conn: units.project(conn, its.waiting["project_id"]))
        told, draws = await anyio.to_thread.run_sync(lambda: phone_steps.told(steps, its.title, its.glb, painted, unit))
        phone_sets.pop(told["set"], None)
        phone_sets[told["set"]] = draws
        for old in list(phone_sets)[:-FILLS_KEPT]:
            phone_sets.pop(old)
        return JSONResponse({**told, "place": place})

    async def part_phone_picture(request):
        """One picture of such a set. After a restart the set has to be asked for again, and has the same name then."""
        from . import phone_steps, raster

        make = phone_sets.get(request.path_params["set"], {}).get(request.path_params["name"])
        if make is None:
            raise _Refused(404, "those steps are out of date")
        try:
            body = await anyio.to_thread.run_sync(lambda: phone_steps.drawn(make, request.query_params.get("theme") == "dark"))
        except raster.Unrenderable as exc:
            raise _Refused(409, str(exc)) from None
        return Response(body, media_type="image/png")

    async def part_place(request):
        """Where somebody is in the steps, and on POST where they went."""
        sent = await body_of(request) if request.method == "POST" else None
        if sent is not None:
            says, ago = {key: sent[key] for key in places.SAYS if sent.get(key) is not None}, sent.get("ago", 0)
            if any(type(value) is not places.SAYS[key] for key, value in says.items()) or not 0 < len(says.get("step", "")) <= 80 or says.get("end") not in (None, "first", "last") or type(ago) is not int:
                raise _Refused(400, "Say which step it is.")

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if sent is None:
                return {"place": places.of(conn, part["id"])}
            now, _ = places.move(conn, part["id"], says, ago)
            if now and places.on_it(board_link.SENT.get(part["project_id"])):
                places.coded(conn, part["project_id"])
                now = places.of(conn, part["id"])
            return {"place": now}

        return await acted(work)

    def own_board_of(conn, request, sent=None):
        """(part, run, record) of a design with a circuit board of its own, or a refusal."""
        part = _part_row(conn, request.path_params["part_id"])
        if "run_id" in request.path_params:
            run = conn.execute("SELECT r.* FROM build_runs r JOIN part_revisions v ON v.id = r.revision_id WHERE r.id = ? AND v.part_id = ?", (request.path_params["run_id"], part["id"])).fetchone()
        else:
            run = _run_for(conn, part, _values(conn, part, (sent or {}).get("values")))
        record = json.loads(run["stats"] or "{}").get("_circuit") or {} if run else {}
        if "own_board" not in record:
            raise _Refused(404, "this design has no circuit board of its own")
        return part, run, record

    async def part_own_board(request):
        """What the step "Order your board" shows: the board, its file, who makes it, and why there is none."""
        sent = await body_of(request)

        def work(conn):
            part, run, record = own_board_of(conn, request, sent)
            return {**board_page.told(conn, part, record, project_files.titled(part)), "pictures": f"/api/parts/{part['id']}/own-board/{run['id']}"}

        return await acted(work)

    async def part_own_board_picture(request):
        color, hole = request.query_params.get("color", "green"), "#161b22" if request.query_params.get("theme") == "dark" else "#ffffff"
        if request.query_params.get("on") == "raised":
            hole = "#1e252f" if hole == "#161b22" else "#eef2f8"
        wide = _asked_size(request)[0]

        def work(conn):
            part, _, record = own_board_of(conn, request)
            try:
                return board_page.picture(conn, part, record, project_files.titled(part), request.path_params["which"], wide, color, hole)
            except (LookupError, KeyError) as why:
                raise _Refused(404, str(why)) from None

        from . import raster

        pixels = await query(work)
        body = await anyio.to_thread.run_sync(lambda: raster.encode_png(pixels))
        return Response(body, media_type="image/png", headers={"Cache-Control": "no-store"})

    async def part_own_board_save(request):
        """The ZIP for a company, read back before anybody gets it. From here on it has its number."""
        sent = await body_of(request)

        def work(conn):
            part, run, record = own_board_of(conn, request, sent)
            if json.loads(run["overrides"] or "{}") or typed.not_saved(conn, part, run):
                raise _Refused(409, "Save the new size first. The board is ordered as the design is saved.")
            number = board_orders.state(conn, part["id"], record)["number"]
            try:
                name, data = board_orders.save(conn, part["id"], run["revision_id"], record, project_files.titled(part))
            except board_files.Faulty as why:
                raise _Refused(409, str(why)) from None
            db.add_message(conn, part["project_id"], "event", f"Saved the files of board {number}.", {"tool": board_page.SAVED, "board": number}, part=part["name"])
            return name, data

        name, data = await query(work)
        return Response(data, media_type="application/zip", headers={"Content-Disposition": _named(name), "Cache-Control": "no-store"})

    async def part_own_board_ordered(request):
        """This board is on its way, from that company. With `back`, the design goes back to it too."""
        sent = await body_of(request)
        number, maker = sent.get("number"), word(sent, "maker", "maker must be the company's name", most=40)
        if type(number) is not int:
            raise _Refused(400, "number must be the board's number")

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if sent.get("back"):
                if (then := board_page.said(conn, part, number)) is None:
                    raise _Refused(409, f"The chat no longer has the place where you saved board {number}. Open History and restore the design from that day.")
                try:
                    mcp_server.rewind(conn, part["project_id"], then, f"board {number}")
                except mcp_server.Refused as why:
                    raise _Refused(409, str(why)) from None
            try:
                board_orders.ordered(conn, part["id"], number, maker)
            except LookupError as why:
                raise _Refused(404, str(why)) from None
            if not sent.get("back"):
                db.add_message(conn, part["project_id"], "event", f"Ordered board {number}{f' at {maker}' if maker else ''}.", {"tool": "order_board", "board": number}, part=part["name"])
            return {"number": number}

        return await acted(work)

    def _wiring(conn, part, run):
        """The wired table of one build, also while a check of it fails."""
        from . import wiring_steps

        record = json.loads(run["stats"] or "{}").get("_circuit")
        if not record:
            raise _Refused(404, "this design has no wiring")
        return wiring_steps.of(record)

    async def part_loose_wires(request):
        """What to look at when some wires of the design may be loose, by their numbers: the words, and where the picture is."""
        sent = await body_of(request)
        wires = sent.get("wires")
        if not isinstance(wires, list) or not all(type(n) is int for n in wires):
            raise _Refused(400, "wires is a list of the numbers of wires")

        def read(conn):
            part = _part_row(conn, request.path_params["part_id"])
            run = _run_for(conn, part, _values(conn, part, sent.get("values")))
            table = _wiring(conn, part, run)
            try:
                return run["id"], table.loose(wires, sent.get("closed") is not False), table.rows()
            except ValueError as why:
                raise _Refused(404, str(why)) from None

        run_id, said, rows = await query(read)
        name = "-".join(map(str, wires))
        return JSONResponse({**said, "wires": rows, "url": f"/api/parts/{request.path_params['part_id']}/wiring/{run_id}/{name}.png"})

    async def part_inside(request):
        """The look inside the case, for the build on the page: which pieces are the case, the faces and cables in it, and the distances."""
        sent = await body_of(request)

        def read(conn):
            part = _part_row(conn, request.path_params["part_id"])
            run = _run_for(conn, part, _values(conn, part, sent.get("values")))
            record = json.loads(run["stats"] or "{}").get("_circuit")
            if not record or run["glb"] is None:
                raise _Refused(404, "this design has no electronics to look at")
            return run["id"], record, run["glb"]

        run_id, record, glb = await query(read)
        seen = await anyio.to_thread.run_sync(lambda: inside.seen(record, glb))
        if seen is None:
            raise _Refused(404, "no part in it says which way it looks")
        faces = [{**face, "picture_url": f"/api/inside/{run_id}/{face['called']}.png"} for face in seen["faces"]]
        return JSONResponse({**{k: v for k, v in seen.items() if k not in ("lost", "missing")}, "faces": faces, "id": run_id})

    async def inside_picture(request):
        def read(conn):
            run = _run_row(conn, request.path_params["run_id"])
            record = json.loads(run["stats"] or "{}").get("_circuit") if run else None
            if not record or run["glb"] is None:
                raise _Refused(404, "that build is gone")
            return record, run["glb"]

        record, glb = await query(read)
        png = await anyio.to_thread.run_sync(lambda: inside.picture(record, glb, request.path_params["called"]))
        if png is None:
            raise _Refused(404, "that part has no face")
        return Response(png, media_type="image/png", headers={"Cache-Control": "private, max-age=86400"})

    async def part_loose_picture(request):
        params = request.path_params

        def read(conn):
            run = _run_row(conn, params["run_id"])
            if run is None:
                raise _Refused(404, "that build is gone")
            return _wiring(conn, None, run)

        table = await query(read)
        wires = [int(n) for n in params["wires"].split("-") if n.isdecimal() and len(n) < 5]
        try:
            table.loose(wires)
        except ValueError as why:
            raise _Refused(404, str(why)) from None
        width, height = _asked_size(request)
        from . import raster

        body = await anyio.to_thread.run_sync(lambda: raster.encode_png(table.loose_pixels(wires, width / 2, height / 2, request.query_params.get("theme") == "dark")))
        return Response(body, media_type="image/png", headers={"Cache-Control": "private, max-age=86400"})

    async def part_instructions(request):
        """The same steps as a PDF: the button's own, with no agent in the loop."""
        run_id, title, steps = await plan_of(request)
        from . import raster

        try:
            def read(conn):
                run = _run_row(conn, run_id)
                record = json.loads(run["stats"] or "{}").get("_circuit") or {}
                try:
                    number = board_orders.state(conn, request.path_params["part_id"], record)["number"] if "own_board" in record else 1
                except own_board.Refused as no:
                    raise _Refused(409, no.people) from None
                part = _part_row(conn, request.path_params["part_id"])
                making = _page_stats(conn, part, json.loads(run["stats"] or "{}")).get("making") or {}
                return project_files.sheets_of(run, units.of_part(conn, part["id"])), number, units.project(conn, part["project_id"]), costs.on_paper(making.get("rows", ())) if record else None

            cut, number, unit, cost = await query(read)
            if cost and steps:  # only on the steps somebody prints at home: those of a published project are made by project_files alone
                steps = [{**steps[0], "groups": [*(steps[0].get("groups") or ()), cost]}, *steps[1:]]
            body = await anyio.to_thread.run_sync(lambda: project_files.steps_pdf(inches.told(steps, unit, titles=True), title, cut, number))
        except (ValueError, raster.Unrenderable) as exc:
            raise _Refused(409, str(exc)) from None
        headers = {"Content-Disposition": _named(f"{title} instructions.pdf"), "Cache-Control": "no-store"}
        return Response(body, media_type="application/pdf", headers=headers)

    def cut_run(conn, request, sent):
        part = _part_row(conn, request.path_params["part_id"])
        values = _values(conn, part, sent.get("values"))
        run = _run_for(conn, part, values)
        if run["glb"] is None:
            raise _Refused(409, failures.said(run["error"]))
        stats = json.loads(run["stats"] or "{}")
        ways = {row["how"] for row in (stats.get("making") or {}).get("rows", ())}
        if any(key not in stats and how in ways for key, how in (("_cut", "sheet"), ("_cnc", "cnc"), ("_laser", "laser"), ("_cutter", "cutter"), ("_leather", "leather"), ("_order", "ordered"))):
            # Built by a nurb from before it read flat pieces off a design.
            run_id, _ = engine_run.run_build(conn, part["id"], overrides=values or None)
            run = _run_row(conn, run_id)
        return part, values, run

    def worth_knowing(run, plan):
        """What the checks found that doesn't stop the cutting, on every sheet of the plan: nobody reads two lists before they cut."""
        for sheet in plan["sheets"]:
            sheet["notes"] = [*sheets.worth_knowing(json.loads(run["findings"] or "[]")), *sheet["notes"]]
        return plan

    async def part_sheets(request):
        """The panels laid out on sheets, or why there is no cut list and what to do about it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            have = units.of_part(conn, request.path_params["part_id"])
            try:
                plan = project_files.sheets_of(run, have, say=True)
            except sheets.Refused as why:
                cut = json.loads(run["stats"] or "{}").get("_cut") or []
                return {"refused": str(why).split("\n"), **cutlist.sizes_shown(*sheets.stocks_of(cut, have), sheets.saw_of(have))}
            if plan is None:
                raise _Refused(409, "Nothing in this design is cut from sheet.")
            return {"plan": worth_knowing(run, cutlist.shown(plan))}

        return await acted(work)

    async def part_laser(request):
        """The pieces laid out for the laser, or why there is no file and what to do about it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.laser_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
            except sheets.Refused as why:
                rows = json.loads(run["stats"] or "{}").get("_laser") or []
                return {"refused": str(why).split("\n"), **laser.sizes_shown(*laser.stocks_of(rows, units.of_part(conn, request.path_params["part_id"])))}
            if plan is None:
                raise _Refused(409, "Nothing in this design is cut on a laser.")
            return {"plan": worth_knowing(run, laser.shown(plan))}

        return await acted(work)

    async def part_laser_file(request):
        """One sheet as the SVG for the laser's own program, or the fit test for its material."""
        sent = await body_of(request)
        number = sent.get("sheet")
        test = word(sent, "test", "test must be the material to try")
        if not test and type(number) is not int:
            raise _Refused(400, "Send the sheet’s number, or test and its material.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            title = project_files.titled(part)
            try:
                if test:
                    rows = [row for row in json.loads(run["stats"] or "{}").get("_laser") or [] if row["material"] == test]
                    unit, machine, stocks = laser.stocks_of(rows, units.of_part(conn, request.path_params["part_id"]))
                    verdict = laser.judge(test, machine["light"])
                    if not rows or verdict["verdict"] != "ok":
                        raise _Refused(409, verdict["say"] if rows else "The design changed, and that material is no longer in it.")
                    return f"Fit test, {test}.svg".replace("/", "-").replace('"', ""), laser.fit_test(unit, stocks[0]["room"] if stocks else laser.AREA)[0]
                return project_files.sheet_file(laser, project_files.laser_of(run, units.of_part(conn, request.path_params["part_id"]), say=True), number, title)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None

        filename, body = await query(work)
        headers = {"Content-Disposition": _named(filename), "Cache-Control": "no-store"}
        return Response(body, media_type="image/svg+xml", headers=headers)

    async def part_cutter(request):
        """The pieces laid out on the mat, or why there is no file and what to do about it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.cutter_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
            except sheets.Refused as why:
                rows = json.loads(run["stats"] or "{}").get("_cutter") or []
                return {"refused": str(why).split("\n"), **cutter.sizes_shown(*cutter.stocks_of(rows, units.of_part(conn, request.path_params["part_id"])))}
            if plan is None:
                raise _Refused(409, "Nothing in this design is cut on a cutting machine.")
            return {"plan": cutter.shown(plan)}

        return await acted(work)

    async def part_cutter_file(request):
        """One mat as the SVG for the cutting machine's own program."""
        sent = await body_of(request)
        number = sent.get("sheet")
        if type(number) is not int:
            raise _Refused(400, "Send the mat’s number.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            title = project_files.titled(part)
            try:
                return project_files.sheet_file(cutter, project_files.cutter_of(run, units.of_part(conn, request.path_params["part_id"]), say=True), number, title)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None

        filename, body = await query(work)
        return Response(body, media_type="image/svg+xml", headers={"Content-Disposition": _named(filename), "Cache-Control": "no-store"})

    async def part_leather(request):
        """The flat pieces of leather, or why there is no pattern and what to do about it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.leather_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
            except sheets.Refused as why:
                return {"refused": str(why).split("\n")}
            if plan is None:
                raise _Refused(409, "Nothing in this design is leather.")
            return {"plan": leather_files.shown(plan)}

        return await acted(work)

    async def part_leather_file(request):
        """One file to cut leather by: the paper pattern, a machine's sheet, or the outlines for a die maker."""
        sent = await body_of(request)
        way, sheet, paper = sent.get("way"), sent.get("sheet", 1), sent.get("paper", "letter")
        if way not in ("paper", "die", "laser", "cutter") or type(sheet) is not int or paper not in cutlist.PAPERS:
            raise _Refused(400, "way must be paper, die, laser or cutter, with the sheet’s number, or letter or a4 for paper.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.leather_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
                if plan is None:
                    raise sheets.Refused("Nothing in this design is leather.")
                return leather_files.file(plan, way, project_files.titled(part), sheet=sheet, size=paper)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None

        filename, body, kind = await query(work)
        return Response(body, media_type=kind, headers={"Content-Disposition": _named(filename), "Cache-Control": "no-store"})

    async def part_cnc(request):
        """The pieces laid out for the CNC router, or why there is no file and what to do about it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.cnc_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
            except sheets.Refused as why:
                rows = json.loads(run["stats"] or "{}").get("_cnc") or []
                return {"refused": str(why).split("\n"), **cnc.sizes_shown(*cnc.stocks_of(rows, units.of_part(conn, request.path_params["part_id"])))}
            if plan is None:
                raise _Refused(409, "Nothing in this design is cut on a CNC router.")
            return {"plan": worth_knowing(run, cnc.shown(plan))}

        return await acted(work)

    async def part_cnc_file(request):
        """One sheet as the SVG for the person's own CAM program."""
        sent = await body_of(request)
        number = sent.get("sheet")
        if type(number) is not int:
            raise _Refused(400, "Send the sheet’s number.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            title = project_files.titled(part)
            try:
                return project_files.sheet_file(cnc, project_files.cnc_of(run, units.of_part(conn, request.path_params["part_id"]), say=True), number, title)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None

        filename, body = await query(work)
        return Response(body, media_type="image/svg+xml", headers={"Content-Disposition": _named(filename), "Cache-Control": "no-store"})

    async def usb_sticks(request):
        """The USB sticks that are plugged in, for the page that offers to save on one."""
        return JSONResponse({"sticks": [vars(one) for one in await asyncio.to_thread(sticks.sticks)]})

    async def part_cnc_stick(request):
        """Every file for a Shaper Origin, onto a stick that is plugged in."""
        sent = await body_of(request)
        path = word(sent, "stick", "Send which stick.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            try:
                plan = project_files.cnc_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None
            if not plan or not plan["machine"]["origin"]:
                raise _Refused(409, "These files aren’t for a Shaper Origin.")
            title = project_files.titled(part)
            return [(cnc.filename(plan, sheet, title), sheet["file"]) for sheet in plan["sheets"]]

        files = await query(work)
        try:
            name = await asyncio.to_thread(sticks.save, path, files)
        except sticks.NotSaved as why:
            raise _Refused(409, str(why)) from None
        return JSONResponse({"stick": name, "files": len(files)})

    async def part_cut_list(request):
        """The cut list as a PDF, for US Letter or A4."""
        sent = await body_of(request)
        paper = sent.get("paper") or "letter"
        if paper not in cutlist.PAPERS:
            raise _Refused(400, "Choose letter or a4.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            title = project_files.titled(part)
            try:
                plan = project_files.sheets_of(run, units.of_part(conn, request.path_params["part_id"]), say=True)
                if plan is None:
                    raise _Refused(409, "Nothing in this design is cut from sheet.")
                return title, cutlist.pdf(plan, title, paper)
            except sheets.Refused as why:
                raise _Refused(409, str(why).replace("\n", " ")) from None

        title, body = await query(work)
        headers = {"Content-Disposition": _named(f"{title} cut list.pdf"), "Cache-Control": "no-store"}
        return Response(body, media_type="application/pdf", headers=headers)

    async def part_order(request):
        """What to order, each piece with its checks, or why there is no file for it."""
        sent = await body_of(request)

        def work(conn):
            _, _, run = cut_run(conn, request, sent)
            try:
                found = project_files.order_of(run, units.of_part(conn, request.path_params["part_id"]))
            except sheets.Refused as why:
                raise _Refused(409, str(why)) from None
            return {**ordered.shown(*found), "glb_url": f"/api/parts/{request.path_params['part_id']}/order/{run['id']}.glb"}

        return await acted(work)

    async def part_order_glb(request):
        """The ordered pieces of one build lying flat, for the stage. Not a file to cut from."""

        def work(conn):
            run = conn.execute("SELECT r.* FROM build_runs r JOIN part_revisions v ON v.id = r.revision_id WHERE r.id = ? AND v.part_id = ?", (request.path_params["run_id"], request.path_params["part_id"])).fetchone()
            rows = json.loads(run["stats"] or "{}").get("_order") if run is not None else None
            if not rows or run["glb"] is None:
                raise _Refused(404, "The design changed, and that piece is no longer in it.")
            return rows, run["glb"]

        rows, glb = await query(work)
        body = await anyio.to_thread.run_sync(lambda: ordered.laid(rows, glb))
        return Response(body, media_type="model/gltf-binary", headers={"Cache-Control": "private, max-age=86400"})

    async def part_order_file(request):
        """One ordered piece as the DXF to upload, or as a page at true size. Without a name, the pages of every piece in one file."""
        sent = await body_of(request)
        paper = sent.get("paper")
        name = None if paper and "name" not in sent else word(sent, "name", "name must be the piece to save")
        if paper is not None and paper not in cutlist.PAPERS:
            raise _Refused(400, "Choose letter or a4.")

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            title = project_files.titled(part)
            try:
                unit, row = project_files.order_of(run, units.of_part(conn, request.path_params["part_id"]), name)
                if name is None:
                    body, _, left = project_files.all_on_paper(row, title, unit, paper)
                    return f"{title} on paper.pdf", body, " ".join(left)
                if paper is None:
                    return ordered.filename(row, unit), row["file"], ""
                return f"{row['name']} on paper.pdf", project_files.on_paper(row, title, unit, paper), ""
            except sheets.Refused as why:
                raise _Refused(409, str(why)) from None

        filename, body, left = await query(work)
        # A name can have what no file name can.
        headers = {"Content-Disposition": _named(re.sub(r'[/\\:]', "-", filename).replace('"', "'")), "Cache-Control": "no-store"}
        if left:
            headers["X-Nurb-Left-Out"] = urllib.parse.quote(left)
        return Response(body, media_type="application/pdf" if paper else "image/vnd.dxf", headers=headers)

    async def part_sheet_size(request):
        """The thickness of the person's sheet or the width of their blade, from the boxes in Make.
        Both go on the list in Settings. A thickness goes into the design too, so its joints move."""
        sent = await body_of(request)
        kind = sent.get("kind")
        size = word(sent, "size", "size must be text, like 0.703 in", most=40)
        if kind not in ("blade", "saw", "rip", "thickness", "sheet", "kerf", "area", "mat", "bit", "room", "reach", "model", "router") or not size:
            raise _Refused(400, "Send blade, saw, rip, thickness, sheet, kerf, area, mat, bit, room or reach, and its size, or model and its name.")

        def work(conn):
            part, values, run = cut_run(conn, request, sent)
            have = owned.read()
            try:
                if kind == "blade":
                    saws = [t for t in have["tools"] if "saw" in t["name"].lower()]
                    used = next((t for t in saws if t["name"] == sent.get("saw")), None) or next((t for t in saws if t.get("blade")), None) or next(iter(saws), None)
                    owned.add(tools=[{"name": used["name"] if used else "Saw", "blade": size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "saw":
                    if size not in ("Table saw", "Circular saw", "Jigsaw", "Hand saw"):
                        raise _Refused(400, "Choose a saw from the list.")
                    # A blade width typed before that was kept under "Saw", and it is this one's.
                    plain = next((t["name"] for t in have["tools"] if sheets.PLAIN_SAW.fullmatch(t["name"])), None)
                    if plain and not any(t["name"].casefold() == size.casefold() for t in have["tools"]):
                        owned.change("tools", plain, {"name": size})
                    else:
                        owned.add(tools=[{"name": size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "rip":
                    if len(owned.sizes(size)[1]) > 1:
                        raise _Refused(400, "The widest cut is one size, like 24 in or 600 mm.")
                    owned.add(tools=[{"name": (sheets.saw_of(have) or {}).get("name") or "Table saw", "takes": size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "model":
                    way, name = {"laser": (laser, "Laser cutter"), "cnc": (cnc, "CNC machine"), "cutter": (cutter, "Cricut")}.get(sent.get("way"), (None, None))
                    if not way or size not in owned.models_of(name):
                        raise _Refused(400, "Choose a model from the list.")
                    owned.pick_model((way.machine_of(have) or {}).get("name"), size, shown_in(sent))
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "router":
                    owned.cut_with(size)
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "area":
                    owned.add(tools=[{"name": (laser.machine_of(have) or {}).get("name") or "Laser cutter", "takes": size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind in ("bit", "room", "reach"):
                    owned.add(tools=[{"name": (cnc.machine_of(have) or {}).get("name") or "CNC machine", "takes" if kind == "reach" else kind: size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                if kind == "mat":
                    # Not "Cricut": a Cricut turns iron-on over by itself, and on another machine the person has to.
                    owned.add(tools=[{"name": (cutter.machine_of(have) or {}).get("name") or "Cutting machine", "takes": size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                material = word(sent, "material", "material must be text")
                stats = json.loads(run["stats"])
                beamed = next((p for p in (*(stats.get("_laser") or ()), *(stats.get("_cnc") or ())) if p["material"] == material and "thick" in p), None)
                row = laser.mine(have, material, round(beamed["thick"], 2)) if beamed else sheets.owned_sheet(have, {"material": material})
                if kind in ("sheet", "kerf"):
                    owned.add(materials=[{"name": row["name"] if row else material, kind: size}])
                    db.changed("tools", "tools", None)
                    return {"saved": True}
                mm = owned.sizes(size)[1][0]
                owned.add(materials=[{"name": row["name"] if row else material, "thickness": size}])
            except (ValueError, OSError) as exc:
                raise _Refused(400, str(exc)) from None
            db.changed("tools", "tools", None)
            name, value, tried = thicker(conn, part, values, json.loads(run["stats"]), material, mm)
            # The page puts it in the design the way it saves any size, once every panel is seen to follow it.
            return {"saved": True, "param": name, "value": value, **({"broke": True} if name is None and value is None and tried else {})}

        return await acted(work)

    def thicker(conn, part, values, stats, material, mm):
        """(size, value, tried): the size in the design that sets this sheet's thickness. (None, None) when no
        one size does, or none that still builds after it was `tried`, and (None, mm) when it is that thick already."""
        mine = lambda cut: {round(p["thick"], 3) for p in cut if "thick" in p and p["material"].casefold() == material.casefold()}  # noqa: E731
        flat = lambda stats: [*(stats.get("_cut") or ()), *(stats.get("_cnc") or ()), *(stats.get("_laser") or ()), *(stats.get("_cutter") or ())]  # noqa: E731
        now = sorted(mine(flat(stats)))
        # Two drawn a hair apart are one sheet, as they are on the layout.
        if not now or now[-1] - now[0] > sheets.AGREE:
            return None, None, False
        thick = now[0]
        if abs(thick - mm) < 0.005 and len(now) == 1:
            return None, mm, False
        found = []
        for p in _params_of(conn, part):
            at = values.get(p["name"], p.get("value", p.get("default")))
            if type(at) not in (int, float):
                continue
            for scale in (1.0, sheets.INCH):
                if abs(at * scale - thick) < 0.02:
                    named = bool(re.search(r"ply|thick|sheet|board|panel|wood|stock|material", p["name"], re.I))
                    found.append((not named, p["name"], round(mm / scale, 4)))
        broke = False
        for _, name, value in sorted(found):
            _, tried = engine_run.run_build(conn, part["id"], overrides={**values, name: value})
            broke = broke or tried["error"] is not None
            if tried["error"] is None and all(abs(t - mm) < 0.02 for t in mine(flat(tried["stats"]))):
                return name, value, True
        if found:
            # What was only tried must not stay on screen.
            engine_run.run_build(conn, part["id"], overrides=values or None)
        return None, None, broke

    def reviewed_bundle(conn, part, values, run, digest=None, *, offer_fixed=False):
        row = next(r for r in db.parts_of(conn, part["project_id"]) if r["id"] == part["id"])
        try:
            bundle = share.bundle(conn, row, run, values)
            review = publication.manifest(bundle)
        except share.Incomplete as exc:
            if not offer_fixed and not (isinstance(digest, str) and digest.startswith("fixed-")):
                raise _Refused(409, str(exc)) from None
            try:
                bundle = share.fixed_copy(row, run)
            except ValueError as refused:
                raise _Refused(409, str(refused)) from None
            review = publication.manifest(bundle)
            review.update(preview=False, fixed=str(exc), digest="fixed-" + publication.fingerprint(
                [review["digest"], requirements.input_digest(conn, part), values, str(exc)]
            ))
        except (ValueError, SyntaxError, edit.EditError) as exc:
            raise _Refused(409, str(exc)) from None
        if digest is not None and digest != review["digest"]:
            raise _Refused(409, "The part changed. Reopen Share to review it again.")
        return bundle, review

    async def on_publish_desk(work, *, store=True):
        """One thing for the publish screen, which keeps what it takes long to make."""
        try:
            return await query(work) if store else await anyio.to_thread.run_sync(work)
        except (project_files.Refused, published.Refused) as why:
            raise _Refused(409, str(why), getattr(why, "ask", None)) from None

    async def publishing(request):
        """What of this design would go along if it were published. Nothing leaves this computer here."""
        sent = await body_of(request)

        def work(conn):
            part, _, run = cut_run(conn, request, sent)
            told = publish_desk.ready(conn, part, run, sent.get("scan") if sent.get("scan") in ("in", "out") else None)
            return told

        return JSONResponse(await on_publish_desk(work))

    async def finished_of(request):
        """What somebody made of it for real, and whether nurb may still ask about it. A POST says that something happened."""
        sent = await body_of(request) if request.method == "POST" else {}

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            if type(sent.get("steps")) is int and sent["steps"] > 0:
                finished.steps_done(part["id"], sent["steps"])
                db.changed("part", part["id"], part["project_id"])
            if isinstance(sent.get("file"), str):
                finished.handed(part["id"], part["project_id"], sent["file"][:512])
                run = db.latest_ok_run(conn, part["id"])
                refit.handed(conn, part["project_id"], sent["file"][:512], [(part["id"], run and json.loads(run["overrides"] or "{}"))])
            if sent.get("saved") is True:
                finished.saved([part["id"]])
            if isinstance(sent.get("printed"), bool):
                try:
                    wholes.say_printed(conn, part["id"], part["project_id"], sent["printed"])
                except ValueError as exc:
                    raise _Refused(409, str(exc)) from None
            if sent.get("asked") is True:
                finished.ask_no_more(part["id"])
            if sent.get("never") is True:
                finished.ask_no_more()
            rows = db.parts_of(conn, part["project_id"])
            owners = _grouping(conn, part["project_id"], rows)[0]
            last = finished.last_saved([one["id"] for one in rows if one["id"] == part["id"] or owners.get(one["name"]) == part["name"]])
            return finished.of(part["id"]) | ({"saved": last} if last else {}) | {"asked": finished.asked([one["id"] for one in rows])}

        return JSONResponse(await query(work))

    async def publishing_drafted(request):
        """The words as they were left, at once: the files take longer, and somebody can type meanwhile."""

        def work(conn):
            part = _part_row(conn, request.path_params["part_id"])
            words = publish_desk.draft(part["id"])
            return {"title": project_files.titled(part), "words": words, "found": publish_desk.keep(part["id"], words) if words else []}

        return JSONResponse(await query(work))

    async def publishing_files(request):
        """The files somebody makes it from, to save here."""
        data = await on_publish_desk(lambda: publish_desk.files(*at_desk(request)), store=False)
        title = await query(lambda conn: project_files.titled(_part_row(conn, request.path_params["part_id"])))
        return Response(data, media_type="application/zip", headers={"Content-Disposition": _named(f"{title} files.zip"), "Cache-Control": "no-store"})

    async def publishing_public(request):
        part = await query(lambda conn: _part_row(conn, request.path_params["part_id"])["id"])
        data = publish_desk.public_picture(part)
        if data is None:
            raise _Refused(404, "it was published from another computer")
        return Response(data, media_type="image/png", headers={"Cache-Control": "no-store"})

    def at_desk(request):
        return request.path_params["part_id"], request.path_params["run_id"]

    async def others_picture(request):
        """A picture of somebody else's project. Only one that a search or a look over the private line named."""
        found = await anyio.to_thread.run_sync(lambda: others.picture(request.path_params["project"], request.path_params["name"]))
        if found is None:
            raise _Refused(404, "no such picture")
        return Response(found[0], media_type=found[1], headers={"Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff"})

    async def publishing_plan(request):
        """The page as others would see it. It draws a picture for each step, so it can take half a minute."""
        return JSONResponse(await on_publish_desk(lambda: publish_desk.page(*at_desk(request)), store=False))

    async def publishing_picture(request):
        data = await on_publish_desk(lambda: publish_desk.picture(*at_desk(request), request.path_params["path"]), store=False)
        if data is None:
            raise _Refused(404, "no such picture")
        return Response(data, media_type="image/png", headers={"Cache-Control": "private, max-age=3600"})

    async def publishing_scan(request):
        data = await on_publish_desk(lambda conn: publish_desk.scan(conn, *at_desk(request)))
        return Response(data, media_type="image/png", headers={"Cache-Control": "no-store"}) if data else PlainTextResponse("no scan", status_code=404)

    async def publishing_look(request):
        """A page of a file that would go along, as a picture."""
        number = request.query_params.get("page", "1")
        found = await on_publish_desk(lambda: publish_desk.look(*at_desk(request), request.query_params.get("path", ""), int(number) if number.isdigit() else 1), store=False)
        if found is None:
            raise _Refused(404, "nurb has no picture of this file")
        return JSONResponse({"pages": found[0], "picture": f"data:image/png;base64,{base64.b64encode(found[1]).decode()}"}, headers={"Cache-Control": "no-store"})

    async def publishing_film(request):
        """A video of it going together. The page makes it, and asks for it again when the screen opens another time."""
        path = f"{request.path_params['film']}.mp4"
        if request.method == "PUT":
            data = await request.body()
            await on_publish_desk(lambda: publish_desk.add_film(*at_desk(request), path, request.query_params.get("title", ""), data), store=False)
            return JSONResponse({}, status_code=201)
        data = await on_publish_desk(lambda: publish_desk.film(*at_desk(request), path), store=False)
        if data is None:
            raise _Refused(404, "no such video")
        return Response(data, media_type="video/mp4", headers={"Cache-Control": "no-store"})

    async def publishing_words(request):
        """Keeps what somebody typed, and says what in it they may not want to show."""
        sent = await body_of(request)
        return JSONResponse(await query(lambda conn: {"found": publish_desk.keep(_part_row(conn, request.path_params["part_id"])["id"], sent)}))

    async def publishing_photo(request):
        data = await request.body()
        if len(data) > 60 * 1024 * 1024:
            raise _Refused(413, "This photo is too big. Make it smaller first.")
        part = await query(lambda conn: _part_row(conn, request.path_params["part_id"])["id"])
        return JSONResponse({"name": await on_publish_desk(lambda: publish_desk.add_photo(part, data), store=False)}, status_code=201)

    async def publishing_photo_shown(request):
        part = await query(lambda conn: _part_row(conn, request.path_params["part_id"])["id"])
        data = publish_desk.photo(part, request.path_params["name"])
        if data is None:
            raise _Refused(404, "no such photo")
        return Response(data, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=3600"})

    async def publishing_pack(request):
        """The fingerprint of the list as it is now, which the last question in nurb's modal is about."""
        sent = await body_of(request)
        keeps = [one for one in sent.get("keeps") or () if isinstance(one, dict) and isinstance(one.get("id"), str) and type(one.get("version")) is int]
        without = sent.get("without") if sent.get("without") in ("late", "failed", "slow") else None
        return JSONResponse({"mark": await on_publish_desk(lambda conn: publish_desk.pack(conn, *at_desk(request), keeps, without, sent["system"] if isinstance(sent.get("system"), str) else None))})

    async def share_review(request):
        sent = await body_of(request)

        def inspect(conn):
            part = _part_row(conn, request.path_params["part_id"])
            run = db.latest_ok_run(conn, part["id"])
            if not run or run["revision_id"] != part["current_revision_id"]:
                raise _Refused(409, "Build this version before sharing it.")
            values = _values(conn, part, sent.get("values"))
            return reviewed_bundle(conn, part, values, fit_rooms.run_for_others(conn, part, values, run), sent.get("digest"),
                                   offer_fixed=sent.get("offer_fixed") is True and "preview" not in sent)

        bundle, review = await query(inspect)
        if "preview" not in sent:
            return JSONResponse(review)
        try:
            result = await anyio.to_thread.run_sync(
                publication.preview, bundle, sent.get("digest"), sent["preview"]
            )
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        await query(inspect)
        return JSONResponse(result)

    async def part_share(request):
        """Put the part on nurb.app as a link, at the values the page is holding. A part
        already shared keeps its link, now showing this build."""
        sent = await body_of(request)
        snapshot = temporary_folder(prefix="nurb-share-")

        def prepare(conn):
            part = _part_row(conn, request.path_params["part_id"])
            values = _values(conn, part, sent.get("values"))
            before = requirements.input_digest(conn, part)
            run_id, _ = engine_run.run_build(conn, part["id"], overrides=values or None)
            run = _run_row(conn, run_id)
            if run["status"] != "ok" or run["glb"] is None:
                raise _Refused(409, failures.said(run["error"]))
            # The build let go of the lock, so the part may have moved on meanwhile, and
            # the link's files have to come from one source.
            if run["revision_id"] != _part_row(conn, part["id"])["current_revision_id"] or before != requirements.input_digest(conn, part):
                raise _Refused(409, f"{part['name']} changed while it built. Share it again.")
            shown, run = run["id"], fit_rooms.run_for_others(conn, part, values, run)
            if run["glb"] is None:
                raise _Refused(409, failures.said(run["error"]))
            shared, review = reviewed_bundle(conn, part, values, run, sent.get("digest"))
            try:
                identity = engine_run.part_identity(conn, part["id"])
                fit_rooms.as_designed(materialize.materialize)(conn, part["project_id"], into=snapshot.name)
            except (ValueError, edit.EditError) as exc:
                raise _Refused(409, str(exc)) from None
            existing = conn.execute("SELECT * FROM shares WHERE part_id = ?", (part["id"],)).fetchone()
            return part, run, shown, shared, identity, values or None, existing, "fixed" in review

        try:
            part, run, shown, shared, identity, overrides, existing, fixed = await query(prepare)
        except BaseException:
            snapshot.cleanup()
            raise

        def make():
            # Off the lock: two exports and an upload are seconds, and the page reads on.
            prints = {} if making.nothing_printed(shared) else {
                f"part.{fmt}": engine_run.export_geometry(identity, fmt, overrides=overrides, scratch_root=snapshot.name)[0] for fmt in ("stl", "3mf")
            }
            if fixed:
                shared["files"][0]["content"] = base64.b64encode(prints["part.stl"]).decode()
            return share.upload(
                {
                    "part.json": json.dumps(_finite(shared)).encode(),
                    "part.glb": run["glb"],
                    **prints,
                    "part.png": share.picture(run["glb"]),
                    "og.png": og.card(run["glb"], shared["title"] or shared["name"].replace("_", " ").capitalize(), shared["size_mm"]),
                },
                existing,
            )

        try:
            answer = await anyio.to_thread.run_sync(make)
        except (ValueError, share.ShareError) as exc:
            raise _Refused(502, str(exc)) from None
        finally:
            snapshot.cleanup()

        def record(conn):
            with db.transaction(conn):
                conn.execute(
                    "INSERT OR REPLACE INTO shares (part_id, share_id, token, run_id, shared_at, snapshot)"
                    " VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        part["id"],
                        answer["id"],
                        answer.get("token") or existing["token"],
                        shown,
                        db.now(),
                        json.dumps({
                            "fixed": fixed,
                            "size_mm": shared["size_mm"],
                            "helpers": len(shared["modules"]) + len(shared["parts"]),
                            "files": len(shared["files"]),
                            "measurements": len(shared["measurements"]),
                        }),
                    ),
                )
            fit_versions.handed_out(conn, part["project_id"], [part["id"]])
            db.changed("part", part["id"], part["project_id"])
            return {"share": _share_of(conn, part["id"], db.latest_run(conn, part["id"]))}

        return await acted(record)

    async def part_unshare(request):
        """Take the part's link down. The page that was at it says it is gone."""

        def prepare(conn):
            part = _part_row(conn, request.path_params["part_id"])
            existing = conn.execute("SELECT * FROM shares WHERE part_id = ?", (part["id"],)).fetchone()
            if existing is None:
                raise _Refused(404, f"{part['name']} is not shared")
            return part, existing

        part, existing = await query(prepare)
        try:
            await anyio.to_thread.run_sync(lambda: share.remove(existing))
        except share.ShareError as exc:
            raise _Refused(502, str(exc)) from None

        def forget(conn):
            with db.transaction(conn):
                conn.execute("DELETE FROM shares WHERE part_id = ?", (part["id"],))
            db.changed("part", part["id"], part["project_id"])
            return {"share": None}

        return await acted(forget)

    async def starters_list(request):
        """The finished parts New part offers to start from. With `all`, the ones for other tools too, and what each one takes."""
        from . import starters

        rows = starters.listed(everything=request.query_params.get("all") == "1")
        return JSONResponse({"starters": [{**s, "picture_url": f"/starters/{s['name']}.png"} for s in rows]})

    async def starter_picture(request):
        from . import starters

        try:
            png = starters.picture(request.path_params["name"], dark=request.query_params.get("theme") == "dark", without=request.query_params.getlist("without"))
        except KeyError:
            return PlainTextResponse("no starter", status_code=404)
        return Response(png, media_type="image/png", headers={"Cache-Control": "max-age=86400"})

    async def project_starter(request):
        """A starter written into a project as a new part, built the way the agent's first write is.
        `without` lists the nice-to-have tools the person doesn't have."""
        from . import starters

        sent = await body_of(request)
        name = word(sent, "name", "name must be one of the starters")
        if name not in starters.TITLES:
            raise _Refused(400, f"there is no starter called {name!r}")
        without = sent.get("without") or []
        if not isinstance(without, list):
            raise _Refused(400, "without must be a list of tools")

        def work(conn):
            project_id = request.path_params["project_id"]
            project = db.get_project(conn, project_id)
            if project is None:
                raise _Refused(404, "no project")
            taken = {row["name"] for row in db.parts_of(conn, project_id)}
            part_name = name
            n = 2
            while part_name in taken:
                part_name, n = f"{name}_{n}", n + 1
            # In a folder an unfinished part belongs to its own conversation.
            draft = None if project["folder"] else db.draft_of(conn, project_id)
            if draft is not None:
                db.adopt_draft(conn, draft["id"], part_name, starters.source(name, without))
                part_id = draft["id"]
            else:
                part_id = db.create_part(conn, project_id, part_name, starters.source(name, without))
            conn.execute("UPDATE parts SET title = ? WHERE id = ?", (starters.TITLES[name], part_id))
            # After the part itself, which names the project they make together.
            for placed, title, source in starters.placed(name, without):
                if placed not in taken:
                    placed_id = db.create_part(conn, project_id, placed, source)
                    conn.execute("UPDATE parts SET title = ? WHERE id = ?", (title, placed_id))
                    db.changed("part", placed_id, project_id)
            db.changed("part", part_id, project_id)
            engine_run.run_build(conn, part_id)
            return {"part": part_name}

        return await acted(work)

    async def share_peek(request):
        """The part behind a link, to show before the person decides to open it."""
        sent = await body_of(request)
        link = word(sent, "link", "link must be the share link")
        try:
            return JSONResponse(await anyio.to_thread.run_sync(lambda: share.peek(link, sent.get("projects") is True)))
        except share.ShareError as exc:
            raise _Refused(400, str(exc)) from None

    async def share_open(request):
        """Copy a part someone shared into this library, as a new part of its own."""
        sent = await body_of(request)
        link = word(sent, "link", "link must be the share link")
        try:
            shared = await anyio.to_thread.run_sync(lambda: share.fetch(link, sent.get("projects") is True))
        except share.ShareError as exc:
            raise _Refused(400, str(exc)) from None

        def work(conn):
            try:
                project_id, name = share.land(conn, shared, {"host": share.host(), "id": share.share_id(link)})
                # A yes is to what the person was shown. Whoever shared it can change what is behind the link.
                if sent.get("trusted") == share.mark(shared):
                    db.approve_project(conn, project_id)
                    pages.allow_project(conn, project_id)
            except (share.ShareError, ValueError, KeyError, TypeError) as exc:
                said = str(exc) if isinstance(exc, share.ShareError) else "this shared part could not be read"
                raise _Refused(400, said) from None
            return {"project_id": project_id, "part": name}

        return await acted(work)

    async def part_slice(request):
        return JSONResponse(await slice_part(request.path_params["part_id"]))

    async def slice_part(part_id, fill=None):
        """What this print costs: the two numbers only a slicer knows. With `fill`, what
        every plate of the part's copies costs together, or with a `_Bed` every color's.

        Anything other than a number is a state the page can act on rather than a
        crash, so it comes back as 200 with a `kind`. `choose` is the common one and
        is why `profiles` rides along: the answer to a machine nobody has named yet is
        a picker, not a sentence about a file the user has never opened.
        """
        version, plates = (fill.version, fill.plates()) if fill else (None, [(None, 1)])
        # Copies are where the search put them. Anything else is laid out for the slicer to move.
        arrange = not fill or isinstance(fill, _Bed)

        import tempfile

        def print_choice(conn, project_id):
            project = db.get_project(conn, project_id)
            if project is None:
                return None
            choice = mcp_server._printer_summary(project["printer_toml"])
            choice.pop("name", None)
            return choice

        def work(conn):
            from . import checks, slicing

            part = _part_row(conn, part_id)
            if slicing.app() is None and slicing.prusaslicer() is None:
                # Not a fault and not the user's mistake: nurb reads these numbers out
                # of a slicer rather than re-deriving them, so without one there is no
                # answer to give. No retry fixes this and the page installs nothing.
                return {
                    "kind": "slicer",
                    "error": "no slicer found. print time comes out of "
                    "OrcaSlicer or Bambu Studio, both free, or PrusaSlicer for a Prusa.",
                }
            # Its own folder: the shared scratch copy is the build worker's, and the
            # background builder can be writing it at this moment.
            with temporary_folder() as own:
                root = materialize.materialize(conn, part["project_id"], into=own)
                try:
                    wanted, profile = checks.slicer_name(root)
                    preferred = checks.slicer_app(root)
                    path = root / "parts" / f"{part['name']}.py"
                    project_material = (checks.printer(root).material or "PLA").upper()
                    material = (checks.part_material(path) or project_material).upper()
                    nozzle = checks.nozzle(root)
                    own_process, own_filament = checks.presets(root)
                    if material != project_material:
                        # A saved filament is the project's plastic, not this part's.
                        own_filament = None
                except ValueError as exc:
                    return {"kind": "printer", "error": str(exc), "profiles": _printers()}
            if not profile:
                return {"kind": "choose", "profiles": _printers()}
            if not wanted:
                return {
                    "kind": "profile",
                    "error": "No slicer profile is set for this printer. Checks use its bed size; add a slicer profile in Settings → Tools for print time and weight.",
                    "profiles": _printers(),
                }
            try:
                usual = _slicing_job(profile, wanted, preferred, material, nozzle, own_process, own_filament)
                finer = isinstance(fill, _Bed) and fill.finer_on()
                small = _slicing_job(profile, wanted, preferred, material, finer, None, own_filament, finer=True) if finer else None
            except slicing.Unavailable as exc:
                # The machines ride along: what fixes this is choosing a different one,
                # not pressing the same button again.
                return {"kind": "profile", "error": str(exc), "profiles": _printers()}

            run = db.latest_ok_run(conn, part["id"])
            if run is None:
                return {"kind": "build", "error": f"{part['name']} has no build to slice"}
            if making.nothing_printed(json.loads(run["stats"] or "{}")):
                return {"kind": "build", "error": f"Nothing in {part['title'] or part['name'].replace('_', ' ')} is printed, so there is no print time."}
            overrides = (fill.meta["values"] if fill else json.loads(run["overrides"])) or None
            # Only the part's identity here. Exporting it is a round trip to the build
            # worker, which imports the CAD kernel when it is not warm yet, and that is
            # seconds with the server lock held: the same frozen app the slicer used to
            # cause (issue #296).
            try:
                identity = engine_run.part_identity(conn, part["id"])
            except ValueError as exc:
                return {"kind": "build", "error": str(exc)}
            return run["id"], identity, overrides, usual, small, profile, print_choice(conn, part["project_id"])

        prepared = await query(work)
        if isinstance(prepared, dict):
            return prepared
        run_id, identity, overrides, usual, small, profile, choice = prepared

        def sliced():
            from . import slicing

            # Outside the server lock, because a slicer can take minutes and every build
            # starts one; one at a time, because two would fight over the same cores.
            seconds = grams = 0
            with one_slicer, temporary_folder() as scratch:
                # Each step of the count asks for a price, and only the last one is wanted.
                if fill and fill.version != version:
                    return {"kind": "build", "error": "The plate changed while it was being sliced."}
                for plate, times in plates:
                    slicer = usual
                    if isinstance(fill, _Bed):
                        plate, at = plate
                        slicer = small if small and at == fill.finer_on() else usual

                    def geometry(multicolor):
                        if fill is None:
                            return engine_run.slice_geometry(
                                identity, overrides=overrides, profile=profile, multicolor=multicolor,
                            )
                        made = (
                            engine_run.print_geometry(identity, overrides=overrides, want="slice", plate=plate, **fill.asked(at))
                            if isinstance(fill, _Bed) else engine_run.copies_geometry(identity, "slice", overrides=overrides, plate=plate)
                        )
                        return made["bytes"], made["filename"], made["colors"] if multicolor else None, made["tuned"]

                    try:
                        data, filename, colors, tuned = geometry(slicer["multicolor"])
                    except ValueError as exc:
                        return {"kind": "build", "error": str(exc)}
                    model = pathlib.Path(scratch) / filename
                    model.write_bytes(data)
                    job = slicer["job"]
                    try:
                        try:
                            (took, used), _ = job(model, model.with_suffix(".gcode"), colors, tuned["settings"], arrange)
                        except slicing.Unavailable as exc:
                            if not colors or isinstance(exc, slicing.Waiting):
                                raise
                            # A slicer refuses some multi-filament slices from the command
                            # line. One filament still prices the part, without the purge,
                            # which beats no estimate at all.
                            data, filename, colors, tuned = geometry(False)
                            model = pathlib.Path(scratch) / filename
                            model.write_bytes(data)
                            (took, used), _ = job(model, model.with_suffix(".gcode"), colors, tuned["settings"], arrange)
                    except slicing.Unavailable as exc:
                        return {"kind": "build", "error": str(exc)}
                    except Exception as exc:
                        return {"kind": "build", "error": f"{type(exc).__name__}: {exc}"}
                    # A slicer can leave a number out, and a total without one plate is wrong.
                    seconds = None if took is None or seconds is None else seconds + took * times
                    grams = None if used is None or grams is None else grams + used * times
            return {
                "kind": "slice",
                "seconds": seconds,
                "spoken": slicing.spoken(seconds),
                "weight": slicing.weighed(grams),
                "grams": grams,
                # The machine alone on the row, because with two printers in the
                # workshop that is the one word that changes how the number reads.
                "profile": profile,
                "settings": f"{usual['settings']} / {', '.join(tuned['notes'])}",
                "layer": usual["layer"],
                "slicer": usual["slicer"],
            }

        payload = await anyio.to_thread.run_sync(sliced)
        if payload["kind"] != "slice":
            return payload

        def save(conn):
            # A nozzle change can land while the slicer is outside the server lock.
            if print_choice(conn, identity[1]) != choice:
                return {"kind": "build", "error": "Printer settings changed. Slice again."}
            if fill:
                return payload
            try:
                db.set_run_result(conn, run_id, "slice", payload)
            except ValueError as exc:  # the part went away while its slicer ran
                return {"kind": "build", "error": str(exc)}
            return {**payload, "run_id": run_id}

        return await query(save)

    # Each part's plate of copies, newest last. Memory only, like the project plates: a
    # layout belongs to one build on one printer, and is found again in seconds.
    fills = {}
    FILLS_KEPT = 8

    def fill_key(conn, part, values, gap):
        """What a layout of copies depends on. Anything else in here and it is another one."""
        from . import checks

        run = db.latest_ok_run(conn, part["id"])
        printer = db.get_project(conn, part["project_id"])["printer_toml"]
        profile = mcp_server._printer_summary(printer).get("profile")
        # The machine it names can be given another nozzle without a word of the project changing.
        machine = machines.resolve(mcp_server.printer_block(printer))
        # An assembly's pieces each lie on the side, and weigh what the plastic does, that their own cards name.
        # A smaller assembly's card says whether it prints in place.
        sides = [(mcp_server.card_side(p["card_md"]), mcp_server.card_material(p["card_md"]), mcp_server.card_in_place(p["card_md"])) for p in db.parts_of(conn, part["project_id"])]
        return json.dumps([run and run["id"], values, printer, machine, checks.profiles().get(profile), gap, sides], sort_keys=True, default=str)

    async def fill_of(request):
        """The part's copies as they are laid out now, or None once anything they were
        laid out from has changed."""
        part_id = request.path_params["part_id"]
        fill = fills.get(part_id)

        def current(conn):
            part = _part_row(conn, part_id)
            return fill and fill.key == fill_key(conn, part, fill.meta["values"], fill.meta["gap"])

        return fill if await query(current) else None

    def built_now(conn, part_id):
        run = db.latest_ok_run(conn, part_id)
        return run and run["revision_id"] == _part_row(conn, part_id)["current_revision_id"]

    async def fill_needed(request):
        fill = await fill_of(request)
        # The worker builds the part as it is written now, and the layout is of its last good build.
        if fill is None or not fill.best or not await query(lambda conn: built_now(conn, request.path_params["part_id"])):
            raise _Refused(409, "The part or its printer changed, so this plate is out of date. Lay out the copies again.")
        return fill

    async def copies_read(request):
        """The layout, at once or, with `after`, as soon as it is not that version any more."""
        fill = await fill_of(request)
        after = request.query_params.get("after")
        if fill is not None and after and after.isdigit():
            # The app gives a serve two seconds to quit, and an open request would use them up.
            quitting = getattr(request.app.state, "quitting", lambda: False)
            with anyio.move_on_after(20):
                while fill.version == int(after) and not quitting():
                    await anyio.sleep(0.1)
        return JSONResponse(fill and fill.summary(), headers={"Cache-Control": "no-store"})

    async def copies_ask(request):
        """Lay out this many copies of the part, or as many as fit for null."""
        sent = await body_of(request)
        part_id = request.path_params["part_id"]
        copies, gap = sent.get("copies"), sent.get("gap")
        if copies is not None and (not isinstance(copies, int) or isinstance(copies, bool) or not 1 <= copies <= 9999):
            raise _Refused(400, "copies must be a number from 1 to 9999, or null for as many as fit")
        if gap is not None and (not isinstance(gap, (int, float)) or isinstance(gap, bool) or not 0 <= gap <= nest.MAX_GAP):
            raise _Refused(400, f"gap must be from 0 to {nest.MAX_GAP:g} mm")

        def prepare(conn):
            part = _part_row(conn, part_id)
            values = _values(conn, part, sent.get("values"))
            return engine_run.part_identity(conn, part_id), values, fill_key(conn, part, values, gap)

        try:
            identity, values, key = await query(prepare)
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None

        def work():
            fill = fills.get(part_id)
            if fill is None or fill.key != key:
                try:
                    made = engine_run.copies_geometry(identity, "outline", overrides=values or None)
                except ValueError as exc:
                    raise _Refused(409, str(exc)) from None
                last, fill = fill, nest.Fill(
                    key, made["outlines"], made["bed"], made["gap"] if gap is None else float(gap), made["template"],
                    meta={"values": values, "gap": gap},
                )
                if last is not None:
                    fill.carry_on(last)
            # One search at a time, because each one takes most of the computer's cores.
            for other, running in list(fills.items()):
                if other != part_id:
                    running.stop()
            fills.pop(part_id, None)
            fills[part_id] = fill
            for old in list(fills)[:-FILLS_KEPT]:
                fills.pop(old).halt()
            fill.ask(copies, again=sent.get("again") is True)
            return fill.summary()

        async with fill_changes:
            return JSONResponse(await anyio.to_thread.run_sync(work))

    async def copies_stop(request):
        fill = await fill_of(request)
        if fill is not None:
            async with fill_changes:
                await anyio.to_thread.run_sync(fill.stop)
        return JSONResponse(fill and fill.summary())

    async def copies_glb(request):
        fill = fills.get(request.path_params["part_id"])
        plates = fill.plates() if fill else []
        index = request.path_params["index"]
        if index >= len(plates):
            return JSONResponse({"error": "that plate is out of date"}, status_code=404)
        body = await anyio.to_thread.run_sync(lambda: nest.plate_glb(fill.template, plates[index][0]))
        return Response(body, media_type="model/gltf-binary", headers={"Cache-Control": "no-store"})

    async def copies_export(request):
        """One plate of copies as a file, every copy where the page shows it."""
        sent = await body_of(request)
        fmt, index = sent.get("format"), sent.get("plate", 0)
        if fmt not in ("3mf", "stl"):
            raise _Refused(400, "A plate of copies downloads as 3MF or STL.")
        fill = await fill_needed(request)
        plates = fill.plates()
        if not isinstance(index, int) or isinstance(index, bool) or not 0 <= index < len(plates):
            raise _Refused(400, "plate must be the plate's number, counting from 0")
        try:
            # Asked for again, because moving the part to another project keeps the layout.
            identity = await query(lambda conn: engine_run.part_identity(conn, request.path_params["part_id"]))
            made = await anyio.to_thread.run_sync(lambda: engine_run.copies_geometry(
                identity, fmt, overrides=fill.meta["values"] or None, plate=plates[index][0],
            ))
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        headers = {"Content-Disposition": _named(await exported(request.path_params["part_id"], made["filename"])), "Cache-Control": "no-store"}
        if made["note"]:
            headers["X-Nurb-Print-Settings"] = " ".join(made["note"].split())
        return Response(made["bytes"], media_type=EXPORTS[fmt], headers=headers)

    async def copies_slice(request):
        fill = await fill_needed(request)
        asked = fill.version
        if fill.price is None:
            price = await slice_part(request.path_params["part_id"], fill)
            if fill.version != asked:
                raise _Refused(409, "The plate changed while it was being sliced.")
            if price["kind"] != "slice":
                return JSONResponse(price)
            fill.price = price
        return JSONResponse(fill.price)

    async def sync_read(request):
        """Where this computer syncs, when it last did, and anything that needs the person."""
        return JSONResponse(await anyio.to_thread.run_sync(sync.status))

    async def sync_now(request):
        """Merge the other computers' changes, then share this one's. The app calls it
        when its window gains or loses focus, which is when a person changes computers."""
        return JSONResponse(await anyio.to_thread.run_sync(sync.sync, conn, lock))

    async def sync_push(request):
        """Flush this computer's snapshot before an owned Windows engine is stopped."""
        await anyio.to_thread.run_sync(sync.push, conn, lock)
        return JSONResponse({"ok": True})

    async def sync_folder(request):
        """Choose the folder to sync through, or stop syncing with null."""
        sent = await body_of(request)
        folder = sent.get("folder")
        if folder is not None and (not isinstance(folder, str) or not folder.strip()):
            raise _Refused(400, "folder must be the folder to sync through, or null to stop")

        def work():
            try:
                sync.set_folder(folder.strip() if folder else None)
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            return sync.sync(conn, lock)

        return JSONResponse(await anyio.to_thread.run_sync(work))

    async def printers_discover(request):
        from . import bambu_discovery

        try:
            result = await anyio.to_thread.run_sync(bambu_discovery.discover)
        except OSError:
            raise _Refused(503, "Can’t search this network. Check local network access and try again.") from None
        linked = {row.get("serial"): key for key, row in workshop.connections().items()}
        for device in result["printers"]:
            device["machine_id"] = linked.get(device["serial"])
        return JSONResponse(result)

    # Validate before saving. Never hold the build lock waiting on the network.
    connecting = set()

    async def printer_connect(request):
        key = request.path_params["profile"]
        if key in connecting:
            raise _Refused(409, "Already connecting to this printer.")
        target = key
        connecting.add(target)
        stream = None
        try:
            sent = await body_of(request)
            config = None
            if sent.get("disconnect") is not True:
                if key == "new":
                    profile = word(sent, "profile", "Choose your printer model.")
                    if not any(m["name"] == profile and m["brand"] == "Bambu Lab" for m in _workshop()["catalogue"]):
                        raise _Refused(400, "Choose your Bambu printer model.")
                elif not any(m["id"] == key and "status" in m for m in _workshop()["machines"]):
                    raise _Refused(400, "Choose a Bambu printer from your library.")
                try:
                    config = bambu.connection(
                        word(sent, "host", "Enter the printer’s IP address."),
                        word(sent, "serial", "Enter the serial number."),
                        word(sent, "code", "Enter the access code."),
                    )
                    stream = bambu.reports(config)
                    async with asyncio.timeout(12):
                        status, config["fingerprint"] = await anext(stream)
                except (OSError, EOFError, RecursionError):
                    raise _Refused(400, "The printer didn’t send its status. Check its network connection and try again.") from None
                except ValueError as exc:
                    raise _Refused(400, str(exc)) from None

            def save():
                nonlocal key
                if config and any(k != key and c.get("serial") == config["serial"] for k, c in workshop.connections().items()):
                    raise ValueError("This printer is already connected. Choose its card in the library.")
                if key == "new":
                    if not config:
                        raise ValueError("Choose a connected printer.")
                    workshop.add_workshop_printer(profile)
                    key = next(reversed(machines.read()))
                    try:
                        workshop.set_connection(key, config)
                    except ValueError:
                        workshop.remove_workshop_printer(key)
                        raise
                else:
                    workshop.set_connection(key, config)

            try:
                if key == "new":
                    await change_workshop(save)
                else:
                    await query(lambda conn: save())
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            if config:
                readers.start(key, config, stream)
                stream = None
                readers.update(key, status)
            else:
                readers.stop(key)
                deliver({"kind": "workshop", "id": key, "project_id": None, "status": None})
            return JSONResponse(_workshop())
        finally:
            connecting.discard(target)
            if stream:
                await stream.aclose()

    async def printers_read(request):
        """The workshop: the machines here, everything that could be, and the slicers."""
        # Looks for the slicers on the disk, so never where it holds up every other answer.
        return JSONResponse(await anyio.to_thread.run_sync(_workshop, request.query_params.get("printer")))

    async def change_workshop(action, *, removing=False):
        """Serialize machine edits with project choices and retire stale estimates."""
        def work(conn):
            from . import checks

            before, models = machines.read(), checks.profiles()
            try:
                extra = action()
            except ValueError as exc:
                raise _Refused(404 if removing else 400, str(exc)) from None
            after, updated = machines.read(), checks.profiles()
            for project in conn.execute("SELECT id, printer_toml FROM projects WHERE id != ?", (db.LIBRARY_CHAT,)).fetchall():
                pid, text = project["id"], project["printer_toml"]
                block = mcp_server.printer_block(text)
                if removing:
                    settings = db.plate_of(conn, pid)
                    reset = [r for r in settings["parts"].values() if r.get("machine_id") in before.keys() - after.keys()]
                    for row in reset:
                        del row["machine_id"]
                    if reset:
                        db.set_plate(conn, pid, settings)
                old = machines.resolve(block, before)
                previous = old.get("machine_id")
                removed = previous and previous not in after and block.get("profile")
                if removed:
                    block.pop("profile")
                    block.pop("machine_id", None)
                new = machines.resolve(block, after)
                different = machines.check_dimensions(old, models) != machines.check_dimensions(new, updated)
                changed = old["profile"] != new["profile"] or (previous and previous != new.get("machine_id"))
                if not changed and not different:
                    continue
                # Keep imported settings byte-for-byte unless a choice has expired.
                expired = {"profile": None, "machine_id": None} if removed else {}
                if changed or old["nozzle"] != new["nozzle"]:
                    expired.update({key: None for key in ("process", "filament") if block.get(key)})
                reset_fit = db.set_printer(conn, pid, mcp_server._rewrite(text, expired) if expired else text)
                if different or reset_fit:
                    mcp_server.rebuild_print_checks(conn, pid)
                fit_rooms.refresh(conn, pid)
            db.changed("workshop", "workshop", None)
            return {**_workshop(), **(extra or {})}

        return await acted(work)

    async def printers_add(request):
        sent = await body_of(request)
        profile = word(sent, "profile", "profile must be a printer key")

        def add():
            workshop.add_workshop_printer(profile)
            return {"id": next(reversed(machines.read()))}

        return await change_workshop(add)

    def machine_key(key):
        rows = machines.read()
        if key not in rows and sum(row["profile"] == key for row in rows.values()) > 1:
            raise _Refused(409, "More than one printer uses this model. Update nurb to choose one by name.")
        return key

    async def printers_remove(request):
        def remove():
            workshop.remove_workshop_printer(machine_key(request.path_params["profile"]))

        return await change_workshop(remove, removing=True)

    async def printers_default(request):
        sent = await body_of(request)
        key = word(sent, "id" if "id" in sent else "profile", "Choose a printer.")

        def make_default():
            workshop.set_default_printer(machine_key(key))

        return await change_workshop(make_default)

    async def printers_create_custom(request):
        sent = await body_of(request)

        def create():
            profile = workshop.save_custom_printer(sent)
            return {"profile": profile, "id": next(reversed(machines.read()))}

        return await change_workshop(create)

    async def printers_update(request):
        sent = await body_of(request)
        return await change_workshop(lambda: workshop.edit_machine(machine_key(request.path_params["profile"]), sent))

    async def printers_reset(request):
        def reset():
            key = machine_key(request.path_params["profile"])
            workshop.reset_printer(machines.read().get(key, {}).get("profile", key))

        return await change_workshop(reset)

    async def slicers_add(request):
        """Add a custom slicer application."""
        sent = await body_of(request)
        from . import workshop

        try:
            key = workshop.save_custom_slicer(sent if isinstance(sent, dict) else {})
        except ValueError as exc:
            raise _Refused(400, str(exc)) from None
        db.changed("workshop", "workshop", None)
        return JSONResponse({**_workshop(), "slicer": key})

    async def slicers_update(request):
        """Update a custom slicer application."""
        sent = await body_of(request)
        from . import workshop

        name = request.path_params["slicer_id"]
        try:
            workshop.save_custom_slicer(sent if isinstance(sent, dict) else {}, key=name)
        except ValueError as exc:
            raise _Refused(400, str(exc)) from None
        db.changed("workshop", "workshop", None)
        return JSONResponse(_workshop())

    async def slicers_remove(request):
        """Remove a custom slicer application."""
        from . import workshop

        name = request.path_params["slicer_id"]
        try:
            workshop.remove_custom_slicer(name)
        except ValueError as exc:
            raise _Refused(404, str(exc)) from None
        db.changed("workshop", "workshop", None)
        return JSONResponse(_workshop())

    async def hardware_read(request):
        """The screws, inserts, nuts, magnets and O-rings saved for this computer."""
        return JSONResponse({"hardware": workshop.saved_hardware()})

    async def on_hand_read(request):
        """Whether the parts somebody owns are listed in another app, for Settings. Null while nurb has no such thing."""
        return JSONResponse(await anyio.to_thread.run_sync(on_hand.summary))

    async def on_hand_welcome(request):
        return JSONResponse({"open": on_hand.OPEN and await anyio.to_thread.run_sync(on_hand.welcome)})

    async def on_hand_no(request):
        on_hand.no_thanks()
        return JSONResponse({})

    async def on_hand_shopping(request):
        """What of a list somebody has, has to look for, or buys. It waits for another app, so it never holds the library."""
        project_id, sent = request.path_params["project_id"], await body_of(request)
        rows = sent.get("rows")
        if not on_hand.connected():
            raise _Refused(409, "No other list is connected.")
        if not isinstance(rows, list) or not all(isinstance(row, dict) and isinstance(row.get("name"), str) and row["name"].strip() and type(row.get("count")) is int and row["count"] >= 0 for row in rows):
            raise _Refused(400, "Send the rows of the list, each with a name and a count.")

        def noted(conn):
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            if isinstance(tick := sent.get("tick"), dict) and isinstance(tick.get("name"), str):
                on_hand.note(conn, project_id, "have", tick["name"][:200], "1" if tick.get("on") is True else None)
            return on_hand.id_there(on_hand.design_of(conn, project_id, which)), on_hand.noted(conn, project_id, "pick"), on_hand.noted(conn, project_id, "have")

        which = str(sent.get("list"))[:80]
        there, picks, ticks = await query(noted)
        said = await anyio.to_thread.run_sync(lambda: on_hand.shopping(project_id, rows, picks, ticks, which, there, sent.get("back") is True))
        if gone := said.pop("gone", None):
            await query(lambda conn: [on_hand.note(conn, project_id, "pick", name, on_hand.GONE) for name in gone])
        return JSONResponse(said if "again" in said else said | await query(lambda conn: on_hand.stands(conn, project_id, which)))

    async def hardware_add(request):
        """Save one piece of hardware, or replace the saved one with the same name."""
        sent = await body_of(request)

        def work(conn):
            try:
                saved = workshop.save_hardware(sent if isinstance(sent, dict) else {})
            except (ValueError, TypeError) as exc:
                raise _Refused(400, str(exc)) from None
            db.changed("workshop", "workshop", None)
            engine_run.rebuild_fastened(conn)
            return {"hardware": saved}

        return await acted(work)

    async def hardware_import(request):
        sent = await body_of(request)
        save = sent.get("save") is True

        def work(conn):
            try:
                result = workshop.import_hardware(sent.get("items"), save=save)
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            if save and result["additions"]:
                db.changed("workshop", "workshop", None)
                engine_run.rebuild_fastened(conn)
            return result

        return await acted(work)

    async def hardware_remove(request):
        """Take one piece of hardware out, by its name."""
        def work(conn):
            try:
                saved = workshop.remove_hardware(request.path_params["name"])
                learned.forget(request.path_params["name"])
            except ValueError as exc:
                raise _Refused(404, str(exc)) from None
            db.changed("workshop", "workshop", None)
            engine_run.rebuild_fastened(conn)
            return {"hardware": saved}

        return await acted(work)

    async def tools_read(request):
        """The tools and sheet materials the person saved, and the common ones to pick from."""
        return JSONResponse(owned.shown(owned.read()))

    async def tools_change(request):
        """Settings adds, changes or removes one row, and the library's setup saves what was ticked or is
        dismissed. No design is built again for it."""
        sent = await body_of(request)
        kind, other = sent.get("kind"), word(sent, "other", "other must be what was typed", 200)
        if kind == "setup" and not tools_ticked(sent.get("tools")):
            raise _Refused(400, "tools must be the ones that were ticked")
        row = sent.get("row")
        if row is not None and not isinstance(row, dict):
            raise _Refused(400, "row must be the tool or material")
        unit = shown_in(sent)

        def work(conn):
            try:
                if kind == "units":
                    have = owned.set_units(sent.get("units"))
                elif kind == "setup":
                    have = owned.arrange(sent["tools"], other, unit)
                elif kind == "dismiss":
                    have = owned.dismiss()
                else:
                    have = owned.change(kind, word(sent, "name", "name must be the row to change"), row, unit)
            except (ValueError, OSError) as exc:
                raise _Refused(400, str(exc)) from None
            db.changed("tools", "tools", None)
            return owned.shown(have)

        return await acted(work)

    async def project_printer(request):
        """Name the machine this project prints on, or clear it for the workshop's."""
        sent = await body_of(request)

        def work(conn):
            from . import checks

            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            changes = {k: sent[k] for k in ("profile", "machine_id", "material", "nozzle", "process", "filament") if k in sent}
            if isinstance(changes.get("profile"), str):
                machine_key(changes["profile"])
            try:
                printer_toml = mcp_server.choose_printer(conn, project_id, changes)
            except mcp_server.Refused as exc:
                raise _Refused(400, str(exc)) from None
            return {"printer": _printer(printer_toml)}

        return await acted(work)

    # The plates recently laid out for each folder, served by version and index while
    # a page shows them. A few per folder, so the app and a browser showing the same
    # plate do not pull each other's geometry away. Memory only: a layout is cheap to
    # make again and stale the moment a part rebuilds, which is when a page asks anew.
    plate_glbs = {}
    PLATE_VERSIONS = 4
    plate_parts = {}  # {project: {(printer, plate): the parts on it}} of the newest layout

    async def plate_layout(project_id, machine_id=None):
        """Keep each machine's plate numbers local to that bed and version."""
        # A rebuild may retire the whole cache while we wait for the worker.
        # Never hand out links into a dictionary no longer reachable by the GLB route.
        while True:
            kept = plate_glbs.setdefault(project_id, {})
            plan = await query(lambda conn: plate.inputs(conn, project_id, machine_id))
            layouts = await anyio.to_thread.run_sync(lambda: plate.lay_out(project_id, plan))
            # The shell already knows the project opener. Other printers may prefer another app.
            openers = {}
            for mid in layouts:
                if target := plan.target(mid):
                    openers[mid] = await anyio.to_thread.run_sync(_opener, target["profile"])
            if plate_glbs.get(project_id) is kept:
                break
        version = db.new_id()
        kept[version] = {mid: [p["glb"] for p in laid["plates"]] for mid, laid in layouts.items()}
        for old in list(kept)[:-PLATE_VERSIONS]:
            del kept[old]
        plate_parts[project_id] = {(mid, i): {piece["name"] for piece in p["pieces"]} for mid, laid in layouts.items() for i, p in enumerate(laid["plates"])}
        drawn = plate.summary(plan, layouts)
        drawn["offers_finer"] = await query(lambda conn: plate.offers_finer(conn, project_id))
        for shown in drawn["plates"]:
            mid, i = shown["machine_id"], shown["index"]
            if mid in openers:
                shown["opener"] = openers[mid]
            url = f"/api/projects/{project_id}/plate/{i}.glb?v={version}&machine_id={mid}"
            shown["glb_url"] = url if kept[version][mid][i] else None
        return drawn

    async def project_plate(request):
        return JSONResponse(await plate_layout(request.path_params["project_id"], request.query_params.get("machine_id")))

    async def project_plate_set(request):
        """Change how many of a row go on the plate (a part at its defaults or at one
        variant), leave one off, add or remove a variant's row, or split the set across
        plates. Answers with the plate laid out again."""
        sent = await body_of(request)
        project_id = request.path_params["project_id"]
        await query(lambda conn: plate.change(conn, project_id, sent.get("parts"), sent.get("split")))
        return JSONResponse(await plate_layout(project_id))

    async def project_plate_glb(request):
        project_id = request.path_params["project_id"]
        version = plate_glbs.get(project_id, {}).get(request.query_params.get("v"), {})
        glbs = version.get(request.query_params.get("machine_id", ""), [])
        index = int(request.path_params["index"])
        if not 0 <= index < len(glbs) or glbs[index] is None:
            # A newer layout replaced it; the page asks for the plate again.
            return JSONResponse({"error": "that plate is out of date"}, status_code=404)
        return Response(glbs[index], media_type="model/gltf-binary", headers={"Cache-Control": "no-store"})

    async def project_export(request):
        from . import project_export as batch

        project_id = request.path_params["project_id"]
        sent = await body_of(request) if request.method == "POST" else None

        def read(conn):
            project = db.get_project(conn, project_id)
            if not project:
                raise _Refused(404, "No project.")
            if sent is None:
                return batch.options(conn, project)
            return batch.prepare(conn, project, sent)

        try:
            plan = await query(read)
            if sent is None:
                return JSONResponse(plan, headers={"Cache-Control": "no-store"})
            estimate = sent.get("estimate") is True
            if estimate and not plan["settings"]:
                raise _Refused(400, "Choose a printer for an estimate.")
            data = await anyio.to_thread.run_sync(lambda: batch.render(plan, estimate))
            if await query(read) != plan:
                raise ValueError("The project changed during export. Review the parts and export again.")
            if estimate:
                return JSONResponse(data)
            return Response(data, media_type=EXPORTS[plan["fmt"]], headers={"Cache-Control": "no-store"})
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None

    async def check_export_settings(request):
        """Validate a one-off model reply without creating a turn or changing project settings."""
        from . import project_export as batch

        project_id = request.path_params["project_id"]
        args = {**await body_of(request), "project_id": project_id}
        problem = mcp_server._schema_error(mcp_server.BY_NAME["propose_export"], args)
        if problem or "settings" not in args:
            raise _Refused(400, "The reply did not contain valid print settings. Try a shorter description.")

        def read(conn):
            project = db.get_project(conn, project_id)
            if not project:
                raise _Refused(404, "No project.")
            try:
                return batch.propose(conn, project, args)
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None

        return JSONResponse(await query(read))

    async def export_presets(request):
        from . import checks

        query_params = request.query_params
        profile = checks.profiles().get(query_params.get("profile"))
        nozzle = query_params.get("nozzle")
        if not profile or nozzle not in checks.NOZZLES:
            raise _Refused(400, "Choose a printer and nozzle.")
        return JSONResponse(await anyio.to_thread.run_sync(
            _own_presets, profile.get("slicer"), nozzle, profile.get("slicer_app"),
        ))

    async def project_plate_export(request):
        """One plate as a 3MF, with print settings when the project can have them."""
        sent = await body_of(request)
        body, filename, note = await export_plate(request.path_params["project_id"], sent.get("plate", 0), sent.get("machine_id"), sent.get("nozzle"))
        headers = {"Content-Disposition": _named(filename), "Cache-Control": "no-store"}
        if note:
            headers["X-Nurb-Print-Settings"] = " ".join(note.split())
        await query(lambda conn: plate_handed(conn, request.path_params["project_id"], sent, filename))
        return Response(body, media_type=EXPORTS["3mf"], headers=headers)

    def plate_handed(conn, project_id, sent, filename):
        """Each design on it was saved to print. Once this file is printed, each part of a system on it is."""
        index, machine_id = sent.get("plate", 0), sent.get("machine_id")
        names = set().union(*(parts for (mid, i), parts in plate_parts.get(project_id, {}).items() if index in ("all", i) and machine_id in (None, mid)))
        ids = [part["id"] for part in db.parts_of(conn, project_id) if part["name"] in names]
        finished.saved(ids)
        if ids and systems.OPEN and wholes.of(conn, project_id) is not None:
            finished.plate_handed(ids, project_id, filename)

    async def export_plate(project_id, index, machine_id=None, nozzle=None):
        """(bytes, filename, note): one plate as a 3MF, for the page and export_plate."""
        if index != "all" and (not isinstance(index, int) or isinstance(index, bool)):
            raise _Refused(400, 'plate must be the plate\'s number, counting from 0, or "all" for the slicer to arrange')

        def read(conn):
            return plate.inputs(conn, project_id), db.get_project(conn, project_id)["name"]

        plan, project_name = await query(read)
        if not plan.groups:
            raise _Refused(409, engine_run.NOTHING_ON_PLATE)
        if machine_id is None:
            if len(plan.groups) > 1:
                raise _Refused(409, "This plate uses several printers. Update nurb to export each printer’s plates separately.")
            machine_id = next(iter(plan.groups))
        if not isinstance(machine_id, str) or machine_id not in plan.groups:
            raise _Refused(409, "Choose a printer with parts on its plate.")
        name = plan.filename(project_name, machine_id, index)
        try:
            body, filename, note = await anyio.to_thread.run_sync(
                lambda: engine_run.plate_geometry(
                    plan.database, project_id, plan.groups[machine_id], plan.names, split=plan.settings["split"],
                    fmt="3mf", plate=index, name=name, target=plan.target(machine_id), finer=plan.finer(machine_id), nozzle=nozzle if isinstance(nozzle, str) else None,
                )
            )
        except ValueError as exc:
            raise _Refused(409, str(exc)) from None
        await query(lambda conn: fit_versions.handed_out(conn, project_id, [row["id"] for row in db.parts_of(conn, project_id) if row["kind"] == "part"]))
        if systems.OPEN:
            printed = await anyio.to_thread.run_sync(refit.on_plate, body, plan.groups[machine_id])
            await query(lambda conn: refit.handed_by_name(conn, project_id, filename, printed))
        return body, filename, note

    async def part_source(request):
        """Capture a part file written in a working folder as a new revision."""
        sent = await body_of(request)

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            source = sent.get("source")
            if not isinstance(source, str):
                raise _Refused(400, "source must be the part's source")
            args = {
                "project_id": project_id,
                "part_name": request.path_params["part_name"],
                "source": source,
                "note": word(sent, "note", "note must be a sentence about the change") or None,
            }
            try:
                result = mcp_server.write_part_source(conn, args, str(request.base_url).rstrip("/"))
            except mcp_server.Refused as exc:
                raise _Refused(400, str(exc)) from None
            if result.is_error:
                raise _Refused(400, mcp_server._text_of(result))
            return json.loads(mcp_server._text_of(result))

        return await acted(work)

    async def project_checkout(request):
        """Write a project out as a folder of part files, for a user who wants them."""
        sent = await body_of(request)

        def work(conn):
            from . import folder

            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            where = sent.get("directory")
            if not isinstance(where, str) or not where.strip():
                raise _Refused(400, "directory must be where to write the project")
            target = pathlib.Path(where.strip()).expanduser()
            try:
                root = folder.checkout(conn, project_id, target)
            except ValueError as exc:
                raise _Refused(400, str(exc)) from None
            except OSError as exc:
                raise _Refused(400, f"cannot write {target}: {exc.strerror}") from None
            names = [row["name"] for row in db.parts_of(conn, project_id) if row["kind"] == "part"]
            return {"directory": str(root), "parts": names}

        return await acted(work)

    tools = _Bearer(agents, token)

    async def health(request):
        # The version lets the app recognise a serve left over from an older install, and it
        # does not replace one that is busy or has a page open. An open page always has its
        # socket, while a connection may only be kept for later (see IDLE_CONNECTION).
        return JSONResponse({"ok": True, "pid": pid, "version": __version__, "buildIsolation": sandbox.capabilities(), "busy": engine_run.building() or tools.used_lately(), "pages": len(sockets)})

    async def glb(request):
        name = request.path_params["part"]
        if not db.PART_NAME.match(name):
            return PlainTextResponse("no geometry", status_code=404)
        run_id = request.query_params.get("run")
        if run_id:
            # The history names an older run, and that run's bytes never change.
            data = await query(lambda conn: _run_glb(conn, request.path_params["project_id"], name, run_id))
            if data is None:
                return PlainTextResponse("no geometry", status_code=404)
            if request.query_params.get("colored"):  # for a phone
                from . import tints

                data = await anyio.to_thread.run_sync(tints.colored, data)
            source = await query(lambda conn: _run_source(conn, request.path_params["project_id"], name, run_id))
            data = await anyio.to_thread.run_sync(in_use.for_app, data, source)
            return Response(
                data,
                media_type="model/gltf-binary",
                headers={"Cache-Control": "max-age=31536000, immutable"},
            )
        rows = await read(
            "SELECT b.glb FROM build_runs b"
            " JOIN part_revisions r ON r.id = b.revision_id"
            " JOIN parts p ON p.id = r.part_id"
            " WHERE p.project_id = ? AND p.name = ? AND b.status = 'ok' AND b.glb IS NOT NULL"
            " ORDER BY b.started_at DESC LIMIT 1",
            (request.path_params["project_id"], name),
        )
        if not rows:
            return PlainTextResponse("no geometry", status_code=404)
        return Response(
            rows[0]["glb"],
            media_type="model/gltf-binary",
            # The URL does not name a revision, so what it points at changes on
            # every build. A cached copy would be last hour's part.
            headers={"Cache-Control": "no-store"},
        )

    async def render(request):
        name = request.path_params["part"]
        if not db.PART_NAME.match(name):
            return PlainTextResponse("no render", status_code=404)
        # Rendering an older run's picture takes a moment, so it goes to the thread
        # with every other read rather than blocking the loop.
        run_id = request.query_params.get("run") or None
        png = await query(lambda conn: _composite(conn, request.path_params["project_id"], name, run_id))
        if png is None:
            return PlainTextResponse("no render", status_code=404)
        return Response(png, media_type="image/png", headers={"Cache-Control": "no-store"})

    async def thumbnail(request):
        """The library card's picture: the part alone from the front-left corner, on
        nothing, so the card's own ground shows through. Rendered off the lock, because
        a library full of new builds asks for dozens at once."""
        project_id, name = request.path_params["project_id"], request.path_params["part"]
        run_id = request.query_params.get("run", "")
        # A dark card asks for its own shadow; the light one stays the default.
        dark = request.query_params.get("theme") == "dark"
        # A saved size's picture goes by what is on it, as its build may never have been stored.
        saved = request.query_params.get("sizes", "")
        if saved and not re.fullmatch("[0-9a-f]{32}", saved):
            return PlainTextResponse("no thumbnail", status_code=404)
        # A run's geometry never changes, so neither does its picture, and it is there after the next start too.
        key = saved or run_id
        if run_id.startswith("sketch-"):
            png = await anyio.to_thread.run_sync(lambda: sketch.picture(run_id, dark))
            if png is None:
                return PlainTextResponse("no sketch", status_code=404)
        elif not re.fullmatch("[0-9a-f]{32}", key):
            return PlainTextResponse("no thumbnail", status_code=404)
        elif (png := await anyio.to_thread.run_sync(lambda: saved_sizes.kept(key, dark))) is None:
            glb, source = await query(lambda conn: (saved_sizes.shape(conn, project_id, name, saved) if saved else _run_glb(conn, project_id, name, run_id), _run_source(conn, project_id, name, run_id)))
            if glb is None:
                return PlainTextResponse("no thumbnail", status_code=404)

            def draw():
                from . import raster

                png = raster.render(in_use.scene(glb, source), width=640, height=480, view="iso", shadow=raster.SHADOW_DARK if dark else raster.SHADOW)
                saved_sizes.keep(key, dark, png)
                return png

            try:
                png = await anyio.to_thread.run_sync(draw)
            except Exception:
                traceback.print_exc()
                return PlainTextResponse("no thumbnail", status_code=404)
        return Response(png, media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def needed_picture(request):
        """One of the things a project takes, drawn for the stage."""

        def read(conn):
            row = conn.execute("SELECT payload FROM messages WHERE id = ?", (request.path_params["message_id"],)).fetchone()
            things = json.loads(row["payload"] or "{}").get("things") if row else None
            if not things or request.path_params["n"] >= len(things):
                raise _Refused(404, "that list is gone")
            return needed.read(things)[request.path_params["n"]]

        thing, dark = await query(read), request.query_params.get("theme") == "dark"
        if (png := await anyio.to_thread.run_sync(lambda: needed.picture(thing, dark))) is None:
            raise _Refused(404, "there is no picture of it")
        return Response(png, media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def product_photo(request):
        """The photo of a product on the list, for the page on this computer's screen and for nothing else."""
        key = request.path_params["key"]
        jpeg = re.fullmatch(r"[0-9a-f]{32}", key) and await anyio.to_thread.run_sync(products.photo_named, key)
        if not jpeg:
            raise _Refused(404, "there is no photo of it")
        return Response(jpeg, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff"})

    async def looked_up_picture(request):
        """A thing nurb had never heard of, drawn for the stage."""

        def read(conn):
            row = conn.execute("SELECT payload FROM messages WHERE id = ?", (request.path_params["message_id"],)).fetchone()
            if not (one := json.loads(row["payload"] or "{}").get("learned") if row else None):
                raise _Refused(404, "that drawing is gone")
            return one

        one, dark = await query(read), request.query_params.get("theme") == "dark"
        return Response(await anyio.to_thread.run_sync(lambda: learned.picture(one, dark)), media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def system_offer_picture(request):
        """The parts nurb offers to make a system of, with what they share marked."""
        dark = request.query_params.get("theme") == "dark"
        png = await query(lambda conn: from_parts.shown(conn, request.path_params["message_id"], dark))
        if png is None:
            raise _Refused(404, "that picture is gone")
        return Response(png, media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def first_set_picture(request):
        """The first parts of a new system, together."""
        only = request.query_params.get("part") or None
        found = await query(lambda conn: first_set.shot(conn, request.path_params["project_id"], only))
        if found is None:
            raise _Refused(404, "that picture is gone")
        mark, dark = request.query_params.get("mark", ""), request.query_params.get("theme") == "dark"
        return Response(await anyio.to_thread.run_sync(lambda: first_set.picture(found, mark, dark, bool(only))), media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def joint_picture(request):
        """One of the ways the pieces of a new system could hold each other."""
        params, dark = request.path_params, request.query_params.get("theme") == "dark"
        png = await query(lambda conn: pick_joint.shown(conn, params["message_id"], params["n"], dark))
        if png is None:
            raise _Refused(404, "that picture is gone")
        return Response(png, media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def joint_pick(request):
        """Somebody pressed "Use this one"."""
        name = word(await body_of(request), "name", "name is which one", 24)

        def work(conn):
            project_id = request.path_params["project_id"]
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            try:
                return {"picked": system_start.pick(conn, project_id, name, "")["name"]}
            except (pick_joint.Refused, mcp_server.Refused) as why:
                raise _Refused(409, str(why)) from None

        return await acted(work)

    async def base_picture(request):
        """The thing a system is built around, as its sizes are now."""
        drawn, dark = await query(lambda conn: around.picture(conn, request.path_params["project_id"])), request.query_params.get("theme") == "dark"
        if drawn is None:
            raise _Refused(404, "that drawing is gone")
        return Response(await anyio.to_thread.run_sync(lambda: around._png(*drawn, dark)), media_type="image/png", headers={"Cache-Control": "private, max-age=86400"})

    async def projects(request):
        return JSONResponse({**await query(lambda conn: {"at": db.announced(), "projects": _projects(conn)}), **({"systems": True} if systems.OPEN else {})})

    def shown_whole(find):
        """A route about a system's whole. While systems are closed there is none."""
        async def route(request):
            found = await query(lambda conn: find(conn, request.path_params["project_id"], request))
            if found is None:
                raise _Refused(404, "There is no picture of this yet.")
            return found if isinstance(found, Response) else JSONResponse(found)
        return route

    def density_of(request):
        """How many pixels to a point the screen has that asks for a picture."""
        said = request.query_params.get("density", "1")
        if said not in ("1", "2", "3", "4"):
            raise _Refused(400, "density must be 1, 2, 3 or 4")
        return int(said)

    def whole_picture(conn, project_id, request):
        png = wholes.picture(conn, project_id, request.query_params.get("theme") == "dark", density_of(request))
        # The address has what the picture goes by, so one that is there never changes.
        return png and Response(png, media_type="image/png", headers={"Cache-Control": "max-age=31536000, immutable"})

    async def whole_on_plate(request):
        def work(conn):
            if wholes.of(conn, request.path_params["project_id"]) is None:
                raise _Refused(404, "This project is no system.")
            return {"parts": wholes.put_on_plate(conn, request.path_params["project_id"])}

        return await acted(work)

    async def part_on_plate(request):
        sent = await body_of(request)
        count = sent.get("count")
        if type(count) is not int or not 1 <= count <= 999:
            raise _Refused(400, "count must be a whole number from 1 to 999")

        def work(conn):
            wholes.part_on_plate(conn, _part_row(conn, request.path_params["part_id"])["id"], count)
            return {}

        return await acted(work)

    async def parts(request):
        cards = request.query_params.get("view") == "cards"
        def work(conn):
            at = db.announced()
            found = _all_parts(conn, cards=cards)
            return {"at": at, "parts": found, **({} if cards else {"projects": _for_phones(conn, found)})}

        found = await query(work)
        LIBRARY_SHOWN.set()
        agents.wanted.set()
        return JSONResponse(found)

    async def project(request):
        project_id = request.path_params["project_id"]
        part = request.query_params.get("part") or None

        def detail(conn):
            at = db.announced()
            payload = inches.told(_project(conn, project_id, part), units.project(conn, project_id))
            # The GLB may already be in the webview's cache. The project read
            # still happens, and gives the kernel a head start on the first edit,
            # or on the first build of a part somebody is about to describe.
            if payload:
                payload["at"] = at
                engine_run.warm(project_id)
                on_hand.warm()
            return payload

        payload = await query(detail)
        if payload is None:
            return JSONResponse({"error": "no project"}, status_code=404)
        return JSONResponse(payload)

    async def index(request):
        page = WORKBENCH / "index.html"
        if not page.is_file():
            return PlainTextResponse(NO_BUNDLE, status_code=503)
        # The bundle is rebuilt in place, so a cached page would be the old app
        # asking for asset names that no longer exist.
        return HTMLResponse(page.read_bytes(), headers={"Cache-Control": "no-store"})

    sockets = set()
    running = {"loop": None}

    def deliver(event):
        if event["kind"] == "workshop" and "status" not in event:
            plate_glbs.clear()
            for key in readers.tasks.keys() - machines.read().keys():
                readers.stop(key)
        elif event.get("print_alert") and event["status"]["state"] == "finished":  # an alert is also for one that failed
            running["loop"].run_in_executor(None, print_done, event["status"])
        elif event["kind"] in ("part", "build"):
            plate_glbs.pop(event["project_id"], None)
        for queue in list(sockets):
            queue.put_nowait(event)

    def print_done(status):
        with contextlib.suppress(OSError):
            names = status["job"], status["file_name"]
            for found in finished.print_done(names):
                db.changed("part", *found)
            if systems.OPEN:
                with contextlib.closing(db.connect()) as own:
                    refit.ended(own, names)

    readers = printer_status.Readers(deliver)

    def fan_out(kind, row_id, project_id):
        """db's bus calls this from whichever thread did the write, and an
        asyncio.Queue is not thread-safe, so the hop onto the loop is the point."""
        loop = running["loop"]
        if loop is None:
            return
        event = {"kind": kind, "id": row_id, "project_id": project_id, "at": db.announced()}
        if kind == "shape":
            event["shape"] = _early_shape(row_id)
        if kind == "progress":
            event["progress"] = engine_run.PROGRESS.get((project_id, row_id))
        if kind == "board":
            event["board"], event["about"] = board_link.SENT.get(row_id), board_link.ABOUT.get(row_id)
        if kind == "place":
            event["place"] = places.SENT.get(row_id)
        if kind == "show":
            event["show"] = showing.SENT.get(row_id)
        loop.call_soon_threadsafe(deliver, event)

    @contextlib.contextmanager
    def library():
        with lock, engine_run.holding(lock):
            yield conn

    def board_news(project_id, what, values):
        """The two things a board does that belong in the chat, in nurb's own words and without an agent."""
        with library() as conn:
            if what == board_story.FIRST and conn.execute("SELECT 1 FROM messages WHERE project_id = ? AND payload LIKE '%\"board\": \"first\"%'", (project_id,)).fetchone():
                return  # there is one first drink, whatever a board counts
            told = next(iter(circuit.of_project(conn, project_id)), None)
            if told and (words := board_story.words(what, values, told, time.strftime("%H:%M"))):
                db.add_message(conn, project_id, "assistant", words, {"scoped": True, "board": what}, part=told["part"])

    PRIVATE.update(publish_desk.questions(library))
    PRIVATE.update(others.windows())
    PRIVATE.update(system_sending.questions(library))
    PRIVATE_NOW.update(publish_desk.answers(library))
    PRIVATE_NOW.update(others.questions(library))
    PRIVATE_NOW.update(system_sending.answers(library))
    PRIVATE_NOW.update(joining.answers(library))

    def list_told(about):
        on_hand.told(about["state"])
        if about.get("same"):
            return  # the same person, so what was found and kept is still theirs

        def forget():  # a build can hold the library for long, and the app waits for this answer
            with library() as conn:
                on_hand.forget(conn)

        threading.Thread(target=forget, name="nurb-on-hand-forget", daemon=True).start()

    PRIVATE_NOW["on_hand"] = list_told
    PRIVATE_NOW.update(on_hand.answers(library))

    def board_told(project_id):
        fan_out("board", project_id, project_id)
        # Only for somebody who waits for it: a build can hold the library for long, and the board is listened to meanwhile.
        if project_id in places.WAITING and places.on_it(board_link.SENT.get(project_id)):
            with library() as conn:
                places.coded(conn, project_id)

    places.begin(conn)
    desk = board_link.Desk(library, board_told, news=board_news)
    PRIVATE.update(board_online.Online(desk).kinds())

    async def on_desk(work, *args, **more):
        """One thing with the board that is plugged in. It can take a minute, so it never holds the library."""
        try:
            return JSONResponse(await anyio.to_thread.run_sync(lambda: work(*args, **more)))
        except board_finding.Trouble as wrong:
            return JSONResponse({"error": wrong.plain, "why": wrong.why}, status_code=409)

    def which_board(request, sent=None):
        """Which board of the project somebody means, as `board_link.here` takes it, or None for the only one."""
        return request.query_params.get("board") or request.query_params.get("device") or word(sent or {}, "device", "device is a word") or None

    async def project_board_messages(request):
        """What a design's thing can say on a phone, for the app to ask the phone about: things.rs, `Offer`. Null for one that says nothing there."""
        return await on_desk(lambda: {"offer": desk.offers(request.path_params["project_id"], which_board(request))})

    async def project_board(request):
        """The board of a project's design as it is now. Asking keeps nurb looking for it, so a page asks again within half a minute."""
        project_id, device = request.path_params["project_id"], which_board(request)
        return await on_desk(lambda: {"board": desk.state(project_id, device), "tests": desk.tests(project_id, device), "asks": desk.asks(project_id, device), **pictured(project_id, device)})

    def pictured(project_id, device):
        from . import wiring_desk, wiring_words

        found = desk.picture(project_id, device)
        return {
            "picture": {**wiring_desk.told(*found), "url": f"/api/projects/{project_id}/board/picture.png{f'?board={urllib.parse.quote(device)}' if device else ''}"} if found else None,
            # What starts a pump again that stopped at an empty glass, as this very program did it in its pretend week.
            "again": wiring_words.again(found[0]) or None if found else None,
        }

    async def project_board_picture(request):
        """The boards as they are wired, for the step that puts the code on."""
        from . import raster, wiring_desk

        def draw():
            found = desk.picture(request.path_params["project_id"], which_board(request))
            return found and raster.encode_png(wiring_desk.pixels(found[0], request.query_params.get("theme") == "dark"))

        body = await anyio.to_thread.run_sync(draw)
        if body is None:
            raise _Refused(404, "no board here")
        return Response(body, media_type="image/png", headers={"Cache-Control": "no-cache"})

    async def project_board_yes(request):
        sent = await body_of(request)
        return await on_desk(desk.say_yes, request.path_params["project_id"], word(sent, "hash", "Say which code this yes is to."), which_board(request, sent))

    async def project_board_which(request):
        """The person answers whether what they just plugged in is the board."""
        sent, project_id = await body_of(request), request.path_params["project_id"]
        if type(sent.get("which")) is not int or type(sent.get("yes")) is not bool:
            raise _Refused(400, "which is the number of the question, and yes is true or false")
        return await on_desk(desk.connect, project_id, sent["which"], which_board(request, sent)) if sent["yes"] else await on_desk(desk.not_that, project_id)

    async def project_board_load(request):
        sent = await body_of(request)
        return await on_desk(desk.load, request.path_params["project_id"], "person", which_board(request, sent))

    async def project_board_try(request):
        """nurb's own test for the wheels onto the board."""
        sent = await body_of(request)
        return await on_desk(desk.load, request.path_params["project_id"], "person", which_board(request, sent), test=True)

    async def project_board_saw(request):
        """What the person saw as that test turned one motor."""
        sent = await body_of(request)
        if not isinstance(sent.get("forward"), bool):
            raise _Refused(400, "forward is true or false")
        return await on_desk(desk.saw, request.path_params["project_id"], word(sent, "turn", "Say which turn it was."), word(sent, "wheel", "Say which wheel turned."), sent["forward"], which_board(request, sent))

    async def project_board_back(request):
        sent = await body_of(request)
        return await on_desk(desk.go_back, request.path_params["project_id"], word(sent, "rev", "Say which version."), which_board(request, sent))

    async def project_board_leave(request):
        """The person went back from the step where they press the buttons on the board."""
        return await on_desk(desk.leave, request.path_params["project_id"])

    async def project_board_update(request):
        sent = await body_of(request)
        return await on_desk(desk.update, request.path_params["project_id"], which_board(request, sent))

    async def project_code_undo(request):
        """Bring back a program as it was before one change, when nothing has changed it since."""
        project_id, sent = request.path_params["project_id"], await body_of(request)
        revision = word(sent, "revision", "Say which change.")

        def work(conn):
            row = next((r for r in db.programs_of(conn, project_id) if r["id"] == request.path_params["program_id"]), None)
            if row is None:
                raise _Refused(404, "this project has no such program")
            changed = db.get_revision(conn, row["id"], revision)
            if row["current_revision_id"] != revision or not changed or not changed["parent_id"]:
                raise _Refused(409, "The code has changed since. Ask in the chat to change it back.")
            before = db.get_revision(conn, row["id"], changed["parent_id"])
            db.add_revision(conn, row["id"], before["source"], note="Undone")
            db.add_message(conn, project_id, "event", "Your last change to the code is undone.", {}, part=word(sent, "part", "part must be a part's name") or None)
            return {"ok": True}

        return JSONResponse(await query(work))

    async def project_refit(request):
        """Which prints of a system still go on after its fit changed. A POST says that the person has some, or has seen it."""
        project_id = request.path_params["project_id"]
        sent = await body_of(request) if request.method == "POST" else {}

        def work(conn):
            at = db.announced()
            if db.get_project(conn, project_id) is None:
                raise _Refused(404, "no project")
            message = word(sent, "id", "id must say which change") or None
            printed = sent.get("printed", [])
            if not isinstance(printed, list) or not {row["id"] for row in db.parts_of(conn, project_id)} >= {one for one in printed if isinstance(one, str)} or not all(isinstance(one, str) for one in printed):
                raise _Refused(400, "printed is a list of parts of this project")
            try:
                refit.has_printed(conn, project_id, printed, message)
            except ValueError as exc:
                raise _Refused(409, str(exc)) from None
            if isinstance(sent.get("closed"), bool) and message:
                refit.close(conn, project_id, message, sent["closed"])
            return {"at": at, "refit": refit.of(conn, project_id)}

        return await acted(work)

    async def project_follow_undo(request):
        """Take back a changed measurement or shared file, for all parts that followed it."""

        def work(conn):
            try:
                follow.undo(conn, request.path_params["project_id"], request.path_params["message_id"])
            except LookupError as exc:
                raise _Refused(404, str(exc)) from None
            except (ValueError, trials.Refused) as exc:
                raise _Refused(409, str(exc)) from None
            return {"ok": True}

        return await acted(work)

    async def project_board_test(request):
        sent = await body_of(request)
        wire, moving, step, kind = sent.get("wire"), sent.get("moving"), sent.get("step", "first"), sent.get("test")
        if type(wire) is not int or type(moving) not in (int, type(None)) or step not in ("first", "changed", "moving"):
            raise _Refused(400, "wire is a wire's number, and step is first, changed or moving")
        return await on_desk(desk.test, request.path_params["project_id"], wire, "person", step=step, moving=moving, kind=kind, device=request.query_params.get("board") or None)

    async def project_board_turn(request):
        servo = (await body_of(request)).get("device")
        if not isinstance(servo, str):
            raise _Refused(400, "device is the servo's name in the design")
        return await on_desk(desk.turn, request.path_params["project_id"], servo, request.query_params.get("board") or None)

    async def project_board_let_go(request):
        return await on_desk(desk.let_go)

    async def project_board_rest(request):
        return await on_desk(desk.rest)

    @contextlib.asynccontextmanager
    async def events():
        running["loop"] = asyncio.get_running_loop()
        db.listeners.append(fan_out)
        try:
            for key, config in workshop.connections().items():
                try:
                    if config.get("kind") != "bambu" or key not in machines.read():
                        continue
                    checked = bambu.connection(config["host"], config["serial"], config["credential"])
                    readers.start(key, {**checked, "fingerprint": config["fingerprint"]})
                except (KeyError, ValueError, TypeError):
                    continue
            yield
        finally:
            # A stale listener would outlive this serve and fire into a dead loop.
            db.listeners.remove(fan_out)
            for fill in fills.values():
                fill.halt()
            await readers.close()
            await anyio.to_thread.run_sync(desk.close)
            running["loop"] = None

    async def ws(websocket):
        queue = asyncio.Queue()
        sockets.add(queue)
        try:
            await websocket.accept()
            async with anyio.create_task_group() as tasks:

                async def push():
                    while True:
                        event = await queue.get()
                        try:
                            await websocket.send_json(event)
                        except (WebSocketDisconnect, RuntimeError):
                            tasks.cancel_scope.cancel()
                            return

                async def watch():
                    # Nothing is expected from the page. The disconnect only arrives
                    # through receive(), so without this reader a sender waiting on
                    # the queue never learns the tab closed.
                    try:
                        while True:
                            await websocket.receive_text()
                    except (WebSocketDisconnect, RuntimeError):
                        pass
                    tasks.cancel_scope.cancel()

                tasks.start_soon(push)
                tasks.start_soon(watch)
        finally:
            sockets.discard(queue)

    routes = [
        # A Route, not a Mount: /mcp is one endpoint, and /mcp/ redirects to it.
        Route("/mcp", endpoint=tools),
        Route("/health", endpoint=health),
        Route("/api/projects", endpoint=projects),
        Route("/api/parts/{part_id}/inside", endpoint=answering(part_inside), methods=["POST"]),
        Route("/api/inside/{run_id}/{called}.png", endpoint=answering(inside_picture)),
        Route("/api/projects/{project_id}/base.png", endpoint=answering(base_picture)),
        Route("/api/looked-up/{message_id}.png", endpoint=answering(looked_up_picture)),
        Route("/api/system-offer/{message_id}.png", endpoint=answering(system_offer_picture)),
        Route("/api/first-set/{project_id}.png", endpoint=answering(first_set_picture)),
        Route("/api/joints/{message_id}/{n:int}.png", endpoint=answering(joint_picture)),
        Route("/api/projects/{project_id}/joint", endpoint=answering(joint_pick), methods=["POST"]),
        Route("/api/needed/{message_id}/{n:int}.png", endpoint=answering(needed_picture)),
        Route("/api/products/{key}.jpg", endpoint=answering(product_photo)),
        Route("/api/projects", endpoint=answering(project_create), methods=["POST"]),
        Route("/api/import", endpoint=answering(project_import), methods=["POST"]),
        Route("/api/projects/{project_id}", endpoint=project),
        Route("/api/projects/{project_id}", endpoint=answering(project_rename), methods=["PATCH"]),
        Route("/api/projects/{project_id}", endpoint=answering(changing_shares(project_delete)), methods=["DELETE"]),
        Route("/api/projects/{project_id}/folder", endpoint=answering(project_folder), methods=["POST"]),
        Route("/api/projects/{project_id}/approve", endpoint=answering(project_approve), methods=["POST"]),
        Route("/api/parts", endpoint=parts),
        Route("/api/parts/{part_id}/project", endpoint=answering(part_move), methods=["POST"]),
        Route("/api/parts/{part_id}/archive", endpoint=answering(part_archive), methods=["POST"]),
        Route("/api/parts/{part_id}", endpoint=answering(changing_shares(part_delete)), methods=["DELETE"]),
        Route("/api/parts/{part_id}", endpoint=answering(part_rename), methods=["PATCH"]),
        Route("/api/library/messages", endpoint=library_messages),
        Route("/api/old-conversations", endpoint=old_conversations),
        Route("/api/projects/{project_id}/turn-ended", endpoint=answering(project_turn_ended), methods=["POST"]),
        Route("/api/projects/{project_id}/review", endpoint=answering(project_review), methods=["POST"]),
        Route("/api/projects/{project_id}/drawing", endpoint=answering(project_drawing), methods=["POST"]),
        Route("/api/projects/{project_id}/photo-readings", endpoint=answering(project_photo_readings), methods=["POST"]),
        Route("/api/projects/{project_id}/messages", endpoint=answering(project_message), methods=["POST"]),
        Route("/api/projects/{project_id}/messages/import", endpoint=answering(project_import_chat), methods=["POST"]),
        Route("/api/projects/{project_id}/messages/{message_id}/restore", endpoint=answering(project_rewind), methods=["POST"]),
        Route("/api/projects/{project_id}/draft/title", endpoint=answering(project_draft_title), methods=["POST"]),
        Route("/api/projects/{project_id}/scan-views/{name}", endpoint=answering(scan_views)),
        Route("/api/projects/{project_id}/attachments", endpoint=answering(project_attachment), methods=["POST"]),
        Route("/api/mesh", endpoint=answering(mesh_describe), methods=["POST"]),
        Route("/api/pdf", endpoint=answering(pdf_read), methods=["POST"]),
        Route("/api/projects/{project_id}/objects", endpoint=answering(project_object), methods=["POST"]),
        Route("/api/projects/{project_id}/artwork", endpoint=answering(project_artwork), methods=["POST"]),
        Route("/api/projects/{project_id}/export", endpoint=answering(project_export), methods=["GET", "POST"]),
        Route("/api/projects/{project_id}/export/check", endpoint=answering(check_export_settings), methods=["POST"]),
        Route("/api/export-presets", endpoint=answering(export_presets)),
        Route("/api/projects/{project_id}/printer", endpoint=answering(project_printer), methods=["POST"]),
        Route("/api/projects/{project_id}/whole.png", endpoint=answering(shown_whole(whole_picture))),
        Route("/api/projects/{project_id}/whole/where", endpoint=answering(shown_whole(lambda conn, id, request: wholes.where(conn, id, density_of(request))))),
        Route("/api/projects/{project_id}/whole/rest", endpoint=answering(shown_whole(lambda conn, id, _: {"parts": wholes.rest(conn, id)} if wholes.of(conn, id) else None))),
        Route("/api/projects/{project_id}/whole/plate", endpoint=answering(whole_on_plate), methods=["POST"]),
        Route("/api/projects/{project_id}/plate", endpoint=answering(project_plate)),
        Route("/api/projects/{project_id}/plate", endpoint=answering(project_plate_set), methods=["POST"]),
        Route("/api/projects/{project_id}/plate/export", endpoint=answering(project_plate_export), methods=["POST"]),
        Route("/api/projects/{project_id}/plate/{index:int}.glb", endpoint=project_plate_glb),
        Route("/api/projects/{project_id}/board", endpoint=answering(project_board)),
        Route("/api/projects/{project_id}/board/picture.png", endpoint=answering(project_board_picture)),
        Route("/api/projects/{project_id}/board/messages", endpoint=answering(project_board_messages)),
        Route("/api/projects/{project_id}/board/yes", endpoint=answering(project_board_yes), methods=["POST"]),
        Route("/api/projects/{project_id}/board/which", endpoint=answering(project_board_which), methods=["POST"]),
        Route("/api/projects/{project_id}/board/load", endpoint=answering(project_board_load), methods=["POST"]),
        Route("/api/projects/{project_id}/board/leave", endpoint=answering(project_board_leave), methods=["POST"]),
        Route("/api/projects/{project_id}/board/try", endpoint=answering(project_board_try), methods=["POST"]),
        Route("/api/projects/{project_id}/board/saw", endpoint=answering(project_board_saw), methods=["POST"]),
        Route("/api/projects/{project_id}/board/back", endpoint=answering(project_board_back), methods=["POST"]),
        Route("/api/projects/{project_id}/board/update", endpoint=answering(project_board_update), methods=["POST"]),
        Route("/api/projects/{project_id}/refit", endpoint=answering(project_refit), methods=["GET", "POST"]),
        Route("/api/projects/{project_id}/followed/{message_id}/undo", endpoint=answering(project_follow_undo), methods=["POST"]),
        Route("/api/projects/{project_id}/code/{program_id}/undo", endpoint=answering(project_code_undo), methods=["POST"]),
        Route("/api/projects/{project_id}/board/test", endpoint=answering(project_board_test), methods=["POST"]),
        Route("/api/projects/{project_id}/board/turn", endpoint=answering(project_board_turn), methods=["POST"]),
        Route("/api/projects/{project_id}/board/let-go", endpoint=answering(project_board_let_go), methods=["POST"]),
        Route("/api/projects/{project_id}/board/rest", endpoint=answering(project_board_rest), methods=["POST"]),
        Route("/api/projects/{project_id}/system", endpoint=answering(project_system)),
        Route("/api/projects/{project_id}/settings", endpoint=answering(project_setting), methods=["POST"]),
        Route("/api/projects/{project_id}/found/{card_id}/{n:int}.jpg", endpoint=answering(found_picture)),
        Route("/api/projects/{project_id}/asks", endpoint=answering(project_close_asks), methods=["POST"]),
        Route("/api/projects/{project_id}/asks/{ask_id}", endpoint=answering(project_answer), methods=["POST"]),
        Route("/api/projects/{project_id}/measurements/{name}", endpoint=answering(project_measurement), methods=["PATCH"]),
        Route("/api/projects/{project_id}/part-links", endpoint=answering(project_part_link), methods=["POST"]),
        Route("/api/sync", endpoint=answering(sync_read)),
        Route("/api/sync", endpoint=answering(sync_now), methods=["POST"]),
        Route("/api/sync/push", endpoint=_Bearer(request_response(answering(sync_push)), token), methods=["POST"]),
        Route("/api/sync/folder", endpoint=answering(sync_folder), methods=["POST"]),
        Route("/api/printers", endpoint=answering(printers_read)),
        Route("/api/printers", endpoint=answering(printers_add), methods=["POST"]),
        Route("/api/printers/discover", endpoint=answering(printers_discover), methods=["POST"]),
        Route("/api/printers/custom", endpoint=answering(printers_create_custom), methods=["POST"]),
        Route("/api/printers/default", endpoint=answering(printers_default), methods=["POST"]),
        Route("/api/printers/{profile}/connect", endpoint=answering(printer_connect), methods=["POST"]),
        Route("/api/printers/{profile}/reset", endpoint=answering(printers_reset), methods=["POST"]),
        Route("/api/printers/{profile}", endpoint=answering(printers_update), methods=["PATCH"]),
        Route("/api/printers/{profile}", endpoint=answering(printers_remove), methods=["DELETE"]),
        Route("/api/slicers", endpoint=answering(slicers_add), methods=["POST"]),
        Route("/api/slicers/{slicer_id}", endpoint=answering(slicers_update), methods=["PATCH"]),
        Route("/api/slicers/{slicer_id}", endpoint=answering(slicers_remove), methods=["DELETE"]),
        Route("/api/tools", endpoint=answering(tools_read)),
        Route("/api/tools", endpoint=answering(tools_change), methods=["POST"]),
        Route("/api/on_hand", endpoint=answering(on_hand_read)),
        Route("/api/on_hand/open", endpoint=answering(on_hand_welcome)),
        Route("/api/on_hand/no_thanks", endpoint=answering(on_hand_no), methods=["POST"]),
        Route("/api/projects/{project_id}/on_hand", endpoint=answering(on_hand_shopping), methods=["POST"]),
        Route("/api/hardware", endpoint=answering(hardware_read)),
        Route("/api/hardware", endpoint=answering(hardware_add), methods=["POST"]),
        Route("/api/hardware/import", endpoint=answering(hardware_import), methods=["POST"]),
        Route("/api/hardware/{name:path}", endpoint=answering(hardware_remove), methods=["DELETE"]),
        Route("/api/projects/{project_id}/checkout", endpoint=answering(project_checkout), methods=["POST"]),
        Route("/api/projects/{project_id}/parts/{part_name}/source", endpoint=answering(part_source), methods=["POST"]),
        Route("/api/parts/{part_id}/labels", endpoint=answering(part_label), methods=["POST"]),
        Route("/api/parts/{part_id}/labels/{name:path}", endpoint=answering(part_label_rename), methods=["PATCH"]),
        Route("/api/parts/{part_id}/labels/{name:path}", endpoint=answering(part_label_delete), methods=["DELETE"]),
        Route("/api/parts/{part_id}/views", endpoint=answering(part_view), methods=["POST"]),
        Route("/api/parts/{part_id}/views/{name:path}", endpoint=answering(part_view_delete), methods=["DELETE"]),
        Route("/api/parts/{part_id}/open", endpoint=answering(part_open), methods=["POST"]),
        Route("/api/parts/{part_id}/params/call-off", endpoint=answering(part_params_call_off), methods=["POST"]),
        Route("/api/parts/{part_id}/sizes", endpoint=answering(part_sizes), methods=["POST"]),
        Route("/api/parts/{part_id}/params/let-go", endpoint=answering(part_let_go), methods=["POST"]),
        Route("/api/parts/{part_id}/params", endpoint=answering(part_params), methods=["POST"]),
        # A new workbench must never send a save to an older host that writes before checking.
        # Keep the original routes for installed clients. Both use the same checks.
        Route("/api/parts/{part_id}/checked/apply", endpoint=answering(part_apply), methods=["POST"]),
        Route("/api/parts/{part_id}/checked/variants", endpoint=answering(part_variant_save), methods=["POST"]),
        Route("/api/parts/{part_id}/size", endpoint=answering(part_size), methods=["POST"]),
        Route("/api/parts/{part_id}/size/nearest", endpoint=answering(part_size), methods=["POST"]),
        Route("/api/parts/{part_id}/apply", endpoint=answering(part_apply), methods=["POST"]),
        Route("/api/parts/{part_id}/variants", endpoint=answering(part_variant_save), methods=["POST"]),
        Route("/api/parts/{part_id}/variants/{name:path}", endpoint=answering(part_variant_delete), methods=["DELETE"]),
        Route("/api/parts/{part_id}/variants/{name:path}", endpoint=answering(part_variant_rename), methods=["PATCH"]),
        Route("/api/parts/{part_id}/material", endpoint=answering(part_material), methods=["POST"]),
        Route("/api/parts/{part_id}/prints", endpoint=answering(part_prints), methods=["GET", "POST"]),
        Route("/api/parts/{part_id}/revisions", endpoint=answering(part_revisions)),
        Route("/api/parts/{part_id}/revisions/{revision_id}", endpoint=answering(part_revision)),
        Route("/api/parts/{part_id}/revisions/{revision_id}/compare/{other}", endpoint=answering(part_compare)),
        Route("/api/parts/{part_id}/revisions/{revision_id}/reapply", endpoint=answering(part_restore), methods=["POST"]),
        Route("/api/parts/{part_id}/revisions/{revision_id}/restore", endpoint=answering(part_restore), methods=["POST"]),
        Route("/api/parts/{part_id}/export", endpoint=answering(part_export), methods=["POST"]),
        Route("/api/parts/{part_id}/steps", endpoint=answering(part_steps), methods=["POST"]),
        Route("/api/parts/{part_id}/own-board", endpoint=answering(part_own_board), methods=["POST"]),
        Route("/api/parts/{part_id}/own-board/save", endpoint=answering(part_own_board_save), methods=["POST"]),
        Route("/api/parts/{part_id}/own-board/ordered", endpoint=answering(part_own_board_ordered), methods=["POST"]),
        Route("/api/parts/{part_id}/own-board/{run_id}/{which}.png", endpoint=answering(part_own_board_picture)),
        Route("/api/parts/{part_id}/wiring", endpoint=answering(part_loose_wires), methods=["POST"]),
        Route("/api/parts/{part_id}/wiring/{run_id}/{wires}.png", endpoint=answering(part_loose_picture)),
        Route("/api/parts/{part_id}/steps/phone", endpoint=answering(part_phone_steps), methods=["POST"]),
        Route("/api/parts/{part_id}/steps/phone/{set}/{name}.png", endpoint=answering(part_phone_picture)),
        Route("/api/parts/{part_id}/place", endpoint=answering(part_place), methods=["GET", "POST"]),
        Route("/api/parts/{part_id}/played/{key}/{job}/{which}", endpoint=answering(part_played)),
        Route("/api/parts/{part_id}/steps/{run_id}/moves", endpoint=answering(part_step_moves)),
        Route("/api/parts/{part_id}/steps/{run_id}/shapes", endpoint=answering(part_step_shapes)),
        Route("/api/parts/{part_id}/steps/{run_id}/{step:int}/way", endpoint=answering(part_step_way)),
        Route("/api/parts/{part_id}/steps/{run_id}/{step:int}/{picture:int}.png", endpoint=answering(part_step_picture)),
        Route("/api/parts/{part_id}/instructions", endpoint=answering(part_instructions), methods=["POST"]),
        Route("/api/parts/{part_id}/sheets", endpoint=answering(part_sheets), methods=["POST"]),
        Route("/api/parts/{part_id}/laser", endpoint=answering(part_laser), methods=["POST"]),
        Route("/api/parts/{part_id}/laser/file", endpoint=answering(part_laser_file), methods=["POST"]),
        Route("/api/parts/{part_id}/cnc", endpoint=answering(part_cnc), methods=["POST"]),
        Route("/api/parts/{part_id}/cnc/file", endpoint=answering(part_cnc_file), methods=["POST"]),
        Route("/api/parts/{part_id}/cnc/stick", endpoint=answering(part_cnc_stick), methods=["POST"]),
        Route("/api/sticks", endpoint=answering(usb_sticks), methods=["GET"]),
        Route("/api/parts/{part_id}/leather", endpoint=answering(part_leather), methods=["POST"]),
        Route("/api/parts/{part_id}/leather/file", endpoint=answering(part_leather_file), methods=["POST"]),
        Route("/api/parts/{part_id}/cutter", endpoint=answering(part_cutter), methods=["POST"]),
        Route("/api/parts/{part_id}/cutter/file", endpoint=answering(part_cutter_file), methods=["POST"]),
        Route("/api/parts/{part_id}/order", endpoint=answering(part_order), methods=["POST"]),
        Route("/api/parts/{part_id}/order/{run_id}.glb", endpoint=answering(part_order_glb)),
        Route("/api/parts/{part_id}/order/file", endpoint=answering(part_order_file), methods=["POST"]),
        Route("/api/parts/{part_id}/sheets/pdf", endpoint=answering(part_cut_list), methods=["POST"]),
        Route("/api/parts/{part_id}/sheets/size", endpoint=answering(part_sheet_size), methods=["POST"]),
        Route("/api/test-print/{project_id}/{part}.png", endpoint=answering(test_print)),
        Route("/api/parts/{part_id}/fit-room", endpoint=answering(fit_room), methods=["POST"]),
        Route("/api/parts/{part_id}/confirm-fit", endpoint=answering(confirm_fit), methods=["POST"]),
        Route("/api/parts/{part_id}/hand/plan", endpoint=answering(part_hand_plan), methods=["POST"]),
        Route("/api/parts/{part_id}/hand", endpoint=answering(part_hand), methods=["POST"]),
        Route("/api/parts/{part_id}/side", endpoint=answering(part_side), methods=["POST"]),
        Route("/api/parts/{part_id}/in-place", endpoint=answering(part_in_place), methods=["POST"]),
        Route("/api/parts/{part_id}/print", endpoint=answering(part_print), methods=["POST"]),
        Route("/api/parts/{part_id}/print/{version}/{index:int}.glb", endpoint=part_print_glb),
        Route("/api/parts/{part_id}/plate", endpoint=answering(part_on_plate), methods=["POST"]),
        Route("/api/parts/{part_id}/print/export", endpoint=answering(part_print_export), methods=["POST"]),
        Route("/api/parts/{part_id}/print/slice", endpoint=answering(part_print_slice), methods=["POST"]),
        Route("/api/parts/{part_id}/print/finer", endpoint=answering(part_finer), methods=["POST"]),
        Route("/api/projects/{project_id}/plate/finer", endpoint=answering(project_finer), methods=["POST"]),
        Route("/api/projects/{project_id}/plate/finer/choice", endpoint=answering(project_finer_choice), methods=["POST"]),
        Route("/api/parts/{part_id}/slice", endpoint=answering(part_slice), methods=["POST"]),
        Route("/api/parts/{part_id}/copies", endpoint=answering(copies_read)),
        Route("/api/parts/{part_id}/copies", endpoint=answering(copies_ask), methods=["POST"]),
        Route("/api/parts/{part_id}/copies/stop", endpoint=answering(copies_stop), methods=["POST"]),
        Route("/api/parts/{part_id}/copies/export", endpoint=answering(copies_export), methods=["POST"]),
        Route("/api/parts/{part_id}/copies/slice", endpoint=answering(copies_slice), methods=["POST"]),
        Route("/api/parts/{part_id}/copies/{index:int}.glb", endpoint=copies_glb),
        *system_routes.routes(on_publish_desk, body_of, answering, _Refused),
        Route("/api/parts/{part_id}/publishing", endpoint=answering(publishing), methods=["POST"]),
        Route("/api/others/{project}/{name}", endpoint=answering(others_picture)),
        Route("/api/parts/{part_id}/finished", endpoint=answering(finished_of), methods=["GET", "POST"]),
        Route("/api/parts/{part_id}/publishing/words", endpoint=answering(publishing_drafted)),
        Route("/api/parts/{part_id}/publishing/words", endpoint=answering(publishing_words), methods=["PUT"]),
        Route("/api/parts/{part_id}/publishing/public.png", endpoint=answering(publishing_public)),
        Route("/api/parts/{part_id}/publishing/{run_id}/files.zip", endpoint=answering(publishing_files)),
        Route("/api/parts/{part_id}/publishing/photos", endpoint=answering(publishing_photo), methods=["POST"]),
        Route("/api/parts/{part_id}/publishing/photos/{name}.jpg", endpoint=answering(publishing_photo_shown)),
        Route("/api/parts/{part_id}/publishing/{run_id}/plan", endpoint=answering(publishing_plan)),
        Route("/api/parts/{part_id}/publishing/{run_id}/pictures/{path:path}", endpoint=answering(publishing_picture)),
        Route("/api/parts/{part_id}/publishing/{run_id}/scan.png", endpoint=answering(publishing_scan)),
        Route("/api/parts/{part_id}/publishing/{run_id}/look", endpoint=answering(publishing_look)),
        Route("/api/parts/{part_id}/publishing/{run_id}/{film:str}.mp4", endpoint=answering(publishing_film), methods=["GET", "PUT"]),
        Route("/api/parts/{part_id}/publishing/{run_id}/pack", endpoint=answering(publishing_pack), methods=["POST"]),
        Route("/api/parts/{part_id}/share/review", endpoint=answering(share_review), methods=["POST"]),
        Route("/api/parts/{part_id}/share", endpoint=answering(changing_shares(part_share)), methods=["POST"]),
        Route("/api/parts/{part_id}/share", endpoint=answering(changing_shares(part_unshare)), methods=["DELETE"]),
        Route("/api/starters", endpoint=starters_list),
        Route("/starters/{name}.png", endpoint=starter_picture),
        Route("/api/projects/{project_id}/starters", endpoint=answering(project_starter), methods=["POST"]),
        Route("/api/shares/peek", endpoint=answering(share_peek), methods=["POST"]),
        Route("/api/shares/open", endpoint=answering(share_open), methods=["POST"]),
        Route("/glb/{project_id}/{part}.glb", endpoint=glb),
        Route("/render/{project_id}/{part}.png", endpoint=render),
        Route("/thumbnail/{project_id}/{part}.png", endpoint=thumbnail),
        WebSocketRoute("/ws", endpoint=ws),
        Route("/", endpoint=index),
        # Last: a Mount matches everything under its prefix, and check_dir is off
        # because the bundle may not be built yet.
        Mount("/assets", app=StaticFiles(directory=WORKBENCH / "assets", check_dir=False)),
    ]
    def lend(action):
        """A route's work for the agent's tools, called from their worker thread once
        they have let go of the lock, so the slicer runs exactly as it does for the page."""

        def run(*args):
            try:
                return anyio.from_thread.run(action, *args)
            except _Refused as refused:
                raise mcp_server.Refused(refused.said) from None

        return run

    if lent is not None:
        lent.update(slice=lend(slice_part), export_part=lend(export_part), export_plate=lend(export_plate), board=desk)
    return agents, routes, events


# Set once somebody has their library.
LIBRARY_SHOWN = threading.Event()
# In nurb's folder while the CAD kernel doesn't load.
NO_KERNEL = "kernel-missing"


def load_kernel(home):
    """Load the CAD kernel once the library is on screen, so nothing asked for later waits for it. One that is broken ends
    this serve, and the next one loads it first: then the app hears why the engine doesn't start, and repairs it."""
    LIBRARY_SHOWN.wait(3)
    try:
        from . import vocabulary  # noqa: F401  -- and trimesh with it
    except Exception:
        traceback.print_exc()
        with contextlib.suppress(OSError):
            (home / NO_KERNEL).touch()
        os._exit(1)


async def threads_ready():
    """Have the threads that answer a page before the CAD kernel loads. Windows starts no thread while it loads a library file, and the
    kernel is hundreds of them, so a question that needed a new one stopped the whole engine for as long. A thread that is there is used again."""
    import anyio

    together = threading.Barrier(8)
    async with anyio.create_task_group() as group:
        for _ in range(together.parties):
            group.start_soon(anyio.to_thread.run_sync, together.wait)


# Parts that place others, and are built on the project's own worker, which has those at hand and can get help.
_PLACES = "instr(r.source, '@assembly') > 0"


def waiting_unbuilt(conn, skip=()):
    """(part id, revision id, whether it places others) of each part whose current source has never been built: projects
    in the order they arrived, and the parts of each by name."""
    rows = conn.execute(
        f"SELECT p.id, p.current_revision_id, {_PLACES} FROM parts p"
        " JOIN projects ON projects.id = p.project_id JOIN part_revisions r ON r.id = p.current_revision_id"
        " WHERE p.kind = 'part' AND p.archived = 0"
        " AND NOT EXISTS (SELECT 1 FROM build_runs WHERE build_runs.revision_id = p.current_revision_id)"
        # Someone else's code waits for the person: never build it before they say yes.
        " AND projects.needs_approval IN (0, ?)"
        " ORDER BY projects.created_at, p.name",
        (db.ONLY_BEHIND_WALLS if sandbox.walled("part") else 0,),
    ).fetchall()
    return [tuple(row) for row in rows if row[1] not in skip]


def next_unbuilt(conn, skip=(), not_mine=()):
    """(part id, revision id) of the first of them, or None, without these revisions and parts."""
    return next((one[:2] for one in waiting_unbuilt(conn, skip) if one[0] not in not_mine and not engine_run.at_own_sizes(one[1])), None)


def next_unfinished(conn, skip):
    """The next part saved before its size check finished, as (part_id, token), or None."""
    rows = conn.execute("SELECT part_id, token FROM unfinished_checks").fetchall()
    return next(((r["part_id"], r["token"]) for r in rows if r["token"] not in skip), None)


class Ahead:
    """The parts nurb builds by itself: each one that was never built, so a library an import just filled gets its
    pictures without anyone opening each part, then every one a shared file change queued.

    One thread is there all the time and has the projects' own workers. While many parts wait, others with a worker of
    their own join it (`crew.size` says how many), and leave when nothing is left for them. `tried` covers a build that
    raised before it wrote a run, so no revision is attempted twice, unless it raised because another writer held the
    database. No part is ever built twice at once: the second would be given what the first made of older files."""

    def __init__(self, stop):
        self.stop = stop
        self.there = threading.Condition()
        self.tried = set()
        self.at = set()  # the parts being built now
        self.others = 0
        self.heavy = set()  # parts that take too long on a helper's one core
        self.took = {}  # how long the code of each queued part ran last time

    def take(self, conn, queued, alone):
        """The next part as (part id, revision id, or None for one from the queue), or None. `alone` is for a helper."""
        with self.there:
            not_mine = set()
            if alone:
                not_mine = self.heavy | {row[0] for row in conn.execute(f"SELECT r.part_id FROM parts p JOIN part_revisions r ON r.id = p.current_revision_id WHERE {_PLACES}")}
            if queued:
                part_id = engine_run.take_rebuild(lambda id: id not in self.at | not_mine, self.took)
                found = part_id and (part_id, None)
            else:
                found = next_unbuilt(conn, self.tried, not_mine)
                if found:
                    self.tried.add(found[1])
            if found:
                self.at.add(found[0])
            return found

    def build(self, conn, part_id, revision_id):
        row = conn.execute("SELECT project_id FROM parts WHERE id = ? AND archived = 0", (part_id,)).fetchone()
        try:
            if row:
                with engine_run.own_work():
                    engine_run.run_build(conn, part_id, unbuilt=bool(revision_id), attempt=db.new_id())
        except engine_run.Unwanted as exc:
            if isinstance(exc, engine_run.TooLong):
                self.heavy.add(part_id)
            # Otherwise somebody asked for something, and that comes first. What was built of it is kept.
            if revision_id:
                self.tried.discard(revision_id)
            else:
                engine_run.want_rebuild([part_id], row["project_id"])
        except Exception as exc:
            print(f"  background build of {part_id} failed: {exc}", flush=True)
            # An import holding the write lock past the busy timeout is not
            # the part's fault, so it gets another turn once the lock lifts.
            if revision_id and getattr(exc, "sqlite_errorcode", None) == sqlite3.SQLITE_BUSY:
                self.tried.discard(revision_id)
        finally:
            with self.there:
                self.at.discard(part_id)
                self.there.notify_all()

    def get_help(self, conn):
        """As many others as there are parts for, and room on this computer."""
        with self.there:
            queued = engine_run.queued()
            if queued and not self.took.keys() >= set(queued):
                # By the index, so no row with a whole model in it is read but the one.
                self.took = {id: (conn.execute(
                    "SELECT json_extract(b.stats, '$.ms') FROM parts p JOIN build_runs b ON b.revision_id = p.current_revision_id"
                    " WHERE p.id = ? ORDER BY b.started_at DESC LIMIT 1", (id,)).fetchone() or [None])[0] or 0 for id in queued}
            left = len([one for one in waiting_unbuilt(conn, self.tried) if not one[2]]) + len(queued)
            # To start one takes as long as two parts do.
            more = min(left // 2, crew.size()) - self.others if left >= crew.FEWEST else 0
            self.others += max(0, more)
            self.there.notify_all()
        for _ in range(more):
            threading.Thread(target=self._help, daemon=True).start()

    def _help(self):
        try:
            with contextlib.closing(db.connect()) as conn, engine_run.beside():
                since = time.monotonic()
                while not self.stop.is_set() and time.monotonic() - since < crew.IDLE and crew.memory()[1] >= crew.TIGHT:
                    found = None if engine_run.asked() else self.take(conn, False, alone=True) or self.take(conn, True, alone=True)
                    if found:
                        self.build(conn, *found)
                        since = time.monotonic()
                    else:
                        with self.there:
                            self.there.wait(0.2)
        finally:
            with self.there:
                self.others -= 1


def build_unbuilt(wake, stop):
    """Build what nobody has built yet (see `Ahead`), then do every size check a save did not wait for.

    Its own connection, not the serve's lock: a cold kernel takes most of a minute, and the page's reads must not wait
    on it. On a project's own worker a build somebody asked for waits behind one of these at most."""
    conn = db.connect()
    ahead = Ahead(stop)
    try:
        for part_id in typed.left_over(conn):
            try:
                typed.let_go(conn, lambda part_id=part_id: conn.execute("SELECT * FROM parts WHERE id = ?", (part_id,)).fetchone())
            except Exception as exc:
                print(f"  could not take {part_id} back to its saved sizes: {exc}", flush=True)
        while not stop.is_set():
            wake.wait()
            wake.clear()
            while not stop.is_set():
                ahead.get_help(conn)
                # Never-built parts first, then the ones a shared file change left behind.
                found = ahead.take(conn, False, alone=False)
                if not found:
                    if left := typed.owed():
                        with contextlib.suppress(Exception):  # it is done when the part is opened or left again
                            typed.let_go(conn, lambda: conn.execute("SELECT * FROM parts WHERE id = ?", (left[0],)).fetchone(), only=left[1])
                        continue
                    found = ahead.take(conn, True, alone=False)
                if found:
                    ahead.build(conn, *found)
                    continue
                if ahead.at:  # the others are still at it, and may leave something behind
                    with ahead.there:
                        ahead.there.wait(0.2)
                    continue
                if owed := next_unfinished(conn, ahead.tried):
                    ahead.tried.add(owed[1])
                    try:
                        family.finish(conn, owed[0])
                    except Exception as exc:
                        print(f"  could not finish the size check of {owed[0]}: {exc}", flush=True)
                        if getattr(exc, "sqlite_errorcode", None) == sqlite3.SQLITE_BUSY:
                            ahead.tried.discard(owed[1])
                    continue
                try:
                    reports.kernel_rebuild(conn)
                except Exception as exc:
                    print(f"  could not report the kernel rebuild: {exc}", flush=True)
                break
    finally:
        conn.close()


def run(port=None):
    """Serve until interrupted. Raises AlreadyServing when another one holds the lock."""
    import uvicorn
    from starlette.applications import Starlette
    from starlette.middleware import Middleware
    from starlette.middleware.cors import CORSMiddleware
    from starlette.middleware.trustedhost import TrustedHostMiddleware
    from starlette.requests import ClientDisconnect
    from starlette.responses import Response

    # The app asks a serve that stopped answering for every thread's stack before it
    # replaces it, and that is the report's one record of what the serve was stuck in
    # (NURB-DESKTOP-3). faulthandler writes from the signal handler itself, so a
    # thread holding the GIL inside OCCT cannot keep it quiet.
    if hasattr(signal, "SIGUSR1"):
        faulthandler.register(signal.SIGUSR1, all_threads=True)
    line = private_line.take()  # before anything is started
    # Which app started this engine, 0 for none, so the next one knows an engine that a crash
    # left behind from one that a person started. Taken out, so nothing started here inherits it.
    app_pid = int(os.environ.pop("NURB_APP_PID", 0))
    migrate_windows_home()
    home = db.home()
    home.mkdir(parents=True, exist_ok=True)
    fd, existing = _acquire_lock_or_url(home)
    if fd is None:
        raise AlreadyServing(existing)
    if (home / NO_KERNEL).exists():
        from . import vocabulary  # noqa: F401

        (home / NO_KERNEL).unlink(missing_ok=True)
    # Holding the lock proves any published state belongs to a dead predecessor.
    # Remove it before initialization so a racing second serve cannot report it.
    _withdraw(home)

    connect = read_connect(home)
    port, held = _take_port(port, connect["port"])
    url = f"http://127.0.0.1:{port}"
    token = connect["token"]
    if connect["kept"] and {"token": token, "port": port} != connect["saved"]:
        _write_connect(home, token, port)
    conn = db.connect(check_same_thread=False)
    for project_id in fit_tests.reconcile(conn):
        mcp_server.rebuild_print_checks(conn, project_id)
    fit_rooms.refresh_all(conn)
    engine_run.rebuild_refused(conn)
    engine_run.rebuild_still(conn)
    try:
        if moved := chat_repair.repair(conn):
            print(f"chats: {moved} replies moved from a project's chat to their part's", file=sys.stderr, flush=True)
    except Exception as exc:
        # The library opens either way, and the replies are where they were.
        print(f"chats: could not look for misplaced replies: {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
    lock = threading.Lock()
    lent = {}
    agents, routes, events = _routes(conn, lock, lambda: mcp_server.make_server(conn, url, lock=lock, lent=lent), token, os.getpid(), lent)
    # Set once for whatever is already unbuilt, then again whenever a part lands.
    wake, stop = threading.Event(), threading.Event()
    wake.set()

    def on_change(kind, row_id, project_id):
        if kind in ("project", "part"):
            wake.set()

    db.listeners.append(on_change)
    threading.Thread(target=build_unbuilt, args=(wake, stop), daemon=True).start()
    threading.Thread(target=engine_run.keep_warm, args=(stop,), daemon=True).start()
    threading.Thread(target=engine_run.ready_walls, daemon=True).start()
    threading.Thread(target=load_kernel, args=(home,), daemon=True).start()

    @contextlib.asynccontextmanager
    async def lifespan(app):
        await threads_ready()
        async with events(), agents.serving():
            yield
        # Quitting with the window focused never blurs it, so the page's last sync
        # may predate the last edit. A failure here must not hold up the exit.
        try:
            sync.push(conn, lock=lock)
        except (OSError, sqlite3.Error) as exc:
            print(f"sync: could not write this computer's copy on the way out: {exc}", file=sys.stderr, flush=True)

    app = Starlette(
        routes=routes,
        lifespan=lifespan,
        # The page or an agent took its request back before all of it was here. Nobody reads the answer, and nothing went wrong.
        exception_handlers={ClientDisconnect: lambda request, gone: Response(status_code=400)},
        middleware=[
            Middleware(HearsOut),
            Middleware(
                TrustedHostMiddleware,
                allowed_hosts=["127.0.0.1", "localhost"],
                www_redirect=False,
            ),
            Middleware(
                CORSMiddleware,
                allow_origins=DESKTOP_ORIGINS,
                allow_methods=["*"],
                allow_headers=["*"],
                expose_headers=["Content-Disposition", "X-Nurb-Print-Settings", "X-Nurb-Left-Out"],
            ),
            Middleware(SameOrigin),
        ],
    )
    # uvicorn restores this handler after its shutdown and re-raises the signal, so
    # SIGTERM has to become an exception here or the finally below never runs.
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    _publish(home, {"port": port, "pid": os.getpid(), "token": token, "url": url, "app": app_pid})
    print(f"  serving {url}", flush=True)
    if line is not None:
        app_line = private_line.Line(PRIVATE, now=PRIVATE_NOW)
        on_hand.ask = app_line.parts
        app_line.listen(line, lambda: _end_with(app_pid))
    by_hand = False
    try:
        class Server(uvicorn.Server):
            def handle_exit(self, sig, frame):
                engine_run.CLOSING.set()
                stop.set()  # no further build of nurb's own
                super().handle_exit(sig, frame)

        server = Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning", timeout_keep_alive=IDLE_CONNECTION))
        app.state.quitting = lambda: server.should_exit
        server.run(sockets=[held])
    except KeyboardInterrupt:
        by_hand = True
    finally:
        # A stale file after a crash is fine; leaving one behind on a clean exit is
        # a client waiting 20 seconds on a port nobody is listening to.
        _withdraw(home)
        stop.set()
        wake.set()
        conn.close()
        os.close(fd)
        # Whoever pressed Ctrl+C reads this. Each change is in the database before it is on the page.
        print("  stopped. Your parts are saved, and the same command opens them again." if by_hand else "  stopped", flush=True)


def _end_with(app_pid):
    """The app's end of the line is gone. When the app is too, because it crashed or somebody ended it, this engine has nobody
    left to serve and ends as it does when the app quits. On Windows the app's job has ended it by then."""
    if sys.platform == "win32" or not app_pid:
        return
    while True:
        try:
            os.kill(app_pid, 0)  # only asks
        except OSError:
            break
        time.sleep(1)
    os.kill(os.getpid(), signal.SIGTERM)
    time.sleep(20)  # for the last sync, and no longer: a page or an agent can keep its connection open
    os._exit(0)


def main(port=None):
    """Serve, or print the URL of the one already serving this home."""
    try:
        run(port)
    except AlreadyServing as running:
        print(f"  nurb is already running: {running.url}", flush=True)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(
        prog="python -m nurb.serve",
        description="Serve the workbench, the database and the agent tools on one port.",
    )
    parser.add_argument("--port", type=int, help=f"the port to listen on (default: {DEFAULT_PORT})")
    main(parser.parse_args().port)
