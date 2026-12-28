from nurb import *
from nurb.electronics import *

@assembly
def cookie_jar_alarm(jar_diameter=140.0, jar_height=200.0, lid_thickness=20.0, shown=True):
    radius = jar_diameter / 2
    tape_thickness = 1.5
    front = -radius - tape_thickness
    case_height = jar_height - 65
    case_at = Pos(0, front, case_height) * Rot(90, 0, 0)
    terminal_at = case_at * Pos(0, -15, 7.5) * Rot(0, 0, 180)
    buzzer_at = case_at * Pos(0, 28, 7.5)
    sensor_at = Pos(0, front, jar_height - 7.5) * Rot(90, 0, 0)
    magnet_at = Pos(0, front, jar_height + 8) * Rot(90, 0, 0)

    jar = obstacle(add_color(Pos(0, 0, jar_height / 2) * Cylinder(radius, jar_height), "#9cc3dc", clear=True), "Your glass jar")
    lid = obstacle(add_color(Pos(0, 0, jar_height + lid_thickness / 2) * Cylinder(radius, lid_thickness), "#b78150"), "Your wooden lid")
    case = case_at * use("alarm_base")
    cover = case_at * Pos(0, 0, 24) * use("alarm_cover")

    terminal = device(known("screws"), terminal_at * true_shape(known("screws")),
                      called="terminal_board", front="-Y", top="-Z")
    pico = device(known("pico"), terminal_at * Pos(0, 0, 10.1) * true_shape(known("pico")),
                  called="pico", front="-Y", top="-Z")
    buzzer = device(known("beeper"), buzzer_at * true_shape(known("beeper")),
                    called="buzzer", front="-Y", top="+Z")
    sensor = device(known("door"), sensor_at * true_shape(known("door")),
                    called="lid_sensor", front="-Y", top="+Z")
    magnet = obstacle(add_color(magnet_at * true_shape(known("door")), "#f2f2ef"), "Magnet supplied with the lid sensor")
    charger = device(known("charger"), called="charger")

    chain(pico, terminal, buzzer)
    wire((sensor, "A"), (terminal, "GP14 screw"), "white", signal="door", how="Feed the pair through the notch at the top of the case")
    wire((sensor, "B"), (terminal, "GND screw"), "white")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"}, how="Plug the USB cable in through the bottom of the case")
    runs(pico, "cookie_jar", says={
        "waiting_for_lid": "Close the lid to ready the alarm.",
        "closed": "The lid is closed and the alarm is ready.",
        "open_or_wire_loose": "The lid opened. If it is closed, check the sensor wires.",
        "check_beeper_plug": "Check the buzzer plug.",
    }, tries=("Close the lid, lift it, leave it open, then close and lift it again.",
              "Hear one short chirp each time you lift the lid.",
              "open_or_wire_loose"))

    tape = []
    for height, length in ((case_height, 72), (jar_height - 7.5, 12), (jar_height + 8, 12)):
        pad = Pos(0, -radius - tape_thickness / 2, height) * Box(12, tape_thickness, length)
        tape.append(made(pad, "bought", "Removable foam mounting tape"))

    board_screws = []
    for placement, spacing_x, rows in ((terminal_at, 19.1, (-23.4, 23.6)), (buzzer_at, 10.2, (-10.2, 10.2))):
        for x in (-spacing_x, spacing_x):
            for y in rows:
                head = Pos(x, y, 2.6) * Cylinder(1.9, 2.0)
                shank = Pos(x, y, -1.15) * Cylinder(1, 5.7)
                board_screws.append(made(placement * (head + shank), "bought", "M2 × 6 mm socket-head screw"))

    room(buzzer, "in front", 8, "For sound to reach the holes in the cover")
    left_out("Cookie jar and lid", "Your existing jar and lid are shown for fit and do not need to be bought.")
    usb_space = case_at * Pos(0, -55.6, 19.7) * Box(10.8, 30, 6.4)
    for body in (case, cover, terminal):
        overlap = usb_space & body
        if overlap and sum(solid.volume for solid in overlap.solids()) > 0.01:
            reject("The USB plug needs a clear path through the bottom of the case.")
    usb_plug = obstacle(add_color(case_at * Pos(0, -49.1, 19.7) * Box(10.8, 17, 6.4), "#242529"), "Micro USB plug")
    return [*([jar, lid, magnet] if shown else []), usb_plug, *tape, case, terminal, pico, buzzer, sensor, *board_screws, cover]
