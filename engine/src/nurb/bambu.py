"""Read local Bambu reports. The only publish is a request for the initial snapshot."""

import asyncio
import contextlib
import hashlib
import ipaddress
import json
import re
import secrets
import ssl

from . import only_a_test

PORT = 8883
STALE = 45
STATES = {
    "IDLE": "idle", "RUNNING": "printing", "PREPARE": "printing",
    "PAUSE": "paused", "FINISH": "finished", "FAILED": "failed",
}


def connection(host, serial, code):
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        address = None
    if not address or not address.is_private or address.is_unspecified or address.is_reserved or address.is_multicast:
        raise ValueError("Enter the printer’s IP address on your local network.")
    if not re.fullmatch("[A-Za-z0-9]{1,40}", serial):
        raise ValueError("Check the serial number on the printer.")
    if not re.fullmatch("[!-~]{1,64}", code):
        raise ValueError("Check the access code on the printer.")
    return dict(kind="bambu", host=str(address), serial=serial.upper(), credential=code)


def status(report):
    state = STATES.get(str(report.get("gcode_state")))
    if not state:
        return None

    def number(key):
        n = report.get(key)
        return n if type(n) is int and n >= 0 else None

    active = state != "idle"
    percent = number("mc_percent")
    error = number("print_error")
    name = report.get("gcode_file") or report.get("subtask_name")
    return {
        "state": state,
        "percent": percent if active and percent is not None and percent <= 100 else None,
        "minutes_left": number("mc_remaining_time") if state in ("printing", "paused", "finished") else None,
        "layer": number("layer_num") if active else None,
        "file_name": name[:512] if active and isinstance(name, str) else None,
        # What the job is called, which stays when the file is only a plate inside it.
        "job": job[:512] if active and isinstance(job := report.get("subtask_name"), str) else None,
        "error": f"Printer error {error:08X}" if error else None,
    }


def _string(value):
    data = value.encode()
    return len(data).to_bytes(2) + data


def _packet(header, data):
    length = len(data)
    prefix = bytearray([header])
    while length >= 128:
        prefix.append(length % 128 + 128)
        length //= 128
    prefix.append(length)
    return prefix + data


async def _read(reader):
    header = (await reader.readexactly(1))[0]
    length = 0
    for shift in (0, 7, 14, 21):
        digit = (await reader.readexactly(1))[0]
        length += (digit & 127) << shift
        if length > 2**20:
            break
        if digit < 128:
            return header, await reader.readexactly(length)
    raise ValueError("The printer sent an unreadable report.")


def _identity(writer, config):
    # Bambu uses private authorities. Match the serial before sending credentials
    # and pin this certificate for subsequent connections to the saved address.
    from cryptography import x509
    from cryptography.x509.oid import NameOID

    der = writer.get_extra_info("ssl_object").getpeercert(binary_form=True)
    names = x509.load_der_x509_certificate(der).subject.get_attributes_for_oid(NameOID.COMMON_NAME)
    if len(names) != 1 or names[0].value != config["serial"]:
        raise ValueError("The serial number doesn’t match this printer. Check the IP address and serial number.")
    fingerprint = hashlib.sha256(der).hexdigest()
    if config.get("fingerprint", fingerprint) != fingerprint:
        raise ValueError("The printer’s certificate changed. Check its address and reconnect.")
    return fingerprint


async def _start(reader, writer, config):
    serial = config["serial"]
    login = _string("MQTT") + b"\x04\xc2\x00\x1e" + _string("nurb" + secrets.token_hex(8))
    writer.write(_packet(0x10, login + _string("bblp") + _string(config["credential"])))
    header, ack = await _read(reader)
    if header == 0x20 and ack in (b"\0\4", b"\0\5"):
        raise ValueError("The printer rejected the access code. Check it on the printer and try again.")
    if (header, ack) != (0x20, b"\0\0"):
        raise ValueError("The printer refused the connection. Check the IP address and access code.")
    topic = f"device/{serial}/report"
    writer.write(_packet(0x82, b"\0\1" + _string(topic) + b"\0"))
    if await _read(reader) != (0x90, b"\0\1\0"):
        raise ValueError("The printer refused status updates. Check the serial number and access code.")
    request = b'{"pushing":{"sequence_id":"0","command":"pushall"}}'
    writer.write(_packet(0x30, _string(f"device/{serial}/request") + request))
    return _string(topic)


async def _ping(writer):
    while True:
        await asyncio.sleep(20)
        writer.write(b"\xc0\0")
        await writer.drain()


async def reports(config):
    only_a_test.printer(config["host"])
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    tls.maximum_version = ssl.TLSVersion.TLSv1_2
    tls.check_hostname = False
    tls.verify_mode = ssl.CERT_NONE
    try:
        async with asyncio.timeout(8):
            reader, writer = await asyncio.open_connection(config["host"], PORT, ssl=tls)
    except OSError:
        raise ValueError(
            "Couldn’t connect to the printer. Your access code wasn’t sent. "
            "Check the printer’s Wi-Fi connection and try again."
        ) from None
    try:
        fingerprint = _identity(writer, config)
        topic = await _start(reader, writer, config)
        ping = asyncio.create_task(_ping(writer))
        try:
            report = {}
            while True:
                header, data = await _read(reader)
                if header != 0x30 or not data.startswith(topic):
                    continue
                message = json.loads(data[len(topic):])
                fields = message.get("print") if isinstance(message, dict) else None
                if not isinstance(fields, dict) or fields.get("command") != "push_status":
                    continue
                # P-series machines send deltas after the first full report.
                if fields.get("gcode_state") in ("IDLE", "PREPARE"):
                    report.clear()
                report.update(fields)
                if current := status(report):
                    yield current, fingerprint
        finally:
            ping.cancel()
            with contextlib.suppress(asyncio.CancelledError, OSError):
                await ping
    finally:
        writer.close()
