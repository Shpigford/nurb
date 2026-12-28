from nurb import *
@part
def lid_tab():
    return add_color(extrude(RectangleRounded(39,44,6),2.4),"#24645f")
