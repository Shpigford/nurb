# Hardware Progress

## Status: Phase 3 - Completed

## Quick Reference
- Research: `docs/hardware/RESEARCH.md`
- Implementation: `docs/hardware/IMPLEMENTATION.md`

---

## Phase Progress

### Phase 1: Cut, draw and list
**Status:** Completed
**Verified:** Yes, by an independent browser drive (fresh serve, import, save, rebuild) and a separate review pass

#### Evidence
- `engine/tests/test_fasten.py` covers the pocket, the teardrop, the errors, the recorder, the names, and the part and assembly carry.
- Workbench in a browser against a scratch serve: the assembly drew metal, the rail read "HARDWARE 9 PIECES", the View toggle hid the metal, and the overview showed the total.
- `ViewMenu.test.tsx`: "hides the screws and inserts a part placed".

#### Design
- Reference: Mobbin, the Loop and Programa quantity columns.
- Canvas: Paper file "nurb — product design", page "59 · Screws and inserts", artboard "Rail · hardware list" (`docs/hardware/screenshots/mock-rail.jpg`).

### Phase 2: Hardware on hand
**Status:** Completed
**Verified:** Yes, by an independent browser drive (fresh serve, import, save, rebuild) and a separate review pass

#### Evidence
- In the desktop debug bundle with a scratch `NURB_DESKTOP_DATA` and `XDG_CONFIG_HOME`, Settings → Hardware showed the empty state. The add form saved an M3 insert, which wrote (then to config.toml, now hardware.toml) `hardware = [{kind = "insert", size = "M3", length = 4, od = 5, hole = 4.6}]`, and the nav count read 1.
- The sandboxed build worker read the saved insert on rebuild.

#### Design
- Canvas: Paper page "59 · Screws and inserts", a duplicate of "38 · Settings" (`docs/hardware/screenshots/mock-settings.jpg`).

### Phase 3: Checks and reach
**Status:** Completed
**Verified:** Yes, by an independent browser drive (fresh serve, import, save, rebuild) and a separate review pass

#### Evidence
- The `screw_fit` and `insert_wall` tests pass.
- In the debug app, the box assembly with the saved 4 mm insert reported "M3 × 10 mm flat-head screw reaches 6.0mm into an insert pocket 5mm deep".
- The PDF Parts page shows "You also need".
- `cargo test phone::ops` passes: 8 tests.
- The iOS simulator build succeeds.

---

## Session Log

### 2026-12-08
- Built all three phases.
- In the app, found that a saved `hardware` key in config.toml broke every build, because `checks.printer()` reads every top-level key there as a check setting. Moved the list to its own hardware.toml, so an older engine sharing config.toml is unaffected too.
- Hardware now follows a part that moves its finished body (`test_hardware_follows_a_part_that_moves_its_finished_body`).
- Review fixes: no false insert-wall warning on a polished rim or a sideways roof; hardware stays in place in nested assemblies and split parts; the overview counts hardware like print time.
- Known limit: hardware does not follow a mirror() or a move of a piece before it is joined. Written into fasten()'s docstring.
- Ship-check fixes: a link from the hardware list to Settings, the share page's buy list and grounding, serve and list tests, and copy fixes.

## Architectural Decisions
- The hardware record rides on the shape (`_nurb_hardware`), with placement relative to the shape's own location, so `moved()` carries it into assemblies.
- The GLB node names `hardware-brass` and `hardware-steel` are the contract for every reader: the viewer, the share page, the rasterizer and iOS.

## Lessons Learned
- config.toml is read as check settings by every engine version on the machine, so new per-machine lists go in their own file.
