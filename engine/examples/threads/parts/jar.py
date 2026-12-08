from nurb import *


@part
def jar(diameter=60.0, height=70.0, wall=2.0, neck=16.0, lid_wall=2.0):
    """A screw-top jar, printed standing on its floor.

    diameter: across the thread on the neck, mm
    height: to the top of the neck, mm
    wall: thickness of the walls and floor, mm
    neck: height of the threaded neck, mm
    lid_wall: the lid's wall outside its thread, so the jar is as wide as the lid
    """
    rod, _ = thread(diameter, neck, clearance=measured("thread_clearance"))
    # As wide as the lid, so the two read as one shape when it is screwed on.
    outer = diameter / 2 + measured("thread_clearance") / 2 + lid_wall
    body = height - neck
    jar = Cylinder(outer, body, align=(Align.CENTER, Align.CENTER, Align.MIN)) + Pos(0, 0, body) * rod
    # The inside narrows to the neck's bore at 45 degrees, so the shoulder prints without support.
    bore = diameter / 2 - thread_depth(thread_pitch(diameter)) - wall
    inside = outer - wall
    outline = Polyline((0, wall), (inside, wall), (inside, body - (inside - bore)), (bore, body), (bore, height + 1), (0, height + 1), close=True)
    cavity = revolve(make_face(Plane.XZ * outline), Axis.Z)
    return jar - cavity
