"""Reduced reports from ha-bambulab #429 and #992 and BambuStudio #13219."""

import asyncio
import json
import os
import stat

import pytest

from nurb import bambu, machines, mcp_server, printer_status, serve, workshop


@pytest.mark.parametrize("raw,expected", [
    (("RUNNING", 46, 45, 244, 0), ("printing", 46, 45, 244, None)),
    (("FINISH", 100, 0, 160, 0), ("finished", 100, 0, 160, None)),
    (("PAUSE", 77, 208, 70, 50364421), ("paused", 77, 208, 70, "Printer error 03008005")),
    # Cancelled P2S job, bambu-printer-mcp #210. Idle is simulated.
    (("FAILED", 0, None, 0, 50348044), ("failed", 0, None, 0, "Printer error 0300400C")),
    (("IDLE", 100, 0, 70, 0), ("idle", None, None, None, None)),
])
def test_reports(raw, expected):
    keys = ["gcode_state", "mc_percent", "mc_remaining_time", "layer_num", "print_error"]
    result = bambu.status(dict(zip(keys, raw)))
    assert tuple(result[k] for k in ("state", "percent", "minutes_left", "layer", "error")) == expected


def test_local_only():
    for addr in ["8.8.8.8", "0.0.0.0", "example.org", "192.168.0.2:8883"]:
        with pytest.raises(ValueError, match="local"):
            bambu.connection(addr, "TEST", "example")
    with pytest.raises(ValueError, match="serial"):
        bambu.connection("192.168.0.2", "+", "example")


def test_mqtt_login_and_only_publish():
    class Writer:
        def __init__(self):
            self.sent = []

        def write(self, data):
            self.sent.append(data)

    async def check():
        config = bambu.connection("192.168.0.2", "test", "example")
        reader, writer = asyncio.StreamReader(), Writer()
        reader.feed_data(b"\x20\2\0\5")
        with pytest.raises(ValueError, match="access code"):
            await bambu._start(reader, writer, config)
        assert len(writer.sent) == 1
        writer = Writer()
        reader.feed_data(b"\x20\2\0\0\x90\3\0\1\0")
        topic = await bambu._start(reader, writer, config)
        login, subscribe, publish = writer.sent
        assert login.startswith(b"\x10") and login.endswith(b"\0\4bblp\0\7example")
        assert subscribe[0] == 130 and subscribe.endswith(topic + b"\0")
        assert topic == b"\0\x12device/TEST/report"
        assert publish[0] == 48
        assert publish[2:] == b'\0\x13device/TEST/request{"pushing":{"sequence_id":"0","command":"pushall"}}'

    asyncio.run(check())


@pytest.mark.parametrize("error", [TimeoutError, ConnectionRefusedError])
def test_unreachable_printer_does_not_blame_or_send_the_code(monkeypatch, error):
    async def connect(host, port, ssl):
        raise error()

    monkeypatch.setattr(asyncio, "open_connection", connect)
    config = bambu.connection("192.168.0.2", "TEST", "example")
    with pytest.raises(ValueError, match="access code wasn’t sent") as exc:
        asyncio.run(anext(bambu.reports(config)))
    assert config["credential"] not in str(exc.value)


def test_silent_reader_expires_and_stops(monkeypatch):
    async def check():
        events = []
        readers = printer_status.Readers(events.append)
        monkeypatch.setattr(bambu, "STALE", 0.04)
        stopped = asyncio.Event()

        async def reports():
            try:
                yield bambu.status({"gcode_state": "RUNNING", "mc_percent": 30}), "test"
                await asyncio.Event().wait()
            finally:
                stopped.set()

        readers.start("one", {}, reports())
        await asyncio.wait_for(stopped.wait(), 1)
        assert [e["status"]["state"] for e in events] == ["printing", "not_reachable"]
        assert printer_status.current("one")["percent"] is None
        await readers.close()
        assert not readers.tasks

    asyncio.run(check())


def test_private_connection_status_and_removal():
    workshop.add_workshop_printer("bambu_x1c")
    key = next(iter(machines.read()))
    assert serve._workshop()["printers"][0]["status"] is None
    config = bambu.connection("192.168.0.2", "TEST", "example-only")
    workshop.set_connection(key, config)
    workshop.edit_machine(key, {"name": "Studio"})
    path = workshop.connection_file()
    if os.name != "nt":
        assert stat.S_IMODE(path.stat().st_mode) == 0o600
    readers = printer_status.Readers(lambda event: None)
    current = bambu.status(dict(gcode_state="RUNNING", mc_percent=46, mc_remaining_time=45))
    readers.update(key, current)
    try:
        payload = serve._workshop()
        assert payload["printers"][0]["status"] == current
        assert config["credential"] not in json.dumps(payload) + machines.machine_file().read_text()
        answer = mcp_server.read_printer_status(None, {}, "")
        assert json.loads(answer.content[0].text)["printers"] == [{"id": key, "name": "Studio", "status": current}]
        workshop.remove_workshop_printer(key)
        assert not workshop.connections()
    finally:
        readers.stop(key)


def test_sandbox_keeps_access_code_private(tmp_path):
    """The real file, from a build of a design in the library and of one in a folder outside nurb's own."""
    from nurb import db, engine_run, sandbox

    if not sandbox.walled(wait=True):
        pytest.skip("no walls on this system")
    workshop.add_workshop_printer("bambu_x1c")
    workshop.set_connection(serve._workshop()["printers"][0]["id"], bambu.connection("192.168.0.2", "TEST", "PLANTED"))
    file = workshop.connection_file()
    assert "PLANTED" in file.read_text(encoding="utf-8")
    source = f"from nurb import *\n\n@part\ndef nosy(width=10.0):\n    try:\n        said = open({str(file)!r}).read()\n    except OSError as exc:\n        said = type(exc).__name__\n    raise ValueError('heard ' + said)\n"
    (tmp_path / "outside" / "parts").mkdir(parents=True)
    (tmp_path / "outside" / "parts" / "nosy.py").write_text(source, encoding="utf-8")
    conn = db.connect()
    try:
        part = db.create_part(conn, db.create_project(conn, "nosy"), "nosy", source)
        for result in (engine_run.run_build(conn, part)[1], engine_run.build(tmp_path / "outside", "nosy")):
            assert "heard PermissionError" in result["error"] and "PLANTED" not in str(result)
    finally:
        conn.close()
        engine_run._stop_all()


def test_unreadable_connections_do_not_block_the_library_or_get_overwritten():
    workshop.add_workshop_printer("bambu_x1c")
    path = workshop.connection_file()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("[broken")
    key = serve._workshop()["printers"][0]["id"]
    with pytest.raises(ValueError, match="saved printer connections"):
        workshop.set_connection(key, None)
    assert path.read_text() == "[broken"


def test_serial_checked_before_login_and_deltas_only_from_our_topic(monkeypatch):
    import datetime

    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    key = ec.generate_private_key(ec.SECP256R1())
    subject = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "TEST")])
    now = datetime.datetime.now(datetime.UTC)
    cert = (x509.CertificateBuilder().subject_name(subject).issuer_name(subject)
            .public_key(key.public_key()).serial_number(1).not_valid_before(now)
            .not_valid_after(now + datetime.timedelta(days=1)).sign(key, hashes.SHA256()))

    class Writer:
        def __init__(self):
            self.sent = []

        def get_extra_info(self, name):
            return self

        def getpeercert(self, binary_form):
            return cert.public_bytes(serialization.Encoding.DER)

        def write(self, data):
            self.sent.append(data)

        def close(self):
            pass

    async def check():
        reader, writer = asyncio.StreamReader(), Writer()

        async def connect(host, port, ssl):
            assert port == 8883 and ssl.maximum_version.name == "TLSv1_2"
            return reader, writer

        monkeypatch.setattr(asyncio, "open_connection", connect)
        config = bambu.connection("192.168.0.2", "TEST", "example")
        with pytest.raises(ValueError, match="serial number"):
            await anext(bambu.reports({**config, "serial": "OTHER"}))
        with pytest.raises(ValueError, match="certificate changed"):
            await anext(bambu.reports({**config, "fingerprint": "old"}))
        assert not writer.sent
        reader.feed_data(b"\x20\2\0\0\x90\3\0\1\0")
        for serial, fields in [
            ("TEST", dict(gcode_state="RUNNING", mc_percent=46, mc_remaining_time=45, gcode_file="a" * 150)),
            ("OTHER", dict(gcode_state="FAILED")),
            ("TEST", dict(mc_percent=47)),
        ]:
            payload = json.dumps({"print": dict(command="push_status", **fields)}).encode()
            reader.feed_data(bambu._packet(48, bambu._string(f"device/{serial}/report") + payload))
        stream = bambu.reports(config)
        first, fingerprint = await anext(stream)
        second, _ = await anext(stream)
        await stream.aclose()
        assert fingerprint and first["percent"] == 46
        assert second == {**first, "percent": 47}
        assert len(writer.sent) == 3

    asyncio.run(check())


def test_print_alerts_are_per_machine_and_survive_a_lost_signal(monkeypatch):
    events = []
    readers = printer_status.Readers(events.append)
    monkeypatch.setattr(machines, "read", lambda: {"a": {"name": "Studio"}, "b": {"name": "Desk"}})
    for key, states in [
        ("a", "finished printing paused not_reachable finished finished failed"),
        ("b", "paused failed not_reachable failed"),
        ("a", "printing idle finished printing failed"),
    ]:
        for state in states.split():
            readers.update(key, {"state": state})
    readers.update("a", {"state": "printing"})
    readers.stop("a")
    readers.update("a", {"state": "finished"})
    readers.stop("a")
    readers.stop("b")
    assert [(e["print_alert"], e["status"]["state"]) for e in events if "print_alert" in e] == [
        ("Studio", "finished"), ("Desk", "failed"), ("Studio", "failed")
    ]
