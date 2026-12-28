"""What the box and its lid share: the board lies along y in it, its USB plug at the back, and the pump's driver beside it."""
BOARD = (60.0, 46.0)
FLOOR, WALL, POST = 2.6, 2.4, 6.0
X0, X1, Y0, Y1 = -25.0, 56.0, -31.5, 31.5  # inside the walls
HEIGHT = 35.0
UNDER = 0, 0, FLOOR  # the floor below the middle of the board
DRIVER = (41.0, 0.0)
CORNERS = [(X1 - 4.5, Y0 + 4.5), (X1 - 4.5, Y1 - 4.5)]  # the lid's two screws, away from the board. A lip holds the other side
