"""Full phone estimator replay. No camera used to score a silhouette enters a fit."""
import itertools
import json
import subprocess

import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation

from public import ycb


def mask_errors(base, held, result, field):
    # Compare horizontal spans halfway up the annotated silhouette. Keep
    # placement identical so only the change in dimensions is evaluated.
    signs = np.array(list(itertools.product([-1, 1], repeat=3)))
    corners = signs * np.array(result[field])/2 + result["centre"]
    corners = Rotation.from_euler("z", -result["yaw"]).apply(corners)
    y_up = np.column_stack([corners[:, 0], corners[:, 2], -corners[:, 1]])
    errors = []
    for shot in held:
        mask = np.asarray(Image.open(base/"masks"/(shot["file"].split("/")[-1][:-4]+"_mask.pbm")))
        ys = np.where(~mask)[0]
        row = (ys.min() + ys.max()) // 2
        observed = np.ptp(np.where(~mask[row])[0]) + 1
        camera = Rotation.from_quat(shot["rotation"]).inv()
        local = camera.apply(y_up - np.array(shot["position"]) * 1000)
        p = (local * [1, -1, -1]) @ shot["k"]
        xy = p[:, :2] / p[:, 2:]
        hits = []
        for i, a in enumerate(xy):
            for bit in (1, 2, 4):
                b = xy[i ^ bit]
                if a[1] <= row < b[1]:
                    hits.append(a[0] + (row - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
        errors.append(float(abs(np.ptp(hits) - observed)))
    return errors


def run(root, frame):
    rows = []
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        for name in ["003_cracker_box", "004_sugar_box", "008_pudding_box", "009_gelatin_box"]:
            _, _, _, photos, centre, size, _, _ = ycb(root/"data", name, frame, replay=True)
            base = root/"data"/"ycb"/name
            # 3 cameras per turntable position, 3 degrees per position.
            held = photos[15::30]
            for start in range(10):
                if start == 5:
                    continue
                shots = [shot for i, shot in enumerate(photos) if i//3 % 10 == start]
                assert len(held) == 12 and len(shots) == 36 and not any(h in shots for h in held)
                trial = dict(frames=shots, centre=list(centre), size=list(size),
                             mesh=str(base/"scan.stl"), cylinder=False)
                print(json.dumps(trial), file=process.stdin, flush=True)
                row = json.loads(process.stdout.readline())
                row.update(object=name, start=start*3, split="new" if start%2 else "dev")
                for key in ("raw", "estimate"):
                    row[key+"_px"] = mask_errors(base, held, row, key)
                rows.append(row)
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/"boxes.json").write_text(json.dumps(rows, indent=2))
    for split in ("dev", "new"):
        subset = [r for r in rows if r["split"] == split]
        for name in sorted({r["object"] for r in rows}) + ["overall"]:
            group = [r for r in subset if name in ("overall", r["object"])]
            def mae(key):
                return np.mean([r[key+"_px"] for r in group])
            print(split, name, f'{sum(r["used"] for r in group)}/{len(group)} photo fits, '
                  f'{mae("raw"):.2f} px mesh, {mae("estimate"):.2f} px estimate')
