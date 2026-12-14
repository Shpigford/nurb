"""Local discovery, including a reply received while another app owns the port."""

import socket
import threading

import pytest

from nurb import bambu_discovery as discovery

PACKET = (
    b"NOTIFY * HTTP/1.1\r\nHost: 239.255.255.250:1990\r\n"
    b"Location: 192.168.1.40\r\nNT: urn:bambulab-com:device:3dprinter:1\r\n"
    b"NTS: ssdp:alive\r\nUSN: EXAMPLE0192\r\nDevModel.bambu.com: N1\r\n"
    b"DevName.bambu.com: Workshop printer\r\n\r\n"
)


def test_announcement_and_unicast_reply():
    expected = dict(host="192.168.1.40", name="Workshop printer", profile="bambu_a1_mini", serial="EXAMPLE0192")
    assert discovery.announcement(PACKET, expected["host"]) == expected
    reply = PACKET.replace(b"NOTIFY * HTTP/1.1", b"HTTP/1.1 200 OK").replace(b"NT:", b"st:")
    assert discovery.announcement(reply, expected["host"]) == expected
    assert discovery.announcement(reply.replace(b"N1", b"UNKNOWN"), expected["host"])["profile"] is None


@pytest.mark.parametrize("old,new", [
    (b"192.168.1.40", b"192.168.1.41"),
    (b"192.168.1.40", b"http://example.org"),
    (b"bambulab-com", b"other"),
    (b"alive", b"byebye"),
    (b"EXAMPLE0192", b"bad/serial"),
    (b"USN:", b"Missing:"),
])
def test_rejects_redirects_and_unrelated_messages(old, new):
    assert discovery.announcement(PACKET.replace(old, new), "192.168.1.40") is None


def test_discovery_handles_duplicate_replies_with_port_in_use(monkeypatch):
    # Keep the discovery query on loopback. The test printer owns the search port.
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as printer:
        printer.bind(("127.0.0.1", 0))
        printer.settimeout(2)
        monkeypatch.setattr(discovery, "GROUP", "127.0.0.1")
        monkeypatch.setattr(discovery, "PORTS", (printer.getsockname()[1],))

        def respond():
            search, addr = printer.recvfrom(4096)
            if search.startswith(b"M-SEARCH ") and discovery.SERVICE.encode() in search:
                for _ in range(2):
                    printer.sendto(PACKET.replace(b"192.168.1.40", b"127.0.0.1"), addr)

        responder = threading.Thread(target=respond)
        responder.start()
        result = discovery.discover(seconds=0.5)
        responder.join()
        assert [d["serial"] for d in result["printers"]] == ["EXAMPLE0192"]


def test_discovered_printer_only_added_after_login_and_never_twice(tmp_path, monkeypatch):
    import asyncio
    import contextlib

    from starlette.applications import Starlette
    from starlette.testclient import TestClient

    from nurb import bambu, db, serve

    async def reports(config):
        if config["credential"] != "example":
            raise ValueError("Check the access code.")
        yield bambu.status({"gcode_state": "IDLE"}), "test"
        await asyncio.Event().wait()

    def nearby():
        return {"printers": [discovery.announcement(PACKET, "192.168.1.40")], "blocked": False, "busy": False}

    monkeypatch.setattr(bambu, "reports", reports)
    monkeypatch.setattr(discovery, "discover", nearby)
    monkeypatch.setenv("NURB_HOME", str(tmp_path))
    with contextlib.closing(db.connect(check_same_thread=False)) as conn:
        _, routes, events = serve._routes(conn, threading.Lock(), None, "t", 0)

        @contextlib.asynccontextmanager
        async def lifespan(app):
            async with events():
                yield

        base = "/api/printers"
        with TestClient(Starlette(routes=routes, lifespan=lifespan)) as client:
            found = client.post(base + "/discover").json()["printers"][0]
            assert found["machine_id"] is None
            payload = {key: found[key] for key in ("host", "serial", "profile")}
            pair = base + "/new/connect"
            assert client.post(pair, json={**payload, "code": "wrong"}).status_code == 400
            assert not client.get(base).json()["printers"]
            payload["code"] = "example"
            response = client.post(pair, json=payload)
            assert response.status_code == 200
            printer, = response.json()["printers"]
            assert printer["profile"] == "bambu_a1_mini" and printer["status"]["state"] == "idle"
            assert client.post(base + "/discover").json()["printers"][0]["machine_id"] == printer["id"]
            assert client.post(pair, json=payload).status_code == 400
            assert len(client.get(base).json()["printers"]) == 1
