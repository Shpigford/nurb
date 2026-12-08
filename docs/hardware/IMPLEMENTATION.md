# Hardware Implementation Plan

## Overview
`fasten()` cuts and records. The record drives the metal in the viewer, the hardware list, the checks, the PDF and the phone. Approach and decisions are in RESEARCH.md.

## Phase Summary
1. Cut, draw and list: `fasten()`, the metal in the viewer with a View toggle, and the list on the part and on the project overview.
2. Hardware on hand: the Settings section, the hardware.toml store, the `save_hardware` tool, and doctrine for when to offer inserts.
3. Checks and reach: `screw_fit` and `insert_wall`, the assembly instructions PDF, and iOS.

---

## Phase 1: Cut, draw and list

### Tasks
- [x] `fasten()` in `holes.py`, with a teardrop when sideways, recorded in the `HARDWARE` contextvar
- [x] The builder attaches the record; `to_glb` writes `hardware-brass` and `hardware-steel` nodes
- [x] `stats["hardware"]`, the bill grouped by name
- [x] The viewer draws metal and a see-through ghost, and the View menu toggle hides it
- [x] The HARDWARE rail list and the overview total
- [x] The rasterizer and the share page paint metal

### Success Criteria
- `fasten(at, "M3", "insert")` cuts a pocket 0.4 mm under the insert's width, as deep as the insert plus a margin.
- A sideways insert pocket is a teardrop.
- An assembly built from parts with `fasten` shows brass inserts and steel screws in the viewer.
- Unticking "Screws and inserts" in the View menu hides the metal.
- The part rail shows HARDWARE with a piece count, and opening it lists each name with × count.
- The project overview lists the hardware for one of each part.

## Phase 2: Hardware on hand

### Tasks
- [x] `workshop.saved_hardware`, `save_hardware` and `remove_hardware` in hardware.toml
- [x] `/api/hardware` routes, and `hardware` in the project payload
- [x] The Settings → Hardware section with the add form
- [x] The `save_hardware` MCP tool, and `hardware` in `get_project`
- [x] `fasten` uses the saved insert for its thread
- [x] Doctrine: ask before inserts, and use a picker parameter

### Success Criteria
- Adding an M3 insert in Settings writes one `hardware = [...]` line to hardware.toml.
- The saved entry lists as "M3 × 4 mm heat-set insert".
- Remove deletes the entry.
- A part rebuilt after saving pockets the saved size.
- A row that is not in the saved list shows "Not in your hardware" only when something is saved.

## Phase 3: Checks and reach

### Tasks
- [x] `screw_fit`: a screw that bottoms out, or reaches less than half its length
- [x] `insert_wall`: under the minimum wall around an insert
- [x] The assembly instructions PDF lists "You also need"
- [x] The phone's `part.get` carries `hardware`; iOS lists it and paints metal

### Success Criteria
- An M3 × 10 screw through a 4 mm lid into a 5 mm pocket reports a `screw_fit` warning with a stock length that fits.
- An insert 1 mm from an edge reports `insert_wall`.
- The instructions PDF names each piece of hardware with its count.
- `part.get` includes `hardware` rows of kind, name and count.
- The iOS app builds.
