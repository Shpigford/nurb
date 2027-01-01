"""Build a release's parts into what its video shows.

    cd engine && uv run python ../video/bin/models.py 1.25

Reads video/releases/<version>/models.py, which names:
    MODELS = [(name, part file, parameter overrides), ...]    -> public/glb/<name>.glb
    PAGES = (assembly file, title)                             -> public/screens/pdf-<n>.png
Part files are relative to the repo root; PAGES is optional.
"""

import importlib.util
import pathlib
import sys

sys.path.append(str(pathlib.Path(__file__).resolve().parents[2] / "scripts"))
import queued

queued.again()

from nurb import builder, instructions

video = pathlib.Path(__file__).resolve().parent.parent
repo = video.parent
spec = importlib.util.spec_from_file_location("models", video / "releases" / sys.argv[1] / "models.py")
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)

glb = video / "public" / "glb"
screens = video / "public" / "screens"
glb.mkdir(parents=True, exist_ok=True)
screens.mkdir(parents=True, exist_ok=True)

for name, path, overrides in release.MODELS:
    shape, _, ms = builder.build(repo / path, overrides)
    # Finer than the app's 0.1: a gear tooth fills a third of a 1080p frame.
    (glb / f"{name}.glb").write_bytes(builder.to_glb(shape, tolerance=0.03))
    box = shape.bounding_box()
    print(f"{name}: {ms:.0f}ms, {box.min.X:.0f}..{box.max.X:.0f} x {box.min.Y:.0f}..{box.max.Y:.0f} x {box.min.Z:.0f}..{box.max.Z:.0f} mm", flush=True)

if getattr(release, "PAGES", None):
    path, title = release.PAGES
    shape, _, _ = builder.build(repo / path)
    pages = instructions.assembly_pages(builder.to_glb(shape), title, lambda part: part.replace("_", " ").capitalize())
    for n, image in enumerate(pages, 1):
        image.save(screens / f"pdf-{n}.png")
    print(f"pages: {len(pages)} written as pdf-1..{len(pages)}.png", flush=True)
