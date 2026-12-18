"""The only artifact in this proof is a bounded three-axis measurement."""
import json
import resource
import sys

resource.setrlimit(resource.RLIMIT_AS, (64 << 20, 64 << 20))
resource.setrlimit(resource.RLIMIT_CPU, (1, 1))
output = sys.stdin.buffer.read(65537)
records = output.splitlines()
if len(output) > 65536 or records.count(b"NURB_SUCCESS") != 1 or b"NURB_FAILED" in records:
    sys.exit(1)
lines = [line[12:] for line in records if line.startswith(b"NURB_RESULT ")]
if len(lines) != 1 or len(lines[0]) > 128:
    sys.exit(1)
size = json.loads(lines[0])
if not isinstance(size, list) or len(size) != 3 or not all(type(v) in (int, float) and 0 < v <= 100000 for v in size):
    sys.exit(1)
print(json.dumps(size, allow_nan=False))
