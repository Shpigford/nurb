"""Link measured features to direct parameters without executing part code again."""

import ast
import math

from . import edit


def _radius(expr, values):
    # Keep the scale explicit so a radius control can also describe a diameter.
    if isinstance(expr, ast.Constant) and type(expr.value) in (int, float):
        return None, 2 * expr.value
    scale = 2
    if isinstance(expr, ast.BinOp) and isinstance(expr.right, ast.Constant):
        if (isinstance(expr.op, ast.Div) and expr.right.value == 2
                or isinstance(expr.op, ast.Mult) and expr.right.value == 0.5):
            expr, scale = expr.left, 1
    if isinstance(expr, ast.Name) and expr.id in values:
        return expr.id, scale * values[expr.id]


def hole_controls(path, params, catalogue):
    holes = [f for f in catalogue if f["kind"] == "hole"]
    if not holes:
        return []
    values = {p["name"]: p["value"] for p in params if p["kind"] in ("float", "int")}
    tree = ast.parse(path.read_text())
    functions = [n for n in tree.body if isinstance(n, ast.FunctionDef)]
    if len(functions) != 1:
        return []
    # In this subset only Cylinder can produce a circular wall. An opaque helper,
    # a shadowed input or an unknown radius could account for any of the holes.
    constructors = {"Box", "Cylinder", "Pos", "Rot", "Location", "range"}
    sizes = []
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module in ("nurb", "build123d", "typing", "__future__"):
            if any(alias.asname for alias in node.names):
                return []
        elif isinstance(node, (ast.Import, ast.ImportFrom, ast.Lambda, ast.ClassDef, ast.AsyncFunctionDef, ast.Match)):
            return []
        elif isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            if node.id in values or node.id in constructors:
                return []
        elif isinstance(node, ast.arg) and node.arg in constructors:
            return []
        elif isinstance(node, ast.Call):
            if not isinstance(node.func, ast.Name) or node.func.id not in constructors | {"Group"}:
                return []
            if node.func.id == "Cylinder":
                radius = node.args[0] if node.args else next((k.value for k in node.keywords if k.arg == "radius"), None)
                size = _radius(radius, values)
                if size is None:
                    return []
                sizes.append(size)

    defaults = edit._defaults(functions[0])
    controls = []
    for hole in holes:
        owners = {name for name, diameter in sizes if math.isclose(diameter, hole["diameter"], abs_tol=1e-6)}
        if len(owners) == 1 and None not in owners:
            name = owners.pop()
            controls.append(dict(param=name, editable=edit._number(defaults.get(name)) is not None, **hole))
    return controls


def _call(expr, name):
    return (isinstance(expr, ast.Call) and isinstance(expr.func, ast.Name)
            and expr.func.id == name and not expr.keywords and len(expr.args) == 3)


def _wall(expr, outer):
    # A centered cut leaves a wall at either end: width - 2 * wall.
    if not (isinstance(expr, ast.BinOp) and isinstance(expr.op, ast.Sub)
            and ast.dump(expr.left) == ast.dump(outer)
            and isinstance(expr.right, ast.BinOp) and isinstance(expr.right.op, ast.Mult)):
        return
    a, b = expr.right.left, expr.right.right
    if isinstance(b, ast.Constant):
        a, b = b, a
    if edit._number(a) == 2 and isinstance(b, ast.Name):
        return b.id


def face_controls(path, params, planes):
    """Verify opposite faces of a simple box or rectangular cut on the finished solid."""
    tree = ast.parse(path.read_text())
    functions = [n for n in tree.body if isinstance(n, ast.FunctionDef)]
    if len(functions) != 1 or len(functions[0].body) != 1:
        return []
    # A rebound constructor or a second operation can change which plane moves.
    for node in tree.body:
        if node is functions[0] or isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
            continue
        if not (isinstance(node, ast.ImportFrom) and node.module in ("nurb", "build123d", "typing", "__future__")
                and not any(alias.asname for alias in node.names)):
            return []
    result = functions[0].body[0]
    if not isinstance(result, ast.Return):
        return []
    defaults = edit._defaults(functions[0])
    values = {p["name"]: p["value"] for p in params
              if p["kind"] == "float" and edit._number(defaults.get(p["name"])) is not None}

    def direct(expr):
        return values.get(expr.id) if isinstance(expr, ast.Name) else edit._number(expr)

    box, outer, position = result.value, None, None
    if isinstance(box, ast.BinOp) and isinstance(box.op, ast.Sub):
        outer, box = box.left, box.right
        if not _call(outer, "Box"):
            return []
        if isinstance(box, ast.BinOp) and isinstance(box.op, ast.Mult):
            position, box = box.left, box.right
            if not _call(position, "Pos"):
                return []
    if not _call(box, "Box"):
        return []
    verified = {}
    for axis, extent in enumerate(box.args):
        length = direct(extent)
        shift = position.args[axis] if position else None
        offset = direct(shift) if shift else 0
        if offset is None:
            continue
        if isinstance(shift, ast.Name):
            if isinstance(extent, ast.Name):  # two drivers on the same plane
                continue
            param, travel = shift.id, 1
        elif isinstance(extent, ast.Name):
            param, travel = extent.id, 0.5
        elif outer and offset == 0:
            param = _wall(extent, outer.args[axis])
            width = direct(outer.args[axis])
            if param not in values or width is None:
                continue
            length, travel = width - 2 * values[param], -1
        else:
            continue
        if length is None or length <= 0:
            continue
        pair = []
        for side in (-1, 1):
            matches = [f for f in planes if f["axis"] == axis and f["sign"] == (-side if outer else side)
                       and abs(f["center"][axis] - (offset + side * length / 2)) < 1e-6]
            if len(matches) == 1:
                pair.append(dict(**matches[0], param=param, travel=1 if travel == 1 else travel * side,
                                 position=travel == 1))
        if len(pair) == 2:
            verified.setdefault(param, []).append(pair)
    # A tray's wall is the same number on two axes. Every use of it has to be one of these,
    # or it moves something here has not been looked at.
    return [
        control for param, pairs in verified.items()
        if (outer or len(pairs) == 1)
        and sum(isinstance(n, ast.Name) and n.id == param for n in ast.walk(result)) == len(pairs)
        for pair in pairs for control in pair
    ]
