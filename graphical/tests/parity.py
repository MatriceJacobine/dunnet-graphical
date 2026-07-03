#!/usr/bin/env python3
"""Parity test: the same command script through (a) plain CLI batch dunnet
and (b) the graphical stack (HTTP server + bridge.el).  The reconstructed
transcripts must be byte-identical."""

import json
import subprocess
import urllib.request

DUNNET_DIR = "/home/solene/Documents/dunnet"

CMDS = [
    # intro area: items, digging, invalid commands
    "look", "take shovel", "examine shovel", "e", "w", "e", "e",
    "dig", "take cpu", "examine cpu",
    "swim", "press button", "turn dial clockwise", "answer 42",
    # bear, key, building
    "se", "take food", "se", "feed bear", "take key", "inventory",
    "nw", "nw", "ne", "ne", "in", "w",
    "put cpu in computer", "type",
    # unix session incl. ftp (binary send lands in receiving room)
    "toukmond", "robert", "ls", "echo hi there", "uncompress paper.o",
    "ls", "cat paper.o", "ftp gamma", "anonymous", "secretpw",
    "type binary", "send shovel.o", "quit", "exit",
    # second login skips the login prompt
    "type", "exit",
    # meadow through the north door, items
    "e", "n", "take license", "take silver", "examine license",
    # back inside, up to the weight room via receiving room? (fails: parity of errors)
    "s", "w",
    # maze trek: weight on button opens the NW passage
    "e", "e",              # errors: no exit that way from mailroom etc.
    "score", "help",
    "quit",
]


def normalize(s):
    # trailing spaces at line ends differ never; just normalize final ws
    return "\n".join(line.rstrip() for line in s.replace("\r", "").split("\n")).rstrip()


def run_cli():
    p = subprocess.run(
        ["emacs", "-Q", "-batch", "-L", ".", "-l", "dunnet", "-f", "dunnet"],
        input="\n".join(CMDS) + "\n",
        capture_output=True, text=True, cwd=DUNNET_DIR, timeout=120)
    return p.stdout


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
    for c in CMDS:
        r = api("/api/cmd", {"cmd": c})
        chunks.append((r["text"], r["prompt"]))
        if r["over"]:
            break
    out = ""
    for text, prompt in chunks:
        out += (text + "\n" if text else "") + prompt
    return out


cli = normalize(run_cli())
gui = normalize(run_gui())

if cli == gui:
    print("PARITY OK — transcripts identical (%d chars, %d commands)"
          % (len(cli), len(CMDS)))
else:
    import difflib
    print("PARITY FAILED")
    for line in difflib.unified_diff(cli.split("\n"), gui.split("\n"),
                                     "cli", "gui", lineterm=""):
        print(line)
