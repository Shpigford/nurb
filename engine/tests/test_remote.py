"""The door for an agent on another device: who gets in, what they reach, and how it closes."""

import contextlib
import http.client
import http.server
import json
import os
import posixpath
import socket
import sys
import threading
import time

import anyio
import pytest

from nurb import mcp_server, remote
from test_serve import free_port, serving, state_of

HOST = "my-mac.tail1234.ts.net"
PEER = "100.101.102.103"
LIST = {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}
OURS = {"tailscale-user-login", "tailscale-user-name", "tailscale-user-profile-pic", "tailscale-funnel-request", "tailscale-headers-info"}


class ServeLike(http.server.BaseHTTPRequestHandler):
    """What `tailscale serve --set-path=/mcp http://127.0.0.1:PORT/mcp` does to a request, after ipn/ipnlocal/serve.go: only the mounted path goes through, the client's own Host is kept, and forwarded and identity headers are replaced with true ones."""

    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def relay(self):
        mount, source, funnel = self.server.mount, self.server.source, self.server.funnel
        path = posixpath.normpath(self.path.partition("?")[0])
        if mount and path != mount and not path.startswith(mount + "/"):
            self.send_response(404)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        headers = [(k, v) for k, v in self.headers.items() if k.lower() not in OURS and not k.lower().startswith("x-forwarded") and k.lower() != "forwarded"]
        headers += [("X-Forwarded-Host", self.headers.get("Host", "")), ("X-Forwarded-Proto", "https"), ("X-Forwarded-For", source)]
        headers += [("Tailscale-Funnel-Request", "?1")] if funnel else [("Tailscale-User-Login", "maker@example.com"), ("Tailscale-User-Name", "Maker")]
        status, sent, answer = raw(self.server.target, self.command, self.path, headers, body)
        self.send_response(status)
        for name, value in sent:
            if name.lower() not in ("content-length", "connection", "transfer-encoding"):
                self.send_header(name, value)
        self.send_header("Content-Length", str(len(answer)))
        self.end_headers()
        self.wfile.write(answer)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = relay


@contextlib.contextmanager
def tailscale(target, mount="/mcp", source=PEER, funnel=False):
    proxy = http.server.ThreadingHTTPServer(("127.0.0.1", 0), ServeLike)
    proxy.target, proxy.mount, proxy.source, proxy.funnel = target, mount, source, funnel
    threading.Thread(target=proxy.serve_forever, daemon=True).start()
    try:
        yield proxy.server_address[1]
    finally:
        proxy.shutdown()
        proxy.server_close()


def raw(port, method, path, headers=(), body=b"", timeout=60):
    """One request with exactly these headers, so a test can send two Hosts or none."""
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
    try:
        conn.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
        for name, value in headers:
            conn.putheader(name, value)
        if body and not any(name.lower() == "content-length" for name, _ in headers):
            conn.putheader("Content-Length", str(len(body)))
        conn.endheaders(body or None)
        answer = conn.getresponse()
        return answer.status, answer.getheaders(), answer.read()
    finally:
        conn.close()


def ask(port, token=None, call=LIST, host=HOST, method="POST", path="/mcp", extra=(), timeout=60):
    headers = [("Host", host), ("Content-Type", "application/json"), ("Accept", "application/json, text/event-stream"), *extra]
    if token is not None:
        headers.append(("Authorization", f"Bearer {token}"))
    status, _, body = raw(port, method, path, headers, json.dumps(call).encode() if method == "POST" else b"", timeout)
    return status, body


def tool(port, token, name, arguments=None, **more):
    status, body = ask(port, token, {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments or {}}}, **more)
    assert status == 200, body
    result = json.loads(body)["result"]
    return result.get("isError", False), result["content"][0]["text"]


class Nurb:
    """A running serve and the settings route, asked the way the app asks."""

    def __init__(self, home, url):
        self.home, self.port, self.local = home, int(url.rpartition(":")[2]), state_of(home)["token"]

    def setting(self, method="GET", payload=None, token=None, extra=()):
        headers = [("Host", f"127.0.0.1:{self.port}"), ("Content-Type", "application/json"), ("Authorization", f"Bearer {token or self.local}"), *extra]
        status, _, body = raw(self.port, method, "/api/remote", headers, json.dumps(payload).encode() if payload is not None else b"")
        return status, json.loads(body) if body[:1] == b"{" else body

    def on(self, host=HOST):
        status, said = self.setting("POST", {"host": host})
        assert status == 200, said
        return said["token"]


@pytest.fixture(scope="module")
def nurb(tmp_path_factory):
    home = tmp_path_factory.mktemp("remote")
    with pytest.MonkeyPatch.context() as env:
        env.setenv("XDG_CONFIG_HOME", str(home / "config"))
        env.setenv("NURB_SLICER_APPLICATIONS", str(home / "empty-applications"))
        with serving(home, free_port()) as url:
            yield Nurb(home, url)


@pytest.fixture
def door(nurb):
    """Open for one test, with a token of its own and no wrong tries held against its address."""
    token = nurb.on()
    source = f"100.64.{time.monotonic_ns() % 250}.{time.monotonic_ns() // 1000 % 250 + 1}"
    with tailscale(nurb.port, source=source) as port:
        yield port, token
    nurb.setting("DELETE")


def test_the_named_address_with_its_token_gets_the_library_tools(nurb, door):
    port, token = door
    status, body = ask(port, token)
    assert status == 200
    assert {t["name"] for t in json.loads(body)["result"]["tools"]} == remote.TOOLS
    assert ask(port, token, host=HOST.upper())[0] == 200
    assert nurb.setting()[1]["last_used"]


def test_every_other_token_is_refused(nurb, door):
    port, token = door
    for wrong in (None, "", "wrong", nurb.local, token[:-1], token + "x", token.upper(), "t\xf6ken"):
        assert ask(port, wrong) == (401, b"bad token"), wrong
    twice = ("Authorization", f"Bearer {token}")
    assert ask(port, token, extra=[twice])[0] == 401
    assert ask(port, extra=[("Authorization", token)])[0] == 401


def test_the_remote_token_is_no_good_on_this_computer(nurb, door):
    _, token = door
    assert ask(nurb.port, token, host=f"127.0.0.1:{nurb.port}")[0] == 401
    assert nurb.setting(token=token)[0] == 401
    assert ask(nurb.port, nurb.local, host=f"127.0.0.1:{nurb.port}")[0] == 200


@pytest.mark.parametrize(
    "host",
    ["other.tail1234.ts.net", "my-mac.tail9999.ts.net", f"{HOST}.", f"{HOST}:443", f"{HOST}:7373", f"x{HOST}", f"{HOST}.evil.example",
     "my-mac", "evil.example", "", "127.0.0.1", "localhost", "127.0.0.1:7373", "[::1]"],
)
def test_any_other_host_through_tailscale_is_refused_whatever_the_token(nurb, door, host):
    port, token = door
    for offered in (token, nurb.local):
        assert ask(port, offered, host=host)[0] == 400


def test_a_device_that_says_it_is_local_reaches_no_route(nurb, door):
    """The mount is the person's to get wrong, so this is the whole port forwarded."""
    _, token = door
    with tailscale(nurb.port, mount=None) as port:
        for host in (f"127.0.0.1:{nurb.port}", "localhost", HOST):
            for method, path in [("GET", "/"), ("GET", "/health"), ("GET", "/api/projects"), ("POST", "/api/projects"), ("POST", "/api/import"),
                                 ("GET", "/api/printers"), ("GET", "/api/remote"), ("DELETE", "/api/remote"), ("GET", "/glb/p/a.glb"),
                                 ("GET", "/assets/index.js"), ("GET", "/mcp/"), ("POST", "/mcp/"), ("POST", "/mcp/../api/projects"),
                                 ("GET", "/mcp"), ("DELETE", "/mcp"), ("OPTIONS", "/mcp")]:
                for offered in (token, nurb.local):
                    status, body = ask(port, offered, host=host, method=method, path=path)
                    assert status in (400, 404, 405), (host, method, path, status, body)
    # Python's own server tidies this path up, so it goes straight to nurb.
    assert ask(nurb.port, token, path="//mcp", extra=[("X-Forwarded-For", PEER)])[0] == 404
    assert nurb.setting()[1]["on"]


def test_the_socket_is_not_reachable(nurb, door):
    _, token = door
    upgrade = [("Upgrade", "websocket"), ("Connection", "Upgrade"), ("Sec-WebSocket-Version", "13"), ("Sec-WebSocket-Key", "dGhlIHNhbXBsZSBub25jZQ==")]
    forwarded = [("X-Forwarded-For", PEER), ("X-Forwarded-Host", HOST)]
    for headers in ([("Host", HOST), *forwarded], [("Host", f"127.0.0.1:{nurb.port}"), *forwarded], [("Host", HOST)]):
        assert raw(nurb.port, "GET", "/ws", [*headers, *upgrade, ("Authorization", f"Bearer {token}")])[0] == 403


@pytest.mark.parametrize("origin", ["https://evil.example", f"https://{HOST}", "null", "tauri://localhost", "http://127.0.0.1:7373"])
def test_a_web_page_is_refused_even_with_the_token(door, origin):
    port, token = door
    assert ask(port, token, extra=[("Origin", origin)])[0] == 403


def test_funnel_and_the_open_internet_are_refused(nurb, door):
    _, token = door
    for source, funnel in ((PEER, True), ("203.0.113.7", True), ("203.0.113.7", False), ("192.168.1.20", False), ("127.0.0.1", False)):
        with tailscale(nurb.port, source=source, funnel=funnel) as port:
            assert ask(port, token)[0] == 403
    with tailscale(nurb.port, source="fd7a:115c:a1e0::1234") as port:
        assert ask(port, token)[0] == 200


def test_the_name_alone_is_not_enough_without_tailscale_in_front(nurb, door):
    _, token = door
    assert ask(nurb.port, token)[0] == 403
    assert ask(nurb.port, token, extra=[("X-Forwarded-For", f"{PEER}, 203.0.113.7")])[0] == 403
    assert ask(nurb.port, token, extra=[("X-Forwarded-For", PEER), ("X-Forwarded-For", PEER)])[0] == 403
    two = [("Host", f"127.0.0.1:{nurb.port}"), ("Host", HOST), ("X-Forwarded-For", PEER), ("Authorization", f"Bearer {token}")]
    assert raw(nurb.port, "POST", "/mcp", two, b"{}")[0] == 400


def test_a_rebound_page_still_gets_nothing(nurb, door):
    for host in ("evil.example", "evil.tail1234.ts.net", f"evil.example:{nurb.port}"):
        assert ask(nurb.port, nurb.local, host=host)[0] == 400


def test_wrong_tries_are_limited_for_that_device_only(nurb, door):
    port, token = door
    for _ in range(remote.TRIES_EACH):
        assert ask(port, "guess")[0] == 401
    assert ask(port, "guess")[0] == 429
    assert ask(port, token)[0] == 429
    with tailscale(nurb.port, source="100.99.98.97") as other:
        assert ask(other, token)[0] == 200


def test_off_is_how_it_starts_and_how_it_ends(tmp_path, monkeypatch):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path / "config"))
    with serving(tmp_path, free_port()) as url:
        nurb = Nurb(tmp_path, url)
        assert nurb.setting()[1] | {"walled": None} == {"on": False, "host": None, "last_used": None, "walled": None}
        with tailscale(nurb.port) as port:
            assert ask(port, nurb.local)[0] == 403
            assert ask(port, nurb.local, host="127.0.0.1")[0] == 403
            token = nurb.on()
            assert ask(port, token)[0] == 200
            # What is kept cannot be used to get in, and only the person can read it.
            kept = (tmp_path / remote.FILE).read_text()
            assert token not in kept and token.removeprefix("nurb_remote_") not in kept
            if os.name != "nt":
                assert (tmp_path / remote.FILE).stat().st_mode & 0o777 == 0o600
            assert "token" not in nurb.setting()[1]
            assert nurb.setting("DELETE")[1]["on"] is False
            assert ask(port, token)[0] == 403
            assert ask(nurb.port, token)[0] == 400


def test_it_stays_as_the_person_left_it_after_a_restart(tmp_path):
    first = remote.Remote(tmp_path)
    token = first.turn_on(HOST)
    again = remote.Remote(tmp_path)
    assert again.on and again.host == HOST and again.digest == remote._digest(token.encode())
    again.turn_off()
    assert not remote.Remote(tmp_path).on
    assert remote.Remote(tmp_path).host == HOST


@pytest.mark.parametrize("kept", ["", "[]", "{}", '{"host": "my-mac.tail1234.ts.net"}', '{"host": "evil.example", "token_sha256": "' + "a" * 64 + '"}',
                                  '{"host": "my-mac.tail1234.ts.net", "token_sha256": ""}', '{"host": 5, "token_sha256": 5}'])
def test_a_damaged_file_means_off(tmp_path, kept):
    (tmp_path / remote.FILE).write_text(kept)
    assert not remote.Remote(tmp_path).on


def test_only_one_tailscale_address_can_be_named(nurb):
    for typed in (HOST, f"https://{HOST}/", f"  {HOST.upper()}. "):
        assert remote.address(typed) == HOST
    for typed in ("", "my-mac", "ts.net", "tail1234.ts.net", "*.tail1234.ts.net", f"{HOST}:8443", f"{HOST}/mcp", f"http://{HOST}", "a.b.c.ts.net", "evil.example",
                  f"{HOST}.evil.example", "127.0.0.1", "100.101.102.103", f"{HOST}\nx", f"me@{HOST}"):
        assert remote.address(typed) is None, typed
        assert nurb.setting("POST", {"host": typed})[0] == 400
    assert nurb.setting("POST", {"host": 5})[0] == 400
    assert not nurb.setting()[1]["on"]


def test_the_setting_needs_this_computers_token(nurb):
    for method in ("GET", "POST", "DELETE"):
        assert nurb.setting(method, {"host": HOST} if method == "POST" else None, token="wrong")[0] == 401
        assert nurb.setting(method, {"host": HOST} if method == "POST" else None, extra=[("X-Nurb-Paired", "1")])[0] == 403
    assert nurb.setting("POST", {"host": HOST}, extra=[("Origin", "https://evil.example")])[0] == 403
    assert not nurb.setting()[1]["on"]


def test_a_new_token_replaces_the_old_one(nurb, door):
    port, old = door
    new = nurb.on()
    assert new != old
    assert ask(port, old)[0] == 401
    assert ask(port, new)[0] == 200


SLOW = "import time\nfrom nurb import *\n\n@part\ndef slow(width=20.0):\n    time.sleep(6)\n    return Box(width, 10, 10)\n"


@pytest.mark.parametrize("how", ["off", "replaced"])
def test_closing_the_door_cuts_a_call_that_is_running(nurb, door, how):
    port, token = door
    project = json.loads(tool(port, token, "create_project")[1])["id"]
    answers = []
    call = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "write_part_source", "arguments": {"project_id": project, "part_name": "slow", "source": SLOW}}}
    running = threading.Thread(target=lambda: answers.append(ask(port, token, call)))
    running.start()
    time.sleep(1.5)
    assert running.is_alive()
    began = time.monotonic()
    if how == "off":
        nurb.setting("DELETE")
    else:
        nurb.on()
    running.join(2)
    assert not running.is_alive() and time.monotonic() - began < 2
    assert answers == [(403, b"remote access was turned off")]


def test_a_slow_sender_is_cut_too(nurb, door):
    _, token = door
    with socket.create_connection(("127.0.0.1", nurb.port), timeout=5) as held:
        held.sendall((f"POST /mcp HTTP/1.1\r\nHost: {HOST}\r\nX-Forwarded-For: {PEER}\r\nAuthorization: Bearer {token}\r\nContent-Type: application/json\r\n"
                      "Accept: application/json, text/event-stream\r\nContent-Length: 500\r\n\r\n{").encode())
        time.sleep(0.5)
        nurb.setting("DELETE")
        assert b"403" in held.recv(200)


def test_a_call_waiting_its_turn_never_starts(tmp_path, monkeypatch):
    """The lock is held by somebody else's build when the person turns it off."""
    from mcp.server.streamable_http_manager import StreamableHTTPASGIApp, StreamableHTTPSessionManager
    from nurb import db

    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    conn, lock = db.connect(check_same_thread=False), threading.Lock()
    manager = StreamableHTTPSessionManager(app=mcp_server.make_server(conn, "http://x", lock=lock, allowed=remote.TOOLS), stateless=True, json_response=True)
    door = remote.Remote(tmp_path, mcp=StreamableHTTPASGIApp(manager))
    token = door.turn_on(HOST)
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "create_project", "arguments": {}}}).encode()
    headers = [(b"host", HOST.encode()), (b"x-forwarded-for", PEER.encode()), (b"authorization", f"Bearer {token}".encode()),
               (b"content-type", b"application/json"), (b"accept", b"application/json, text/event-stream")]
    scope = {"type": "http", "method": "POST", "path": "/mcp", "raw_path": b"/mcp", "query_string": b"", "headers": headers, "http_version": "1.1", "scheme": "http", "server": ("127.0.0.1", 1), "client": ("127.0.0.1", 2)}
    said = []

    async def receive():
        if said or getattr(receive, "sent", False):
            await anyio.sleep_forever()
        receive.sent = True
        return {"type": "http.request", "body": body, "more_body": False}

    async def send(message):
        said.append(message)

    async def main():
        async with manager.run(), anyio.create_task_group() as tasks:
            lock.acquire()
            tasks.start_soon(door, scope, receive, send)
            await anyio.sleep(0.5)
            door.turn_off()
            await anyio.sleep(0.2)
            lock.release()
            await anyio.sleep(0.5)

    anyio.run(main)
    assert said[0]["status"] == 403
    assert conn.execute("SELECT count(*) FROM projects").fetchone()[0] == 0
    conn.close()


# Every tool is a decision. One that is in neither list fails here, and stays local until somebody makes it.
LOCAL = {"add_object", "import_artwork", "export_part", "export_plate", "export_document", "slice_part", "read_printer_status", "save_hardware"}


def test_tools_that_leave_the_library_stay_on_this_computer(nurb, door, tmp_path):
    port, token = door
    assert remote.TOOLS | LOCAL == set(mcp_server.BY_NAME) and not remote.TOOLS & LOCAL
    for name in sorted(LOCAL):
        failed, said = tool(port, token, name, {"project_id": "x", "path": str(tmp_path)})
        assert failed and said == f"{name} works only from an agent on the computer nurb runs on"


def test_the_tools_are_all_there_is(door):
    port, token = door
    for method, params in (("resources/list", {}), ("resources/templates/list", {}), ("resources/read", {"uri": "nurb://render/p/a/iso"}), ("prompts/list", {})):
        body = json.loads(ask(port, token, {"jsonrpc": "2.0", "id": 1, "method": method, "params": params})[1])
        assert body["error"]["code"] == -32601, body


def test_a_real_client_connects_and_makes_a_part(nurb, door):
    """The SDK's own client, over the proxy, with nothing but the address and the header a person pastes."""
    import httpx2
    from mcp.client.session import ClientSession
    from mcp.client.streamable_http import streamable_http_client

    port, token = door

    async def main():
        async with httpx2.AsyncClient(headers={"Authorization": f"Bearer {token}", "Host": HOST}, timeout=120) as web:
            async with streamable_http_client(f"http://127.0.0.1:{port}/mcp", http_client=web) as streams:
                async with ClientSession(*streams[:2]) as session:
                    await session.initialize()
                    assert {t.name for t in (await session.list_tools()).tools} == remote.TOOLS
                    made = await session.call_tool("create_project", {"name": "From my phone"})
                    project = json.loads(made.content[0].text)["id"]
                    source = "from nurb import *\n\n@part\ndef tile(width=20.0):\n    return Box(width, 20, 3)\n"
                    built = await session.call_tool("write_part_source", {"project_id": project, "part_name": "tile", "source": source})
                    assert json.loads(built.content[0].text)["status"] == "ok"

    anyio.run(main)
