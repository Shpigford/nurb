from nurb import *
from nurb.electronics import *
@assembly
def cookie_jar_alarm(lift=0.0, bought=False):
    drive("lift",through=(0,60),step=5)
    jar = obstacle(add_color(Pos(0,0,92)*Cylinder(70,184),"#b3d5d4",clear=True),"Cookie jar with lid")
    lid = obstacle(add_color(Pos(0,0,192+lift)*Cylinder(70,16),"#c18a51"),"Wooden lid")
    base = Pos(0,-71,162)*Rot(90,0,0)
    tray = base*use("alarm_tray")
    face = base*Pos(0,0,30)*Rot(180,0,0)*use("alarm_face")
    tab = Pos(0,-60,201+lift)*use("lid_tab")
    def tape(shape):
        return made(shape,"bought","Double-sided mounting tape")
    pads = [tape(Pos(0,-70,153)*Box(18,2,48)-Pos(0,0,100)*Cylinder(70,200)),tape(Pos(0,-53,200.5+lift)*Box(30,22,1)),tape(Pos(0,-74.5,203.9+lift)*Box(32,12,1)),tape(Pos(0,-90.5,200.5)*Box(32,12,1))]
    magnet = add_color(Pos(0,-74.5,207.65+lift)*Box(34,14,6.5),"#fffaf0")
    magnet = made(magnet,"bought","Magnet included with door contact") if bought else obstacle(magnet,"Magnet of the door switch")
    at = base*Pos(-15,0,6)*Rot(0,0,180)
    s = device(known("screws"),at*true_shape(known("screws")),called="terminals",front="-Y",top="-Z")
    p = device(known("pico"),at*Pos(0,0,10.1)*Box(21,51,1.6),called="pico",front="-Y",top="-Z")
    b = device(known("beeper"),base*Pos(25,0,15)*true_shape(known("beeper")),called="beeper",front="-Y",top="+Z")
    d = device(known("door"),Pos(0,-90.5,201)*true_shape(known("door")),called="contact",front="+Z",top="+Y")
    power = device(known("charger"),called="charger")
    chain(p,s,b)
    wire((d,"A"),(s,"GP14 screw"),"white",signal="door",through=tray)
    wire((d,"B"),(s,"GND screw"),"white",through=tray)
    plug(power,p,{"USB":"USB","GND":"USB GND"})
    room(p,"below",30,"USB plug and cable bend",at=-15,wide=11.5)
    runs(p,"cookie_alert",says={"starting":"Checking the lid.","closed":"The lid is closed and ready.","open_or_wire_loose":"The lid is open. If closed, align the magnet or check the wires.","check_beeper_plug":"Check the buzzer plug."},tries=("Line up the two white blocks, wait a second and lift the lid.","One short beep, then silence while open.","open_or_wire_loose"))
    return [jar,lid,pads[0],tray,s,p,b,face,pads[1],tab,pads[2],magnet,pads[3],d]
