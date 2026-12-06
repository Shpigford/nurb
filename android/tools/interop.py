#!/usr/bin/env python3
"""Validate production transport against Python Noise, without a real pairing or relay.

After Gradle downloads Android test dependencies:
  python3 -m pip install -r android/tools/interop-requirements.txt
  python3 android/tools/interop.py --report android/verification/protocol-interop.json
Use --java-home and --gradle-home when those locations are not in the environment.
"""

import argparse
import asyncio
import base64
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import secrets
import shutil
import struct
import subprocess
import tempfile
from datetime import datetime, timezone

from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
from noise.connection import Keypair, NoiseConnection
from websockets.asyncio.server import serve


def b64(value):
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


async def exercise(args, classes, classpath, java):
    room, secret, host_private = secrets.token_bytes(32), secrets.token_bytes(32), secrets.token_bytes(32)
    host_public = X25519PrivateKey.from_private_bytes(host_private).public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
    join = b64(hashlib.sha256(b"nurb-join-1" + secret).digest())
    proof = b64(hashlib.sha256(b"nurb-pair-1" + secret).digest())
    server_errors = []
    observed = {"json_requests": 0, "blob_pieces": 0, "photo_pieces": 0}

    async def handle(socket):
        try:
            assert socket.request.path == "/v1/phone"
            assert socket.request.headers["Authorization"] == "Bearer " + join
            assert socket.request.headers["X-Nurb-Room"] == room.hex()
            noise = NoiseConnection.from_name(b"Noise_IK_25519_ChaChaPoly_SHA256")
            noise.set_as_responder()
            noise.set_prologue(b"nurb-relay-1" + room)
            noise.set_keypair_from_private_bytes(Keypair.STATIC, host_private)
            noise.start_handshake()
            await socket.send(json.dumps({"t": "host", "up": True}))
            greeting = await socket.recv()
            assert isinstance(greeting, bytes) and len(greeting) == 96
            assert noise.read_message(greeting) == b""
            answer = noise.write_message()
            assert len(answer) == 48 and noise.handshake_finished
            await socket.send(bytes(answer))
            partial, photo, upload = bytearray(), bytearray(), None
            paired = False

            async def send_json(body):
                data = json.dumps(body, separators=(",", ":")).encode()
                while data:
                    chunk, data = data[:65518], data[65518:]
                    await socket.send(bytes(noise.encrypt(bytes([1 if data else 0]) + chunk)))

            async for frame in socket:
                assert isinstance(frame, bytes) and len(frame) <= 65535
                plain = noise.decrypt(frame)
                if plain[0] in (0, 1):
                    partial.extend(plain[1:])
                    if plain[0] == 1:
                        continue
                    request = json.loads(partial)
                    partial.clear()
                    observed["json_requests"] += 1
                    request_id, operation, arguments = request["id"], request["op"], request["args"]
                    assert isinstance(request_id, int) and request_id > 0
                    assert paired or operation == "pair"
                    if operation == "pair":
                        assert arguments["proof"] == proof and arguments["name"] == "Android interop test"
                        paired = True
                        await send_json({"id": request_id, "ok": {"name": "Interop responder"}})
                    elif operation == "hello":
                        assert arguments["proto"] == 1
                        await send_json({"id": request_id, "ok": {"proto": 1, "min": 1, "epoch": "test", "seq": 42, "ops": ["pair", "hello", "blob.get", "photo.begin", "photo.put"]}})
                        await send_json({"ev": "library", "seq": 42, "working": []})
                        await send_json({"ev": "chat", "data": {"text": "hello from the host"}})
                    elif operation == "echo":
                        assert len(arguments["text"]) == 200000
                        await send_json({"id": request_id, "ok": arguments})
                    elif operation == "blob.get":
                        size = 140123 if arguments["blob"] == "large.glb" else 130000
                        start = arguments["offset"]
                        piece = bytes((i * 17 + 3) & 255 for i in range(start, min(start + 65000, size)))
                        await socket.send(bytes(noise.encrypt(b"\x02" + struct.pack(">I", request_id) + piece)))
                        observed["blob_pieces"] += 1
                    elif operation == "photo.begin":
                        assert arguments["size"] == 130051
                        upload = arguments
                        photo = bytearray()
                        await send_json({"id": request_id, "ok": {"offset": 0}})
                    elif operation == "photo.put":
                        assert upload is not None and arguments["photo"] == upload["photo"] and arguments["offset"] == len(photo)
                        chunk = noise.decrypt(await socket.recv())
                        assert chunk[0] == 2 and struct.unpack(">I", chunk[1:5])[0] == request_id
                        assert len(chunk) - 5 <= 65000
                        photo.extend(chunk[5:])
                        observed["photo_pieces"] += 1
                        if len(photo) == upload["size"]:
                            assert hashlib.sha256(photo).hexdigest() == upload["sha256"]
                            assert photo[:2] == b"\xff\xd8"
                        await send_json({"id": request_id, "ok": {"offset": len(photo)}})
                    elif operation == "verify":
                        assert arguments["photo"] == upload["photo"] and len(photo) == upload["size"]
                        await send_json({"id": request_id, "ok": {"bytes": len(photo)}})
                    elif operation == "stall":
                        pass
                    else:
                        await send_json({"id": request_id, "err": {"code": "unsupported", "message": "This test operation is unsupported."}})
                else:
                    raise AssertionError("Unexpected frame kind")
        except Exception as error:
            # The client deliberately cancels the socket while one request is pending.
            if type(error).__name__ != "ConnectionClosedError":
                server_errors.append(repr(error))
                raise

    async with serve(handle, "127.0.0.1", 0, max_size=65535, compression=None) as server:
        port = server.sockets[0].getsockname()[1]
        metadata = classes / "pairing.json"
        metadata.write_text(json.dumps({"link": "https://nurb.app/pair#1." + ".".join(map(b64, [room, host_public, secret])), "relay": f"ws://127.0.0.1:{port}"}))
        process = await asyncio.create_subprocess_exec(str(java), "-Xms16m", "-Xmx128m", "-cp", str(classes) + os.pathsep + classpath,
            "app.nurb.android.link.InteropProbe", str(metadata), stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
        try:
            output, error = await asyncio.wait_for(process.communicate(), timeout=45)
        except asyncio.TimeoutError:
            process.kill()
            await process.communicate()
            raise RuntimeError("Java interoperability probe timed out")
        if process.returncode:
            raise RuntimeError(f"Java probe exited {process.returncode}: {error.decode()} {output.decode()}")
        if server_errors:
            raise RuntimeError("Responder failed: " + "; ".join(server_errors))
        result = json.loads(output.decode())
        assert result["passed"] and observed["blob_pieces"] == 6 and observed["photo_pieces"] == 3
        result.update(observed)
        result["completed_at"] = datetime.now(timezone.utc).isoformat()
        result["responder"] = {name: importlib.metadata.version(name) for name in ["noiseprotocol", "websockets", "cryptography"]}
        result["scope"] = "Production Java transport against an independent local Python Noise responder; no live desktop, relay or Android Keystore involved."
        result["upload_payload"] = "Synthetic JPEG-prefixed bytes exercise transfer and hash verification, not image decoding."
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--java-home", type=Path, default=os.environ.get("JAVA_HOME"))
    parser.add_argument("--gradle-home", type=Path, default=Path(os.environ.get("GRADLE_USER_HOME", Path.home() / ".gradle")))
    parser.add_argument("--json-jar", type=Path, help="Explicit org.json 20240303 test jar when Gradle has not fetched test dependencies yet")
    parser.add_argument("--report", type=Path, required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    cache = args.gradle_home / "caches/modules-2/files-2.1"
    jars = []
    for dependency in ["org.bouncycastle/bcprov-jdk18on/1.83", "com.squareup.okhttp3/okhttp/4.12.0", "com.squareup.okio/okio-jvm/3.6.0", "org.jetbrains.kotlin/kotlin-stdlib/2.1.21", "org.json/json/20240303"]:
        if dependency.startswith("org.json/") and args.json_jar:
            jars.append(str(args.json_jar))
            continue
        matches = sorted((cache / dependency).glob("*/*.jar"))
        if not matches:
            raise SystemExit(f"Missing {dependency}. Run ./gradlew :app:testDebugUnitTest first, or set --gradle-home.")
        jars.append(str(matches[0]))
    java = args.java_home / "bin/java" if args.java_home else Path(shutil.which("java") or "java")
    javac = args.java_home / "bin/javac" if args.java_home else Path(shutil.which("javac") or "javac")
    classpath = os.pathsep.join(jars)
    source = root / "android/app/src/main/java/app/nurb/android/link"
    with tempfile.TemporaryDirectory(prefix="nurb-interop-") as temporary:
        classes = Path(temporary)
        subprocess.run([str(javac), "-J-Xms16m", "-J-Xmx128m", "--release", "17", "-encoding", "UTF-8", "-cp", classpath, "-d", str(classes)]
            + [str(source / (name + ".java")) for name in ["Noise", "Channel", "Computer", "PairingCode", "RelayConnection"]]
            + [str(Path(__file__).with_name("InteropProbe.java"))], check=True)
        report = asyncio.run(exercise(args, classes, classpath, java))
        report["production_sources_sha256"] = {name + ".java": hashlib.sha256((source / (name + ".java")).read_bytes()).hexdigest()
            for name in ["Noise", "Channel", "Computer", "PairingCode", "RelayConnection"]}
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
