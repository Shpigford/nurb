from nurb import *

@part
def alarm_base():
    shell = extrude(RectangleRounded(60, 96, 7), 24)
    shell -= Pos(0, 0, 3) * extrude(RectangleRounded(55, 91, 4.5), 22)

    for x in (-25.5, 25.5):
        for y in (-43, 43):
            shell += Pos(x, y, 13.4) * Cylinder(3.6, 21.2)
            shell -= Pos(x, y, 21.9) * Cylinder(0.85, 4.4)

    screw_seats = [(x, y) for x in (-19.1, 19.1) for y in (-38.6, 8.4)]
    buzzer_seats = [(x, y) for x in (-10.2, 10.2) for y in (17.8, 38.2)]
    for x, y in screw_seats + buzzer_seats:
        shell += Pos(x, y, 5.15) * Cylinder(2.9, 4.7)
        shell -= Pos(x, y, 5.3) * Cylinder(0.85, 4.6)

    shell -= Pos(0, -46.8, 21.5) * Box(12, 5, 11)
    shell -= Pos(17, 46.8, 23.5) * Box(6, 5, 7)
    return add_color(shell, "#f2752e")
