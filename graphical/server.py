#!/usr/bin/env python3
"""HTTP bridge between the SCUMM-style web UI and the real dunnet.el engine.

The game logic is the unmodified dunnet.el running under `emacs --batch`.
This server only pipes raw command lines in and game text + render-state out,
so anything possible here is possible in the CLI game and vice versa.
"""

import json
import os
import queue
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
BRIDGE = os.path.join(HERE, "bridge.el")

INIT_MARK = "##INIT##"
STATE_MARK = "##STATE##"
AWAIT_MARK = "##AWAIT##"
OVER_MARK = "##GAMEOVER##"


class Game:
    """Owns one emacs batch process running dunnet via bridge.el."""

    def __init__(self):
        self.lock = threading.Lock()
        self.events = queue.Queue()
        self.init_data = None
        self.last_state = None
        self.last_text = ""
        self.last_prompt = ""
        self.over = False
        self.proc = subprocess.Popen(
            ["emacs", "-Q", "--batch", "-l", BRIDGE],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            bufsize=1,
            cwd=HERE,
        )
        threading.Thread(target=self._reader, daemon=True).start()
        # Wait for the initial room description + first AWAIT.
        first = self.events.get(timeout=60)
        self.last_text, self.last_state, self.last_prompt, self.over = first

    def _reader(self):
        """Accumulate stdout; push (text, state, prompt, over) at each AWAIT."""
        buf = []
        state = None
        for line in self.proc.stdout:
            line = line.rstrip("\n")
            if line.startswith(INIT_MARK):
                self.init_data = json.loads(line[len(INIT_MARK):])
            elif line.startswith(STATE_MARK):
                state = json.loads(line[len(STATE_MARK):])
            elif line == AWAIT_MARK or line == OVER_MARK:
                text = "\n".join(buf)
                prompt = ""
                # The interactive prompt ('>', '$ ', 'login: ', 'ftp> ' ...)
                # is printed without a newline: it is the last line of text.
                if line == AWAIT_MARK and buf:
                    prompt = buf[-1]
                    text = "\n".join(buf[:-1])
                self.events.put((text, state, prompt, line == OVER_MARK))
                buf = []
                state = None
            else:
                buf.append(line)
        # Process exited without a GAMEOVER marker (crash / killed).
        self.events.put(("\n".join(buf), state, "", True))

    def send(self, cmd):
        """Send one raw command line, return (text, state, prompt, over)."""
        with self.lock:
            if self.over or self.proc.poll() is not None:
                return (self.last_text, self.last_state, "", True)
            self.proc.stdin.write(cmd + "\n")
            self.proc.stdin.flush()
            text, state, prompt, over = self.events.get(timeout=120)
            self.last_text, self.last_state = text, state
            self.last_prompt, self.over = prompt, over
            return (text, state, prompt, over)

    def kill(self):
        try:
            self.proc.kill()
        except OSError:
            pass


game = None
game_lock = threading.Lock()


def new_game():
    global game
    with game_lock:
        if game:
            game.kill()
        game = Game()
        return game


CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".png": "image/png",
}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _payload(self, text, state, prompt, over):
        return {
            "text": text,
            "state": state,
            "prompt": prompt,
            "over": over,
            "init": game.init_data,
        }

    def do_GET(self):
        if self.path == "/api/init":
            g = game or new_game()
            self._json(self._payload(g.last_text, g.last_state,
                                     g.last_prompt, g.over))
            return
        path = self.path.split("?")[0]
        if path == "/":
            path = "/index.html"
        fpath = os.path.normpath(os.path.join(STATIC, path.lstrip("/")))
        if not fpath.startswith(STATIC) or not os.path.isfile(fpath):
            self.send_error(404)
            return
        ext = os.path.splitext(fpath)[1]
        with open(fpath, "rb") as f:
            body = f.read()
        self.send_response(200)
        self.send_header("Content-Type",
                         CONTENT_TYPES.get(ext, "application/octet-stream"))
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length) or "{}")
        if self.path == "/api/cmd":
            cmd = body.get("cmd", "")
            if "\n" in cmd or "\r" in cmd:
                self._json({"error": "one command line at a time"}, 400)
                return
            g = game or new_game()
            try:
                text, state, prompt, over = g.send(cmd)
            except queue.Empty:
                self._json({"error": "game did not respond"}, 504)
                return
            self._json(self._payload(text, state, prompt, over))
        elif self.path == "/api/new":
            g = new_game()
            self._json(self._payload(g.last_text, g.last_state,
                                     g.last_prompt, g.over))
        else:
            self.send_error(404)


def main():
    port = int(os.environ.get("DUNNET_PORT", "8481"))
    new_game()
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Dunnet graphical adventure: http://127.0.0.1:{port}/")
    server.serve_forever()


if __name__ == "__main__":
    main()
