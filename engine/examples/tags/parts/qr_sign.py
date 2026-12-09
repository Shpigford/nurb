"""A square plate with a QR code a phone can scan."""

from nurb import *


@part
def qr_sign(
    text="https://nurb.app",
    style: Literal["raised", "engraved", "flush"] = "raised",
    error_correction: Literal["L", "M", "Q", "H"] = "M",
    square_color: FilamentColor = "#000000",
    plate_color: FilamentColor = "#f4f4f2",
    width=50.0,
    thickness=3.0,
    square_depth=0.6,
):
    """A plate for a link, a menu or a Wi-Fi login, printed light with dark squares.

    text: what the code says when scanned
    style: raised squares stand up, engraved ones are cut in, flush ones are filled level in a second color
    error_correction: how much of the code can be scuffed and still scan, L 7% to H 30%; higher makes smaller squares
    square_color: the squares' filament, dark on a light plate
    plate_color: the plate's filament, light so a phone sees the squares
    width: plate width and height
    thickness: plate thickness
    square_depth: how far the squares stand up or sink in
    """
    if square_depth >= thickness:
        reject(f"square_depth {square_depth} cuts through a {thickness}mm plate: keep it under {thickness}", param="square_depth")
    plate = add_color(extrude(RectangleRounded(width, width, width / 12), thickness), plate_color)
    return add_qr(plate, text, style=style, error_correction=error_correction, color=square_color, depth=square_depth)
