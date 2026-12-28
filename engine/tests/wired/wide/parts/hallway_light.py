from nurb import *
from nurb.electronics import *

@assembly
def hallway_light(floor_thick=4.0):
    stand = Pos(0,0,60)*Rot(0,0,180)*Rot(90,0,0)
    case = stand*use("lantern")
    back = stand*Pos(0,0,52.4)*Rot(0,180,0)*use("lantern_back")
    def sensor(name,x,y,z):
        k=known(name)
        return device(k,stand*Pos(x,y,z)*Rot(0,180,0)*true_shape(k),called=name,front="-Y",top="+Z")
    pico=sensor("pico",48,17,11)
    motion=sensor("motion",-38,18,12.5)
    daylight=sensor("daylight",6,18,7)
    lights=device(known("lights"),stand*Pos(0,-23,21.7)*Rot(90,0,0)*true_shape(known("lights")),called="lights",front="-Z",top="+Y")
    charger=device(known("charger"),called="charger")
    chain(pico,daylight,motion,lights)
    plug(charger,pico,{"USB":"USB","GND":"USB GND"})
    for x in [1.61,19.39]:
        room(pico,"behind",25,"Push-on wire sockets",at=(x,35.5),wide=3)
    runs(pico,"hall_glow")
    floor=obstacle(add_color(Pos(0,20,-floor_thick/2)*Box(195,115,floor_thick),"#bb926f"),"Hallway floor")
    return [case,back,pico,motion,daylight,lights,floor]

