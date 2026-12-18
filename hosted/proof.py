"""Run only on the separate Linux test host, with synthetic data."""
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from preview import HERE, preview

source = """from nurb import *
from sizes import depth
import os, resource, socket
from pathlib import Path

@part
def rail(width=40.0):
    assert "HOST_CANARY" not in os.environ
    assert not Path("/tmp/previous-job").exists()
    assert not Path("/host-canary").exists()
    assert socket.if_nameindex() == [(1, "lo")]
    assert os.getuid() == 65534
    assert not os.access(__file__, os.W_OK)
    assert resource.getrlimit(resource.RLIMIT_NPROC)[1] == 48
    assert resource.getrlimit(resource.RLIMIT_FSIZE)[1] == 16 << 20
    if width == 51:
        Path("/tmp/previous-job").touch()
        print("TIMEOUT_PROBE_STARTED", flush=True)
        while True:
            pass
    return Box(width, depth, 4) - Cylinder(2, 8)
"""


def job(width, digest):
    bundle = {"format": 1, "name": "rail", "source": source,
              "modules": [{"name": "sizes", "kind": "module", "source": "depth = 16\n"}]}
    return json.dumps({"bundle": bundle, "values": {"width": width}, "engine": digest}).encode()


if __name__ == "__main__":
    os.environ["HOST_CANARY"] = "must stay outside"
    start = time.monotonic()
    with tempfile.TemporaryDirectory(dir=HERE) as work:
        canary = Path(work) / "host-only"
        canary.touch()
        source = source.replace("/host-canary", str(canary))
        try:
            preview(job(51, sys.argv[1]), timeout=int(sys.argv[2]), workdir=work)
        except subprocess.TimeoutExpired as exc:
            assert b"TIMEOUT_PROBE_STARTED" in exc.output, "Timeout before isolation probes finished"
        else:
            raise AssertionError("Expected timeout")
        assert list(Path(work).iterdir()) == [canary]
        print("Isolation probes passed, timeout scratch removed", flush=True)
        result = preview(job(73.2, sys.argv[1]), workdir=work)
        assert json.loads(result) == [73.2, 16, 4], result
        assert list(Path(work).iterdir()) == [canary]
        print(result, time.monotonic() - start)
