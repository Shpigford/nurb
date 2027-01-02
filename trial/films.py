"""The films that are new in 1.56: nurb's bird feeder comes to its end, the tool wall gives each step its time, and its video is saved. films.py <the new nurb>"""
from common import *
import common
begin(); keep = with_motion(); say("less motion:", page("matchMedia('(prefers-reduced-motion: reduce)').matches"))
name, whole = shared("5Zeq5Qxe2b", "Bird feeder"); go_to(name, whole["name"]); film("Bird feeder")
name, whole = shared("VnKf6dXTpZ", "Tool wall"); go_to(name, whole["name"]); film("Tool wall"); common.LONGEST = 2700; time.sleep(3); shot("before-video"); saved_video("Tool wall", ("Wide",), there_already=True); stop(); say("DONE")
