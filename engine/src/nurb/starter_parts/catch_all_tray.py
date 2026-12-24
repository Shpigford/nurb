from nurb import *

def rounded(x, y, z, r):
    block = Box(x, y, z)
    return fillet(block.edges().filter_by(Axis.Z), r)


@part
def catch_all_tray(
    length: Annotated[float, Main] = 279.4,
    width: Annotated[float, Main] = 177.8,
    wood_thickness: Annotated[float, Main] = 19.05,
    pocket_depth=12.7,
    wall=9.525,
):
    """A hardwood entry tray with three pockets.

    Args:
        length: Overall size from left to right.
        width: Overall size from front to back.
        wood_thickness: Thickness of your board before cutting.
        pocket_depth: How far all three pockets are cut into the board.
        wall: Width of the outer rim and both dividers.
    """
    if wood_thickness <= 3.175:
        reject("Use a board thicker than 1/8 in to leave room for pockets.", param="wood_thickness")
    if pocket_depth <= 0 or wood_thickness - pocket_depth < 3.175 - 1e-8:
        reject(f"Choose a pocket depth up to {int((wood_thickness - 3.175) / 0.0254 + 0.01) / 1000:g} in, to keep a 1/8 in floor.", param="pocket_depth")
    if wall < 5:
        reject("Keep the rim and dividers at least 0.2 in wide.", param="wall")
    span = length - 2 * wall
    usable = width - 3 * wall
    if usable < 44.45 + 28:
        reject(f"Increase the width to at least {(3 * wall + 72.45) / 25.4 + 0.005:.2f} in for the coin and pen pockets.", param="width")
    if span - wall < 88.9:
        reject(f"Increase the length to at least {(3 * wall + 88.9) / 25.4 + 0.005:.2f} in for two front pockets.", param="length")
    front = max(44.45, min(usable * 0.62, (span - wall) * 0.40))
    rear = usable - front
    coins = front
    main = span - wall - coins
    radius = 12.7

    tray = Pos(0, 0, wood_thickness / 2) * rounded(length, width, wood_thickness, radius + wall)
    front_y = -width / 2 + wall + front / 2
    for x, y, dx, dy in [
        (0, width / 2 - wall - rear / 2, span, rear),
        ((main - span) / 2, front_y, main, front),
        ((span - coins) / 2, front_y, coins, front),
    ]:
        tray -= Pos(x, y, wood_thickness - pocket_depth / 2) * rounded(dx, dy, pocket_depth, radius)
    return made(tray, "cnc", "Catch-all tray", material="hardwood")
