"""One job over stdin on a separate test host. No listening port or public queue."""
import fcntl
import os
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
MAX_JOB = 8 << 20


def preview(data, timeout=295, *, workdir=HERE):
    if not 0 < len(data) <= MAX_JOB:
        raise ValueError("Oversized or empty job")
    synthetic = os.getenv("NURB_SYNTHETIC_TCG") == "1"
    with (HERE / "engine.sqfs").open("rb") as image, tempfile.TemporaryDirectory(dir=workdir) as scratch:
        fcntl.flock(image, fcntl.LOCK_EX | fcntl.LOCK_NB)
        disk = Path(scratch) / "input"
        disk.write_bytes(struct.pack("<I", len(data)) + data + bytes(-(4 + len(data)) % 512))
        command = [
            "qemu-system-x86_64", "-nodefaults", "-no-user-config", "-no-reboot",
            "-display", "none", "-monitor", "none", "-serial", "stdio", "-nic", "none",
            "-sandbox", "on,obsolete=deny,elevateprivileges=deny,spawn=deny,resourcecontrol=deny",
            "-accel", "tcg" if synthetic else "kvm", "-cpu", "max" if synthetic else "host",
            "-m", "1536", "-smp", "1", "-kernel", str(HERE / "vmlinuz"),
            "-append", "console=ttyS0 root=/dev/vda rootfstype=squashfs ro init=/init quiet panic=1 random.trust_cpu=on",
            "-drive", f"file={HERE}/engine.sqfs,format=raw,if=virtio,readonly=on",
            "-drive", f"file={disk},format=raw,if=virtio,readonly=on",
        ]
        with tempfile.TemporaryFile(dir=scratch) as log:
            # Limit the serial stream before the host parses a single byte.
            try:
                result = subprocess.run(["prlimit", "--fsize=65536", "--cpu=300", "--", *command],
                                        stdin=subprocess.DEVNULL, stdout=log, timeout=timeout, cwd=scratch)
            except subprocess.TimeoutExpired as exc:
                log.seek(0)
                exc.output = log.read(65536)
                raise
            result.check_returncode()
            if log.tell() >= 65536:
                raise ValueError("Too much output")
            log.seek(0)
            return subprocess.check_output([sys.executable, "-IS", str(HERE / "validate.py")],
                                           stdin=log, timeout=3)


if __name__ == "__main__":
    sys.stdout.buffer.write(preview(sys.stdin.buffer.read(MAX_JOB + 1)))
