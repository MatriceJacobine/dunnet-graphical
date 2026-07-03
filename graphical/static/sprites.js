/* sprites.js — pixel-art assets for graphical dunnet (LucasArts VGA vibe).
   Everything is drawn procedurally on canvas; no external assets. */

"use strict";

/* ---------- palette ------------------------------------------------- */
const PAL = {
  ".": null,            // transparent
  "k": "#0a0a0a", "K": "#1c1c24",
  "w": "#ffffff", "W": "#d8d8d8",
  "g": "#9098a0", "G": "#5a6068", "d": "#33363c",
  "b": "#9c6428", "B": "#5e3a14", "t": "#c8945c",
  "y": "#ffd23e", "Y": "#b08a10",
  "o": "#e07820", "O": "#8c4a10",
  "r": "#d63c3c", "R": "#801818",
  "p": "#c060c0", "P": "#703070",
  "u": "#8858d8", "U": "#4a2c88",
  "c": "#48c8e0", "C": "#1878a0",
  "e": "#48b048", "E": "#1e6e28", "l": "#8ce04a",
  "n": "#2848c0", "N": "#182870",
  "s": "#f0c8a0", "S": "#c09060",  // skin
  "q": "#e8e0c8", "Q": "#a8a080",  // parchment
  "m": "#40e8a8",                  // phosphor green
  "z": "#f8f8b0",                  // highlight
};

function drawBitmap(ctx, rows, x, y, scale = 1) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const c = PAL[row[i]];
      if (c) {
        ctx.fillStyle = c;
        ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
      }
    }
  }
}

/* ---------- 16x16 inventory / floor icons, by object id ------------- */
/* dunnet objects 0..27 */
const ICONS = {};

ICONS[0] = [ // shovel
"................",
".........kk.....",
"........kbbk....",
"........kbk.....",
".......kbk......",
"......kbk.......",
".....kbk........",
"....kbk.........",
"...kbk..........",
"..kgWk..........",
".kgWgk..........",
"kgWggk..........",
"kWggk...........",
"kggk............",
".kk.............",
"................"];

ICONS[1] = [ // lamp (brass lantern)
"................",
".....kkkk.......",
"....k....k......",
"....k....k......",
"...kkkkkkkk.....",
"...kyyzzyyk.....",
"...kyzooZyk".replace("Z","z"),
"...kyzoozyk.....",
"...kyyooyyk.....",
"...kYyyyyYk.....",
"....kYyyYk......",
"....kkkkkk......",
"......kk........",
".....kYYk.......",
"......kk........",
"................"];

ICONS[2] = [ // CPU board
"................",
"..kkkkkkkkkkkk..",
".keeeeeeeeeeeek.",
".kekkkeekkkeeek.",
".kekdkeekdkeeek.",
".kekkkeekkkeeek.",
".keeeeeeeeeeeek.",
".keekkkkkkkeeek.",
".keekdddddkeeek.",
".keekdddddkeeek.",
".keekkkkkkkeeek.",
".keeeeeeeeeeeek.",
".kykykykykykyk..",
"..kkkkkkkkkkk...",
"................",
"................"];

ICONS[3] = [ // food (ham on plate)
"................",
"................",
"......kkkk......",
"....kkoookk.....",
"...koooooook....",
"..koootoooook...",
"..kootttooook...",
"..koooooooook...",
"...kooooook.....",
"....kkkkkk......",
"..WWWWWWWWWW....",
".WWWWWWWWWWWW...",
".kkkkkkkkkkkk...",
"................",
"................",
"................"];

ICONS[4] = [ // brass key
"................",
"................",
"....kkk.........",
"...kyyyk........",
"..ky...yk.......",
"..ky...yk.......",
"...kyyyk........",
"....kyk.........",
"....kyk.........",
"....kyk.........",
"....kykyk.......",
"....kyky........",
"....kykyk.......",
".....k..........",
"................",
"................"];

ICONS[5] = [ // slip of paper
"................",
"................",
"...qqqqqqqq.....",
"...qkk.k.qq.....",
"...q.....qq.....",
"...qk.kk.qq.....",
"...q.....qq.....",
"...qkkk.kqq.....",
"...q.....qq.....",
"...qk.k..qq.....",
"...qqqqqqqq.....",
"................",
"................",
"................",
"................",
"................"];

ICONS[6] = [ // RMS statuette
"................",
".....kkkk.......",
"....kGggGk......",
"....kgssgk......",
"....kgkkgk......",
"....kssssk......",
".....kssk.......",
"....kGGGGk......",
"...kGGGGGGk.....",
"...kGGGGGGk.....",
"...kGGGGGGk.....",
"....kGGGGk......",
"...kyyyyyyk.....",
"..kyyyyyyyyk....",
"..kkkkkkkkkk....",
"................"];

const gem = (a, b) => [
"................",
"................",
"................",
"....kkkkkkk.....",
"...kAzAAABk.....".replaceAll("A", a).replaceAll("B", b),
"..kAAzAAAABk....".replaceAll("A", a).replaceAll("B", b),
".kAAAzAAAAABk...".replaceAll("A", a).replaceAll("B", b),
".kBAAAAAAABBk...".replaceAll("A", a).replaceAll("B", b),
"..kBAAAAABBk....".replaceAll("A", a).replaceAll("B", b),
"...kBAAABBk.....".replaceAll("A", a).replaceAll("B", b),
"....kBABBk......".replaceAll("A", a).replaceAll("B", b),
".....kBBk.......".replaceAll("A", a).replaceAll("B", b),
"......kk........",
"................",
"................",
"................"];

ICONS[7] = gem("w", "c");   // diamond
ICONS[23] = gem("r", "R");  // ruby
ICONS[24] = gem("u", "U");  // amethyst
ICONS[10] = [ // emerald bracelet
"................",
"................",
".....kkkkk......",
"....kyyyyyk.....",
"...kyk...kyk....",
"..kyk.....kyk...",
"..kyk.....kyk...",
"..kyk..ke.kyk...",
"..kyk.keeekyk...",
"..kyk..ke.kyk...",
"...kyk...kyk....",
"....kyyyyyk.....",
".....kkkkk......",
"................",
"................",
"................"];

const bar = (a, b) => [
"................",
"................",
"................",
"................",
"....kkkkkkkkk...",
"...kAAAAAAAzBk..".replaceAll("A", a).replaceAll("B", b),
"..kAzzAAAAAABk..".replaceAll("A", a).replaceAll("B", b),
".kAAAAAAAAAABk..".replaceAll("A", a).replaceAll("B", b),
".kBBBBBBBBBBBk..".replaceAll("B", b),
".kkkkkkkkkkkkk..",
"................",
"................",
"................",
"................",
"................",
"................"];

ICONS[11] = bar("y", "Y");  // gold bar
ICONS[12] = bar("W", "g");  // platinum bar
ICONS[15] = bar("g", "G");  // silver bar

ICONS[8] = [ // weight
"................",
"................",
"......kkkk......",
".....kk..kk.....",
"....kk....kk....",
"...kdddddddk....",
"..kdddkkkdddk...",
".kdddk...kdddk..",
".kddk.....kddk..",
".kddk.150.kddk..",
".kdddk...kdddk..",
"..kdddkkkdddk...",
"...kdddddddk....",
"....kkkkkkk.....",
"................",
"................"];

ICONS[9] = [ // life preserver
"................",
"................",
"....kkkkkk......",
"...krrwwrrk.....",
"..krrk..krrk....",
".kwwk....kwwk...",
".kwwk....kwwk...",
".krrk....krrk...",
".krrk....krrk...",
".kwwk....kwwk...",
"..kwwk..kwwk....",
"...krrwwrrk.....",
"....kkkkkk......",
"................",
"................",
"................"];

ICONS[13] = [ // beach towel
"................",
"................",
"..kkkkkkkkkkk...",
"..kccccccccck...",
"..kwwwwwwwwwk...",
"..kccccccccck...",
"..krrrrrrrrrk...",
"..kccccccccck...",
"..kwwwwwwwwwk...",
"..kccccccccck...",
"..kkkkkkkkkkk...",
"................",
"................",
"................",
"................",
"................"];

ICONS[14] = [ // axe
"................",
"....kkkk........",
"...kggggk.......",
"..kggWggggk.....",
"..kgWgkkbbk.....",
"..kggk.kbk......",
"..kgk.kbk.......",
"...k.kbk........",
"....kbk.........",
"...kbk..........",
"..kbk...........",
".kbk............",
"kbk.............",
".k..............",
"................",
"................"];

ICONS[16] = [ // license
"................",
"................",
"..kkkkkkkkkkk...",
"..kwwwwwwwwwk...",
"..kwnnnnnnnwk...",
"..kwwwwwwwwwk...",
"..kwsskkkkkwk...",
"..kwsskwwwwwk...",
"..kwsskkkkkwk...",
"..kwwwwwwwwwk...",
"..kkkkkkkkkkk...",
"................",
"................",
"................",
"................",
"................"];

ICONS[17] = [ // coins
"................",
"................",
"................",
".....kkk........",
"....kyzyk.......",
"...kyyyyyk......",
"...kyyyyykkk....",
"....kyyykyzyk...",
"..kkkkkkyyyyk...",
".kyzykkyyyyyk...",
"kyyyyyk.kyyk....",
"kyyyyyk..kk.....",
".kyyyk..........",
"..kkk...........",
"................",
"................"];

ICONS[18] = [ // valuable egg
"................",
"................",
"................",
"......kkk.......",
".....kyzyk......",
"....kyzzyyk.....",
"...kyzzyyyyk....",
"...kyzyyyyYk....",
"...kyyyyyYYk....",
"...kyyyyyYYk....",
"....kyyyYYk.....",
".....kyYYk......",
"......kkk.......",
"................",
"................",
"................"];

ICONS[19] = [ // glass jar
"................",
"....kkkkkk......",
"....kggggk......",
"...kkkkkkkk.....",
"...kc....ck.....",
"...kc....ck.....",
"...kc....ck.....",
"...kc....ck.....",
"...kc....ck.....",
"...kc....ck.....",
"...kc....ck.....",
"...kkkkkkkk.....",
"................",
"................",
"................",
"................"];

ICONS[20] = [ // bone
"................",
"................",
"................",
"..kk......kk....",
".kwwk....kwwk...",
".kwwwkkkkwwwk...",
"..kwwwwwwwwk....",
".kwwwkkkkwwwk...",
".kwwk....kwwk...",
"..kk......kk....",
"................",
"................",
"................",
"................",
"................",
"................"];

const bottle = (liquid, label) => [
"................",
"......kk........",
"......kk........",
".....kkkk.......",
"....kk..kk......",
"....k....k......",
"....kAAAAk......".replaceAll("A", liquid),
"....kAAAAk......".replaceAll("A", liquid),
"....kAAAAk......".replaceAll("A", liquid),
"....kALLAk......".replaceAll("A", liquid).replaceAll("L", label),
"....kALLAk......".replaceAll("A", liquid).replaceAll("L", label),
"....kAAAAk......".replaceAll("A", liquid),
"....kkkkkk......",
"................",
"................",
"................"];

ICONS[21] = bottle("l", "w");  // nitric acid
ICONS[22] = bottle("c", "w");  // glycerine

ICONS[25] = [ // Mona Lisa
"................",
".kkkkkkkkkkkk...",
".kyyyyyyyyyyk...",
".kyBBBBBBBByk...",
".kyBBkkkBBByk...",
".kyBkssskBByk...",
".kyBkskskBByk...",
".kyBkssskBByk...",
".kyBBsssBBByk...",
".kyBsssssBByk...",
".kyBsssssBByk...",
".kyBBBBBBBByk...",
".kyyyyyyyyyyk...",
".kkkkkkkkkkkk...",
"................",
"................"];

ICONS[26] = [ // $100 bill
"................",
"................",
"................",
"..kkkkkkkkkkkk..",
"..keeeeeeeeeek..",
"..kewkeeeekwek..",
"..keekwwwkeeek..",
"..keekw1wkeeek..",
"..keekwwwkeeek..",
"..kewkeeeekwek..",
"..keeeeeeeeeek..",
"..kkkkkkkkkkkk..",
"................",
"................",
"................",
"................"];

ICONS[27] = [ // floppy disk
"................",
"................",
"..kkkkkkkkkkk...",
"..kddkwwkdddk...",
"..kddkwwkdddk...",
"..kddkkkkdddk...",
"..kdddddddddk...",
"..kddddddddkk...",
"..kdkwwwwwkdk...",
"..kdkwkwkwkdk...",
"..kdkwwwwwkdk...",
"..kdkwkwkwkdk...",
"..kkkkkkkkkkk...",
"................",
"................",
"................"];

/* generic icon for anything missing */
const ICON_FALLBACK = [
"................",
"................",
"....kkkkkkk.....",
"...kwwwwwwwk....",
"...kw?????wk....",
"...kwwwwwwwk....",
"....kkkkkkk.....",
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"................"];

function iconFor(id) { return ICONS[id] || ICON_FALLBACK; }

/* ---------- player character (Toukmond) ----------------------------- */
/* 12 wide x 24 tall, front view; frames for a tiny walk cycle */
const DUDE_FRAMES = [
[ // standing
"....kkkk....",
"...kbbbbk...",
"...kssssk...",
"...ksksks...".replace(/s$/,"k"),
"...kssssk...",
"....kssk....",
"..kkkkkkkk..",
".kcnnnnnnck.",
".kcnnnnnnck.",
"kssknnnnkssk",
"kssknnnnkssk",
"..kknnnnkk..",
"...knnnnk...",
"...knnnnk...",
"...kddddk...",
"...kdkkdk...",
"...kdkkdk...",
"...kdkkdk...",
"...kdkkdk...",
"..kkdkkdkk..",
"..kBBkkBBk..",
"..kkkkkkkk.."],
[ // walk A
"....kkkk....",
"...kbbbbk...",
"...kssssk...",
"...kskskk...",
"...kssssk...",
"....kssk....",
"..kkkkkkkk..",
".kcnnnnnnck.",
".kcnnnnnnck.",
"kssknnnnkssk",
".kkknnnnkkk.",
"...knnnnk...",
"...knnnnk...",
"...kddddk...",
"..kdkdkdk...",
"..kdk.kdk...",
".kdk...kdk..",
".kdk...kdk..",
"kdk.....kdk.",
"kBBk...kBBk.",
"kkkk...kkkk.",
"............"],
];

function drawDude(ctx, x, y, frame = 0, scale = 1) {
  drawBitmap(ctx, DUDE_FRAMES[frame % DUDE_FRAMES.length], x, y, scale);
}

/* ---------- drawing helpers for scenery ------------------------------ */
function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

function dither(ctx, x, y, w, h, c, step = 2) {
  ctx.fillStyle = c;
  for (let j = 0; j < h; j++)
    for (let i = (j % step); i < w; i += step)
      ctx.fillRect(x + i, y + j, 1, 1);
}

/* scenery prop drawers: id -> fn(ctx, x, y).  (x,y) anchors the bottom
   center of the prop; each returns [w,h] of the clickable box. */
const PROPS = {};

PROPS[-2] = (ctx, x, y) => {           // palm tree
  rect(ctx, x - 2, y - 34, 4, 34, PAL.B);
  rect(ctx, x - 1, y - 34, 1, 34, PAL.b);
  for (const [dx, dy] of [[-12,-38],[12,-38],[-8,-44],[8,-44],[0,-46]]) {
    ctx.fillStyle = PAL.E;
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy + 4, 10, 3, dx / 30, 0, 7); ctx.fill();
  }
  ctx.fillStyle = PAL.e;
  ctx.beginPath(); ctx.ellipse(x, y - 42, 9, 3, 0, 0, 7); ctx.fill();
  return [30, 50];
};
PROPS[-30] = (ctx, x, y) => {          // coconuts (in the palms)
  ctx.fillStyle = PAL.B;
  ctx.beginPath(); ctx.arc(x - 3, y - 36, 2.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3, y - 37, 2.4, 0, 7); ctx.fill();
  return [12, 8];
};
PROPS[-1] = (ctx, x, y) => {           // boulder
  ctx.fillStyle = PAL.G;
  ctx.beginPath(); ctx.ellipse(x, y - 7, 13, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.g;
  ctx.beginPath(); ctx.ellipse(x - 3, y - 9, 7, 4, 0, 0, 7); ctx.fill();
  return [28, 18];
};
PROPS[-3] = (ctx, x, y) => {           // bear
  ctx.fillStyle = PAL.B;
  ctx.beginPath(); ctx.ellipse(x, y - 10, 12, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 11, y - 15, 5, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.B;
  rect(ctx, x - 9, y - 5, 3, 5, PAL.B); rect(ctx, x + 5, y - 5, 3, 5, PAL.B);
  ctx.fillStyle = PAL.k;
  ctx.fillRect(x + 14, y - 16, 2, 2);
  ctx.fillStyle = PAL.b;
  ctx.beginPath(); ctx.arc(x + 9, y - 19, 2, 0, 7); ctx.fill();
  return [30, 20];
};
PROPS[-4] = (ctx, x, y) => {           // mail bins
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      rect(ctx, x - 24 + c * 12, y - 30 + r * 9, 11, 8, PAL.B);
      rect(ctx, x - 23 + c * 12, y - 29 + r * 9, 9, 6, PAL.K);
    }
  return [50, 32];
};
PROPS[-5] = (ctx, x, y) => {           // computer cabinet (VAX / IBM)
  rect(ctx, x - 22, y - 46, 44, 46, PAL.d);
  rect(ctx, x - 20, y - 44, 19, 42, PAL.G);
  rect(ctx, x + 1, y - 44, 19, 42, PAL.G);
  rect(ctx, x - 17, y - 40, 13, 10, PAL.k);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = (i % 2) ? PAL.r : PAL.e;
    ctx.fillRect(x + 4 + (i % 3) * 5, y - 40 + Math.floor(i / 3) * 4, 2, 2);
  }
  rect(ctx, x - 17, y - 26, 13, 20, PAL.K);   // open cabinet
  rect(ctx, x + 4, y - 24, 12, 16, PAL.d);
  return [48, 48];
};
PROPS[-6] = (ctx, x, y) => {           // protoplasm
  ctx.fillStyle = PAL.l;
  ctx.beginPath(); ctx.ellipse(x, y - 3, 8, 3.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.e; ctx.fillRect(x - 2, y - 6, 2, 2);
  return [18, 9];
};
PROPS[-7] = (ctx, x, y) => {           // sauna dial (wall)
  ctx.fillStyle = PAL.q;
  ctx.beginPath(); ctx.arc(x, y - 8, 8, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.k;
  ctx.beginPath(); ctx.arc(x, y - 8, 6, 0, 7); ctx.stroke();
  ctx.fillRect(x - 1, y - 13, 2, 6);
  return [18, 18];
};
PROPS[-8] = (ctx, x, y) => {           // button on ground
  rect(ctx, x - 5, y - 4, 10, 4, PAL.G);
  ctx.fillStyle = PAL.r;
  ctx.beginPath(); ctx.arc(x, y - 5, 3, 0, 7); ctx.fill();
  return [12, 10];
};
PROPS[-9] = (ctx, x, y) => {           // chute
  rect(ctx, x - 9, y - 22, 18, 22, PAL.G);
  rect(ctx, x - 7, y - 20, 14, 12, PAL.k);
  rect(ctx, x - 11, y - 26, 22, 5, PAL.g);
  return [24, 28];
};
PROPS[-10] = (ctx, x, y) => {          // painting (wall)
  rect(ctx, x - 11, y - 26, 22, 17, PAL.y);
  rect(ctx, x - 9, y - 24, 18, 13, PAL.C);
  rect(ctx, x - 9, y - 15, 18, 4, PAL.e);
  ctx.fillStyle = PAL.z; ctx.beginPath(); ctx.arc(x + 4, y - 21, 2, 0, 7); ctx.fill();
  return [24, 20];
};
PROPS[-11] = (ctx, x, y) => {          // bed
  rect(ctx, x - 24, y - 14, 48, 10, PAL.r);
  rect(ctx, x - 24, y - 16, 12, 6, PAL.w);
  rect(ctx, x - 26, y - 18, 3, 18, PAL.B);
  rect(ctx, x + 23, y - 14, 3, 14, PAL.B);
  return [52, 20];
};
PROPS[-12] = (ctx, x, y) => {          // urinal (wall)
  rect(ctx, x - 7, y - 26, 14, 20, PAL.W);
  rect(ctx, x - 5, y - 22, 10, 12, PAL.g);
  rect(ctx, x - 4, y - 8, 8, 3, PAL.W);
  return [18, 26];
};
PROPS[-14] = (ctx, x, y) => {          // exposed pipes (wall)
  rect(ctx, x - 16, y - 30, 5, 26, PAL.g);
  rect(ctx, x - 4, y - 30, 5, 20, PAL.G);
  rect(ctx, x + 8, y - 30, 5, 26, PAL.g);
  rect(ctx, x - 16, y - 12, 29, 4, PAL.G);
  return [36, 30];
};
PROPS[-15] = (ctx, x, y) => {          // key box with slit
  rect(ctx, x - 8, y - 14, 16, 14, PAL.b);
  rect(ctx, x - 6, y - 12, 12, 10, PAL.B);
  rect(ctx, x - 4, y - 9, 8, 2, PAL.k); // slit
  return [18, 16];
};
PROPS[-16] = (ctx, x, y) => {          // ethernet cable to ceiling
  rect(ctx, x - 1, y - 60, 3, 44, PAL.y);
  rect(ctx, x - 3, y - 18, 7, 5, PAL.d);
  return [10, 60];
};
PROPS[-17] = (ctx, x, y) => {          // mail drop
  rect(ctx, x - 10, y - 26, 20, 18, PAL.n);
  rect(ctx, x - 7, y - 22, 14, 3, PAL.k);
  rect(ctx, x - 8, y - 16, 16, 6, PAL.N);
  return [24, 28];
};
PROPS[-18] = (ctx, x, y) => {          // bus
  rect(ctx, x - 40, y - 30, 80, 26, PAL.y);
  rect(ctx, x - 40, y - 30, 80, 3, PAL.Y);
  for (let i = 0; i < 5; i++) rect(ctx, x - 34 + i * 14, y - 25, 10, 8, PAL.c);
  rect(ctx, x + 26, y - 25, 10, 16, PAL.c);
  ctx.fillStyle = PAL.k;
  ctx.beginPath(); ctx.arc(x - 24, y - 3, 5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20, y - 3, 5, 0, 7); ctx.fill();
  ctx.fillStyle = PAL.g;
  ctx.beginPath(); ctx.arc(x - 24, y - 3, 2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20, y - 3, 2, 0, 7); ctx.fill();
  return [84, 32];
};
PROPS[-19] = (ctx, x, y) => {          // gate
  rect(ctx, x - 30, y - 28, 4, 28, PAL.G);
  rect(ctx, x + 26, y - 28, 4, 28, PAL.G);
  for (let i = 0; i < 7; i++) rect(ctx, x - 24 + i * 8, y - 24, 2, 24, PAL.g);
  rect(ctx, x - 26, y - 24, 52, 2, PAL.g);
  rect(ctx, x - 26, y - 12, 52, 2, PAL.g);
  rect(ctx, x - 4, y - 20, 8, 6, PAL.y);   // lock
  return [64, 30];
};
PROPS[-20] = (ctx, x, y) => {          // cliff edge
  dither(ctx, x - 30, y - 6, 60, 6, PAL.d, 2);
  return [60, 10];
};
PROPS[-21] = (ctx, x, y) => {          // dinosaur skeleton
  ctx.strokeStyle = PAL.W; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 30, y - 24);
  ctx.quadraticCurveTo(x, y - 40, x + 26, y - 26);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 24 + i * 9, y - 29 + Math.sin(i) * -3);
    ctx.lineTo(x - 24 + i * 9, y - 8);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x + 26, y - 26); ctx.lineTo(x + 34, y - 38); ctx.stroke();
  rect(ctx, x + 30, y - 44, 12, 7, PAL.W);
  rect(ctx, x - 34, y - 26, 6, 22, PAL.W);
  rect(ctx, x + 18, y - 26, 6, 22, PAL.W);
  return [76, 44];
};
PROPS[-22] = (ctx, x, y) => {          // dead fish
  ctx.fillStyle = PAL.g;
  ctx.beginPath(); ctx.ellipse(x, y - 5, 6, 2.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 9, y - 8);
  ctx.lineTo(x + 9, y - 2); ctx.fill();
  ctx.fillStyle = PAL.k; ctx.fillRect(x - 4, y - 6, 1, 1);
  return [10, 10];
};
PROPS[-23] = (ctx, x, y) => {          // fish tanks
  for (let i = 0; i < 3; i++) {
    rect(ctx, x - 36 + i * 26, y - 30, 22, 24, PAL.C);
    rect(ctx, x - 34 + i * 26, y - 28, 18, 18, PAL.c);
    PROPS[-22](ctx, x - 25 + i * 26, y - 14);
  }
  return [80, 34];
};
PROPS[-24] = (ctx, x, y) => {          // wall switch 'BL'
  rect(ctx, x - 6, y - 20, 12, 16, PAL.q);
  rect(ctx, x - 2, y - 17, 4, 8, PAL.d);
  ctx.fillStyle = PAL.k; ctx.font = "5px monospace";
  ctx.fillText("BL", x - 5, y - 22);
  return [16, 22];
};
PROPS[-25] = (ctx, x, y) => {          // blackboard
  rect(ctx, x - 30, y - 34, 60, 24, PAL.b);
  rect(ctx, x - 28, y - 32, 56, 20, PAL.E);
  ctx.fillStyle = PAL.w; ctx.font = "5px monospace";
  ctx.fillText("No children allowed", x - 26, y - 24);
  ctx.fillText("downstairs.", x - 26, y - 17);
  return [64, 36];
};
PROPS[-26] = (ctx, x, y) => {          // garbage disposal
  rect(ctx, x - 10, y - 22, 20, 22, PAL.G);
  rect(ctx, x - 8, y - 20, 16, 6, PAL.k);
  rect(ctx, x - 12, y - 24, 24, 3, PAL.g);
  return [26, 26];
};
PROPS[-27] = (ctx, x, y) => {          // ladder
  rect(ctx, x - 7, y - 44, 3, 44, PAL.b);
  rect(ctx, x + 4, y - 44, 3, 44, PAL.b);
  for (let i = 0; i < 6; i++) rect(ctx, x - 6, y - 40 + i * 7, 12, 2, PAL.t);
  return [18, 46];
};
PROPS[-28] = (ctx, x, y) => {          // subway train
  rect(ctx, x - 44, y - 34, 88, 30, PAL.C);
  rect(ctx, x - 44, y - 34, 88, 4, PAL.g);
  for (let i = 0; i < 4; i++) rect(ctx, x - 38 + i * 20, y - 27, 14, 10, PAL.z);
  rect(ctx, x - 44, y - 12, 88, 3, PAL.d);
  return [92, 36];
};
PROPS[-29] = (ctx, x, y) => {          // PC on floor
  rect(ctx, x - 12, y - 10, 24, 10, PAL.W);
  rect(ctx, x - 10, y - 22, 20, 13, PAL.W);
  rect(ctx, x - 8, y - 20, 16, 9, PAL.K);
  ctx.fillStyle = PAL.m; ctx.fillRect(x - 7, y - 19, 6, 1);
  rect(ctx, x - 10, y - 8, 14, 2, PAL.d); // floppy slot
  return [28, 24];
};
PROPS[-13] = (ctx, x, y) => [10, 10];  // URINE (invisible)
PROPS[-32] = (ctx, x, y) => [0, 0];    // lake (part of background)

function drawProp(ctx, id, x, y) {
  const fn = PROPS[id];
  if (fn) return fn(ctx, x, y);
  // generic crate for unknown scenery
  rect(ctx, x - 8, y - 12, 16, 12, PAL.b);
  rect(ctx, x - 6, y - 10, 12, 8, PAL.B);
  return [18, 14];
}
