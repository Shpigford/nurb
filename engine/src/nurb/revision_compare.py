"""Read only saved builds. A selective restore changes one literal on the current part."""

import ast
import io
import json
import math

from . import db, edit, requirements, spec, trials


def _diameters(source, stats):
    """A single direct driver of a single opening, never a pattern or a second use."""
    holes = stats.get("hole_controls", [])
    if not holes:
        return {}
    tree = ast.parse(source)
    fn = edit._part_function(tree, "the part")
    # A single reference to the diameter can still make a reusable cutter.
    # Only accept a direct final cut, never a loop, helper or reused solid.
    if not isinstance(fn.body[-1], ast.Return):
        return {}
    shape = fn.body[-1].value
    if isinstance(shape, ast.BinOp) and isinstance(shape.op, ast.Sub):
        cutter = shape.right
    elif (isinstance(shape, ast.Name) and len(fn.body) >= 2
          and isinstance(cut := fn.body[-2], ast.AugAssign) and isinstance(cut.op, ast.Sub)
          and isinstance(cut.target, ast.Name) and cut.target.id == shape.id):
        cutter = cut.value
    else:
        return {}
    if isinstance(cutter, ast.BinOp) and isinstance(cutter.op, ast.Mult):
        if not isinstance(cutter.left, ast.Call) or getattr(cutter.left.func, "id", "") != "Pos":
            return {}
        cutter = cutter.right
    if not isinstance(cutter, ast.Call) or getattr(cutter.func, "id", "") != "Cylinder":
        return {}
    if len(cutter.args) > 2 or any(k.arg not in ("radius", "height") for k in cutter.keywords):
        return {}
    radius = cutter.args[0] if cutter.args else next((k.value for k in cutter.keywords if k.arg == "radius"), None)
    if not isinstance(radius, ast.BinOp) or not isinstance(radius.left, ast.Name):
        return {}
    defaults = edit._defaults(fn)
    result = {}
    for hole in holes:
        name = hole["param"]
        value = edit._number(defaults.get(name))
        if (name != radius.left.id or not hole["editable"] or not value or not math.isclose(value, hole["diameter"], abs_tol=1e-6)
                or sum(h["param"] == name for h in holes) != 1
                or sum(isinstance(n, ast.Name) and n.id == name for n in ast.walk(tree)) != 1):
            continue
        result[name] = value
    return result


def _structure(source):
    tree = ast.parse(source)
    args = edit._part_function(tree, "the part").args
    for group in (args.defaults, args.kw_defaults):
        for i, default in enumerate(group):
            value = edit._number(default)
            if value is not None:
                group[i] = ast.Constant(type(value).__name__)
    return ast.dump(tree)


def _pair(conn, part, before, after):
    pair = []
    for key in (before, after):
        revision = db.get_revision(conn, part["id"], key)
        run = db.revision_run(conn, key) if revision else None
        if run is None:
            raise ValueError("No saved shape for that revision. Choose another built revision.")
        pair.append((revision, run, json.loads(run["stats"])))
    return pair


def _options(conn, part, pair):
    (old, a, left), (current, b, right) = pair
    if (current["id"] != part["current_revision_id"] or part["archived"]
            or json.loads(a["overrides"]) or json.loads(b["overrides"])
            or db.latest_run(conn, part["id"], summary=True)["id"] != b["id"]):
        return {}
    requirements.current(conn, part, b, right)
    earlier = _diameters(old["source"], left)
    live = _diameters(current["source"], right)
    if not earlier or not live or _structure(old["source"]) != _structure(current["source"]):
        return {}
    locked = spec.locked(spec.current(conn, part["project_id"], part["name"]))
    return {k: v for k, v in earlier.items() if k in live and v != live[k] and k not in locked}


def _key(conn, part, pair):
    return requirements.review_key([run["id"] for _, run, _ in pair], requirements.review_inputs(conn, part))


def prepare(conn, part, before, after):
    pair = _pair(conn, part, before, after)
    result = {"restorable": _options(conn, part, pair)}
    if result["restorable"]:
        result["comparison_key"] = _key(conn, part, pair)
    blobs = []
    for label, (_, run, stats) in zip(("before", "after"), pair):
        overrides = json.loads(run["overrides"])
        result[label] = {
            "size_mm": stats.get("finished_bbox", stats.get("bbox")),
            "holes": [{"center": h["center"], "diameter": h["diameter"]} for h in stats.get("_features", []) if h["kind"] == "hole"],
            "values": {p["name"]: overrides.get(p["name"], p["default"]) for p in json.loads(run["params"])},
        }
        blobs.append(conn.execute("SELECT glb FROM build_runs WHERE id=?", (run["id"],)).fetchone()[0])
    return result, blobs


def _meshes(blob):
    import trimesh

    scene = trimesh.load(io.BytesIO(blob), file_type="glb", process=False)
    meshes = []
    for node in scene.graph.nodes_geometry:
        if node.split("@")[0] == "context" or node.startswith("hardware-") or node.split("@")[0].endswith("-paint"):
            continue
        transform, name = scene.graph[node]
        mesh = scene.geometry[name].copy().apply_transform(transform)
        if not isinstance(mesh, trimesh.Trimesh) or not len(mesh.faces):
            continue
        mesh.merge_vertices(merge_norm=True, merge_tex=True)
        meshes.append(mesh)
    if not meshes:
        raise ValueError("That revision has no printable shape. Choose another built revision.")
    return meshes


def compare(result, blobs, *, render=False):
    """Subtract in model coordinates. The viewer plates the two builds as one group."""
    import trimesh
    from . import builder

    left, right = map(_meshes, blobs)
    nodes = {"color-abb7c4-before": left, "color-abb7c4-after": right}
    result["approximate"] = True
    try:
        a, b = [meshes[0] if len(meshes) == 1 else trimesh.boolean.union(meshes) for meshes in (left, right)]
        for label, color, first, second in (("removed", "e87833", a, b), ("added", "168da3", b, a)):
            mesh = trimesh.boolean.difference([first, second])
            result[label] = {"mm3": float(mesh.volume) if len(mesh.faces) else 0,
                             "bounds_mm": mesh.bounds.tolist() if len(mesh.faces) else None}
            if len(mesh.faces):
                nodes[f"color-{color}-{label}"] = [mesh]
        if render:
            common = trimesh.boolean.intersection([a, b])
            if len(common.faces):
                nodes["color-abb7c4-common"] = [common]
    except (ValueError, RuntimeError):
        # A render mesh can be open. The two original shapes are still useful.
        result.pop("removed", None)
        result.pop("added", None)
    if not render:
        return result, None
    # The weld needed for subtraction merges normals across the rims. Split
    # them again for display so a flat plate does not look dented.
    return result, builder._nodes_glb({
        name: [mesh.smooth_shaded for mesh in meshes] for name, meshes in nodes.items()
    })


def reapply(conn, part, before, name, key, deadline=None):
    after = part["current_revision_id"]
    pair = _pair(conn, part, before, after)
    choices = _options(conn, part, pair)
    if not name or name not in choices or key != _key(conn, part, pair):
        raise trials.Refused("This size can’t be restored separately. Compare the current revision again.")
    current = pair[1][0]
    values = {name: choices[name]}
    source, _, _ = edit.apply_to_source(current["source"], values)

    def verify(stats):
        if _diameters(source, stats).get(name) != values[name]:
            raise trials.Refused("The earlier diameter no longer fits this hole. Nothing was saved.")

    trials.check(conn, part, values, source=source, deadline=deadline, verify=verify)
    latest = conn.execute("SELECT * FROM parts WHERE id=?", (part["id"],)).fetchone()
    if (not latest or latest["archived"] or latest["current_revision_id"] != after
            or key != _key(conn, latest, _pair(conn, latest, before, after))
            or db.latest_run(conn, part["id"], summary=True)["id"] != pair[1][1]["id"]):
        raise trials.Refused("The part changed. Compare the current revision again.")
    return db.add_revision(conn, part["id"], source, card_md=current["card_md"],
                           note=f"Restored {name} from rev {db.revision_ordinal(conn, before)}")
