"""Replay real photos and reconstructed meshes. Reference spans only enter scoring."""
import io
import json
import subprocess
import zipfile

import numpy as np
import trimesh

from public import download, ycb


def industrial(root, frame):
    host = "https://huggingface.co/datasets/bop-benchmark/tless/resolve/main/"
    models = root/"tless_models.zip"
    images = root/"tless_train_primesense.zip"
    for path in [models, images]:
        download(host+path.name, path)
    with zipfile.ZipFile(models) as shapes, zipfile.ZipFile(images) as photos:
        for obj in range(1, 31):
            name = f"{obj:06d}"
            source = shapes.read(f"models_reconst/obj_{name}.ply")
            mesh = trimesh.load(io.BytesIO(source), file_type="ply")
            stl = root/f"part-{name}.stl"
            mesh.export(stl)
            folder = f"train_primesense/{name}/"
            cameras = json.loads(photos.read(folder+"scene_camera.json"))
            poses = json.loads(photos.read(folder+"scene_gt.json"))
            # Reserve the odd elevation rings for a disjoint second replay.
            for offset in range(12):
                shots = []
                for angle in range(0, 72, 6):
                    for elevation in range(offset // 6, 18, 2):
                        index = str(elevation*72 + angle + offset % 6)
                        if index not in poses:
                            continue
                        pose = poses[index][0]
                        r = np.reshape(pose["cam_R_m2c"], (3, 3))
                        k = np.reshape(cameras[index]["cam_K"], (3, 3))
                        path = root/f"view-{index}.png"
                        path.write_bytes(photos.read(folder+f"rgb/{int(index):06d}.png"))
                        shots.append(frame(path, r, -r.T @ pose["cam_t_m2c"], k))
                yield name, offset, stl, shots


def clutter(root, frame):
    # Only one instance per object ID, so poses can't switch between copies.
    archive = root/"tless_test_primesense_bop19.zip"
    download("https://huggingface.co/datasets/bop-benchmark/tless/resolve/main/"+archive.name, archive)
    with zipfile.ZipFile(archive) as photos:
        for path in sorted(p for p in photos.namelist() if p.endswith("/scene_gt.json")):
            folder = path.rsplit("/", 1)[0]
            poses = json.loads(photos.read(path))
            cameras = json.loads(photos.read(folder+"/scene_camera.json"))
            groups = {}
            for index, objects in poses.items():
                image = root/f"scene-{index}.png"
                image.write_bytes(photos.read(folder+f"/rgb/{int(index):06d}.png"))
                ids = [pose["obj_id"] for pose in objects]
                k = np.reshape(cameras[index]["cam_K"], (3, 3))
                for obj, pose in zip(ids, objects):
                    if ids.count(obj) != 1:
                        continue
                    r = np.reshape(pose["cam_R_m2c"], (3, 3))
                    groups.setdefault(obj, []).append(frame(image, r, -r.T @ pose["cam_t_m2c"], k))
            for obj, shots in groups.items():
                if len(shots) >= 12:
                    yield f"scene-{obj}", int(folder.split("/")[-1]), root/f"part-{obj:06d}.stl", shots


def run(root, frame):
    base = root/"data"/"spacing"
    base.mkdir(parents=True, exist_ok=True)
    rows = []
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        def check(name, offset, stl, shots):
            trial = dict(mesh=str(stl), frames=shots, size=[1]*3, centre=[0]*3, cylinder=False)
            print(json.dumps(trial), file=process.stdin, flush=True)
            result = json.loads(process.stdout.readline())
            rows.append(dict(name=name, offset=offset, tip=result["tip"], spans=result["spacing"],
                             diameter=result["markDiameter"], grid=result["grid"],
                             placement=result["placement"], size=result["raw"],
                             centre=result["centre"], yaw=result["yaw"]))
            if result["spacing"]:
                print(name, offset, np.round(result["spacing"], 2), flush=True)

        for case in industrial(base, frame):
            check(*case)
        for case in clutter(base, frame):
            check(*case)
        name = "071_nine_hole_peg_test"
        _, _, _, photos, *_ = ycb(root/"data", name, frame, replay=True)
        for offset in range(10):
            shots = [s for i, s in enumerate(photos) if i//3 % 10 == offset]
            check(name, offset, root/"data"/"ycb"/name/"scan.stl", shots)
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/"spacing.json").write_text(json.dumps(rows, indent=2, allow_nan=False))
    report(rows)
    tip_report(rows, base/"tless_models.zip")


# Distances between CAD recess centroids in mm. Never sent to the estimator.
PAIRS = {
    12: 42.09, 13: 20.05, 15: 23.60, 17: 69.50, 18: 58.01, 19: 50.60,
    20: 68.12, 24: 19.00, 25: 83.70, 26: 83.70, 30: 59.40,
}


# Equivalent circle diameters of the corresponding CAD or laser scan recesses.
DIAMETERS = {
    12: 8.98, 13: 4.54, 15: 7.48, 17: 5.57, 18: 4.32, 19: 5.68, 20: 5.67,
    21: 4.29, 24: 5.47, 25: 5.99, 26: 5.99, 29: 7.98, 30: 3.16, 71: 6.42,
}


# T-LESS CAD centers in the common, unrotated model frame. Side marks
# on 19/20 are near Y=0. For Z faces only XY affects the comparison.
CENTERS = {
    12: ("-Z", [(15.98, -14.97), (-15, 13.53)]),
    13: ("-Z", [(0, -10.03), (0, 10.01)]),
    15: ("-Z", [(-11.79, 0), (11.81, 0)]),
    17: ("-Z", [(16.74, -30.45), (-16.74, 30.45)]),
    18: ("-Z", [(24.16, -16.16), (-26.07, 12.84)]),
    19: ("Y", [(-25.3, 0), (25.3, 0)]),
    20: ("Y", [(-34.05, 0), (34.05, 0)]),
    21: ("Z", [(x, y) for x in (-20, 20) for y in (1.69, 34.29)]),
    22: ("Z", [(x, y) for x in (-19.9, 19.9) for y in (2.09, 33.89)]),
    24: ("-Z", [(-9.5, 0), (9.5, 0)]),
    25: ("-Z", [(27.33, -24.42), (-40.67, 24.38)]),
    29: ("Z", [(x, y) for x in (-46.59, 46.59) for y in (-29.09, 29.09)]),
    30: ("-Z", [(-21.1, -21.1), (21.1, 21.1)]),
}
CENTERS[26] = CENTERS[25]


def position_errors(row):
    from scipy.optimize import linear_sum_assignment

    obj = int(row["name"].split("-")[-1])
    face, target = CENTERS[obj]
    layout = row["placement"]
    if layout["face"] != face or len(layout["offsets"]) != len(target):
        raise ValueError(f"Check reference for {row['name']} group {row['offset']}")
    axis = "XYZ".index(face[-1])
    c, s = np.cos(row["yaw"]), np.sin(row["yaw"])
    rotation = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
    xyz = np.insert(np.asarray(target), axis, 0, axis=1)
    reference = np.delete(xyz @ rotation - row["centre"], axis, axis=1)
    predicted = layout["offsets"] - np.delete(row["size"], axis) / 2

    def error(points):
        distances = np.linalg.norm(points[:, None] - reference, axis=2)
        return distances[linear_sum_assignment(distances)].mean()

    return error(predicted - predicted.mean(axis=0)), error(predicted)


def report(rows):
    industrial = [r for r in rows if r["name"].isdigit()]
    for label, group in [
        ("first sweep", [r for r in industrial if r["offset"] == 0]),
        ("even rings", [r for r in industrial if r["offset"] < 6]),
        ("odd rings", [r for r in industrial if r["offset"] >= 6]),
    ]:
        pairs = [r for r in group if len(r["spans"] or []) == 1]
        rectangles = sum(len(r["spans"] or []) == 2 for r in group)
        print(f"{label}, {len(group)} groups, {rectangles} rectangles and {len(pairs)} pairs")
        errors = []
        for row in pairs:
            reference = PAIRS.get(int(row["name"]))
            if reference is None:
                print("Unscored pair", row)
            else:
                errors.append(abs(row["spans"][0] - reference))
        if errors:
            print(f"{len(errors)} scored pairs, MAE {np.mean(errors):.3f}, max {max(errors):.3f} mm")

    # Opposite sides averaged on independent meshes. See README for extraction.
    for name, reference in [("000021", [40, 32.6]), ("071_nine_hole_peg_test", [65.49, 65.41])]:
        group = [r for r in rows if r["name"] == name and 4 <= r["offset"] < (6 if name.isdigit() else 10)]
        fits = [r["spans"] for r in group if r["spans"] and len(r["spans"]) == 2]
        if fits:
            errors = abs(np.asarray(fits) - reference)
            print(name, f"{len(fits)}/{len(group)} estimates, MAE {errors.mean():.3f}, max {errors.max():.3f} mm")
        else:
            print(name, "no estimates")

    for label, group in [
        ("isolated", industrial),
        ("clutter", [r for r in rows if r["name"].startswith("scene-")]),
        ("pegboard", [r for r in rows if r["name"].startswith("071_")]),
    ]:
        fits = [r for r in group if r["diameter"] is not None]
        errors = []
        for row in fits:
            obj = int(row["name"].split("-")[-1].split("_")[0])
            if obj in DIAMETERS:
                errors.append(abs(row["diameter"] - DIAMETERS[obj]))
        print(label, f"{len(fits)}/{len(group)} visible diameters, {len(errors)} scored")
        if errors:
            print(f"MAE {np.mean(errors):.3f}, max {max(errors):.3f} mm")

    boards = [r for r in rows if r["name"] == "071_nine_hole_peg_test"]
    grids = [r["grid"] for r in boards if r["grid"]]
    correct = [g for g in grids if g["columns"] == g["rows"] == 3]
    print(f"{len(correct)}/{len(boards)} complete pegboards, {len(grids)-len(correct)} wrong counts")
    if correct:
        # Mean adjacent-center distances in the separate Google laser mesh.
        pitch = [sorted([g["across"], g["down"]]) for g in correct]
        errors = abs(np.asarray(pitch) - [32.66, 32.74])
        print(f"Pitch MAE {errors.mean():.3f}, max {errors.max():.3f} mm")
    print("Other grid detections", [(r["name"], r["offset"]) for r in rows if r["grid"] and r not in boards])

    placed = [r for r in rows if r["placement"] and r not in boards]
    by_part = {}
    for row in placed:
        obj = int(row["name"].split("-")[-1])
        if obj in CENTERS:
            by_part.setdefault(obj, []).append(position_errors(row))
    errors = [pair for group in by_part.values() for pair in group]
    print(f"{len(placed)} industrial placements, {len(errors)} compared with CAD")
    if errors:
        centered, measured = np.array(errors).T
        print(f"Mean center error per group: centered {centered.mean():.3f}, placed {measured.mean():.3f} mm")
        per_part = np.array([np.mean(group, axis=0) for group in by_part.values()])
        print(f"Mean over {len(per_part)} parts: centered {per_part[:, 0].mean():.3f}, placed {per_part[:, 1].mean():.3f} mm")
        print(f"Improved in {(measured < centered).sum()} of {len(errors)} groups")


def tip_report(rows, archive):
    # Score each end separately. A fat opposite edge can conceal a missing tip
    # in a comparison of overall widths. CAD only enters after Swift exits.
    with zipfile.ZipFile(archive) as models:
        vertices = {}
        for obj in range(1, 31):
            source = models.read(f"models_cad/obj_{obj:06d}.ply")
            vertices[obj] = trimesh.load(io.BytesIO(source), file_type="ply").vertices

    for label, group in [
        ("isolated", [r for r in rows if r["name"].isdigit()]),
        ("clutter", [r for r in rows if r["name"].startswith("scene-")]),
    ]:
        errors, missed, wrong, controls = [], [], [], 0
        for row in group:
            obj = int(row["name"].split("-")[-1])
            c, s = np.cos(row["yaw"]), np.sin(row["yaw"])
            cad = vertices[obj] @ [[c, s, 0], [-s, c, 0], [0, 0, 1]] - row["centre"]
            half = np.asarray(row["size"]) / 2
            gaps = np.concatenate([-cad.min(axis=0) - half, cad.max(axis=0) - half])
            i = gaps.argmax()
            face = "-+"[i // 3] + "XYZ"[i % 3]
            tip = row["tip"]
            if tip and (gaps[i] <= 5 or tip["face"] != face):
                wrong.append((obj, row["offset"], tip))
            if gaps[i] <= 5:
                controls += 1
            elif tip and tip["face"] == face:
                errors.append((gaps[i], abs(tip["extra"] - gaps[i])))
            else:
                missed.append(gaps[i])
        print(label, f"{len(errors)} matched, {len(missed)} missed, {controls} controls, wrong alerts", wrong)
        if errors:
            original, residual = np.array(errors).T
            print(f"Matched end MAE {original.mean():.2f} to {residual.mean():.2f} mm, worst {residual.max():.2f} mm")
            print(f"Including misses {np.mean([*original, *missed]):.2f} to {np.mean([*residual, *missed]):.2f} mm")
    print("Pegboard alerts", sum(bool(r["tip"]) for r in rows if r["name"].startswith("071_")))
