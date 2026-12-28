from nurb import *
from nurb.electronics import *

@assembly
def freezer_alarm():
    base=use("alarm_tray")
    cover=Pos(0,0,27.4)*Rot(0,180,0)*use("alarm_cover")
    mount=Pos(-17,0,6)
    screws=device(known("screws"),mount*true_shape(known("screws")),called="screws",front="+Z",top="+Y")
    pico=device(known("pico"),mount*Pos(0,0,10.1)*Box(21,51,1.6),called="pico",front="+Z",top="+Y")
    buzzer=device(known("beeper"),Pos(26,5,6)*true_shape(known("beeper")),called="beeper",front="+Z",top="+Y")
    sensor=device(known("door"),Pos(-25,-53,0)*true_shape(known("door")),called="door",front="+Z",top="+Y")
    magnet=obstacle(add_color(Pos(-25,-76,3.25)*Box(34,14,6.5),"#ffffff"),"Door magnet")
    frame=obstacle(add_color(Pos(0,18,-5)*Box(140,160,10),"#e5e8ed"),"Left freezer side")
    panel=obstacle(add_color(Pos(0,-87,-5)*Box(140,40,10),"#f4f5f8"),"Door edge")
    charger=device(known("charger"),called="charger")
    chain(pico,screws,buzzer)
    wire((sensor,"A"),(screws,"GP14 screw"),"white",signal="door",how="Feed both leads through the narrow notch and tighten the screw")
    wire((sensor,"B"),(screws,"GND screw"),"white")
    plug(charger,pico,{"USB":"USB","GND":"USB GND"})
    runs(pico,"reminder")
    room(buzzer,"above",8,"Clear space over the sounder")
    return [base,screws,pico,buzzer,cover,sensor,magnet,frame,panel]

