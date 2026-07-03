# Dunnet — Graphical Adventure

A LucasArts-style (SCUMM) point-and-click frontend for `dunnet.el`, the
classic Emacs text adventure by Ron Schnell.

![architecture] browser UI ⇄ `server.py` (HTTP) ⇄ `emacs --batch` running the
**unmodified** `dunnet.el` via `bridge.el`.

## Run

```sh
python3 graphical/server.py         # from the repo root (needs emacs + python3)
# open http://127.0.0.1:8481/
```

`DUNNET_PORT` overrides the port.

## Design: why actions match the CLI game exactly

The game logic is the original `dunnet.el`, byte-for-byte untouched, running
in batch mode exactly as `emacs -batch -l dunnet` does. `bridge.el` only
swaps the I/O functions (the same `fset`s that `dun--batch` itself performs)
and, before each input read, prints a JSON snapshot of the game state used
solely for *rendering* (which room to draw, which hotspots exist, what's in
the inventory).

Every interaction in the UI — verb clicks, hotspots, compass, terminal
typing — is translated into a single dunnet command line and fed to the real
parser. The sentence line is also directly editable, so any command you
could type in the CLI can be typed here. Consequently:

- **⇒** every graphical action *is* a CLI command, executed by the original
  engine, with identical effect on the world;
- **⇐** every CLI command is reachable graphically (at minimum via the
  sentence line, usually via verbs/hotspots too).

## UI

- **Scene**: procedural pixel-art for all 105 rooms (roads, the old
  building, maze, sauna, lake, cave, colored rooms, the ruined town grid
  with named street signs, museum, subway, endgame). Objects and scenery
  hotspots are drawn only when the engine reports them in the room.
- **Verbs**: dunnet's real verb set (Look at, Take, Drop, Put in, Dig, Eat,
  Feed, Press, Turn, Climb, Break, Shake, Type, Swim, Board, …). Verbs
  needing objects build a sentence from hotspot/inventory clicks; `turn`
  offers the clockwise/counterclockwise choice.
- **Compass**: all 12 dunnet directions (n/s/e/w/ne/nw/se/sw/up/down/in/out),
  with known exits highlighted (attempting a closed one gives the engine's
  own "You can't go that way." — same as the CLI).
- **Terminal overlay**: when the game enters its computer modes (the VAX
  `pokey` login/shell/ftp, the DOS PC, the endgame machine, the cave-door
  keypad), a green-phosphor CRT takes over the scene and all input is typed
  raw — these are real dunnet sub-modes, not a simulation.
- **Dark rooms** render as pitch black with a pair of eyes; movement is as
  fatal as it always was.
- **System row**: Score / Save / Restore / Help / Verbose / Quit map to
  those exact commands (save/restore prompt for the filename argument).

## Tests (`tests/`)

- `parity.py` — 56 mixed commands through the CLI and through this stack:
  transcripts must be byte-identical.
- `parity_deep.py` — 163 commands of the actual winning route (maze weight
  puzzle, sauna wax melt, lake swim, cave, DOS floppy boot, combination
  door, ethernet cable break): byte-identical transcripts after normalizing
  the three per-process random artifacts (boot clock, door combination, egg
  spawn room).
- `full_win.py` — plays dunnet to completion through the graphical stack,
  handling the random combination, hunting the randomly-placed egg, and
  answering the randomized endgame questions: asserts the engine's
  "You have won" at 110/110 points.

Run them with the server up: `python3 graphical/tests/parity.py` etc.

## Files

```
graphical/
  bridge.el        batch adapter: original game + state snapshots
  server.py        stdlib HTTP server owning the emacs subprocess
  static/
    index.html     layout: stage, sentence line, verbs, compass, inventory
    style.css      SCUMM-style chrome, CRT terminal, game-over screen
    sprites.js     palette, 16x16 item icons, scenery props, player sprite
    scenes.js      per-room pixel-art backgrounds + hotspot placement
    game.js        sentence builder, hotspots, terminal, API client
  tests/           parity + full-win tests (see above)
```
