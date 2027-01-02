"""Local inspection. Only the explicitly reviewed synthetic fixture may leave for a test build."""
import functools
import hashlib
import json
import os
import subprocess
from pathlib import Path

from . import _native


@functools.cache
def engine_digest():
    root = Path(__file__).parent
    digest = hashlib.sha256()
    for file in sorted(root.rglob("*.py")):
        digest.update(file.relative_to(root).as_posix().encode() + b"\0")
        digest.update(hashlib.sha256(file.read_bytes()).digest())
    digest.update(_native.SOURCES.encode())
    return digest.hexdigest()


def payload(bundle):
    # Rendering, card prose and printer advice are never needed by the preview job.
    data = {key: bundle[key] for key in (
        "format", "name", "source", "params", "modules", "parts", "files", "measurements"
    )}
    data["parts"] = [{"name": p["name"], "source": p["source"]} for p in bundle["parts"]]
    return data


def fingerprint(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, allow_nan=False).encode()).hexdigest()


def manifest(bundle):
    sample = fingerprint(payload(bundle))
    enabled = os.getenv("NURB_PREVIEW_SAMPLE") == sample and bool(os.getenv("NURB_PREVIEW_HOST"))
    return {
        "digest": fingerprint([sample, bundle["title"], bundle["card_md"], bundle["parts"], engine_digest(), *bundle.get("programs", [])]),
        "engine": engine_digest(),
        "inputs": bundle["params"],
        "helpers": [m["name"] for m in bundle["modules"] + bundle["parts"] + bundle.get("programs", [])],
        "files": [f["path"] for f in bundle["files"]],
        "measurements": [f"{m['name']} {m['value']} {m['unit']}" for m in bundle["measurements"]],
        "preview": enabled,
    }


def preview(bundle, digest, values):
    review = manifest(bundle)
    if digest != review["digest"] or not review["preview"]:
        raise ValueError("Preview is only available for the reviewed test part. Reopen Share.")
    allowed = {p["name"]: p["kind"] for p in review["inputs"] if p["kind"] in ("float", "int")}
    if not isinstance(values, dict) or not values or not values.keys() <= allowed.keys():
        raise ValueError("Choose a number shown in Share.")
    for key, value in values.items():
        if type(value) not in (int, float) or not -100000 <= value <= 100000 or (
            allowed[key] == "int" and type(value) != int
        ):
            raise ValueError(f"Choose a valid number for {key}.")
    job = json.dumps({"engine": review["engine"], "bundle": payload(bundle), "values": values}).encode()
    if len(job) > 8 << 20:
        raise ValueError("This sample is too large to preview.")
    try:
        output = subprocess.check_output(
            ["ssh", "-T", "-oBatchMode=yes", "-oClearAllForwardings=yes", "-a", "--",
             os.environ["NURB_PREVIEW_HOST"], "nurb-preview"], input=job, timeout=320,
        )
        size = json.loads(output)
        if isinstance(size, list) and len(size) == 3 and all(type(v) in (int, float) and 0 < v <= 100000 for v in size):
            return {"size": size}
    except (OSError, subprocess.SubprocessError, ValueError):
        pass
    raise ValueError("The test computer could not rebuild this size. Check the sample and try again.")
