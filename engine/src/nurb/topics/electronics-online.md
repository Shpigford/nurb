functions:
covers: a board that goes online over Wi-Fi: the weather or anything else from the internet, and a message to the person's phone, also when the computer is off

## A thing that goes online

It takes a board with Wi-Fi. To buy: `known("pico_w", soldered=True)`, a Pico W. When they have a Pico 2 W or an ESP32, take that. Say that before anything is bought. The network has to be an ordinary one at home, and many of these boards only know 2.4 GHz. One where a web page asks for a name, as in a hotel, doesn't work.

**Take nurb's own piece, and nothing else:** `save_code(name="online", source="ready")`, before your own program. Never change it: one that was changed is refused. No other network and no driver that goes online by itself.

```python
import time

import online

while True:
    temp = read()                                    # your own, None when the sensor doesn't answer
    state = "wire_loose" if temp is None else "too_warm" if temp > -12 else "cold"
    print("nurb state=%s" % state)
    if temp is not None:
        online.fine()                                # the sensor gives sensible values
    if state == "too_warm":
        online.tell("too_warm")                      # as long as it is so. The phone hears it once an hour at most
    online.step()                                    # once in each round, and never while something moves
    time.sleep(10)
```

- **`online.get("https://api.open-meteo.com/v1/forecast?...", every=1800)`** gives json or text, or None while there is none. Ask in each round: it fetches only every so many seconds and gives the last answer in between. Always say in the program what happens with None.
- **Name the design after the thing you can touch:** `weather_box`, not `door_weather`. The person reads "Connect your weather box to your Wi-Fi".
- **Name every address** in the design: `runs(board, "lamp", talks_to=("api.open-meteo.com",))`. In the program an address is written out up to the first `/` after it. What changes comes after that.
- **Where something moves or gets hot,** a pump, a motor, a servo, a heater, the program fetches nothing. It can only send a message, as below. Nothing from outside may start a motor.
- **The thing does its work without the internet.** A freezer alarm still beeps, a plant still drinks. Never wait for a network.
- `step()` and `get()` can take half a minute when the internet is bad. Turn every motor off before, and never call them while a button has to answer at once. The piece looks after the watchdog on the way.
- It keeps four addresses of `get()`. Call `fine()` at least every ten minutes: what was fine longer ago doesn't count.
- **nurb tries it for a pretend week,** also with no network, a slow one, one that comes and goes, a wrong password, a nurb.app that doesn't answer and a router that restarts at night. What the thing does by itself has to stay the same: an alarm beeps just as soon, a pump never runs closer together. It knows the sensor `air`, the small screen, the beeper, the button and the weather of `api.open-meteo.com`, with its search for a town. What it can't pretend, it says.
- `online.utc()` is the time in Greenwich, or None. For a thing that does something at a certain hour take `known("clock")`, which also knows it after a power cut.

### A message on the phone

The design says what the thing is called and every sentence it can send, up to 20:

```python
runs(pico, "freezer", called="the freezer alarm", tells={"too_warm": "The freezer is getting warm."})
```

- The program sends one with `online.tell("too_warm")`, its state written out there and never from a variable. One the design has no sentence for is refused.
- The phone shows that sentence and nothing else, so it can't carry a number. `says=` is what the page shows, and those sentences go to no phone.
- `called` begins with "the", because the phone also says "Nothing was heard from the freezer alarm".
- The person needs nurb's app on that phone, connected under Devices in nurb's Settings. Say so before anything is bought.
- They say yes to these sentences on the phone, and nurb asks them for it. When one changes, they are asked again. So write only what they would want to be called for.

**When they want it for a thing they have already,** change nothing at first. Show the exact sentences it would send, one to three, and say whether their board has Wi-Fi, by the board in the design: a Pico without a W, a CLUE and an Arduino have none. Then name the board that takes its place, a Pico W for a Pico, with the same holes and wires, and what it costs. Go on once they say yes.

When nothing was heard from it for three hours, the phone says that too. So call `online.fine()` only when the sensors are really fine: a thing with a broken sensor must fall silent.

### Private words

**Never ask for a password in the chat, and never write one down.** The person types the Wi-Fi in nurb when the code goes on the board, and nurb doesn't keep it. When somebody writes theirs in the chat, say that the AI's company has it now and that a new password is the safe way.

Another word that isn't for everybody, like where they live, or a key of a service, is a name in capitals: `import nurb_private`, then `nurb_private.PLACE`. Give the design the question the person reads for it, or it is refused: `runs(..., asks={"PLACE": "Which town is the weather for?"})`. They type it in the same place. Don't print it. For the weather, a tenth of a degree is near enough: say so when you ask for the place.
