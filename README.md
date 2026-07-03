# Dunnet — Graphical Adventure

[Dunnet](https://en.wikipedia.org/wiki/Dunnet_(video_game)) by Ron Schnell,
the text adventure that ships inside GNU Emacs, turned into a
LucasArts-style (SCUMM) point-and-click graphical adventure — **without
changing a single line of the game**.

**▶ [`graphical/playthrough.mp4`](graphical/playthrough.mp4)** — a full
11-minute winning playthrough (110/110 points) recorded live in the UI.

## How to play

```sh
python3 graphical/server.py     # needs emacs and python3, no other deps
# open http://127.0.0.1:8481/
```

## The trick

`dunnet.el` here is byte-for-byte the file from Emacs 30. It runs in batch
mode under `emacs --batch`, exactly as `emacs -batch -l dunnet` always has.
A 100-line adapter (`graphical/bridge.el`) performs the same I/O `fset`s as
dunnet's own `dun--batch` and additionally emits a JSON snapshot of the
world before each read — used by the browser **only to decide what to
draw**. Every click (verb + hotspot, compass arrow, inventory icon, CRT
keystroke) is translated into one ordinary dunnet command line and fed to
the original parser.

So an action is possible in the graphical game **if and only if** it is
possible at the CLI, with the identical effect: the transcripts are
byte-identical (see `graphical/tests/`, which replay 160+ command routes
through both stacks and diff the output, and `full_win.py`, which wins the
whole game through the graphical stack).

The VAX login, ftp, DOS floppy boot and endgame sessions are the real
dunnet sub-parsers rendered as a green-phosphor CRT. The maze is still the
maze. The grue still eats you.

See [`graphical/README.md`](graphical/README.md) for architecture details.

## License

GNU General Public License v3 or later, same as `dunnet.el` itself
(Copyright (C) 1992–2025 Free Software Foundation; author Ron Schnell).
The graphical frontend in `graphical/` is distributed under the same terms.
