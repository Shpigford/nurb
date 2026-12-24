from nurb import *

@part
def step_stool_foot(plywood=18.25625):
    """plywood: Thickness of the side panel that slides inside the foot."""
    gap = plywood + 0.4
    block = Pos(0,22.9,20.6375)*Box(gap+6.4,55.8,41.275)
    block = fillet(block.edges().filter_by(Axis.Z),3)
    boot = block - Pos(0,27,24.7625)*Box(gap,54,40)
    at = Pos(0,-5,33.3375)*Rot(-90,0,0)
    boot = boot - at*Pos(0,0,2.5)*Cylinder(2.3,7) - at*Pos(0,0,1.25)*Cone(4.5,2,2.5)

    return boot - Pos(0,10,0.22)*Cylinder(6.6,2.44)
