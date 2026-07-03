#!/usr/bin/env python3
"""Deep byte-parity test over the winning route's deterministic segment.

Feeds the identical command list to (a) pristine CLI batch dunnet via an
interactive pipe driver and (b) the graphical stack.  Each side parses its
own random door combination mid-run.  After normalizing the two per-process
random artifacts (boot clock time, combination digits), the transcripts
must be byte-identical.
"""

import json, os, re, select, subprocess, time, urllib.request

DUNNET_DIR = "/home/solene/Documents/dunnet"

# winning route up to the town (egg location randomness starts there)
CMDS = [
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
    "type foo.txt",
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
    "score",
]

COMBO_RE = re.compile(r"combination is (\d+)")


def normalize(s):
    s = s.replace("\r", "")
    s = re.sub(r"Current time is \d\d:\d\d:\d\d", "Current time is XX:XX:XX", s)
    s = re.sub(r"combination is \d+", "combination is NNN", s)
    # the egg spawns at a random intersection per process (same class of
    # randomness as the combination); drop its room-listing line
    s = re.sub(r"There is a jewel-encrusted egg here\.\n", "", s)
    return "\n".join(line.rstrip() for line in s.split("\n")).rstrip()


def run_cli():
    p = subprocess.Popen(
        ["emacs", "-Q", "-batch", "-L", ".", "-l", "dunnet", "-f", "dunnet"],
        stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL, cwd=DUNNET_DIR)
    fd = p.stdout.fileno()
    out = b""

    def read_quiet(quiet=0.5, cap=15.0):
        nonlocal out
        start, last = time.time(), time.time()
        while time.time() - start < cap:
            r, _, _ = select.select([fd], [], [], 0.1)
            if r:
                chunk = os.read(fd, 65536)
                if not chunk:
                    return
                out += chunk
                last = time.time()
            elif time.time() - last > quiet:
                return

    read_quiet()
    combo = None
    for c in CMDS:
        if c == "COMBO":
            c = combo or "000"
        p.stdin.write((c + "\n").encode())
        p.stdin.flush()
        read_quiet()
        if combo is None:
            m = COMBO_RE.search(out.decode("utf-8", "replace"))
            if m:
                combo = m.group(1)
    p.kill()
    return out.decode("utf-8", "replace")


def api(path, body=None):
    req = urllib.request.Request(
        "http://127.0.0.1:8481" + path,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json"},
        method="POST" if body is not None else "GET")
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def run_gui():
    r = api("/api/new", {})
    chunks = [(r["text"], r["prompt"])]
    combo = None
    for c in CMDS:
        if c == "COMBO":
            c = combo or "000"
        r = api("/api/cmd", {"cmd": c})
        chunks.append((r["text"], r["prompt"]))
        if combo is None:
            m = COMBO_RE.search(r["text"] or "")
            if m:
                combo = m.group(1)
        if r["over"]:
            break
    out = ""
    for text, prompt in chunks:
        out += (text + "\n" if text else "") + prompt
    return out


cli = normalize(run_cli())
gui = normalize(run_gui())

if cli == gui:
    print("DEEP PARITY OK — transcripts byte-identical after normalization")
    print("  chars: %d, commands: %d" % (len(cli), len(CMDS)))
    for probe in ["Sending binary file", "wax", "grue", "Whoooosh",
                  "A>", "the box begins to shake", "Connection closed",
                  "scored"]:
        print("  contains %-28r %s" % (probe, probe in cli))
else:
    import difflib
    print("DEEP PARITY FAILED")
    n = 0
    for line in difflib.unified_diff(cli.split("\n"), gui.split("\n"),
                                     "cli", "gui", lineterm=""):
        print(line)
        n += 1
        if n > 80:
            break
