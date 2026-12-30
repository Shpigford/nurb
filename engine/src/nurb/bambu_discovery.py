"""Short, user-initiated search for Bambu's local SSDP announcements."""

import contextlib
import ipaddress
import re
import select
import socket
import time

from . import only_a_test

GROUP = "239.255.255.250"
SERVICE = "urn:bambulab-com:device:3dprinter:1"
PORTS = (2021, 1990)
MODELS = {
    "3DPRINTER-X1-CARBON": "x1c", "3DPRINTER-X1": "x1",
    "BL-P001": "x1c", "BL-P002": "x1", "BL-P003": "x1e",
    "C11": "p1p", "C12": "p1s", "C13": "x1e", "N1": "a1_mini", "N2S": "a1",
    "O1D": "h2d", "O1S": "h2s", "O1E": "h2d_pro", "O2D": "h2d_pro",
    "O1C": "h2c", "O1C2": "h2c", "N6": "x2d", "N7": "p2s", "N9": "a2l", "N10": "h3c",
}


def announcement(data, host):
    """The sender is the only possible destination. Never follow a supplied URL."""
    lines = data.decode("utf-8", errors="replace").splitlines()
    if not lines or lines[0].upper() not in ("NOTIFY * HTTP/1.1", "HTTP/1.1 200 OK"):
        return None
    fields = {}
    for line in lines[1:]:
        if not line:
            break
        key, _, value = line.partition(":")
        fields[key.strip().lower()] = value.strip()
    if fields.get("nt", fields.get("st", "")).lower() != SERVICE or fields.get("nts") == "ssdp:byebye":
        return None
    serial = fields.get("usn", "").upper()
    if not re.fullmatch("[A-Z0-9]{8,40}", serial) or fields.get("location", host) != host:
        return None
    address = ipaddress.IPv4Address(host)
    if not address.is_private or address.is_unspecified or address.is_reserved or address.is_multicast:
        return None
    model = MODELS.get(fields.get("devmodel.bambu.com", "").upper())
    name = "".join(c for c in fields.get("devname.bambu.com", "") if c.isprintable())[:80]
    return {"host": host, "serial": serial, "name": name, "profile": f"bambu_{model}" if model else None}


def discover(seconds=5):
    only_a_test.printer(GROUP)
    # Some versions of Studio hold 2021 exclusively. Keep listening for unicast
    # replies on our own socket even when the broadcast listener is unavailable.
    found = {}
    with contextlib.ExitStack() as stack:
        def udp():
            sock = stack.enter_context(socket.socket(socket.AF_INET, socket.SOCK_DGRAM))
            sock.setblocking(False)
            return sock

        search = udp()
        search.bind(("", 0))
        search.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 1)
        sockets = [search]
        busy = blocked = False
        for port in PORTS:
            listener = udp()
            listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            if hasattr(socket, "SO_REUSEPORT"):
                listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEPORT, 1)
            try:
                listener.bind(("", port))
            except OSError:
                busy |= port == 2021
                try:
                    listener.bind((GROUP, port))
                except OSError:
                    continue
            sockets.append(listener)
            with contextlib.suppress(OSError):
                listener.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, socket.inet_aton(GROUP) + bytes(4))
        for port in PORTS:
            message = (f'M-SEARCH * HTTP/1.1\r\nHOST: {GROUP}:{port}\r\nMAN: "ssdp:discover"\r\n'
                       f'MX: 1\r\nST: {SERVICE}\r\n\r\n')
            try:
                search.sendto(message.encode(), (GROUP, port))
            except OSError:
                blocked = True
        deadline = time.monotonic() + seconds
        while (remaining := deadline - time.monotonic()) > 0 and len(found) < 64:
            for sock in select.select(sockets, [], [], remaining)[0]:
                try:
                    data, (host, _) = sock.recvfrom(4096)
                except OSError:
                    continue
                if device := announcement(data, host):
                    found[device["serial"]] = device
    return {"printers": list(found.values()), "busy": busy, "blocked": blocked}
