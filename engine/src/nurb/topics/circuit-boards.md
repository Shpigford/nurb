functions: mount_board, port_cutout, board_size
covers: mounting a circuit board (a Raspberry Pi, an Arduino) on posts with its ports cut through the walls

## Circuit boards

**Mount a circuit board with `mount_board(body, "pi4", at=(0, 0, floor_top))`**: posts with inserts or `kind="self-tap"` pilots, ports cut through nearby walls. Name the board in full in a `Literal`. A lid has to hold down a board without screw holes. The boards of an electronics project get `hold_board()`, topic `holding`. For a board it does not know, add the maker's STEP as an object and `fasten` posts to its holes.
