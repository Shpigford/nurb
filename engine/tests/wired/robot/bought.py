"""A small robot's electronics: twelve servos on one driver, for the pictures and steps of something big."""
from nurb.electronics import *

HERE = [("Made up for this test", "from the test")]
SERVO = component(
    "Micro servo", {"SIG": io(3.3, high=6.0), "V+": need(5.0, low=4.8, high=6.0, takes=250, peak=600), "GND": ground()}, HERE,
    face={
        "name": "Servo",
        "size": [12.2, 23], "color": "sky", "corner": 1, "thick": 22,
        "pieces": [
            {"piece": "box", "at": [0.2, -3.6], "size": [11.8, 30.2], "color": "sky", "corner": 0.8, "high": 0.1},
            {"piece": "round", "at": [6.1, 16.8], "across": 8.2, "kind": "plain", "color": "white"},
            {"piece": "box", "at": [5, 5], "size": [2.2, 13], "color": "white", "corner": 1.1, "high": 5},
            {"piece": "round", "at": [6.1, 16.8], "across": 2, "kind": "plain", "color": "silver"},
            {"piece": "cable", "names": ["SIG", "V+", "GND"], "colors": ["orange", "red", "brown"], "at": [6.1, -3.6], "side": "top"},
            {"piece": "which", "at": [6.1, -1.9], "high": 2.05},
        ],
    },
)
DRIVER = component(
    "Servo driver, 16 channels",
    {
        "VCC": need(5.0, low=3.0, high=5.5, takes=10), "GND": ground(), "V+": need(5.0, low=4.8, high=6.0),
        **{name: it for n in range(16) for name, it in ((f"S{n}", io(5.0, label=str(n))), (f"{n}+", pad(label=str(n))), (f"{n}-", ground(label=str(n))))},
    },
    HERE, same=[("V+", *(f"{n}+" for n in range(16)))],
    face={
        "name": "Servo driver",
        "size": [62.2, 25.4], "color": "navy", "corner": 2.5,
        "pieces": [
            {"piece": "hole", "at": [[3.2, 3.2], [59, 3.2], [3.2, 22.2], [59, 22.2]], "across": 2.5},
            {"piece": "pins", "high": 1.3, "names": ["GND", "OE", "SCL", "SDA", "VCC", "V+"], "from": [1.9, 6.2], "to": [1.9, 18.9], "pins": ["GND left", "OE left", "SCL left", "SDA left", "VCC", "V+ left"]},
            {"piece": "pins", "high": 1.3, "names": ["GND", "OE", "SCL", "SDA", "VCC", "V+"], "from": [60.3, 6.2], "to": [60.3, 18.9], "pins": ["GND right", "OE right", "SCL right", "SDA right", "VCC right", "V+ right"]},
            {"piece": "pins", "header": True, "names": ["0", "1", "2", "3"], "from": [6.99, 18.9], "to": [14.61, 18.9], "names_go": "above", "high": 1.3, "pins": ["S0", "S1", "S2", "S3"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [6.99, 21.44], "to": [14.61, 21.44], "pins": ["0+", "1+", "2+", "3+"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [6.99, 23.98], "to": [14.61, 23.98], "pins": ["0-", "1-", "2-", "3-"]},
            {"piece": "pins", "header": True, "names": ["4", "5", "6", "7"], "from": [19.69, 18.9], "to": [27.31, 18.9], "names_go": "above", "high": 1.3, "pins": ["S4", "S5", "S6", "S7"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [19.69, 21.44], "to": [27.31, 21.44], "pins": ["4+", "5+", "6+", "7+"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [19.69, 23.98], "to": [27.31, 23.98], "pins": ["4-", "5-", "6-", "7-"]},
            {"piece": "pins", "header": True, "names": ["8", "9", "10", "11"], "from": [34.93, 18.9], "to": [42.55, 18.9], "names_go": "above", "high": 1.3, "pins": ["S8", "S9", "S10", "S11"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [34.93, 21.44], "to": [42.55, 21.44], "pins": ["8+", "9+", "10+", "11+"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [34.93, 23.98], "to": [42.55, 23.98], "pins": ["8-", "9-", "10-", "11-"]},
            {"piece": "pins", "header": True, "names": ["12", "13", "14", "15"], "from": [47.63, 18.9], "to": [55.25, 18.9], "names_go": "above", "high": 1.3, "pins": ["S12", "S13", "S14", "S15"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [47.63, 21.44], "to": [55.25, 21.44], "pins": ["12+", "13+", "14+", "15+"]},
            {"piece": "pins", "header": True, "names": ["", "", "", ""], "from": [47.63, 23.98], "to": [55.25, 23.98], "pins": ["12-", "13-", "14-", "15-"]},
            {"piece": "word", "says": "PWM", "at": [31.1, 19.5], "high": 1.6},
            {"piece": "word", "says": "V+", "at": [31.1, 22], "high": 1.6},
            {"piece": "word", "says": "GND", "at": [31.1, 24.6], "high": 1.6},
            {"piece": "terminal", "at": [27.6, 0.2], "size": [7, 7], "color": "black", "wires": 2, "wires_from": "top", "names": ["V+", "GND"], "pins": ["V+", "GND"]},
            {"piece": "chip", "at": [29.2, 10.2], "size": [3.9, 6]},
            {"piece": "box", "at": [18.8, 1.2], "size": [6.2, 5.2]},
            {"piece": "round", "at": [11.6, 4.6], "across": 6},
            {"piece": "chip", "at": [10, 13], "size": [3, 2]},
            {"piece": "chip", "at": [16.4, 13], "size": [3, 2]},
            {"piece": "chip", "at": [43.7, 13], "size": [3, 2]},
            {"piece": "chip", "at": [50.2, 13], "size": [3, 2]},
            {"piece": "word", "says": "Servo driver, 16 channels", "at": [46.4, 8.6], "high": 1.3},
        ],
    },
)
POWER = component(
    "5 V supply, 10 A", {"+": supply(5.0, gives=10000), "-": ground()}, HERE,
    face={
        "name": "5 V supply",
        "size": [34, 22], "color": "black", "corner": 2, "thick": 14,
        "pieces": [
            {"piece": "word", "at": [14, 10.6], "says": "5 V, 10 A", "high": 3.2},
            {"piece": "word", "at": [14, 15.2], "says": "supply", "high": 2.4},
            {"piece": "terminal", "at": [31, 4], "size": [6, 14], "wires_from": "right", "names": ["+", "-"]},
        ],
    },
)
