"""The four steps of the first try in Assemble, for something that drives: on its stand, each wheel, its own code, and the floor.

Each has the whole thing from where somebody looks at it, and where on that picture the switch, the button, the USB socket and
the wheels are, for the page to point there. What the case hides gets no mark: pointing at a wall would say something wrong.
"""

import numpy as np

from . import moving, raster, robot_stand

UP = np.array([0.0, 0.0, 1.0])
ARC = 62  # degrees to each side of a wheel's top that its arrow goes
BEHIND = 190.0  # mm of the way it came, on the floor
SEVERAL, ONE = (720, 600), (1200, 900)  # what serve.py draws a picture of a step with several at, and with one


def drives(record):
    return "stand" in record and bool(record["programs"]) and robot_stand.wheels(record) is not None


def _signal(record, name):
    """The thing whose wire has this signal, like the button."""
    for join in record["joins"]:
        named = [pair for pair in join["pairs"] if join.get("signal") == name or join.get("signals", {}).get(pair[0][1]) == name]
        for a, b in named:
            return a[0] if a[0] not in record["programs"] else b[0]
    return None


def _batteries(record):
    """What the board runs from when no cable is in."""
    return next((called for called, device in record["devices"].items() if "batter" in device["name"].lower() and any(pin["does"] == "supply" for pin in device["pins"].values())), None)


def _switch(record):
    held = _batteries(record)
    return f"The switch is on the {'battery holder' if held and 'switch' in record['devices'][held]['name'].lower() else 'board'}."


def words(record):
    """What the steps say on paper and in a list, and what the page needs to know besides: `is` names the step."""
    button = _signal(record, "button")
    board = next(iter(record["programs"]))
    on_it = moving.press(record["devices"][board].get("runs"))
    where = f"Its button is the one marked {on_it} on the board." if button is None and on_it else ""
    plug = "Open this step in nurb on your computer: it goes through this with you."
    head = any(join.get("signal") == "head" or "head" in join.get("signals", {}).values() for join in record["joins"])
    said = {"switch": _switch(record), "button": where}
    return [
        {"text": "Put the robot on its stand.", "more": "Both wheels hang in the air. Turn each one by hand. It should touch nothing.", "first": {"is": "stand"}},
        {"text": "Try the wheels.", "more": f"A short test turns the left wheel, then the right one{', and then the head looks to both sides' if head else ''}. Use freshly charged batteries. You say which way they went, and nobody moves a wire for it.", "on_paper": plug, "first": {"is": "wheels", **said}},
        {"text": "Give it its own code.", "more": "It goes on with the batteries off. The first drive after that is slow and short.", "code": True, "on_paper": plug, "first": {"is": "code", **said}},
        {"text": "Let it drive.", "more": "Put it on the floor, never on a table, with plenty of room in front. Press its button. The first drive is a slow one, and it ends by itself after 20 seconds. The next press is for full speed. To stop it sooner, switch the batteries off.", "first": {"is": "drive", **said}},
    ]


def _seen(point, view, triangles, near):
    """Whether nothing stands between a point and the eye, `near` mm of itself aside."""
    a, ab, ac = triangles[:, 0], triangles[:, 1] - triangles[:, 0], triangles[:, 2] - triangles[:, 0]
    way = view / np.linalg.norm(view)
    p = np.cross(way, ac)
    det = (ab * p).sum(axis=1)
    fine = np.abs(det) > 1e-9
    a, ab, ac, p, det = a[fine], ab[fine], ac[fine], p[fine], det[fine]
    t = point - a
    u = (t * p).sum(axis=1) / det
    q = np.cross(t, ab)
    v = q @ way / det
    far = (ac * q).sum(axis=1) / det
    return not bool(((u >= 0) & (v >= 0) & (u + v <= 1) & (far > near)).any())


def _on_top(meshes, view, triangles):
    """A place on a thing that somebody sees from there, or None."""
    low, high = np.min([m.bounds[0] for _, m in meshes], axis=0), np.max([m.bounds[1] for _, m in meshes], axis=0)
    middle, half = (low + high) / 2, (high - low) / 2
    for out in (UP, *(np.eye(3)[i] * np.sign(view[i]) for i in (0, 1))):
        for shift in (0, 0.5, -0.5):
            side = np.where(out == 0, half * shift, 0)
            point = middle + out * half + side
            if _seen(point + out * 0.3, view, triangles, 0.5):
                return point
    return None


def pictures(step, standing, record, leaves):
    """This step with its pictures, and `marks` for each: {"width", "height", and what is where on it: "battery", "button", "usb" and
    "stand" as [x, y], "face" as three corners of a screen that looks ahead, "arrow" and "tracks" as the points of a line}. `standing` is the finished thing, `leaves` its pieces by place."""
    import trimesh

    from . import inside

    is_, stand = step["first"]["is"], record["stand"]
    angle = np.radians(stand["turn"])
    ahead, right = np.array([-np.sin(angle), np.cos(angle), 0.0]), np.array([np.cos(angle), np.sin(angle), 0.0])
    eye = {"right": ahead * 0.75 + right * 0.7 + UP * 0.6, "left": ahead * 0.75 - right * 0.7 + UP * 0.6}
    boxes = trimesh.boolean.union([  # one piece, or each box would get its own outline
        trimesh.creation.box(bounds=[box[:3], box[3:]]) for box in stand["boxes"]], engine="manifold")
    boxes.metadata["how"] = "bought"  # its outline is a shade of its own gray
    boxes.apply_transform(trimesh.transformations.rotation_matrix(angle, UP))
    standing = [m for m in standing if not m[1].metadata.get("lies")]  # the wires are inside, and it is closed
    whole = standing + [("color-C6CBD3-0", boxes)] if is_ != "drive" else standing
    shot = raster.Shot(whole)
    triangles = np.concatenate([np.asarray(m.triangles, dtype=float) for _, m in whole])
    meshes = {called: leaves[device["piece"]]["meshes"] for called, device in record["devices"].items() if device.get("piece") in leaves}
    board = next(iter(record["programs"]))


    def frame_of(called):
        """Where the face of a thing lies, or None when the design doesn't say."""
        if "front" not in record["devices"][called] or "face" not in record["devices"][called]:
            return None
        piece = inside.Piece(None, called, "bought")
        piece.parts = [(node, np.asarray(mesh.triangles, dtype=float)) for node, mesh in meshes[called]]
        frame = inside.Frame(called, record["devices"][called], piece)
        return frame if frame.face else None

    frames, looks = {}, None
    for called in meshes:  # a screen that looks where the robot goes is its face
        for one in record["devices"][called].get("face", {}).get("pieces", ()):
            if one["piece"] == "screen" and looks is None and (frame := frame_of(called)) and frame.out @ ahead > 0.7:
                (x, y), (w, h) = one["at"], one["size"]
                looks = [frame.at(x + w * a, y + h * b, 2) for a, b in ((0, 0), (1, 0), (0, 1), (0.5, 0.5), (0.2, 0.3), (0.8, 0.3), (0.2, 0.7), (0.8, 0.7))]
    if board in meshes:
        if frame := frame_of(board):
            for one in frame.face.recipe["pieces"]:
                if one["piece"] == "usb":
                    frames["usb"] = frame.at(one["at"][0] + one["size"][0] / 2, one["at"][1] + one["size"][1] / 2, 2)
                if one["piece"] == "button" and one.get("name") == moving.press(record["devices"][board].get("runs")):
                    frames["button"] = frame.at(*one["at"], 3)
    sides = dict(zip(("left", "right"), robot_stand.wheels(record)))
    views = ("right", "left") if is_ == "wheels" else ("right",)
    width, height = SEVERAL if len(views) > 1 else ONE
    out, marks = [], []
    for side in views:
        view = eye[side]
        flat = lambda points, view=view: [[round(float(v), 1) for v in p] for p in raster.along(shot, view, width, height, np.asarray(points))]  # noqa: E731
        covered = raster.frame(shot, view=tuple(view), width=width // 4, height=height // 4, shadow=None)[:, :, 3] > 0
        over = lambda x, y, covered=covered: 0 <= x < width and 0 <= y < height and bool(covered[int(y) // 4, int(x) // 4])  # noqa: E731
        at = {}
        for name, called in (("battery", _batteries(record)), ("button", _signal(record, "button"))):
            if called in meshes and (point := _on_top(meshes[called], view, triangles)) is not None:
                at[name] = flat([point])[0]
        for name, point in frames.items():
            seen = _seen(point, view, triangles, 4.0)
            if name == "usb" and not seen:
                # Its cable goes round the robot, so on the picture it ends where the robot begins to hide it.
                x, y = flat([point])[0]
                while over(x, y):
                    x -= 4
                at |= {"usb": [round(x, 1), y], "behind": True}
            elif name not in at and seen:
                at[name] = flat([point])[0]
        if looks is not None and all(_seen(point, view, triangles, 3.0) for point in looks[3:]):
            at["face"] = flat(looks[:3])
        if is_ != "drive":
            spots = np.array([[(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[5]] for b in stand["boxes"][6:]]) @ np.array([[np.cos(angle), np.sin(angle), 0], [-np.sin(angle), np.cos(angle), 0], [0, 0, 1]])
            if (spot := next((p for p in sorted(spots, key=lambda p: -(p @ view)) if _seen(p, view, triangles, 0.5)), None)) is not None:
                at["stand"] = flat([spot])[0]
        wheel = [m for place in sides[side] for _, m in leaves[place]["meshes"]]
        points = np.concatenate([np.asarray(m.vertices) for m in wheel])
        middle = (points.min(axis=0) + points.max(axis=0)) / 2
        round_, outer = np.ptp(points[:, 2]) / 2, right * (1 if side == "right" else -1)
        face = middle + outer * ((points - middle) @ outer).max()
        turns = np.radians(np.linspace(-ARC, ARC, 25))
        at["arrow"] = flat([face + (np.sin(t) * ahead + np.cos(t) * UP) * round_ * 1.12 for t in turns])
        if is_ == "drive":
            floor = points[:, 2].min()
            tracks = []
            for places in sides.values():
                own = np.concatenate([np.asarray(m.vertices) for place in places for _, m in leaves[place]["meshes"]])
                start = (own.min(axis=0) + own.max(axis=0)) / 2
                line = flat([[*(start - ahead * far)[:2], floor] for far in np.linspace(round_ * 0.6, BEHIND, 40)])
                hidden = max((n for n, spot in enumerate(line) if over(*spot)), default=-1)
                if len(line) - hidden > 3:
                    tracks.append(line[hidden + 1:])
            at["tracks"] = tracks
        out.append((shot, tuple(view), ""))
        marks.append({"width": width, "height": height, "side": side, **at})
    return {**step, "pictures": out, "printed": out[:1], "first": {**step["first"], "marks": marks}}
