/* scenes.js — per-room pixel-art backgrounds for graphical dunnet.
   Logical resolution 320x144.  render(ctx,state,init) draws the room and
   returns hotspot boxes for the scenery/objects present in the live game
   state (never invented: only what dunnet itself reports in the room). */

"use strict";

const SCENE_W = 320, SCENE_H = 144;
const HORIZON = 78;          // outdoor horizon line
const FLOOR_Y = 126;         // where props/items sit by default

/* ---------- low-level background helpers ---------------------------- */

function skyBands(ctx, colors) {
  const h = Math.ceil(HORIZON / colors.length);
  colors.forEach((c, i) => rect(ctx, 0, i * h, SCENE_W, h, c));
  dither(ctx, 0, HORIZON - 8, SCENE_W, 8, colors[colors.length - 1], 2);
}

function sun(ctx, x, y) {
  ctx.fillStyle = "#ffe890";
  ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff8c8";
  ctx.beginPath(); ctx.arc(x - 2, y - 2, 5, 0, 7); ctx.fill();
}

function groundPlain(ctx, c1, c2) {
  rect(ctx, 0, HORIZON, SCENE_W, SCENE_H - HORIZON, c1);
  dither(ctx, 0, HORIZON, SCENE_W, 10, c2, 2);
  for (let i = 0; i < 40; i++) {
    const x = (i * 53) % SCENE_W, y = HORIZON + 14 + ((i * 37) % (SCENE_H - HORIZON - 16));
    ctx.fillStyle = c2; ctx.fillRect(x, y, 2, 1);
  }
}

/* road running toward a vanishing point */
function roadV(ctx, cRoad, cEdge) {
  ctx.fillStyle = cRoad;
  ctx.beginPath();
  ctx.moveTo(150, HORIZON); ctx.lineTo(170, HORIZON);
  ctx.lineTo(255, SCENE_H); ctx.lineTo(65, SCENE_H);
  ctx.fill();
  ctx.fillStyle = cEdge;
  for (let i = 0; i < 6; i++) {
    const t = i / 6, y = HORIZON + t * (SCENE_H - HORIZON);
    ctx.fillRect(160 - t * 4 + (t * 0), y, 3 + t * 4, 2);
  }
}

/* road running left<->right across the foreground */
function roadH(ctx, cRoad, cEdge, y = 96, h = 34) {
  rect(ctx, 0, y, SCENE_W, h, cRoad);
  ctx.fillStyle = cEdge;
  for (let i = 0; i < 10; i++) ctx.fillRect(i * 34, y + h / 2, 16, 2);
}

function mountains(ctx, c, base = HORIZON) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (let x = 0; x <= SCENE_W; x += 40)
    ctx.lineTo(x + 20, base - 18 - ((x * 7919) % 17)), ctx.lineTo(x + 40, base);
  ctx.fill();
}

function forestStrip(ctx, y, c) {
  ctx.fillStyle = c;
  for (let x = -6; x < SCENE_W; x += 11) {
    ctx.beginPath(); ctx.arc(x + 5, y, 8, 0, 7); ctx.fill();
  }
}

/* interior: back wall + floor + optional doors keyed by direction */
function interior(ctx, wall, wallDark, floor, opts = {}) {
  rect(ctx, 0, 0, SCENE_W, 92, wall);
  dither(ctx, 0, 0, SCENE_W, 12, wallDark, 2);
  rect(ctx, 0, 92, SCENE_W, SCENE_H - 92, floor);
  // floor perspective lines
  ctx.strokeStyle = wallDark; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(160 + (i - 2) * 30, 92); ctx.lineTo(160 + (i - 2) * 95, SCENE_H);
    ctx.stroke();
  }
  ctx.strokeStyle = wallDark;
  ctx.beginPath(); ctx.moveTo(0, 92); ctx.lineTo(SCENE_W, 92); ctx.stroke();
  if (opts.stone) {                      // stone block pattern
    ctx.strokeStyle = wallDark;
    for (let y = 8; y < 92; y += 14) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
      for (let x = ((y / 14) % 2) * 16; x < SCENE_W; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke();
      }
    }
  }
  return {
    doorN(x = 148, open = "#0c0c14") {          // door in back wall
      rect(ctx, x - 4, 34, 32, 58, wallDark);
      rect(ctx, x, 38, 24, 54, open);
      return { x: x, y: 38, w: 24, h: 54 };
    },
    doorE() { rect(ctx, 306, 42, 14, 66, wallDark); rect(ctx, 310, 46, 10, 60, "#0c0c14"); },
    doorW() { rect(ctx, 0, 42, 14, 66, wallDark); rect(ctx, 0, 46, 10, 60, "#0c0c14"); },
  };
}

/* cave interior */
function cave(ctx, tint = "#3a3448", dark = "#241f30", floor = "#4a4258", misty = false) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, dark);
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  for (let x = 0; x <= SCENE_W; x += 26)
    ctx.quadraticCurveTo(x + 8, 6 + ((x * 131) % 14), x + 26, 18 + ((x * 71) % 10));
  ctx.lineTo(SCENE_W, SCENE_H); ctx.lineTo(0, SCENE_H);
  ctx.fill();
  rect(ctx, 0, 100, SCENE_W, 44, floor);
  dither(ctx, 0, 100, SCENE_W, 8, dark, 2);
  // stalactites
  ctx.fillStyle = dark;
  for (let x = 12; x < SCENE_W; x += 37) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 7, 0);
    ctx.lineTo(x + 3, 16 + (x % 11)); ctx.fill();
  }
  if (misty) {
    ctx.fillStyle = "rgba(200,210,230,0.16)";
    for (let i = 0; i < 4; i++)
      ctx.fillRect(0, 30 + i * 26, SCENE_W, 9);
  }
}

function caveMouth(ctx, x, y, w, h) {
  ctx.fillStyle = "#0c0c14";
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, h, 0, Math.PI, 0); ctx.fill();
}

/* city street intersection with named signs */
function cityScene(ctx, nsName, ewName) {
  skyBands(ctx, ["#b0684a", "#c08050", "#d0985c", "#e0b070"]);   // dusty ruins sky
  // distant rubble
  ctx.fillStyle = "#7a5a48";
  for (let x = 0; x < SCENE_W; x += 24)
    rect(ctx, x, HORIZON - 10 - (x % 13), 18, 10 + (x % 13), "#7a5a48");
  groundPlain(ctx, "#9a8a70", "#7a6a55");
  roadV(ctx, "#606060", "#787878");
  roadH(ctx, "#606060", "#787878", 100, 30);
  // street sign post
  rect(ctx, 40, 62, 3, 58, "#555c60");
  rect(ctx, 8, 62, 66, 10, "#186830");
  rect(ctx, 16, 74, 66, 10, "#186830");
  ctx.fillStyle = "#e8f0e8"; ctx.font = "6px monospace";
  ctx.fillText(nsName.toUpperCase().slice(0, 10) + " ST", 11, 69.5);
  ctx.fillText(ewName.toUpperCase().slice(0, 10) + " AVE", 19, 81.5);
  return null;
}

/* ---------- item/prop placement ------------------------------------- */
/* authored anchor points for scenery per room: roomId -> {objId:[x,y]} */
const SPOTS = {
  1:  { "-1": [70, 130], "-2": [40, 118], "-30": [40, 118] },
  2:  { "-2": [36, 116], "-30": [36, 116] },
  7:  { "-3": [200, 128] },
  9:  { "-4": [160, 88] },
  10: { "-5": [120, 118], 255: [120, 118], "-15": [246, 108] },
  14: { "-7": [160, 62], 255: [160, 62] },
  16: { "-27": [262, 122], 8: [90, 120], 9: [140, 118] },
  17: { "-8": [170, 128], "-27": [262, 122] },
  25: { "-32": [160, 96] },
  26: { "-32": [160, 96] },
  28: { "-9": [72, 122] },
  34: { "-10": [110, 60], "-11": [200, 116] },
  35: { "-12": [110, 76], "-14": [222, 78] },
  42: { "-1": [160, 116] },
  52: { "-15": [230, 112] },
  57: { "-5": [150, 116], "-16": [190, 116] },
  58: { "-17": [96, 92] },
  59: { "-19": [58, 84] },
  80: { "-20": [270, 134], 17: [140, 126] },
  82: { "-18": [170, 122] },
  84: { "-21": [170, 110], 20: [252, 126] },
  86: { "-22": [160, 118], "-23": [160, 100], 255: [160, 100] },
  87: { "-24": [246, 76] },
  88: { "-25": [140, 70] },
  89: { "-28": [160, 120] },
  92: { "-26": [246, 118] },
  95: { "-5": [160, 118] },
  104: { "-29": [160, 122] },
};

/* ---------- room scene definitions ---------------------------------- */
/* Each entry draws the full background. Rooms not listed fall back by
   name matching (maze, cave, hallway, intersection...). */

const OUTDOOR_SKY = ["#5878c8", "#6890d0", "#88a8d8", "#a8c0e0"];

function sceneOutdoorRoad(ctx, kind) {
  skyBands(ctx, OUTDOOR_SKY); sun(ctx, 272, 22);
  mountains(ctx, "#6a7890");
  forestStrip(ctx, HORIZON - 2, "#2e5e30");
  groundPlain(ctx, "#8c9a4a", "#6e7c38");
  if (kind === "dead-end") { roadV(ctx, "#b09468", "#c8ac80"); rect(ctx, 60, 88, 8, 40, "#8c9a4a"); }
  else if (kind === "ew") roadH(ctx, "#b09468", "#c8ac80");
  else if (kind === "fork") {
    roadH(ctx, "#b09468", "#c8ac80", 104, 28);
    ctx.fillStyle = "#b09468";
    ctx.beginPath(); ctx.moveTo(140, 144); ctx.lineTo(180, 144);
    ctx.lineTo(300, HORIZON); ctx.lineTo(268, HORIZON); ctx.fill();
    ctx.beginPath(); ctx.moveTo(140, 144); ctx.lineTo(180, 144);
    ctx.lineTo(52, HORIZON); ctx.lineTo(20, HORIZON); ctx.fill();
    dither(ctx, 120, 120, 80, 20, "#96805a", 2);   // soft ground
  }
  else if (kind === "diag") {
    ctx.fillStyle = "#b09468";
    ctx.beginPath(); ctx.moveTo(40, 144); ctx.lineTo(110, 144);
    ctx.lineTo(300, HORIZON); ctx.lineTo(250, HORIZON); ctx.fill();
  }
  else if (kind === "end") { roadV(ctx, "#b09468", "#c8ac80"); }
  else roadH(ctx, "#b09468", "#c8ac80");
}

function sceneBuildingFront(ctx) {
  skyBands(ctx, OUTDOOR_SKY); sun(ctx, 40, 20);
  groundPlain(ctx, "#8c9a4a", "#6e7c38");
  // old office building
  rect(ctx, 90, 24, 140, 76, "#a89878");
  rect(ctx, 90, 24, 140, 6, "#887858");
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      rect(ctx, 102 + c * 30, 34 + r * 18, 16, 12, r === 2 && c === 1 ? "#182838" : "#284858");
  rect(ctx, 150, 66, 26, 34, "#5a3a14");            // door
  rect(ctx, 154, 70, 18, 30, "#3a2408");
  ctx.fillStyle = "#ffd23e"; ctx.fillRect(168, 84, 3, 3); // knob
  roadV(ctx, "#b09468", "#c8ac80");
}

function sceneMeadow(ctx) {
  skyBands(ctx, OUTDOOR_SKY); sun(ctx, 262, 24);
  groundPlain(ctx, "#7cae4a", "#5c8e38");
  // flowers
  for (let i = 0; i < 26; i++) {
    const x = (i * 47) % SCENE_W, y = HORIZON + 10 + ((i * 31) % 48);
    ctx.fillStyle = ["#e8e050", "#e05858", "#e8e8e8"][i % 3];
    ctx.fillRect(x, y, 2, 2);
  }
  rect(ctx, 0, 30, 40, 62, "#a89878");    // building corner (west)
  rect(ctx, 36, 30, 4, 62, "#887858");
}

function sceneLakefront(ctx, north) {
  skyBands(ctx, OUTDOOR_SKY); sun(ctx, north ? 60 : 260, 20);
  mountains(ctx, "#6a7890");
  // water
  rect(ctx, 0, HORIZON, SCENE_W, 40, "#2858a8");
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = "#4878c8";
    ctx.fillRect((i * 41) % SCENE_W, HORIZON + 4 + ((i * 17) % 32), 10, 1);
  }
  rect(ctx, 0, HORIZON + 40, SCENE_W, SCENE_H - HORIZON - 40, "#c8b078");  // beach
  dither(ctx, 0, HORIZON + 40, SCENE_W, 6, "#2858a8", 2);
  if (north) {   // across the water: road to the cave
    rect(ctx, 240, HORIZON - 6, 80, 6, "#b09468");
    caveMouth(ctx, 306, HORIZON - 6, 18, 10);
  }
}

function sceneCaveEntrance(ctx) {
  skyBands(ctx, OUTDOOR_SKY);
  mountains(ctx, "#6a7890");
  groundPlain(ctx, "#9a8a70", "#7a6a55");
  // mountainside with cave mouth to the south (foreground)
  rect(ctx, 180, 24, 140, 78, "#787060");
  dither(ctx, 180, 24, 140, 78, "#5a5348", 3);
  caveMouth(ctx, 250, 102, 60, 42);
  roadV(ctx, "#b09468", "#c8ac80");
}

function sceneHiddenArea(ctx) {
  skyBands(ctx, OUTDOOR_SKY);
  forestStrip(ctx, HORIZON - 2, "#2e5e30");
  forestStrip(ctx, HORIZON + 6, "#245224");
  groundPlain(ctx, "#6e8c3a", "#54702c");
  // brush
  for (let x = 6; x < SCENE_W; x += 30) {
    ctx.fillStyle = "#3c6e2e";
    ctx.beginPath(); ctx.arc(x, 118 + (x % 9), 9, 0, 7); ctx.fill();
  }
}

function sceneMaze(ctx, withButton) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, "#1c1824");
  // twisty stone walls
  ctx.fillStyle = "#3a3448";
  rect(ctx, 0, 0, SCENE_W, 30, "#2a2536");
  for (let x = 0; x < SCENE_W; x += 40) {
    rect(ctx, x, 30, 26, 70, "#3a3448");
    dither(ctx, x, 30, 26, 70, "#2a2536", 2);
  }
  rect(ctx, 0, 100, SCENE_W, 44, "#464050");
  dither(ctx, 0, 100, SCENE_W, 8, "#2a2536", 2);
  // openings all alike
  for (const x of [50, 140, 230])
    rect(ctx, x, 38, 22, 62, "#0e0c14");
}

function sceneSauna(ctx) {
  interior(ctx, "#a87848", "#7a5428", "#8a6438", {});
  // wood paneling
  ctx.strokeStyle = "#7a5428";
  for (let y = 10; y < 92; y += 12) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
  }
  // benches
  rect(ctx, 20, 84, 90, 8, "#c89858");
  rect(ctx, 24, 92, 6, 18, "#7a5428");
  rect(ctx, 100, 92, 6, 18, "#7a5428");
  // steam
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (let i = 0; i < 5; i++) ctx.fillRect(30 + i * 55, 20 + (i % 3) * 12, 26, 6);
}

function sceneWeightRoom(ctx) {
  const r = interior(ctx, "#8a8a92", "#5a5a64", "#6a6a74", { stone: false });
  // broken equipment
  rect(ctx, 40, 78, 40, 14, "#4a4a52");
  rect(ctx, 44, 70, 6, 10, "#4a4a52");
  ctx.strokeStyle = "#3a3a42";
  ctx.beginPath(); ctx.moveTo(90, 90); ctx.lineTo(110, 74); ctx.stroke();
  // hole in the floor
  ctx.fillStyle = "#0c0c14";
  ctx.beginPath(); ctx.ellipse(262, 126, 26, 9, 0, 0, 7); ctx.fill();
  r.doorW();
}

function sceneComputerRoom(ctx) {
  const r = interior(ctx, "#7888a0", "#4a5870", "#a0a8b8", {});
  // raised floor tiles
  ctx.strokeStyle = "#8890a0";
  for (let x = 0; x < SCENE_W; x += 26) {
    ctx.beginPath(); ctx.moveTo(x, 92); ctx.lineTo(x - 20, SCENE_H); ctx.stroke();
  }
  // sign: pokey
  rect(ctx, 40, 30, 56, 20, "#e8e0c8");
  ctx.fillStyle = "#1c1c24"; ctx.font = "7px monospace";
  ctx.fillText("pokey", 54, 43);
  r.doorE();
}

function sceneMailroom(ctx) {
  const r = interior(ctx, "#b0a080", "#807050", "#8a7a5a", {});
  r.doorW();
}

function sceneHallway(ctx, doors) {
  const r = interior(ctx, "#a89878", "#786848", "#8a7a5a", {});
  if (doors.includes("n")) r.doorN();
  if (doors.includes("e")) r.doorE();
  if (doors.includes("w")) r.doorW();
  if (doors.includes("s")) {   // opening toward viewer: floor arrow drawn by UI
  }
  return r;
}

function sceneReceiving(ctx) {
  interior(ctx, "#8a8a92", "#5a5a64", "#6a6a74", { stone: true });
  rect(ctx, 60, 26, 200, 22, "#e8e0c8");
  ctx.fillStyle = "#1c1c24"; ctx.font = "7px monospace";
  ctx.fillText("RECEIVING ROOM", 105, 40);
}

function sceneStoneHall(ctx, tint) {
  interior(ctx, tint[0], tint[1], tint[2], { stone: true });
}

function sceneStairs(ctx) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, "#2a2536");
  interior(ctx, "#4a4458", "#332e40", "#565064", { stone: true });
  for (let i = 0; i < 6; i++) {
    rect(ctx, 120 - i * 6, 60 + i * 12, 90 + i * 12, 12, i % 2 ? "#565064" : "#4a4458");
    rect(ctx, 120 - i * 6, 60 + i * 12, 90 + i * 12, 2, "#6a6478");
  }
}

function sceneTreasure(ctx, endgame) {
  interior(ctx, endgame ? "#584870" : "#6a5a40", endgame ? "#3a2e50" : "#4a3e28",
           endgame ? "#6a5888" : "#7a6848", { stone: true });
  // sparkles
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = ["#ffd23e", "#ffffff", "#48c8e0"][i % 3];
    ctx.fillRect((i * 61 + 20) % 300, 96 + ((i * 23) % 40), 2, 2);
  }
}

function sceneMuseumFront(ctx) {
  skyBands(ctx, ["#b0684a", "#c08050", "#d0985c", "#e0b070"]);
  groundPlain(ctx, "#9a8a70", "#7a6a55");
  rect(ctx, 60, 18, 200, 84, "#c8bca0");
  rect(ctx, 60, 18, 200, 8, "#a89878");
  for (let i = 0; i < 5; i++) rect(ctx, 74 + i * 40, 34, 10, 68, "#e0d8c0");
  rect(ctx, 146, 62, 30, 40, "#3a2c18");
  ctx.fillStyle = "#3a3020"; ctx.font = "6px monospace";
  ctx.fillText("MUSEUM OF NATURAL HISTORY", 82, 30);
  roadV(ctx, "#606060", "#787878");
}

function sceneSubway(ctx, platform) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, "#282830");
  rect(ctx, 0, 0, SCENE_W, 80, "#3a3a44");
  // tiled wall
  ctx.strokeStyle = "#2e2e38";
  for (let y = 6; y < 80; y += 10) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
  }
  rect(ctx, 0, 80, SCENE_W, 20, "#8a8a92");        // platform edge
  rect(ctx, 0, 98, SCENE_W, 4, "#c8c840");
  rect(ctx, 0, 102, SCENE_W, 42, "#1c1c22");       // track pit
  rect(ctx, 30, 118, SCENE_W, 3, "#555");
  rect(ctx, 30, 130, SCENE_W, 3, "#555");
  if (platform) {
    rect(ctx, 80, 20, 160, 16, "#e8e0c8");
    ctx.fillStyle = "#1c1c24"; ctx.font = "7px monospace";
    ctx.fillText(platform, 94, 31);
  }
}

function sceneTunnel(ctx) {
  cave(ctx, "#33333c", "#22222a", "#3c3c46", false);
  rect(ctx, 60, 118, 200, 3, "#555");
  rect(ctx, 60, 130, 200, 3, "#555");
  for (let x = 70; x < 260; x += 24) rect(ctx, x, 118, 4, 15, "#4a3828");
}

function sceneEndgameHall(ctx) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, "#101828");
  rect(ctx, 0, 90, SCENE_W, 54, "#182438");
  ctx.fillStyle = "#2848c0";
  for (let x = 8; x < SCENE_W; x += 42) {
    rect(ctx, x, 20, 4, 70, "#2848c0");
    ctx.fillStyle = "#48c8e0"; ctx.fillRect(x, 20, 4, 8); ctx.fillStyle = "#2848c0";
  }
  dither(ctx, 0, 90, SCENE_W, 8, "#101828", 2);
}

function sceneQuestionRoom(ctx) {
  sceneEndgameHall(ctx);
  // glowing oracle pillar
  rect(ctx, 140, 30, 40, 62, "#283858");
  ctx.fillStyle = "#48c8e0";
  rect(ctx, 148, 38, 24, 30, "#183048");
  ctx.fillStyle = "#8ce04a"; ctx.font = "16px monospace";
  ctx.fillText("?", 156, 60);
}

function sceneWinner(ctx) {
  rect(ctx, 0, 0, SCENE_W, SCENE_H, "#181030");
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = ["#ffd23e", "#e05858", "#48c8e0", "#8ce04a", "#e8e8e8"][i % 5];
    ctx.fillRect((i * 83 + 7) % SCENE_W, (i * 47) % 90, 2, 2);
  }
  rect(ctx, 0, 100, SCENE_W, 44, "#403060");
  ctx.fillStyle = "#ffd23e"; ctx.font = "10px monospace";
  ctx.fillText("* WINNER *", 128, 30);
}

function sceneGamma(ctx) {
  const r = interior(ctx, "#607890", "#3a4c60", "#8a94a4", {});
  rect(ctx, 40, 26, 70, 18, "#e8e0c8");
  ctx.fillStyle = "#1c1c24"; ctx.font = "7px monospace";
  ctx.fillText("gamma", 58, 38);
  r.doorE();
}

function scenePostOffice(ctx) {
  skyBands(ctx, ["#b0684a", "#c08050", "#d0985c", "#e0b070"]);
  groundPlain(ctx, "#9a8a70", "#7a6a55");
  // ruined post office
  rect(ctx, 50, 40, 110, 62, "#a08868");
  ctx.fillStyle = "#7a6448";
  ctx.beginPath(); ctx.moveTo(50, 40); ctx.lineTo(90, 22); ctx.lineTo(160, 40); ctx.fill();
  rect(ctx, 140, 34, 20, 20, "#0000");   // broken roof gap
  roadH(ctx, "#b09468", "#c8ac80", 108, 26);
}

function sceneBedroom(ctx) {
  const r = interior(ctx, "#8a7460", "#5e4c3c", "#6e5c48", {});
  r.doorN(240);
}

function sceneBathroom(ctx) {
  interior(ctx, "#a8c0c0", "#708888", "#88a0a0", {});
  ctx.strokeStyle = "#708888";
  for (let y = 8; y < 92; y += 12)
    for (let x = 0; x < SCENE_W; x += 12) ctx.strokeRect(x, y, 12, 12);
}

function sceneColoredRoom(ctx, base, dark, floor) {
  interior(ctx, base, dark, floor, { stone: true });
}

function sceneClassroom(ctx) {
  const r = interior(ctx, "#b0a080", "#807050", "#8a7a5a", {});
  // desks
  for (let i = 0; i < 3; i++) {
    rect(ctx, 40 + i * 80, 100 + (i % 2) * 10, 40, 8, "#7a5428");
    rect(ctx, 44 + i * 80, 108 + (i % 2) * 10, 4, 12, "#5e3a14");
    rect(ctx, 72 + i * 80, 108 + (i % 2) * 10, 4, 12, "#5e3a14");
  }
  r.doorE(); r.doorW();
}

function sceneCrawl(ctx) {
  cave(ctx, "#3a3448", "#241f30", "#4a4258", false);
  rect(ctx, 0, 0, SCENE_W, 40, "#241f30");   // low ceiling
}

/* ---------- master renderer ------------------------------------------ */

function renderRoomBackground(ctx, room, init, state) {
  const name = (init.rooms[room] || "").toLowerCase();
  const desc = (init.descs[room] || "").toLowerCase();

  switch (room) {
    case 0: return sceneTreasure(ctx, false);
    case 1: return sceneOutdoorRoad(ctx, "dead-end");
    case 2: return sceneOutdoorRoad(ctx, "ew");
    case 3: return sceneOutdoorRoad(ctx, "fork");
    case 4: case 6: return sceneOutdoorRoad(ctx, "diag");
    case 5: return sceneBuildingFront(ctx);
    case 7: return sceneOutdoorRoad(ctx, "end");
    case 8: return void sceneHallway(ctx, ["n", "e", "w"]);
    case 9: return sceneMailroom(ctx);
    case 10: return sceneComputerRoom(ctx);
    case 11: return sceneMeadow(ctx);
    case 12: return sceneReceiving(ctx);
    case 13: return void sceneHallway(ctx, ["n", "e", "w"]);
    case 14: return sceneSauna(ctx);
    case 15: return void sceneHallway(ctx, ["e"]);
    case 16: return sceneWeightRoom(ctx);
    case 17: case 18: case 19: case 20: case 21: case 22:
      return sceneMaze(ctx, room === 17);
    case 23: return void sceneHallway(ctx, ["e"]);
    case 24: return sceneBuildingFront(ctx);
    case 25: return sceneLakefront(ctx, true);
    case 26: return sceneLakefront(ctx, false);
    case 27: return sceneHiddenArea(ctx);
    case 28: return sceneCaveEntrance(ctx);
    case 29: return cave(ctx, "#3a3448", "#241f30", "#4a4258", true);
    case 34: return sceneBedroom(ctx);
    case 35: return sceneBathroom(ctx);
    case 42: return cave(ctx, "#3a3448", "#241f30", "#4a4258", false);
    case 44: return sceneColoredRoom(ctx, "#3858b8", "#243888", "#4868c8");
    case 45: return sceneColoredRoom(ctx, "#c8b838", "#988818", "#d8c848");
    case 46: return sceneColoredRoom(ctx, "#b84838", "#882818", "#c85848");
    case 52: case 53: case 54: return sceneStairs(ctx);
    case 55: case 56: return sceneCrawl(ctx);
    case 57: return sceneGamma(ctx);
    case 58: return scenePostOffice(ctx);
    case 83: return sceneMuseumFront(ctx);
    case 84: return void sceneHallway(ctx, ["e"]);      // museum lobby (skeleton drawn as prop)
    case 85: return sceneStoneHall(ctx, ["#8a8a92", "#5a5a64", "#6a6a74"]);
    case 86: return sceneColoredRoom(ctx, "#2a6070", "#184050", "#357080");
    case 87: return sceneStoneHall(ctx, ["#7a7a82", "#4a4a54", "#5a5a64"]);
    case 88: return sceneClassroom(ctx);
    case 89: return sceneSubway(ctx, "VERMONT ST.");
    case 90: return sceneSubway(ctx, "MUSEUM");
    case 91: case 92: return sceneTunnel(ctx);
    case 93: case 94: return sceneStairs(ctx);
    case 95: return sceneEndgameHall(ctx);
    case 96: case 98: case 100: return sceneEndgameHall(ctx);
    case 97: case 99: case 101: return sceneQuestionRoom(ctx);
    case 102: return sceneTreasure(ctx, true);
    case 103: return sceneWinner(ctx);
    case 104: return sceneCrawl(ctx);
  }

  // fallbacks by name/description
  if (name.includes("maze")) return sceneMaze(ctx, false);
  if (name.includes("intersection") || name.includes("street")) {
    // "Fourth-Vermont intersection" -> streets from the name
    const m = (init.rooms[room] || "").split(/[-\s]/);
    return void cityScene(ctx, m[0] || "", m[1] || "");
  }
  if (name.includes("hallway") || name.includes("hall"))
    return sceneStoneHall(ctx, ["#a89878", "#786848", "#8a7a5a"]);
  if (name.includes("cave") || name.includes("passage") || name.includes("junction") ||
      desc.includes("passageway") || name.includes("boulder room") ||
      name.includes("staircase") || name.includes("crawl"))
    return cave(ctx, "#3a3448", "#241f30", "#4a4258", false);
  if (name.includes("room"))
    return sceneStoneHall(ctx, ["#8a8a92", "#5a5a64", "#6a6a74"]);
  // generic outdoors
  return sceneOutdoorRoad(ctx, "ew");
}

/* city intersections need their street names: recover from room name */
function isCity(room, init) {
  const n = (init.rooms[room] || "");
  return /intersection/i.test(n);
}

/* Draw everything; returns hotspots [{id, name, x, y, w, h, kind}] */
function renderScene(ctx, state, init) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  const room = state.room;

  if (!state.lit) {   // pitch dark: just a pair of grue eyes
    rect(ctx, 0, 0, SCENE_W, SCENE_H, "#050508");
    ctx.fillStyle = "#e8e050";
    ctx.fillRect(150, 66, 5, 3); ctx.fillRect(164, 66, 5, 3);
    return [];
  }

  if (isCity(room, init)) {
    const parts = (init.rooms[room] || "").replace(" intersection", "").split("-");
    cityScene(ctx, parts[0] || "", parts[1] || "");
  } else {
    renderRoomBackground(ctx, room, init, state);
  }

  const hotspots = [];
  const spots = SPOTS[room] || {};
  let autoX = 60;                      // auto-layout cursor for floor items

  const place = (id) => {
    if (spots[id]) return spots[id];
    const p = [autoX, FLOOR_Y];
    autoX += 34;
    return p;
  };

  // scenery (silents) first, then movable/permanent objects, then items
  const seen = new Set();
  const order = [...(state.silents || []), ...(state.objects || [])];
  for (const id of order) {
    if (id === 255 || seen.has(id)) continue;   // specials described in text
    seen.add(id);
    if (id === -18 && state.inbus) continue;    // you're inside the bus
    const name = init.objnames[String(id)];
    if (id < 0) {
      const [x, y] = place(id);
      const box = drawProp(ctx, id, x, y) || [16, 16];
      if (id !== -13 && id !== -32)
        hotspots.push({ id, name, x: x - box[0] / 2, y: y - box[1], w: box[0], h: box[1] });
      if (id === -32)   // whole lake is clickable
        hotspots.push({ id, name, x: 0, y: HORIZON, w: SCENE_W, h: 40 });
    } else {
      const [x, y] = place(id);
      drawBitmap(ctx, iconFor(id), x - 8, y - 16, 1);
      hotspots.push({ id, name, x: x - 8, y: y - 16, w: 16, h: 16, item: true });
    }
  }

  // the player character
  if (state.inbus) {
    drawProp(ctx, -18, 160, FLOOR_Y);
    drawDude(ctx, 154, FLOOR_Y - 46, 0, 1);
  } else {
    drawDude(ctx, 24, 100, 0, 1);
  }

  return hotspots;
}
