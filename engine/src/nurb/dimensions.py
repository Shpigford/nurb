"""Link measured through holes to direct cylinder sizes, without executing part code again."""

import ast
import math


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

    controls = []
    for hole in holes:
        owners = {name for name, diameter in sizes if math.isclose(diameter, hole["diameter"], abs_tol=1e-6)}
        if len(owners) == 1 and None not in owners:
            controls.append(dict(param=owners.pop(), **hole))
    return controls
