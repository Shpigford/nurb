"""Compare the phone's body estimate with a separate YCB reconstruction."""
import io
import json
import subprocess
import tarfile

import numpy as np
import trimesh

from public import download, width_errors, ycb


def reference(base, name):
    archive = base/f"{name}_google_16k.tgz"
    download("https://ycb-benchmarks.s3.amazonaws.com/data/google/" + archive.name, archive)
    with tarfile.open(archive) as data:
        source = data.extractfile(f"{name}/google_16k/nontextured.ply")
        mesh = trimesh.load(io.BytesIO(source.read()), file_type="ply")
    mesh.apply_scale(1000)
    lines = trimesh.intersections.mesh_plane(mesh, [0, 0, 1], mesh.bounds.mean(axis=0))
    # Use the narrower directions to reduce the effect of a handle.
    angles = np.deg2rad(np.arange(180))
    widths = np.ptp(lines.reshape(-1, 3)[:, :2] @ [np.cos(angles), np.sin(angles)], axis=0)
    return float(np.percentile(widths, 25)), float(mesh.extents[2])


def check_outlines(root, name, centre, group):
    # Offset 15 degrees supplies the held-out images. Compare the average
    # prediction from the other nine offsets to both masks and raw pixels.
    for key in ("span", "section", "diameter"):
        width = np.mean([r[key] for r in group if r["start"] != 15])
        mask, rgb = [np.mean(width_errors(root/"data", name, centre, width, rgb=flag))
                     for flag in (False, True)]
        print(name, key, f"mask {mask:.2f} px, image {rgb:.2f} px")


def run(root, frame):
    objects = ["002_master_chef_can", "005_tomato_soup_can", "025_mug", "007_tuna_fish_can"]
    controls = ["010_potted_meat_can", "003_cracker_box", "004_sugar_box", "008_pudding_box", "009_gelatin_box"]
    rows = []
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        for name in objects + ["001_chips_can"] + controls:
            _, _, _, photos, centre, size, _, _ = ycb(root/"data", name, frame, replay=True)
            base = root/"data"/"ycb"
            target, height = reference(base, name) if name in objects else (None, None)
            group = []
            for start in range(1 if name in controls else 10):
                shots = [shot for i, shot in enumerate(photos) if i//3 % 10 == start]
                trial = dict(frames=shots, centre=list(centre), size=list(size),
                             mesh=str(base/name/"scan.stl"), cylinder=True,
                             reference=["", "", str(height)] if height else None)
                print(json.dumps(trial), file=process.stdin, flush=True)
                row = json.loads(process.stdout.readline())
                row.update(object=name, start=start*3, reference=target, referenceHeight=height, span=min(row["raw"][:2]))
                group.append(row)
                assert name not in controls or row["diameter"] is None
            if name.startswith(("001_", "002_", "005_")):
                check_outlines(root, name, centre, group)
            if height:
                report_heights(name, group)
            rows.extend(group)
            estimates = [r["diameter"] for r in group if r["diameter"] is not None]
            print(name, "reference", target, "span", row["span"], "section", row["section"],
                  "estimate", np.mean(estimates) if estimates else None, "accepted", len(estimates), flush=True)
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/"round.json").write_text(json.dumps(rows, indent=2, allow_nan=False))
    for accepted in (True, False):
        group = [r for r in rows if r["reference"] and (not accepted or r["diameter"])]
        for key in ("span", "section", "diameter"):
            mae = np.mean([abs((r[key] or r["span"]) - r["reference"]) for r in group])
            print("accepted" if accepted else "all", key, f"{mae:.2f} mm")


def report_heights(label, rows):
    def mae(field, reference, fallback):
        return np.mean([abs((r[field] or r[fallback]) - r[reference]) for r in rows])

    for r in rows:
        r["scanHeight"] = r["raw"][2]
    print(label, f'{sum(bool(r["height"]) for r in rows)}/{len(rows)} heights, '
          f'{sum(bool(r["diameterScale"]) for r in rows)} adjusted, '
          f'height MAE {mae("scanHeight", "referenceHeight", "scanHeight"):.3f} to '
          f'{mae("height", "referenceHeight", "scanHeight"):.3f} mm, '
          f'diameter MAE {mae("diameter", "reference", "span"):.3f} to '
          f'{mae("adjustedDiameter", "reference", "span"):.3f} mm', flush=True)


def height_test(root, render):
    # Lose up to 9% of the base, independently of global scale and local
    # width error. The operator's reading on new cases has up to 0.5 mm error.
    rows = []
    with subprocess.Popen([root/"replay"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as process:
        for split, seed, count in [("new", 183123, 48), ("dev", 6652027, 36)]:
            rng = np.random.default_rng(seed)
            for i in range(count):
                d = rng.uniform(42, 125)
                h = rng.uniform(.7, 2.7)*d
                ratio = 1 + rng.choice([-1, 1])*rng.uniform(.015, .04) if i % 2 else 1
                photos = render(root, np.array([d, d, h]), True, (7750 if split == "dev" else seed)+i, "mixed")
                for photo in photos:
                    photo["position"] = (np.array(photo["position"])*ratio).tolist()
                width = d*ratio + rng.uniform(-2, 3)
                loss = rng.uniform(0, .09)*h
                z = h*ratio - loss
                centre = [.3, -.2, loss/2]
                mesh = trimesh.creation.cylinder(radius=width/2, height=z, sections=96)
                mesh.apply_translation(centre)
                mesh.export(root/"sample.stl")
                measured = h + (rng.uniform(-.5, .5) if split == "new" else 0)
                trial = dict(frames=photos, mesh=str(root/"sample.stl"), centre=centre, size=[width, width, z],
                             cylinder=True, reference=["", "", str(measured)])
                print(json.dumps(trial), file=process.stdin, flush=True)
                row = json.loads(process.stdout.readline())
                row.update(split=split, ratio=ratio, span=width, reference=d, referenceHeight=h, measured=measured)
                rows.append(row)
            group = rows[-count:]
            report_heights(split+" no drift", group[::2])
            report_heights(split+" drift", group[1::2])
            report_heights(split+" all", group)
        process.stdin.close()
        if process.wait():
            raise SystemExit("Swift replay failed")
    (root/"height.json").write_text(json.dumps(rows, indent=2, allow_nan=False))
