from nurb import *
from nurb.electronics import *
from robot_shapes import _DECK_SCREWS, _PLATE_SCREWS, _BOARD_SCREWS, _AXLE_Y

ROBOT, EYES, SERVO = known("robot_board"), known("distance"), known("servo")
MOTOR, WHEEL, CELLS = known("gear_motor"), known("wheel"), known("batteries_4")


def _screw(x, y, z):
    screw = Pos(x, y, z + 1.1) * Cylinder(2.8, 2.2) + Pos(x, y, z - 4.0) * Cylinder(1.45, 8.0)
    return made(add_color(screw, "#8e9094"), "bought", "M3 × 8 mm Phillips pan-head self-tapping screw")


@assembly
def robot_insides(head_turn=0.0):
    """Everything but the look: it drives and naps without a body too."""
    drive("head_turn", through=(-60, 60), step=20)
    head = Rot(0, 0, head_turn)
    a = _AXLE_Y

    base = Pos(0, 0, 5.0) * use("robot_base")
    foot = Pos(0, 12.5, 0) * use("front_foot")
    deck = Pos(0, 0, 24.0) * use("motor_deck")
    pin = Pos(19.0, 18.4, 17.1) * use("wake_pin")
    plate = Pos(0, 0, 38.7) * use("battery_plate")
    holder = head * Pos(0, 0, 30.6) * use("face_holder")

    robot = device(ROBOT, Pos(0, 62.6, 12.0) * Rot(0, 0, 90) * true_shape(ROBOT), called="robot", front="+Z", top="-X")
    # its shaft is round and not as deep as its body
    servo_shape = Pos(5.5, 5.9, 20.1) * Rot(90, 0, 0) * true_shape(SERVO)
    servo_shape = servo_shape - (Pos(0, 0, 45.3) * Box(80, 40, 30) - Pos(0, 0, 30.0) * Cylinder(2.4, 20))
    servo = device(SERVO, servo_shape, called="head", front="-Y", top="+Z")
    left = device(MOTOR, Pos(3.0, a - 3.75, 32.5) * Rot(0, 90, 0) * true_shape(MOTOR), called="left", front="+X", top="+Y")
    right = device(MOTOR, Pos(-3.0, a - 3.75, 32.5) * Rot(0, -90, 0) * true_shape(MOTOR), called="right", front="-X", top="+Y")
    wheel_shape = true_shape(WHEEL) - Cylinder(1.55, 60)
    left_wheel = device(WHEEL, Pos(37.6, a, 32.5) * Rot(0, 90, 0) * wheel_shape, called="left_wheel", front="+X")
    right_wheel = device(WHEEL, Pos(-37.6, a, 32.5) * Rot(0, -90, 0) * wheel_shape, called="right_wheel", front="-X")
    cells = device(CELLS, Pos(0, 75.8, 41.0) * true_shape(CELLS), called="cells", front="+Z", top="+Y")
    eyes = device(EYES, head * Pos(0, -7.6, 49.25) * Rot(90, 0, 0) * true_shape(EYES), called="eyes", front="-Y", top="+Z")

    # Up the end of each motor and on along the deck, so it holds the one to the other until the battery plate is on.
    strip = Pos(0, 75.25, 30.6) * Box(7, 0.5, 8.4) + Pos(0, 69.5, 26.65) * Box(7, 12, 0.5)
    tapes = [made(add_color(Pos(s * 7.0, 0, 0) * strip, "#3f6fb0"), "bought", "Tape") for s in (-1, 1)]
    aa = [made(add_color(Pos(x, 75.8, 51.0) * Rot(90, 0, 0) * Cylinder(7.2, 50.5), "#3a9a4a"), "bought",
               "Rechargeable AA battery (NiMH)") for x in (-24, -8, 8, 24)]
    board_screws = [_screw(x, y, 13.6) for x, y in _BOARD_SCREWS]
    deck_screws = [_screw(x, y, 26.4) for x, y in _DECK_SCREWS]
    plate_screws = [_screw(x, y, 41.0) for x, y in _PLATE_SCREWS]

    spare = "Its black, yellow, green and blue wires do nothing here: put tape round their ends and tuck them away"
    plug(servo, robot, {"orange": "GP0", "red": "5V", "brown": "SERVO GND"}, signals={"orange": "head"})
    chain(robot, eyes)
    wire((left, "red"), (robot, "M3A"), "red", how=spare)
    wire((left, "white"), (robot, "M3B"), "white")
    wire((right, "red"), (robot, "M1A"), "red", how=spare)
    wire((right, "white"), (robot, "M1B"), "white")
    wire((cells, "red"), (robot, "VIN"), "red", how="With the switch on the battery box off")
    wire((cells, "black"), (robot, "VIN GND"), "black")

    runs(robot, "hand_friend", says={
        "waiting": "It waits for you to press its side tab. With the USB cable in, it always waits.",
        "napping": "It naps. Hold a hand in front of its eyes.",
        "looking": "It's awake and looks for your hand.",
        "wiggling": "It found your hand and wiggles.",
        "coming": "It rolls over to your hand.",
        "with_you": "It's with you. Take your hand away and it looks for it again.",
        "getting_sleepy": "Nobody plays, so it looks around and falls asleep.",
        "check_distance_plug": "Its eyes don't answer, so it stands still. Their plug may be loose.",
    }, numbers={"cm": ("Distance", "cm")},
        tries=("With the USB cable out, press its side tab. When its head is still, hold a hand in front of its eyes.",
               "It looks for your hand, wiggles and rolls over. The first run is slow and ends after 20 seconds.", "napping"))
    servo_arm(servo, holder, at=90, to=150, over=True)
    return [base, foot, robot, *board_screws, servo, pin, deck, *deck_screws, left, right, *tapes, plate, *plate_screws,
            left_wheel, right_wheel, cells, *aa, holder, eyes]
