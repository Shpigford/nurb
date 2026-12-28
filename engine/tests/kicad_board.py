"""The same board for KiCad, for the tests alone: `written(record)` is a .kicad_pcb with the pins, the traces and what the wires join.

nurb never writes one for a person. The nets come from the wires of the design and the pins from the reader, so KiCad judges
the traces against what somebody wants joined and not against what the maker of the traces believes.
"""

import json

from nurb import board_files, board_read, board_traces, footprints, own_board

# What the manufacturers ask for, with room to spare: KiCad says every place that is closer.
# There is no library of footprints to hold them against.
RULES = {"board": {"design_settings": {"rule_severities": {"lib_footprint_issues": "ignore"}, "rules": {"min_clearance": 0.25, "min_track_width": 0.25, "min_copper_edge_clearance": 0.4, "min_hole_clearance": 0.25, "min_hole_to_hole": 0.3, "min_through_hole_diameter": 0.3, "min_via_diameter": 0.6, "min_via_annular_width": 0.2}}},
         "net_settings": {"classes": [{"name": "Default", "clearance": 0.25, "track_width": 0.3, "via_diameter": 0.9, "via_drill": 0.4}]}}


def written(record, made=None):
    made = made or own_board.made(record)
    pins, screws, (w, h), _ = board_read._pins(record)
    nets = {}
    for group in board_read._metals(record):
        for pin in group:
            nets[pin] = sorted(p for part, p in group if part == record["own_board"]["module"])[0]
    names = ["", *sorted(set(nets.values()))]
    at = lambda one: f"{one[0]:.4f} {h - one[1]:.4f}"  # KiCad counts down  # noqa: E731
    net = lambda name: f'(net {names.index(name)} "{name}")' if name else ""  # noqa: E731
    rows = ['(kicad_pcb (version 20241229) (generator "nurb")', "(general (thickness 1.6))", '(paper "A4")',
            '(layers (0 "F.Cu" signal) (2 "B.Cu" signal) (1 "F.Mask" user) (3 "B.Mask" user) (5 "F.SilkS" user) (7 "B.SilkS" user) (25 "Edge.Cuts" user) (31 "F.CrtYd" user) (35 "F.Fab" user))',
            *(f'(net {n} "{name}")' for n, name in enumerate(names))]
    # A part is one footprint. The eight grounds of a Pico are one inside it, which is what the jumpers say.
    parts = {}
    for (part, pin), places in pins.items():
        for n, place in enumerate(places):
            number = f"{pin} {n}" if pin == "nothing" else pin
            parts.setdefault(part, []).append(f'(pad "{number}" thru_hole circle (at {at(place)}) (size {footprints.RING} {footprints.RING}) (drill {footprints.HOLE}) (layers "*.Cu" "*.Mask") {net(nets.get((part, pin)))})')
    for part, pads in parts.items():
        rows.append(f'(footprint "nurb:{part}" (layer "F.Cu") (at 0 0) (property "Reference" "{part}" (at 0 0 0) (layer "F.Fab") (hide yes)) (attr through_hole exclude_from_pos_files exclude_from_bom) (duplicate_pad_numbers_are_jumpers yes) {" ".join(pads)})')
    for x, y in screws:
        rows.append(f'(footprint "nurb:screw" (layer "F.Cu") (at {at((x, y))}) (attr exclude_from_pos_files exclude_from_bom) (pad "" thru_hole circle (at 0 0) (size {board_files.SCREW} {board_files.SCREW}) (drill {own_board.HOLE}) (layers "*.Cu" "*.Mask")))')
    named = {}
    for link in board_traces.links(made.laid, record["own_board"]["rows"], own_board.loud(record), made.module):
        named[link.net] = link.end.pin
    for trace in made.traces:
        for a, b in zip(trace.points, trace.points[1:]):
            rows.append(f'(segment (start {at(a)}) (end {at(b)}) (width {trace.width}) (layer "{("F.Cu", "B.Cu")[trace.side]}") (net {names.index(named[trace.net])}))')
    for via in made.vias:
        rows.append(f'(via (at {at(via.at)}) (size {board_traces.VIA}) (drill {board_traces.VIA_HOLE}) (layers "F.Cu" "B.Cu") (net {names.index(named[via.net])}))')
    rows.append(f'(gr_rect (start 0 0) (end {w} {h}) (stroke (width 0.1) (type solid)) (fill none) (layer "Edge.Cuts"))')
    return "\n".join([*rows, ")"]) + "\n", json.dumps(RULES)
