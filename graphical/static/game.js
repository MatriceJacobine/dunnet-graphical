/* game.js — SCUMM-style frontend for dunnet.
   Every user interaction is translated into a real dunnet command line and
   sent to the unmodified engine; the UI never mutates game state itself. */

"use strict";

/* ---------- verb definitions ----------------------------------------- */
/* template: how the dunnet command is assembled.  {o} = first object,
   {o2} = second object.  choice: extra word picked from a mini-menu. */
const VERBS = [
  { label: "Look at", tpl: "examine {o}" },
  { label: "Take",    tpl: "take {o}" },
  { label: "Drop",    tpl: "drop {o}" },
  { label: "Put in",  tpl: "put {o} in {o2}" },
  { label: "Read",    tpl: "read {o}" },
  { label: "Dig",     tpl: "dig" },
  { label: "Eat",     tpl: "eat {o}" },
  { label: "Feed",    tpl: "feed {o}" },
  { label: "Press",   tpl: "press {o}" },
  { label: "Turn",    tpl: "turn {o} {choice}", choices: ["clockwise", "counterclockwise"] },
  { label: "Climb",   tpl: "climb {o}" },
  { label: "Break",   tpl: "break {o}" },
  { label: "Shake",   tpl: "shake {o}" },
  { label: "Type",    tpl: "type" },
  { label: "Swim",    tpl: "swim" },
  { label: "Board",   tpl: "in" },
  { label: "Get off", tpl: "out" },
  { label: "Sleep",   tpl: "sleep" },
];

const DIRS = [
  ["nw", "NW"], ["n", "N"], ["ne", "NE"],
  ["w", "W"],   [null, "·"], ["e", "E"],
  ["sw", "SW"], ["s", "S"], ["se", "SE"],
];
const UPDOWN = [["up", "UP"], ["down", "DOWN"], ["in", "IN"], ["out", "OUT"]];
/* order of dunnet's dungeon-map columns */
const EXIT_COLS = ["n", "s", "e", "w", "ne", "se", "nw", "sw", "up", "down", "in", "out"];

/* ---------- app state ------------------------------------------------- */
let INIT = null;          // static game data from the engine
let STATE = null;         // last state snapshot
let PROMPT = ">";
let OVER = false;
let busy = false;

let curVerb = null;       // selected verb def
let slotObjs = [];        // object names filled so far
let termBuf = "";         // terminal transcript

const $ = (s) => document.querySelector(s);
const sceneCanvas = $("#scene");
const sctx = sceneCanvas.getContext("2d");

/* ---------- helpers ---------------------------------------------------- */
function objName(id) {
  return (INIT && INIT.objnames[String(id)]) || "that";
}

function inTerminal() {
  return !OVER && STATE && (STATE.mode !== "dungeon" || PROMPT !== ">");
}

function sentencePreview() {
  if (!curVerb) return "";
  let s = curVerb.tpl;
  s = s.replace("{o}", slotObjs[0] || "…");
  s = s.replace("{o2}", slotObjs[1] || "…");
  s = s.replace("{choice}", "…");
  return s;
}

function setSentence(text) { $("#sentence").value = text; }

/* ---------- server API -------------------------------------------------- */
async function api(path, body) {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error("server error " + res.status);
  return res.json();
}

async function send(cmd) {
  if (busy || OVER) return;
  busy = true;
  setSentence(cmd);
  try {
    const r = await api("/api/cmd", { cmd });
    applyResponse(r, cmd);
  } catch (e) {
    $("#msg").textContent = "Connection to the game engine lost: " + e.message;
  } finally {
    busy = false;
    clearVerb();
  }
}

function applyResponse(r, echoCmd) {
  const wasTerm = inTerminal();
  INIT = r.init || INIT;
  if (r.state) STATE = r.state;
  PROMPT = r.prompt || "";
  OVER = r.over;

  if (inTerminal()) {
    if (echoCmd !== undefined && wasTerm) termBuf += echoCmd + "\n";
    if (r.text) termBuf += r.text + "\n";
    renderAll();
    $("#termprompt").textContent = PROMPT;
    const tt = $("#termtext");
    tt.textContent = termBuf;
    tt.scrollTop = tt.scrollHeight;
    $("#terminput").focus();
    return;
  }
  // leaving (or not in) terminal: reset transcript, show text as subtitles
  if (termBuf) termBuf = "";
  showMessage(r.text);
  renderAll();
  if (OVER) {
    $("#gameover-text").textContent = r.text || "The game has ended.";
    $("#gameover").classList.remove("hidden");
  }
}

function showMessage(text) {
  const el = $("#msg");
  el.textContent = (text || "").trim();
  el.classList.toggle("scrollable", el.scrollHeight > el.clientHeight);
  el.scrollTop = 0;
}

/* ---------- rendering --------------------------------------------------- */
function renderAll() {
  if (!STATE || !INIT) return;
  $("#roomname").textContent = OVER ? "GAME OVER" : (INIT.rooms[STATE.room] || "");
  $("#score").textContent = "Score: " + (STATE.score ?? 0);

  renderSceneAndHotspots();
  renderInventory();
  renderCompass();

  // terminal overlay
  $("#terminal").classList.toggle("hidden", !inTerminal());
  $("#terminal").classList.toggle("dos", STATE.mode === "dos");

  // endgame question bar
  const showQ = !inTerminal() && !OVER && STATE.question &&
                STATE.question.length > 0 &&
                (INIT.rooms[STATE.room] || "").startsWith("Question room");
  $("#question").classList.toggle("hidden", !showQ);
  if (showQ) $("#qtext").textContent = STATE.question;
}

function renderSceneAndHotspots() {
  const hs = renderScene(sctx, STATE, INIT);
  const layer = $("#hotspots");
  layer.innerHTML = "";
  if (inTerminal() || OVER) return;

  const sx = layer.clientWidth / SCENE_W, sy = layer.clientHeight / SCENE_H;

  for (const h of hs) {
    if (!h.name) continue;
    const d = document.createElement("div");
    d.className = "hotspot";
    d.style.left = (h.x * sx) + "px";
    d.style.top = (h.y * sy) + "px";
    d.style.width = (h.w * sx) + "px";
    d.style.height = (h.h * sy) + "px";
    d.title = h.name;
    d.addEventListener("mouseenter", () =>
      setSentence(curVerb ? sentencePreview().replace("…", h.name) : "examine " + h.name));
    d.addEventListener("mouseleave", () => setSentence(sentencePreview()));
    d.addEventListener("click", () => clickObject(h.name));
    layer.appendChild(d);
  }

  // exit arrows from the live exits row (dunnet's own map data)
  // positions are percentages of the stage
  const arrows = {
    nw: [6, 2, "◤"],  n: [46, 2, "▲"],  ne: [86, 2, "◥"],  up: [26, 2, "⇧"],
    sw: [6, 84, "◣"], s: [46, 84, "▼"], se: [86, 84, "◢"], down: [26, 84, "⇩"],
    w: [1, 44, "◀"],  e: [93, 44, "▶"], in: [66, 2, "IN"], out: [66, 84, "OUT"],
  };
  (STATE.exits || []).forEach((dest, i) => {
    if (dest === -1) return;
    const dir = EXIT_COLS[i];
    const a = arrows[dir];
    if (!a) return;
    const d = document.createElement("div");
    d.className = "exitarrow";
    d.textContent = a[2];
    if (a[2].length > 1) d.style.fontSize = "15px";
    d.style.left = a[0] + "%";
    d.style.top = a[1] + "%";
    d.title = "Go " + dir;
    d.addEventListener("mouseenter", () => setSentence(dir));
    d.addEventListener("mouseleave", () => setSentence(sentencePreview()));
    d.addEventListener("click", () => send(dir));
    layer.appendChild(d);
  });
}

function renderInventory() {
  const inv = $("#inventory");
  inv.innerHTML = "";
  for (const id of STATE.inventory || []) {
    const cell = document.createElement("div");
    cell.className = "invitem";
    let name = objName(id);
    let title = (INIT.objlabels[id] || name);
    if (id === 19 && STATE.jar && STATE.jar.length)
      title += " (contains: " + STATE.jar.map(objName).join(", ") + ")";
    cell.title = title;
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    drawBitmap(c.getContext("2d"), iconFor(id), 0, 0, 1);
    cell.appendChild(c);
    cell.addEventListener("mouseenter", () =>
      setSentence(curVerb ? sentencePreview().replace("…", name) : "examine " + name));
    cell.addEventListener("mouseleave", () => setSentence(sentencePreview()));
    cell.addEventListener("click", () => clickObject(name));
    inv.appendChild(cell);
  }
  // objects inside the jar are separately addressable in dunnet
  for (const id of STATE.jar || []) {
    if (!(STATE.inventory || []).includes(19)) break;
    const cell = document.createElement("div");
    cell.className = "invitem";
    cell.style.opacity = ".65";
    const name = objName(id);
    cell.title = name + " (in jar)";
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    drawBitmap(c.getContext("2d"), iconFor(id), 0, 0, 1);
    cell.appendChild(c);
    cell.addEventListener("click", () => clickObject(name));
    inv.appendChild(cell);
  }
}

function renderCompass() {
  const grid = $("#compass-grid");
  if (!grid.childElementCount) {
    for (const [dir, lab] of DIRS) {
      const b = document.createElement("button");
      b.className = "dir" + (dir ? "" : " center");
      b.textContent = lab;
      if (dir) {
        b.dataset.dir = dir;
        b.addEventListener("click", () => send(dir));
        b.addEventListener("mouseenter", () => setSentence(dir));
        b.addEventListener("mouseleave", () => setSentence(sentencePreview()));
      }
      grid.appendChild(b);
    }
    const ud = $("#updown");
    for (const [dir, lab] of UPDOWN) {
      const b = document.createElement("button");
      b.className = "dir";
      b.textContent = lab;
      b.dataset.dir = dir;
      b.addEventListener("click", () => send(dir));
      b.addEventListener("mouseenter", () => setSentence(dir));
      b.addEventListener("mouseleave", () => setSentence(sentencePreview()));
      ud.appendChild(b);
    }
  }
  const exits = STATE.exits || [];
  document.querySelectorAll(".dir[data-dir]").forEach((b) => {
    const i = EXIT_COLS.indexOf(b.dataset.dir);
    b.classList.toggle("open", i >= 0 && exits[i] !== undefined && exits[i] !== -1);
  });
}

/* ---------- sentence building ------------------------------------------ */
function clearVerb() {
  curVerb = null;
  slotObjs = [];
  document.querySelectorAll(".verb").forEach((v) => v.classList.remove("selected"));
  setSentence("");
}

function pickVerb(v, btn) {
  curVerb = v;
  slotObjs = [];
  document.querySelectorAll(".verb").forEach((b) => b.classList.remove("selected"));
  btn.classList.add("selected");
  if (!v.tpl.includes("{o}")) {         // objectless verb fires immediately
    send(v.tpl);
    return;
  }
  setSentence(sentencePreview());
}

function clickObject(name) {
  if (!curVerb) {                       // default action: examine
    send("examine " + name);
    return;
  }
  slotObjs.push(name);
  let s = curVerb.tpl;
  const needO2 = s.includes("{o2}") && slotObjs.length < 2;
  const needChoice = s.includes("{choice}");
  if (needO2) { setSentence(sentencePreview()); return; }
  if (needChoice) { offerChoice(curVerb.choices); return; }
  s = s.replace("{o}", slotObjs[0]).replace("{o2}", slotObjs[1] || "");
  send(s.trim());
}

function offerChoice(choices) {
  // tiny chooser rendered into the message overlay
  const el = $("#msg");
  el.innerHTML = "";
  el.classList.add("scrollable");
  const wrap = document.createElement("div");
  wrap.style.pointerEvents = "auto";
  for (const c of choices) {
    const b = document.createElement("button");
    b.textContent = c;
    b.style.cssText =
      "margin:4px;background:#000;color:#55dd55;border:1px solid #55dd55;" +
      "font:inherit;padding:2px 10px;cursor:pointer";
    b.addEventListener("click", () => {
      const s = curVerb.tpl.replace("{o}", slotObjs[0]).replace("{choice}", c);
      send(s.trim());
    });
    wrap.appendChild(b);
  }
  el.appendChild(wrap);
}

/* ---------- wiring ------------------------------------------------------- */
function buildVerbs() {
  const box = $("#verbs");
  for (const v of VERBS) {
    const b = document.createElement("button");
    b.className = "verb";
    b.textContent = v.label;
    b.addEventListener("click", () => pickVerb(v, b));
    box.appendChild(b);
  }
}

$("#sentform").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("#sentence").value.trim();
  if (t) send(t);
});

$("#termform").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("#terminput").value;
  $("#terminput").value = "";
  send(t);
});

$("#qform").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("#qinput").value.trim();
  $("#qinput").value = "";
  if (t) send("answer " + t);
});

document.querySelectorAll("#sysmenu button").forEach((b) => {
  b.addEventListener("click", () => {
    const c = b.dataset.sys;
    if (c === "save" || c === "restore") {
      const f = prompt(c === "save" ? "Save to file:" : "Restore from file:",
                       "dunnet.save");
      if (f) send(c + " " + f.trim());
    } else {
      send(c);
    }
  });
});

$("#restart").addEventListener("click", async () => {
  $("#gameover").classList.add("hidden");
  termBuf = "";
  OVER = false;
  const r = await api("/api/new", {});
  applyResponse(r);
});

/* typing anywhere focuses the sentence line (or terminal) */
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (inTerminal()) { $("#terminput").focus(); return; }
  if (!$("#question").classList.contains("hidden")) { $("#qinput").focus(); return; }
  if (e.key === "Escape") { clearVerb(); return; }
  if (e.key.length === 1) $("#sentence").focus();
});

window.addEventListener("resize", () => renderAll());

/* ---------- boot ---------------------------------------------------------- */
(async function boot() {
  buildVerbs();
  const r = await api("/api/init");
  applyResponse(r);
})();
