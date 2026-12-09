functions: mount_board, port_cutout, board_size
covers: mounting a circuit board (a Raspberry Pi, an Arduino) on posts with its ports cut through the walls

## Circuit boards

**Mount a circuit board with `mount_board(body, "pi4", at=(0, 0, floor_top))`**: posts with inserts or `kind="self-tap"` pilots, ports cut through nearby walls. Offer the board by full name as a `Literal`. For a board it does not know, add the maker's STEP as an object and `fasten` posts to its holes.
