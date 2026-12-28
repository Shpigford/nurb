import time

import air

while True:
    said = air.read()
    if said is None:
        print("state: check_air_plug")
    else:
        print("state:", "damp" if said[1] > 65 else "fine")
    time.sleep(10)
