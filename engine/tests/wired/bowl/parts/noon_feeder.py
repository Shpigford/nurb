from nurb import *
from nurb.electronics import *
@assembly
def noon_feeder(opening=0.0):
    tray=use("cradle")
    cover=Pos(0,0,42)*use("clock_cover")
    dial=Pos(-53,56.4,22)*Rot(-90,0,0)*use("time_dial")
    lid=hinge(Pos(0,0,46.2)*use("swing_lid"),axis=Axis((0,90,0),(0,0,1)),through=(0,120),at=opening,name="Lunch lid")
    bowl=Pos(0,0,23)*Cylinder(65,40)-Pos(0,0,25)*Cylinder(63.8,41)
    dish=obstacle(add_color(bowl,"#bac5ca"),"Your steel bowl")
    loc=Pos(43,107.5,11)
    base=device(known("screws"),loc*true_shape(known("screws")),called="terminals",front="+Z",top="+Y")
    pico=device(known("pico"),loc*Pos(0,0,10.1)*Box(21,51,1.6),called="pico",front="+Z",top="+Y")
    display=device(known("screen"),Pos(-95,78.5,22)*Rot(90,0,0)*true_shape(known("screen")),called="screen",front="-Y")
    knob=device(known("knob"),Pos(-53,80,22)*Rot(90,0,0)*true_shape(known("knob")),called="knob",front="-Y")
    motor=device(known("servo"),Pos(5.5,95.9,33)*Rot(90,0,0)*true_shape(known("servo")),called="servo",front="-Y")
    lead=device(known("servo_cable"),called="adapter")
    charger=device(known("charger"),called="charger")
    chain(pico,base,knob,display)
    plug(lead,motor,{"black plug":"brown","red plug":"red","white plug":"yellow"})
    wire((lead,"red"),(base,"VSYS screw"),"red")
    wire((lead,"black"),(base,"GND screw"),"black")
    wire((lead,"white"),(base,"GP16 screw"),"white",signal="servo")
    plug(charger,pico,{"USB":"USB","GND":"USB GND"})
    room(pico,"above",30,"USB plug and cable bend",wide=12)
    runs(pico,"lunchtime")
    servo_arm(motor,lid,at=145,to=25,over=True)
    return [tray,cover,dial,lid,dish,base,pico,display,knob,motor]

