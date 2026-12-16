"""Write anonymous input for build.mjs from the same scene as a study preview."""

from pathlib import Path

import numpy as np


def write_view(path: Path, mesh, view, span, pad: float) -> None:
    """Keep the common WebP camera and scale, including any blue reference items."""
    right, front, up = view
    yaw = np.arctan2(right, -front)
    pitch = np.arctan2(up, np.hypot(right, front))
    pixels = min(840 / span[0], 730 / span[1]) * (1 - 2 * pad)
    points = (mesh.vertices - mesh.bounds.mean(axis=0)) * pixels
    reference = mesh.metadata["paint"][:, 0] != 242
    with path.open("wb") as stream:
        np.array([yaw, pitch], dtype="<f4").tofile(stream)
        np.array([len(points), 3 * np.count_nonzero(~reference)], dtype="<u4").tofile(stream)
        np.asarray(points, dtype="<f4").tofile(stream)
        for group in (~reference, reference):
            np.asarray(mesh.faces[group], dtype="<u4").tofile(stream)
