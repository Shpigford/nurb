"""PID 1's child in the disposable guest. Never import or run this on the host."""
import json
import os
import resource
import struct
from pathlib import Path

if os.getppid() != 1 or not Path("/dev/vdb").is_block_device():
    raise SystemExit("Only run in the preview VM")

with open("/dev/vdb", "rb") as disk:
    length, = struct.unpack("<I", disk.read(4))
    job = json.loads(disk.read(length))

from nurb import builder, db, materialize, share
from nurb.publication import engine_digest

if job["engine"] != engine_digest():
    raise SystemExit("Engine mismatch")

conn = db.connect()
project, name = share.land(conn, job["bundle"])
root = Path("/tmp/project")
materialize.materialize(conn, project, into=root)
conn.close()
for item in (root, *root.rglob("*")):
    item.chmod(0o555 if item.is_dir() else 0o444)
os.chdir(root)
os.setgroups([])
os.setgid(65534)
os.setuid(65534)
for key, limit in [(resource.RLIMIT_NPROC, 48), (resource.RLIMIT_NOFILE, 128),
                   (resource.RLIMIT_FSIZE, 16 << 20), (resource.RLIMIT_CORE, 0)]:
    resource.setrlimit(key, (limit, limit))
shape, _, _ = builder.build(root / "parts" / f"{name}.py", overrides=job["values"])
print("NURB_RESULT", json.dumps(builder.stats(shape)["bbox"]), flush=True)
