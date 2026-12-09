"""A name sign: a big initial in a raised medallion, with the name beside it."""

from nurb import *


@part
def name_sign(
    name="Biscuit",
    initial="B",
    length=160.0,
    height=60.0,
    thickness=4.0,
    font: Font = "Heavy",
    medallion_color: FilamentColor = "#1f2a44",
    letter_color: FilamentColor = "#f5f5f5",
):
    """A flat sign in three layers: the plate, a round medallion holding the initial, and the letters.

    name: the name across the sign
    initial: the letter in the medallion
    length: sign length
    height: sign height
    thickness: plate thickness
    font: the lettering
    medallion_color: filament for the medallion
    letter_color: filament for the initial and the name
    """
    if height < 30:
        reject(f"a {height:g}mm sign leaves no room for the medallion: make it 30mm or more", param="height")
    rise = 2.0
    plate = extrude(RectangleRounded(length, height, height / 6), thickness)
    disk = height * 0.8
    at = -length / 2 + height / 2
    medallion = Pos(at, 0, thickness) * Cylinder(disk / 2, rise, align=(Align.CENTER, Align.CENTER, Align.MIN))
    sign = add_color(plate, medallion_color, medallion)

    top = thickness + rise
    sign = add_text(sign, initial, Plane.XY.offset(top) * Pos(at, 0) * Circle(disk / 2).face(), font=font, depth=1.0, color=letter_color)
    start = at + disk / 2
    end = length / 2 - height / 6
    area = Plane.XY.offset(thickness) * Pos((start + end) / 2, 0) * Rectangle(end - start, height)
    return add_text(sign, name, area.face(), font=font, depth=1.0, color=letter_color)
