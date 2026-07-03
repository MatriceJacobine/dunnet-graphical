#!/usr/bin/env python3
"""Complete winning playthrough of dunnet through the graphical stack.
Dynamic elements: door combination (random), egg location (random),
endgame questions (random selection).  Asserts final score 110/110."""

import json, re, sys, urllib.request

def api(path, body=None):
    req = urllib.request.Request(
        "http://127.0.0.1:8481" + path,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json"},
        method="POST" if body is not None else "GET")
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)

LOG = []
STATE = {}
def send(c):
    global STATE
    r = api("/api/cmd", {"cmd": c})
    STATE = r["state"] or STATE
    LOG.append((c, r["text"], r["prompt"]))
    if r["over"]:
        print("UNEXPECTED GAME OVER after:", c)
        print(r["text"])
        sys.exit(1)
    return r["text"] or ""

PHASE_A = [
    "take shovel", "e", "e", "dig", "take cpu", "se", "take food", "se",
    "drop food", "take key", "sw", "take bracelet", "ne", "nw", "nw",
    "ne", "ne", "in", "e", "examine bins", "w", "w",
    "put cpu in computer", "type", "toukmond", "robert",
    "uncompress paper.o", "exit", "read paper",
    "type", "ftp gamma", "anonymous", "secretpw", "binary",
    "send lamp.o", "send paper.o", "send shovel.o", "send bracelet.o",
    "send key.o", "quit", "rlogin gamma", "worms",
    "take all",
    "e", "n", "e", "take life", "d",
    "drop key", "drop paper", "drop shovel", "drop bracelet", "drop life",
    "u", "take weight", "d", "put weight on button", "take all",
    "nw", "u", "take floppy", "take rms", "se", "d", "nw", "ne",
    "w", "drop floppy", "s", "e",
    "turn dial clockwise", "turn dial clockwise", "turn dial clockwise",
    "turn dial counterclockwise", "turn dial counterclockwise",
    "turn dial counterclockwise",
    "w", "n", "take floppy", "e", "d", "nw", "u", "se", "d", "nw", "nw",
    "s", "s", "swim", "s", "put bracelet in chute", "s", "take gold",
    "e", "e", "n", "d", "sleep", "d", "sw", "e", "u", "dig",
    "take platinum",
    "d", "w", "w", "d", "e", "take towel", "d",
    "s", "s", "s", "put floppy in pc", "reset", "", "dir",
    "type foo.txt",       # -> combination
]

PHASE_B = [
    "exit",
    "n", "n", "n", "n", "n", "u", "examine box", "put key in box",
    "u", "u", "ne", "ne", "take axe", "d",
    "n", "d", "s", "examine urinal",
    "put gold in urinal", "put platinum in urinal", "put diamond in urinal",
    "flush",
    "n", "u", "w",
    "COMBO", "break cable", "exit",
    "take key", "e", "n", "take all", "w", "n",
    "e", "e", "e", "e", "e", "n", "take coins",
]

# serpentine over the town grid hunting the egg (random room 60-77)
HUNT = ["n", "n", "w", "s", "s", "s", "w", "n", "n", "n",
        "w", "s", "s", "s", "w", "n", "n", "n", "w", "s", "s"]

PHASE_C = [
    "in",                                # board bus at fifth-sycamore
    "w", "w", "w", "w", "w", "s", "s", "s",
    "nw",                                # the gate opens for the bus
    "out", "n", "take bone", "e", "n", "take jar", "take ruby",
    "e", "take glycerine", "s", "take acid",
    "put glycerine in jar", "put acid in jar", "switch switch",
    "w", "n", "examine bone",
    "s", "w", "s", "se",
    "n", "n", "e", "e", "e", "e",        # fourth-vermont
    "drop jar",                          # boom: fall into vermont station
    "in",                                # the train to museum station
    "n", "n", "d", "take amethyst", "u",
    "put amethyst in disposal", "put ruby in disposal",
    "put coins in disposal", "put silver in disposal",
    "put egg in disposal",
    "d", "ne",                           # peek at the endgame computer
    "sw", "u", "u", "w",                 # classroom via subway stairs
    "s", "w", "w", "s", "se", "s", "e", "s", "w",
    "score",
    "type", "rlogin endgame",
]

ANSWERS = {
    "password on the machine": "robert",
    "anonymous ftp": "secretpw",
    "places are there": "4",
    "login name": "toukmond",
    "price of the shovel": "20",
    "bus company": "mobytours",
    "last names in the mailroom": "collier",
    "cartoon character": "snoopy",
    "author of EMACS": "stallman",
    "megabytes of memory": "2",
    "named after a U.S. state": "vermont",
    "pounds did the weight": "10",
    "runs right over the subway": "fourth",
    "corners are there in town": "24",
    "type of bear": "grizzly",
    "found by digging": "platinum",
    "network protocol": "tcp/ip",
}
TREASURES = ["diamond", "bracelet", "gold", "platinum", "silver",
             "coins", "egg", "ruby", "amethyst"]

INIT_ROOMS = []
def question_pending():
    if not STATE.get("question"):
        return ""
    name = INIT_ROOMS[STATE["room"]] if INIT_ROOMS else ""
    return STATE["question"] if name.startswith("Question room") else ""

def answer_if_question():
    q = question_pending()
    n = 0
    while q:
        for k, v in ANSWERS.items():
            if k in q:
                send("answer " + v)
                break
        else:
            print("UNKNOWN QUESTION:", q); sys.exit(1)
        q = question_pending()
        n += 1
        if n > 3: print("stuck on question"); sys.exit(1)

def walk_answering(direction, target_room):
    for _ in range(24):
        answer_if_question()
        if STATE.get("room") == target_room:
            return
        send(direction)
    print(f"never reached room {target_room}"); sys.exit(1)

# ---------------- run --------------------------------------------------
r = api("/api/new", {})
STATE = r["state"]
INIT_ROOMS = r["init"]["rooms"]

combo = None
for c in PHASE_A:
    t = send(c)
    m = re.search(r"combination is (\d+)", t)
    if m: combo = m.group(1)
assert combo, "no combination found"
print("combination:", combo)

for c in PHASE_B:
    send(combo if c == "COMBO" else c)
assert STATE["room"] == 80, f"expected fifth-oaktree(80), at {STATE['room']}"

got_egg = False
for c in HUNT:
    if 18 in (STATE.get("objects") or []):
        send("take egg"); got_egg = True; break
    send(c)
if not got_egg:
    if 18 in (STATE.get("objects") or []):
        send("take egg"); got_egg = True
assert got_egg, "egg not found in town"
print("egg found in room", STATE["room"])

# walk to fifth-sycamore (82): east to column 5, then north
while STATE["room"] < 79:
    send("e")
while STATE["room"] != 82:
    send("n")

for c in PHASE_C:
    send(c)

assert STATE.get("endgame"), "endgame did not start"
assert STATE["room"] == 0, f"expected treasure room, at {STATE['room']}"
print("endgame! treasures in treasure room:", STATE["objects"])

# two shuttle trips through the question rooms
for trip in range(2):
    send("take all")
    send("n")
    walk_answering("n", 102)
    for t in TREASURES:
        send("drop " + t)
    if trip == 0:
        send("s")
        walk_answering("s", 0)

send("n")                    # winner's room
send("take mona")
send("s")
send("drop mona")
out = send("score")
print("FINAL SCORE OUTPUT:", out.strip())
assert "110" in out, "did not reach 110"
print("WON THE GAME THROUGH THE GRAPHICAL STACK ✔")
