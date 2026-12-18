"""Read-only routes share one server, released before the stateful tests."""

import json
import urllib.error
import urllib.parse
import urllib.request

import pytest

import nurb
from test_serve import free_port, get, post_mcp, serving, state_of, tool_names


@pytest.fixture(scope="module")
def read_only_serve(tmp_path_factory):
    """Share startup only for requests that leave the library unchanged."""
    home = tmp_path_factory.mktemp("read-only-serve")
    # Module fixtures run before the per-test config and slicer guards.
    with pytest.MonkeyPatch.context() as env:
        env.setenv("XDG_CONFIG_HOME", str(home / "config"))
        env.setenv("NURB_SLICER_APPLICATIONS", str(home / "empty-applications"))
        with serving(home, free_port()) as url:
            yield url, state_of(home)["token"]


def test_the_root_serves_the_workbench_or_says_how_to_build_it(read_only_serve):
    from nurb import serve

    url, _ = read_only_serve
    if (serve.WORKBENCH / "index.html").is_file():
        status, headers, body = get(f"{url}/")
        assert status == 200
        assert headers["Content-Type"].startswith("text/html")
        assert headers["Cache-Control"] == "no-store"
        assert b'id="root"' in body
    else:
        with pytest.raises(urllib.error.HTTPError) as unbuilt:
            get(f"{url}/")
        assert unbuilt.value.code == 503
        assert unbuilt.value.read().decode() == (
            "the workbench is not built; run: npm install"
            " && npm run build --workspace packages/workbench"
        )


def test_mcp_bearer_required(read_only_serve):
    url, token = read_only_serve
    call = {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}
    with pytest.raises(urllib.error.HTTPError) as refused:
        post_mcp(url, call)
    assert refused.value.code == 401

    status, payload = post_mcp(url, call, token=token)
    assert status == 200
    assert sorted(tool["name"] for tool in payload["result"]["tools"]) == tool_names()


# The app reads this to tell a serve left over from an older install from its own.
def test_health_names_the_running_version(read_only_serve):
    url, _ = read_only_serve
    health = json.loads(get(f"{url}/health")[2])
    assert health["version"] == nurb.__version__


def test_serve_rejects_non_loopback_hosts_on_every_route(read_only_serve):
    url, token = read_only_serve
    port = urllib.parse.urlsplit(url).port
    call = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}).encode()
    requests = [
        urllib.request.Request(f"{url}/health", headers={"Host": "attacker.example"}),
        urllib.request.Request(f"{url}/", headers={"Host": "attacker.example"}),
        urllib.request.Request(f"{url}/api/projects", headers={"Host": "attacker.example"}),
        urllib.request.Request(
            f"{url}/glb/project/part.glb", headers={"Host": "attacker.example"}
        ),
        urllib.request.Request(
            f"{url}/render/project/part.png", headers={"Host": "attacker.example"}
        ),
        urllib.request.Request(
            f"{url}/mcp",
            data=call,
            headers={
                "Host": "attacker.example",
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream",
            },
        ),
    ]
    for request in requests:
        with pytest.raises(urllib.error.HTTPError) as refused:
            urllib.request.urlopen(request, timeout=10)
        assert refused.value.code == 400
        assert refused.value.read() == b"Invalid host header"

    for host in (f"127.0.0.1:{port}", f"localhost:{port}"):
        request = urllib.request.Request(f"{url}/health", headers={"Host": host})
        with urllib.request.urlopen(request, timeout=10) as response:
            assert response.status == 200
            assert json.load(response)["ok"] is True


def test_a_non_ascii_token_is_refused_not_crashed(read_only_serve):
    url, _ = read_only_serve
    request = urllib.request.Request(
        f"{url}/mcp",
        data=b'{"jsonrpc":"2.0","id":1,"method":"tools/list"}',
        headers={"Content-Type": "application/json"},
    )
    request.add_header("Authorization", "Bearer töken")
    with pytest.raises(urllib.error.HTTPError) as refused:
        urllib.request.urlopen(request, timeout=10)
    assert refused.value.code == 401


def preflight(url, origin):
    request = urllib.request.Request(
        url,
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
        method="OPTIONS",
    )
    with urllib.request.urlopen(request, timeout=30) as resp:
        return resp.status, resp.headers


def test_only_the_desktop_webview_may_read_the_serve(read_only_serve):
    url, _ = read_only_serve
    status, headers = preflight(f"{url}/api/projects", "tauri://localhost")
    assert status == 200
    assert headers["access-control-allow-origin"] == "tauri://localhost"

    # The download button reads both of these off an export response.
    request = urllib.request.Request(
        f"{url}/api/projects", headers={"Origin": "http://localhost:1420"}
    )
    with urllib.request.urlopen(request, timeout=30) as resp:
        assert resp.headers["access-control-allow-origin"] == "http://localhost:1420"
        exposed = resp.headers["access-control-expose-headers"]
    assert "Content-Disposition" in exposed and "X-Nurb-Print-Settings" in exposed

    request = urllib.request.Request(
        f"{url}/api/projects", headers={"Origin": "https://example.com"}
    )
    with urllib.request.urlopen(request, timeout=30) as resp:
        assert resp.status == 200
        assert resp.headers.get("access-control-allow-origin") is None


def open_socket(url, origin=None):
    """The handshake alone: what a page on the web can try against /ws."""
    from websockets.sync.client import connect

    headers = {"Origin": origin} if origin else {}
    with connect(
        url.replace("http://", "ws://") + "/ws", additional_headers=headers, open_timeout=10
    ) as socket:
        return socket.response.status_code


def test_a_page_on_the_web_may_not_listen_either(read_only_serve):
    """CORS gates no socket, so a foreign page could otherwise watch every build."""
    from websockets.exceptions import InvalidStatus

    url, _ = read_only_serve
    for origin in ("https://evil.example", "null", "http://localhost:3000"):
        with pytest.raises(InvalidStatus) as refused:
            open_socket(url, origin)
        assert refused.value.response.status_code == 403

    for origin in ("tauri://localhost", "http://localhost:1420", url, None):
        assert open_socket(url, origin) == 101
