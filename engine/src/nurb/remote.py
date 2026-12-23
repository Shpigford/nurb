"""The one door for an agent on the person's other device: off until they name a Tailscale address.

nurb still listens on loopback only. `tailscale serve` runs on this computer and forwards to that port, so what changes is which requests are let in. Serve passes on the Host the client sent, so a device on the tailnet can say "Host: 127.0.0.1" and look local. Anything a proxy forwarded is therefore remote whatever its Host says, and a remote request reaches the agent tools or nothing: this gate answers it and never hands it to the app's own routes.

What this cannot see is a forward that adds no headers: `tailscale serve --tcp` or `tailscale funnel --tcp`, or any other raw tunnel to the port. Those look exactly like a program on this computer and reach everything it does, whether remote access is on or off. Settings gives the one command that is safe and says so.
"""

import collections
import contextlib
import datetime
import hashlib
import ipaddress
import json
import os
import re
import secrets
import time

import anyio

FILE = "remote.json"
PATH = "/mcp"
# The name Tailscale gives one device: device.tailnet.ts.net.
HOST = re.compile(r"[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.ts\.net")
# What `tailscale serve` always adds, and what other proxies add. A browser page and an agent on this computer send none of them.
FORWARDED = {b"forwarded", b"x-forwarded-for", b"x-forwarded-host", b"x-forwarded-proto", b"x-real-ip"}
# Every tailnet device has an address in these. A visitor through Funnel has a public one.
TAILNET = [ipaddress.ip_network("100.64.0.0/10"), ipaddress.ip_network("fd7a:115c:a1e0::/48")]
WINDOW = 60.0
TRIES_EACH = 10
TRIES_ALL = 100

# What an agent elsewhere may call: the tools that work on the library. A tool added later stays local until it is put here. Left out: tools that read or write files anywhere on this computer (add_object, import_artwork, export_part, export_plate, export_document), start a slicer (slice_part), contact a printer (read_printer_status) or change the hardware saved for every project (save_hardware).
TOOLS = frozenset(
    """list_projects compare_print recover_part get_project read_project_chat create_project sketch_part read_guide
    pin_spec amend_spec read_measurements record_measurement ask_measurement compare_designs reduce_filament
    write_part_source edit_part_source write_shared_source apply_shared_settings edit_shared_source run_build
    list_printers set_printer read_plate set_plate propose_export read_findings look list_revisions restore_revision
    restore_to_message find_photos set_label delete_label show save_view delete_view list_variants save_variant
    delete_variant profile_object measure_object""".split()
)


class Grant:
    """One token's time. A call holds the grant it came in with, so ending it ends the call."""

    def __init__(self):
        self.live = True
        self.cuts = set()

    def end(self):
        self.live = False
        for cut in list(self.cuts):
            cut.cancel()


def address(typed):
    """The host in what a person pasted, or None. A port, a path or any other domain is not one device's Tailscale address."""
    host = typed.strip().lower().removeprefix("https://").removesuffix("/").removesuffix(".")
    return host if HOST.fullmatch(host) else None


def _digest(token):
    return hashlib.sha256(token).hexdigest()


class Remote:
    """What the person chose, kept beside the library, and the gate in front of the app. Lives on the event loop."""

    def __init__(self, home, app=None, mcp=None):
        self.file = home / FILE
        self.app = app
        self.mcp = mcp
        self.wrong = collections.deque(maxlen=TRIES_ALL)
        self.host = self.digest = self.last_used = None
        self.saved_at = 0.0
        self.grant = Grant()
        try:
            saved = json.loads(self.file.read_text(encoding="utf-8"))
            host, digest, used = saved.get("host"), saved.get("token_sha256"), saved.get("last_used")
        except (OSError, ValueError, AttributeError):
            return
        self.host = host if isinstance(host, str) and HOST.fullmatch(host) else None
        if self.host and isinstance(digest, str) and re.fullmatch("[0-9a-f]{64}", digest):
            self.digest = digest
            self.last_used = used if isinstance(used, str) else None

    @property
    def on(self):
        return self.digest is not None

    def state(self):
        return {"on": self.on, "host": self.host, "last_used": self.last_used}

    def turn_on(self, host):
        """Open the door for `host` with a new token, which is returned once and kept only as a hash."""
        token = "nurb_remote_" + secrets.token_urlsafe(32)
        self._end()
        self.host, self.last_used = host, None
        self._save(_digest(token.encode()))
        self.digest, self.grant = _digest(token.encode()), Grant()
        return token

    def turn_off(self):
        self._end()
        self._save(None)

    def _end(self):
        # Closed before anything that can fail.
        self.digest = None
        self.grant.end()

    def _save(self, digest):
        tmp = self.file.with_suffix(".json.tmp")
        tmp.unlink(missing_ok=True)
        with open(os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as out:
            json.dump({"host": self.host, "token_sha256": digest, "last_used": self.last_used}, out)
        os.replace(tmp, self.file)
        self.saved_at = time.monotonic()

    def _used(self):
        self.last_used = datetime.datetime.now(datetime.UTC).isoformat()
        if time.monotonic() - self.saved_at > WINDOW:
            with contextlib.suppress(OSError):
                self._save(self.digest)

    async def __call__(self, scope, receive, send):
        if scope["type"] not in ("http", "websocket"):
            return await self.app(scope, receive, send)
        headers = scope["headers"]
        forwarded = any(name in FORWARDED or name.startswith(b"tailscale-") for name, _ in headers)
        named = self.on and any(name == b"host" and value.lower() == self.host.encode() for name, value in headers)
        if not forwarded and not named:
            return await self.app(scope, receive, send)
        if scope["type"] == "websocket":
            return await send({"type": "websocket.close", "code": 1008})
        refused = self._refusal(scope)
        if refused:
            return await _say(send, *refused)
        self._used()
        await self._answer(scope, receive, send)

    def _refusal(self, scope):
        """(status, words) for a request that may not come in, or None. Everything is checked before the body is read."""

        def every(wanted):
            return [value for name, value in scope["headers"] if name == wanted]

        if not self.on:
            return 403, "remote access is off"
        if [value.lower() for value in every(b"host")] != [self.host.encode()]:
            return 400, "Invalid host header"
        source = every(b"x-forwarded-for")
        try:
            source = ipaddress.ip_address(source[0].decode("ascii")) if len(source) == 1 else None
        except ValueError:
            source = None
        # Funnel is the public internet. Tailscale marks its requests, and their address is a public one.
        if every(b"tailscale-funnel-request") or source is None or not any(source in net for net in TAILNET):
            return 403, "only a device on your tailnet may connect"
        # Agents send no Origin. A web page always does on a POST.
        if every(b"origin"):
            return 403, "a web page may not connect"
        if scope["path"] != PATH:
            return 404, "not found"
        if scope["method"] != "POST":
            return 405, "method not allowed"
        now = time.monotonic()
        while self.wrong and now - self.wrong[0][0] > WINDOW:
            self.wrong.popleft()
        # The right token waits too, or the answer would say which guess was right.
        if len(self.wrong) >= TRIES_ALL or sum(who == source for _, who in self.wrong) >= TRIES_EACH:
            return 429, "too many wrong tokens, try again in a minute"
        sent = every(b"authorization")
        offered = sent[0][7:] if len(sent) == 1 and sent[0][:7].lower() == b"bearer " else b""
        if not secrets.compare_digest(_digest(offered), self.digest):
            self.wrong.append((now, source))
            return 401, "bad token"
        return None

    async def _answer(self, scope, receive, send):
        grant, started = self.grant, False

        async def sending(message):
            nonlocal started
            started = True
            await send(message)

        # The query goes: `?library=` is how the app marks its own calls.
        inner = {**scope, "query_string": b"", "nurb.grant": grant}
        with anyio.CancelScope() as cut:
            grant.cuts.add(cut)
            try:
                await self.mcp(inner, receive, sending)
            finally:
                grant.cuts.discard(cut)
        if cut.cancelled_caught and not started:
            await _say(send, 403, "remote access was turned off")


async def _say(send, status, words):
    body = words.encode()
    headers = [(b"content-type", b"text/plain; charset=utf-8"), (b"content-length", str(len(body)).encode())]
    # A refused body is never read, so the connection cannot carry another request.
    headers.append((b"connection", b"close"))
    if status == 405:
        headers.append((b"allow", b"POST"))
    await send({"type": "http.response.start", "status": status, "headers": headers})
    await send({"type": "http.response.body", "body": body})
