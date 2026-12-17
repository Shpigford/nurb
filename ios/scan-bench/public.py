"""Small subsets of NAVI and YCB, cached outside source control."""
import io
import json
import shutil
import subprocess
import tarfile

import numpy as np
import trimesh
from PIL import Image
from scipy.spatial.transform import Rotation


def download(url, target, *options):
    if not target.exists():
        temp = target.with_suffix(".part")
        subprocess.run(["curl", "-fsSL", "--retry", "2", *options, url, "-o", temp], check=True)
        temp.replace(target)


def navi(root, frame):
    # The first object in v1.0. Only read as far as its scan.
    base = root/"navi"
    base.mkdir(exist_ok=True, parents=True)
    view = base/"multiview-08-pixel_4xl"
    mesh = base/"3d_scan/schleich_african_black_rhino.obj"
    if not mesh.exists():
        archive = root/"rhino.prefix"
        download("https://storage.googleapis.com/gresearch/navi-dataset/navi_v1.0.tar.gz",
                 archive, "--range", "0-899999999", "--max-filesize", "900000000")
        with tarfile.open(archive, "r|gz") as data:
            for item in data:
                if not item.isfile() or not item.name.startswith("navi_v1.0/schleich_african_black_rhino/"):
                    continue
                relative = item.name.split("/", 2)[2]
                if not relative.startswith((view.name + "/", "3d_scan/")) or ".." in relative:
                    continue
                path = base/relative
                path.parent.mkdir(exist_ok=True, parents=True)
                tmp = path.with_suffix(".part")
                with tmp.open("wb") as out:
                    shutil.copyfileobj(data.extractfile(item), out)
                tmp.replace(path)
                if path == mesh:
                    break
    with mesh.open() as obj:
        points = np.loadtxt(line[2:] for line in obj if line.startswith("v "))
    shots = []
    for a in json.loads((view/"annotations.json").read_text()):
        camera = a["camera"]
        r = Rotation.from_quat(camera["q"], scalar_first=True).as_matrix()
        h, w = a["image_size"]
        f = camera["focal_length"]
        k = np.array([[f, 0, w/2], [0, f, h/2], [0, 0, 1]])
        if a["filename"] != f"{len(shots):03}.jpg":
            raise ValueError("Unexpected NAVI frame order")
        shots.append(frame(view/"images"/a["filename"], r, -r.T @ camera["t"], k))
    assert len(shots) == 32
    # Negative control. A tightly bounded toy is still not a rectangular box.
    return "rhino", "public", "NAVI", shots, (points.max(0)+points.min(0))/2, np.ptp(points, 0), False, None


def matrix(path, key):
    text = subprocess.check_output(["h5dump", "-y", "-w", "0", "-m", "%.15g", "-d", key, path], text=True)
    values = np.fromstring(text.split("DATA {")[1].split("}")[0], sep=",")
    n = int(np.sqrt(values.size))
    return values.reshape(n, n)


def ycb(root, name, frame, *, replay=False):
    base = root/"ycb"/name
    base.mkdir(exist_ok=True, parents=True)
    angles = range(0, 360, 3 if replay else 30)
    cameras = ["N1", "N2", "N3"] if name == "025_mug" else ["NP1", "NP2", "NP3"]
    files = ["calibration.h5", *[f"poses/NP5_{a}_pose.h5" for a in angles],
             *[f"{cam}_{a}.jpg" for a in angles for cam in cameras]]
    held = range(15, 360, 30)
    if replay:
        files += [f"masks/{cameras[0]}_{a}_mask.pbm" for a in held]
    elif name.endswith("_can"):
        files += [f"poses/NP5_{a}_pose.h5" for a in held] + [f"masks/{cameras[0]}_{a}_mask.pbm" for a in held]
    url = f"https://ycb-benchmarks.s3.amazonaws.com/data/berkeley/{name}/{name}_berkeley_"
    if not all((base/path).exists() for path in files):
        archive = base.parent/f"{name}_rgbd.tgz"
        download(url+"rgbd.tgz", archive)
        wanted = {f"{name}/{path}" for path in files}
        with tarfile.open(archive, "r|gz") as data:
            for item in data:
                # The mug archive has extra directories before the object name.
                _, marker, relative = item.name.rpartition(name + "/")
                if not marker:
                    continue
                item.name = marker + relative
                if item.isfile() and item.name in wanted:
                    data.extract(item, base.parent, filter="data")
                    wanted.remove(item.name)
        if wanted:
            raise ValueError(f"Missing YCB files {wanted}")
    mesh = base.parent/f"{name}_meshes.tgz"
    download(url+"meshes.tgz", mesh)
    with tarfile.open(mesh) as data:
        source = data.extractfile(f"{name}/tsdf/nontextured.ply")
        model = trimesh.load(io.BytesIO(source.read()), file_type="ply")
        model.apply_scale(1000)
        points = model.vertices
        if replay:
            model.export(base/"scan.stl")

    # Turntable is Z up. Align the scan to its minimum-area footprint.
    align = np.eye(3)
    if name.endswith("_box") and not replay:
        align[:2, :2] = trimesh.bounds.oriented_bounds_2D(points[:, :2])[0][:2, :2]
    points = points @ align.T
    centre = (points.max(0) + points.min(0)) / 2
    size = np.ptp(points, 0)
    calibration = base/"calibration.h5"
    transforms = {c: matrix(calibration, f"H_{c}_from_NP5") for c in cameras}
    intrinsics = {c: matrix(calibration, f"{c}_rgb_K") for c in cameras}
    shots = []
    for angle in angles:
        table = matrix(base/f"poses/NP5_{angle}_pose.h5", "H_table_from_reference_camera")
        for c in cameras:
            pose = table @ np.linalg.inv(transforms[c])
            r = (align @ pose[:3, :3]).T
            eye = align @ pose[:3, 3] * 1000
            shots.append(frame(base/f"{c}_{angle}.jpg", r, eye, intrinsics[c]))
    return name, "public", "YCB", shots, centre, size, name.endswith("_can"), None


def captures(root, frame):
    yield navi(root, frame)
    for name in ["002_master_chef_can", "003_cracker_box", "004_sugar_box", "005_tomato_soup_can"]:
        yield ycb(root, name, frame)


def visible_width(base, angle, row, xs):
    # The can photos have a plain backdrop. Start outside the mask, then
    # find the first change in colour from the background on each side.
    with Image.open(base/f"NP1_{angle}.jpg") as image:
        band = np.asarray(image.crop((xs.min()-40, row-15, xs.max()+41, row+16)), float)

    def border(pixels):
        ref = np.median(pixels[:, :12], axis=1, keepdims=True)
        change = np.linalg.norm(pixels - ref, axis=2) > 35
        assert change.any(axis=1).all()
        return np.median(change.argmax(axis=1))

    return band.shape[1] - border(band) - border(band[:, ::-1])


def width_errors(root, name, centre, diameter, *, rgb=False):
    """Compare projected body width to a separate set of side-view masks, in pixels."""
    base = root/"ycb"/name
    calibration = base/"calibration.h5"
    k = matrix(calibration, "NP1_rgb_K")
    transform = matrix(calibration, "H_NP1_from_NP5")
    errors = []
    for angle in range(15, 360, 30):
        mask = np.asarray(Image.open(base/f"masks/NP1_{angle}_mask.pbm"))
        ys = np.where(~mask)[0]
        row = (ys.min() + ys.max()) // 2
        xs = np.where(~mask[row])[0]
        measured = visible_width(base, angle, row, xs) if rgb else xs.max() - xs.min() + 1
        table = matrix(base/f"poses/NP5_{angle}_pose.h5", "H_table_from_reference_camera")
        pose = table @ np.linalg.inv(transform)
        delta = pose[:2, 3]*1000 - centre[:2]
        u = delta / np.linalg.norm(delta)
        cosine = diameter / (2*np.linalg.norm(delta))
        # Intersect the projected vertical tangents with the same image row.
        endpoints = []
        for sign in [-1, 1]:
            normal = u*cosine + sign*np.array([-u[1], u[0]])*np.sqrt(1-cosine**2)
            point = centre + np.r_[normal * diameter/2, 0]
            project = k @ pose[:3, :3].T
            line = np.cross(project @ (point - pose[:3, 3]*1000), project[:, 2])
            endpoints.append(-(line[1]*row + line[2]) / line[0])
        errors.append(float(abs(abs(endpoints[1]-endpoints[0]) - measured)))
    return errors
