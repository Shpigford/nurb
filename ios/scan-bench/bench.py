"""Replay deterministic CAD trials and public photos against the phone's Swift code."""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation

# Camera coordinates (right, down, forward) to Object Capture (right, up, back).
Y_UP = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])


def frame(path, rotation, eye, k):
    pose = Y_UP @ rotation.T @ np.diag([1, -1, -1])
    return dict(file=str(path), rotation=Rotation.from_matrix(pose).as_quat().tolist(),
                position=(Y_UP @ eye / 1000).tolist(), k=k.T.tolist())


def render(folder, size, cylinder, seed, condition):
    from nurb import Box, Cylinder

    solid = Cylinder(size[0]/2, size[2]) if cylinder else Box(*size)
    vertices, _ = solid.tessellate(0.01)
    points = np.array([tuple(p) for p in vertices])
    rng = np.random.default_rng(seed)
    k = np.array([[950, 0, 480], [0, 950, 360], [0, 0, 1]])
    frames = []
    for i in range(36):
        angle = np.deg2rad(10*i + rng.uniform(-4, 4))
        direction = np.array([np.cos(angle), np.sin(angle), rng.uniform(.12, .92)])
        eye = direction / np.linalg.norm(direction) * np.linalg.norm(size) * rng.uniform(1.8, 2.6)
        forward = -eye / np.linalg.norm(eye)
        right = np.array([-np.sin(angle), np.cos(angle), 0])
        rotation = np.array([right, np.cross(forward, right), forward])
        projection = (points-eye) @ rotation.T @ k.T
        xy = projection[:, :2] / projection[:, 2:]
        # Supersample the true perspective silhouette, including the circular caps.
        image = Image.new("L", (1920, 1440), 207)
        draw = ImageDraw.Draw(image)
        polygon = xy[ConvexHull(xy).vertices] * 2
        draw.polygon([tuple(p) for p in polygon], fill=61)
        bad = rng.random() < .30
        if condition == "mixed" and bad:
            # Foreground clutter or almost no contrast.
            if i % 2:
                draw.rectangle((0, 0, 960, 1440), fill=157)
            else:
                image = image.point(lambda x: 200 + x * .015)
        image = image.resize((960, 720), Image.Resampling.LANCZOS)
        image = image.filter(ImageFilter.GaussianBlur(1 if not bad else 2.5))
        path = folder / f"{i}.jpg"
        image.save(path, quality=90)
        jitter = rng.normal(size=3)
        if condition == "mixed":
            eye += jitter * 0.35
        if condition == "scale":
            eye *= 1.03
        frames.append(frame(path, rotation, eye, k))
    return frames


def synthetic(folder, dev=False):
    # First two sizes per family for development. The rest are held out.
    boxes = [(95, 60, 32), (52, 68, 126), (110, 48, 80), (37, 88, 174),
             (81, 81, 81), (144, 65, 24)]
    cans = [(65, 104), (100, 132), (48, 91), (83, 58), (74, 190), (115, 80)]
    for cylinder, sizes in [(False, boxes), (True, [(d, d, h) for d, h in cans])]:
        for index, dims in enumerate(sizes[:2] if dev else sizes):
            name = ("can" if cylinder else "box") + str(index)
            split = "dev" if index < 2 else "held"
            size = np.array(dims, dtype=float)
            for condition, repeat in [("clean", 0), ("mixed", 0), ("mixed", 1), ("mixed", 2), ("scale", 0)]:
                seed = 1200 + 10*index + int(cylinder) + repeat*100
                shots = render(folder, size, cylinder, seed, condition)
                error = np.array([2, 2 if cylinder else -1.5, 1]) * (-1)**index
                start = size * 1.03 if condition == "scale" else size + error
                yield f"{name}-{seed}", split, condition, shots, [.4, -.6, .2], start, cylinder, size


def replay(process, frames, size, centre, cylinder, reference=None):
    trial = dict(frames=frames, centre=list(centre), size=list(size), cylinder=cylinder, reference=reference)
    print(json.dumps(trial, allow_nan=False), file=process.stdin, flush=True)
    outputs = json.loads(process.stdout.readline())
    assert len(outputs) == 2
    for result in outputs:
        assert len(set(result["indices"])) == 12
        values = result["estimate"]
        assert values is None or (len(values) == (1 if cylinder else 3) and np.isfinite(values).all())
    return outputs


def controls(process, shots, size, centre, folder):
    """A diameter needs two visible sides and independent viewing directions."""
    blank = folder/"blank.jpg"
    Image.new("L", (960, 720), 127).save(blank)
    empty = [dict(s, file=str(blank)) for s in shots]
    # Same sharp image repeated with tiny position changes and no angular baseline.
    narrow = [dict(shots[0], position=(np.array(shots[0]["position"]) + [i*1e-6, 0, 0]).tolist())
              for i in range(12)]
    for frames in (empty, narrow):
        assert all(r["estimate"] is None for r in replay(process, frames, size, centre, True))


def compare(process, trials, root):
    for name, split, condition, shots, centre, start, cylinder, truth in trials:
        standard, ranked = replay(process, shots, start, centre, cylinder)
        if name == "can0-1201" and condition == "clean":
            assert abs(ranked["estimate"][0] - truth[0]) < .5
            controls(process, shots, start, centre, root)
        # Keep the pre-diameter baseline for the selection experiment.
        raw = [np.mean(start[:2])] if cylinder else list(start)
        for method, result in [("current", {} if cylinder else standard),
                               ("fit", standard), ("rank+fit", ranked)]:
            estimate = result.get("estimate")
            values = estimate or raw
            error = None if truth is None else abs(np.array(values) - truth[:len(values)]).tolist()
            pixels = None
            if condition == "YCB" and cylinder:
                from public import width_errors
                pixels = width_errors(root/"data", name, centre, values[0])
            yield dict(name=name, split=split, condition=condition, method=method,
                       kind="can" if cylinder else "box", input=raw, estimate=estimate,
                       error=error, mask_error_px=pixels, indices=result.get("indices", standard["indices"]))


def report(rows):
    groups = {}
    for row in rows:
        if row["split"] == "public":
            if row["method"] != "fit" or row["kind"] == "can":
                print(row["name"], row["method"], "start", np.round(row["input"], 2),
                      "estimate", np.round(row["estimate"], 2) if row["estimate"] else "abstained",
                      f"width MAE {np.mean(row['mask_error_px']):.2f} px" if row["mask_error_px"] else "")
            continue
        key = tuple(row[k] for k in ("split", "condition", "kind", "method"))
        groups.setdefault(key, []).append(row)
    if not groups:
        return
    print("split condition shape method | estimates | MAE | max | dimensions within 0.5 mm")
    for key, group in sorted(groups.items()):
        if key[2:] == ("box", "fit"):
            continue
        errors = np.concatenate([r["error"] for r in group])
        n = sum(r["estimate"] is not None for r in group)
        print(*key, f"{n}/{len(group)} {errors.mean():.3f} {errors.max():.3f} {(errors <= .5).sum()}/{len(errors)}")


def scale_test(root):
    # Fixed before fitting. Only the longest true dimension is available to
    # ScanCheck. The two remaining dimensions are used exclusively for scoring.
    rng = np.random.default_rng(876542)
    rows = []
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        for i in range(25):
            size = rng.uniform([35, 35, 30], [185, 115, 170])
            centre = rng.uniform(-1, 1, 3)
            frames = render(root, size, False, 31523+i, "mixed")
            ratio = rng.uniform(.96, 1.04) if i % 2 else 1
            for shot in frames:
                shot["position"] = (np.array(shot["position"]) * ratio).tolist()
            start = size*ratio + rng.uniform(-3, 4, 3)
            axis = int(size.argmax())
            reference = ["", "", ""]
            reference[axis] = str(size[axis])
            current, _ = replay(process, frames, start, centre, False, reference)
            row = dict(seed=31523+i, ratio=ratio, axis=axis, truth=size.tolist(), raw=start.tolist(),
                       photo=current["estimate"], adjusted=current["adjusted"])
            rows.append(row)
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/"scale.json").write_text(json.dumps(rows, indent=2))
    for label, group in [("no scale drift", rows[::2]), ("scale drift", rows[1::2]), ("all", rows)]:
        for method in ("raw", "photo", "adjusted"):
            error = np.concatenate([np.delete(abs(np.array(r[method] or r["raw"]) - r["truth"]), r["axis"])
                                    for r in group])
            print(label, method, f"MAE {error.mean():.3f} mm, max {error.max():.3f} mm, "
                  f"{(error <= .5).sum()}/{len(error)} within 0.5 mm")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--public", action="store_true")
    modes.add_argument("--scale", action="store_true")
    modes.add_argument("--spacing", action="store_true")
    modes.add_argument("--height", action="store_true")
    modes.add_argument("--round", action="store_true")
    modes.add_argument("--boxes", action="store_true")
    modes.add_argument("--dev", action="store_true")
    args = parser.parse_args()
    root = args.folder
    if args.scale:
        return scale_test(root)
    if args.spacing:
        from spacing import run
        return run(root, frame)
    if args.height:
        from round_bodies import height_test
        return height_test(root, render)
    if args.round:
        from round_bodies import run
        return run(root, frame)
    if args.boxes:
        from boxes import run
        return run(root, frame)
    if args.public:
        from public import captures
        trials = captures(root/"data", frame)
        label = "public"
    else:
        trials = synthetic(root, args.dev)
        label = "dev" if args.dev else "synthetic"
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        rows = list(compare(process, trials, root))
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/f"{label}.json").write_text(json.dumps(rows, indent=2, allow_nan=False))
    report(rows)


if __name__ == "__main__":
    main()
