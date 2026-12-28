from nurb import *
from guard_sizes import *
from nurb.electronics import *

PICO, SCREWS, DOOR = known("pico"), known("screws"), known("door")
BEEPER, BUTTON, CHARGER = known("beeper"), known("button"), known("charger")


@assembly
def cookie_guard_on_jar():
    """The guard behind the cookie jar, with everything in it."""
    up = (Align.CENTER, Align.CENTER, Align.MIN)
    face = JAR / 2 + JAR_GAP
    # the box lies on its face when it prints, and stands up here
    stand_up = Pos(0, face, BASE) * Rot(0, 0, 180) * Rot(90, 0, 0)

    base = use("guard_base")
    box = stand_up * use("guard_box")
    cover = stand_up * Pos(0, 0, SHELL + COVER) * Rot(0, 180, 0) * use("guard_cover")

    board = stand_up * Pos(BOARD_X, BOARD_Y, SEAT) * Rot(0, 0, 90)
    screws = device(SCREWS, board * true_shape(SCREWS), called="screws", front="+Y", top="+X")
    pico = device(PICO, board * Pos(0, 0, 10.1) * true_shape(PICO), called="pico", front="+Y", top="+X")
    beeper = device(BEEPER, stand_up * Pos(0, BEEPER_Y, BEEPER_BACK) * true_shape(BEEPER), called="beeper", front="+Y")
    button = device(BUTTON, stand_up * Pos(0, BUTTON_Y, BUTTON_BACK) * Rot(0, 180, 0) * true_shape(BUTTON),
                    called="button", front="-Y")
    door = device(DOOR, stand_up * Pos(0, SWITCH_Y - 3.25, WALL + 7.1) * Rot(-90, 0, 0) * true_shape(DOOR),
                  called="door", front="+Z", top="-Y")
    charger = device(CHARGER, called="charger")

    # the jar, as the person has it
    lid_top = BASE + LID
    table = obstacle(add_color(Pos(0, 20, -4) * Box(320, 300, 8), "#c9b79c"), "Your table")
    glass = Pos(0, 0, BASE) * Cylinder(JAR / 2, LID - 15, align=up) - Pos(0, 0, BASE + 5) * Cylinder(JAR / 2 - 4, LID, align=up)
    jar = obstacle(add_color(glass, "#9cc3dc", clear=True), "Your cookie jar")
    lid = obstacle(add_color(Pos(0, 0, lid_top - 15) * Cylinder(JAR / 2, 15, align=up), "#b98a56"), "Its wooden lid")
    cookies = Pos(0, 0, BASE + 5) * Cylinder(48, 12, align=up)
    for i in range(1, 8):
        cookies += Pos((-1) ** i * 7, (i % 3 - 1) * 6, BASE + 5 + i * 11.8) * Cylinder(48, 12, align=up)
    cookies = obstacle(add_color(cookies, "#a8703a"), "Cookies")

    magnet_y = 58.5
    tape = made(Pos(0, magnet_y, lid_top) * Box(30, 12, 1, align=up), "bought", "Double-sided tape")
    magnet = made(add_color(Pos(0, magnet_y, lid_top + 1) * Box(34, 14, 6.5, align=up), "#f2f2ef"),
                  "bought", "Magnet, comes with the door switch")

    chain(pico, screws, beeper, button)
    wire((door, "A"), (screws, "GP21 screw"), "white", signal="door")
    wire((door, "B"), (screws, "GND screw"), "white")
    plug(charger, pico, {"USB": "USB", "GND": "USB GND"})
    room(screws, "above", 10, "For the small plug and the bend of its cable")
    room(button, "left", 10, "For the small plug and the bend of its cable")
    runs(pico, "cookie_guard",
         says={"guarding": "The lid is on, and I'm watching the cookies.",
               "alarm_or_wire_loose": "The lid is off, so it beeps. If the lid is on, turn its magnet to the box, or a white wire came loose.",
               "may_open": "The button was pressed, so the lid may come off quietly for one minute.",
               "quiet_visit": "The lid is off, and it stays quiet until the lid is back on.",
               "put_lid_on": "Put the lid on with its magnet next to the box. If it is, a white wire may be loose.",
               "check_beeper_plug": "The beeper doesn't answer, so it can't warn anybody. Its plug may be loose.",
               "check_button_plug": "The button doesn't answer. Its plug may be loose. The alarm still works."},
         tries=("Put the lid on with its magnet next to the box, wait a second, then lift it.",
                "It beeps until the lid is back on.", "alarm_or_wire_loose"))
    return [base, box, screws, pico, beeper, button, door, cover, table, jar, cookies, lid, tape, magnet]
