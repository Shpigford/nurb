"""Exercise the full rotation path with two local fixtures and no study data."""

import json
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import trimesh
from PIL import Image
from nurb import raster

from export import write_view


def preview(root):
    public = root / "public"
    models = public / "models"
    models.mkdir(parents=True)
    for name in ("vendor", "site.css"):
        (public / name).symlink_to(Path("site", name).resolve())

    ids = ["a" * 14, "b" * 14]
    for uid, sides in zip(ids, (6, 64)):
        ring = trimesh.creation.annulus(r_min=20, r_max=24, height=22, sections=sides)
        ring.metadata["paint"] = np.tile([242, 119, 60], (len(ring.faces), 1))
        for slot, angle in enumerate(([0.3, -1, 0.6], [-0.4, -1, -1.2])):
            view = np.array(angle) / np.linalg.norm(angle)
            right = np.cross([0, 0, 1], view)
            right /= np.linalg.norm(right)
            span = np.ptp(ring.vertices @ np.column_stack((right, np.cross(view, right))), axis=0)
            write_view(root / f"{uid}-{slot}.raw", ring, view, span, raster.PAD)
            pixels = raster._frame(ring, None, None, 840, 730, view, shadow=(255, 255, 255))
            image = Image.fromarray(raster._flatten(pixels, ground=(255, 255, 255)))
            image.save(models / f"{uid}-{slot}.webp")
    subprocess.run(["node", "study/build.mjs", root, public], check=True)

    class Handler(SimpleHTTPRequestHandler):
        def do_POST(self):
            card = dict(title="Napkin ring", prompt="Local preview. Pick a napkin ring.", views=["First view", "Other view"])
            cards = [dict(card, a=a, b=b) for a, b in [ids, ids[::-1]]]
            payload = dict(cards=cards, total=0, votes=[], ticket="preview", unlock=12) if self.path == "/api/play" else {}
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(payload).encode())

    with ThreadingHTTPServer(("127.0.0.1", 8847), partial(Handler, directory=public)) as server:
        print("http://127.0.0.1:8847", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    scratch = Path(".context/tmp")
    scratch.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=scratch) as directory:
        preview(Path(directory))
