// World's Worst Alarm Clock: Wake the Cat (program/v1).
// A huge orange cat has turned the alarm clock into its bed: the cat
// sleeps blissfully draped over the top, one paw muffling a bell,
// while the squashed clock screams, sweats, rings both bells and
// pushes with both arms. Failed tools litter the floor. No text.
// Gate: /output/entry.png, whole PNG, 1024x1024, at most 1 MiB.
// Own 2x rasterizer + node:zlib PNG; deterministic, no network.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const GATE = { size: 1024, maxBytes: 1_048_576 } as const;
const OUT = GATE.size, SS = 2, W = OUT * SS;
type RGB = readonly [number, number, number];
type Pt = readonly [number, number];
const rgb = (h: string): RGB =>
  [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const INK = rgb("#2b2440"), WHITE = rgb("#ffffff");
const WALL1 = rgb("#ffe8c2"), WALL2 = rgb("#ffd9a3"), FLOOR = rgb("#b57e52");
const FLOOR_D = rgb("#96663e"), RUG = rgb("#2a9d8f"), RUG_D = rgb("#1f7a6e");
const SKY = rgb("#aee7ff"), SUN = rgb("#ffd23f"), SUN_D = rgb("#ff9f1c");
const RED = rgb("#e63946"), RED_D = rgb("#b02334"), CREAM = rgb("#fff6e5");
const GOLD = rgb("#ffc53d"), GOLD_D = rgb("#e09f1f");
const CAT = rgb("#f59b3c"), CAT_D = rgb("#d97706"), CAT_L = rgb("#ffb75e");
const BELLY = rgb("#ffe3b3"), PINK = rgb("#ff8fab"), BLUSH = rgb("#ffb3c1");
const TEAL = rgb("#118ab2"), TEAL_D = rgb("#0b6e8c"), DROP = rgb("#4db3e8");
const GREY = rgb("#8d99ae"), DARK = rgb("#3a2e39"), TONGUE = rgb("#ff6b8a");

class Painter {
  px = new Uint8ClampedArray(W * W * 4);
  paint(x0: number, y0: number, x1: number, y1: number,
    inside: (x: number, y: number) => boolean, c: RGB) {
    const xa = Math.max(0, Math.floor(x0 * SS)), xb = Math.min(W - 1, Math.ceil(x1 * SS));
    const ya = Math.max(0, Math.floor(y0 * SS)), yb = Math.min(W - 1, Math.ceil(y1 * SS));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (!inside((x + 0.5) / SS, (y + 0.5) / SS)) continue;
      const i = (y * W + x) * 4;
      this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2]; this.px[i + 3] = 255;
    }
  }
  rect(x: number, y: number, w: number, h: number, c: RGB) {
    this.paint(x, y, x + w, y + h, (px, py) => px >= x && px < x + w && py >= y && py < y + h, c);
  }
  rr(x: number, y: number, w: number, h: number, r: number, c: RGB, outline = 0) {
    if (outline) this.rr(x - outline, y - outline, w + 2 * outline, h + 2 * outline, r + outline, INK);
    this.paint(x, y, x + w, y + h, (px, py) => {
      const cx = Math.max(x + r, Math.min(px, x + w - r));
      const cy = Math.max(y + r, Math.min(py, y + h - r));
      return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
    }, c);
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: RGB, outline = 0) {
    if (outline) this.ell(cx, cy, rx + outline, ry + outline, INK);
    this.paint(cx - rx, cy - ry, cx + rx, cy + ry,
      (px, py) => ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1, c);
  }
  ellR(cx: number, cy: number, rx: number, ry: number, ang: number, c: RGB, outline = 0) {
    if (outline) this.ellR(cx, cy, rx + outline, ry + outline, ang, INK);
    const r = Math.max(rx, ry), cos = Math.cos(ang), sin = Math.sin(ang);
    this.paint(cx - r, cy - r, cx + r, cy + r, (px, py) => {
      const dx = px - cx, dy = py - cy;
      return ((dx * cos + dy * sin) / rx) ** 2 + ((-dx * sin + dy * cos) / ry) ** 2 <= 1;
    }, c);
  }
  poly(pts: Pt[], c: RGB, outline = 0) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    this.paint(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, c);
    if (outline) for (let i = 0; i < pts.length; i++)
      this.line(pts[i], pts[(i + 1) % pts.length], outline, INK);
  }
  line(a: Pt, b: Pt, w: number, c: RGB) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy || 1;
    this.paint(Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w,
      Math.max(a[0], b[0]) + w, Math.max(a[1], b[1]) + w, (px, py) => {
        const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / len2));
        return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)) <= w / 2;
      }, c);
  }
  path(pts: Pt[], w: number, c: RGB) {
    for (let i = 0; i + 1 < pts.length; i++) this.line(pts[i], pts[i + 1], w, c);
  }
  arc(cx: number, cy: number, r: number, w: number, a0: number, a1: number, c: RGB) {
    const pts: Pt[] = [];
    for (let i = 0; i <= 28; i++) {
      const a = a0 + (a1 - a0) * i / 28;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    this.path(pts, w, c);
  }
}

function sweat(p: Painter, x: number, y: number, s: number) {
  p.poly([[x, y - 26 * s], [x + 15 * s, y + 8 * s], [x - 15 * s, y + 8 * s]], DROP);
  p.ell(x, y + 10 * s, 15 * s, 16 * s, DROP);
  p.ell(x - 5 * s, y + 4 * s, 4.5 * s, 6 * s, WHITE);
}
function ringArcs(p: Painter, cx: number, cy: number, flip: number) {
  for (const r of [52, 84, 116]) {
    if (flip > 0) p.arc(cx, cy, r, 11, -1.45, -0.1, INK);
    else p.arc(cx, cy, r, 11, Math.PI - 0.75, Math.PI + 0.75, INK);
  }
}

function draw(p: Painter) {
  // Room: warm morning wall, floor, rug.
  p.rect(0, 0, 1024, 770, WALL1);
  p.rect(0, 520, 1024, 250, WALL2);
  p.rect(0, 770, 1024, 254, FLOOR);
  for (const y of [822, 884, 950]) p.line([0, y], [1024, y], 5, FLOOR_D);
  for (const x of [140, 420, 700, 930]) p.line([x, 770], [x - 60, 1024], 5, FLOOR_D);
  p.ell(512, 905, 470, 105, RUG, 7);
  p.ell(512, 905, 380, 78, RUG_D);
  p.ell(512, 905, 290, 54, RUG);

  // Round window, sun already up: it is morning, cat does not care.
  p.ell(158, 168, 118, 118, SKY, 10);
  p.ell(158, 205, 52, 52, SUN, 6);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    p.line([158 + 62 * Math.cos(a), 205 + 62 * Math.sin(a)],
      [158 + 84 * Math.cos(a), 205 + 84 * Math.sin(a)], 9, SUN_D);
  }
  p.line([158, 52], [158, 284], 8, INK);
  p.line([42, 168], [274, 168], 8, INK);
  p.poly([[40, 62], [86, 62], [74, 296], [34, 296]], TEAL, 6);
  p.poly([[230, 62], [278, 62], [284, 296], [242, 296]], TEAL, 6);

  // Sleep bubbles and a little moon over the cat (no letters).
  p.ell(905, 150, 30, 30, WHITE, 5);
  p.ell(872, 205, 20, 20, WHITE, 5);
  p.ell(848, 248, 13, 13, WHITE, 4);
  p.ell(955, 82, 34, 34, GOLD, 5);
  p.ell(972, 72, 30, 30, WALL1);

  // ---- Alarm clock (drawn first; cat drapes over its top) ----
  const cx = 385, cy = 668;
  // Buckling legs and splayed feet under the weight.
  p.path([[300, 820], [262, 884], [300, 918]], 26, INK);
  p.path([[470, 820], [512, 884], [474, 918]], 26, INK);
  p.ell(292, 928, 52, 20, RED_D, 6);
  p.ell(486, 928, 52, 20, RED_D, 6);
  // Bell stems and bells peeking out either side of the cat.
  p.line([262, 532], [196, 436], 20, INK);
  p.line([508, 532], [606, 500], 20, INK);
  p.ellR(178, 412, 92, 56, -0.65, GOLD, 7);
  p.ellR(158, 394, 44, 22, -0.65, GOLD_D);
  p.ell(178, 412, 15, 15, RED_D, 5);
  // Squashed body: wider than tall, cat pressing it flat.
  p.ell(cx, cy, 228, 196, RED, 9);
  p.ell(cx, cy + 6, 184, 156, CREAM, 7);
  // Tick marks only (no numerals, no text anywhere).
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const r1 = i % 3 === 0 ? 128 : 140;
    p.line([cx + r1 * Math.cos(a), cy + 6 + r1 * 0.82 * Math.sin(a)],
      [cx + 156 * Math.cos(a), cy + 6 + 128 * Math.sin(a)], i % 3 === 0 ? 11 : 7, INK);
  }
  // Hands stuck at wake-up time, centre pin below the eyes.
  p.line([cx, cy + 34], [cx - 62, cy + 92], 15, INK);
  p.line([cx, cy + 34], [cx + 8, cy - 44], 12, INK);
  p.ell(cx, cy + 34, 15, 15, RED_D, 5);
  // Panicked face: eyes rolled up at the cat, brows high, screaming.
  p.ell(cx - 72, cy - 62, 34, 40, WHITE, 6);
  p.ell(cx + 72, cy - 62, 34, 40, WHITE, 6);
  p.ell(cx - 72, cy - 84, 13, 15, INK);
  p.ell(cx + 72, cy - 84, 13, 15, INK);
  p.path([[cx - 108, cy - 118], [cx - 72, cy - 132], [cx - 38, cy - 118]], 10, INK);
  p.path([[cx + 38, cy - 118], [cx + 72, cy - 132], [cx + 108, cy - 118]], 10, INK);
  p.ell(cx, cy + 108, 42, 34, DARK, 6);
  p.ell(cx, cy + 124, 26, 16, TONGUE);
  p.ell(cx - 128, cy + 62, 26, 15, BLUSH);
  p.ell(cx + 128, cy + 62, 26, 15, BLUSH);
  // Vibration lines and flying sweat: it is ringing with everything.
  for (const [x, y, dx, dy] of [[128, 610, -34, -14], [122, 700, -38, 6],
    [640, 610, 34, -14], [648, 700, 38, 6]] as const)
    p.line([x, y], [x + dx, y + dy], 11, INK);
  sweat(p, 150, 520, 1.1);
  sweat(p, 628, 512, 1.0);
  sweat(p, 196, 772, 0.85);
  sweat(p, 584, 780, 0.85);

  // ---- The cat: a huge orange mattress of indifference ----
  // Tail curling around the clock's right side, tip twitching.
  p.path([[824, 548], [918, 612], [934, 718], [872, 800], [806, 806]], 56, INK);
  p.path([[824, 548], [918, 612], [934, 718], [872, 800], [806, 806]], 42, CAT);
  for (const [x, y] of [[928, 682], [902, 776], [838, 808]] as const)
    p.line([x - 20, y - 12], [x + 20, y + 14], 13, CAT_D);
  p.ell(798, 806, 26, 21, CAT_L, 6);
  // Body draped over the clock, belly sagging onto its top.
  p.ellR(560, 392, 368, 178, -0.06, CAT, 9);
  p.ellR(492, 462, 238, 92, -0.04, BELLY);
  // Tabby stripes along the back.
  for (const [x, y, a] of [[330, 278, 0.5], [440, 248, 0.25], [560, 238, 0],
    [672, 252, -0.3]] as const)
    p.line([x, y], [x + 26 * Math.sin(a), y + 62], 17, CAT_D);
  // One paw tucked loaf-style on the belly, utterly relaxed.
  p.ellR(338, 498, 62, 32, 0.3, CAT_L, 7);
  for (const dx of [-28, 0, 28]) p.line([306 + dx, 484], [312 + dx, 508], 6, CAT_D);
  // Right bell drawn over the belly so it stays visible, then the
  // front paw planted squarely on top of it, muffling it.
  p.ellR(632, 500, 82, 50, 0.65, GOLD, 7);
  p.ellR(652, 482, 38, 19, 0.65, GOLD_D);
  p.ell(632, 500, 14, 14, RED_D, 5);
  p.path([[690, 492], [652, 462], [622, 448]], 62, INK);
  p.path([[690, 492], [652, 462], [622, 448]], 46, CAT);
  p.ell(616, 444, 47, 35, CAT_L, 6);
  for (const dx of [-24, 0, 24]) p.line([616 + dx, 424], [616 + dx, 448], 6, CAT_D);
  // Head resting heavy on the right, blissful.
  p.poly([[742, 330], [716, 226], [806, 282]], CAT, 8);
  p.poly([[742, 322], [730, 256], [784, 292]], PINK);
  p.poly([[872, 316], [918, 224], [936, 338]], CAT, 8);
  p.poly([[880, 310], [906, 256], [918, 326]], PINK);
  p.ell(828, 452, 152, 138, CAT, 9);
  p.ell(828, 512, 96, 66, BELLY);
  for (const dx of [-52, 0, 52])
    p.line([828 + dx, 330], [828 + dx, 372], 14, CAT_D);
  // Closed happy eyes, tiny nose, smug sleepy smile, drool bubble.
  p.arc(764, 452, 34, 10, 0.25, Math.PI - 0.25, INK);
  p.arc(892, 452, 34, 10, 0.25, Math.PI - 0.25, INK);
  p.poly([[812, 492], [844, 492], [828, 512]], PINK, 5);
  p.arc(806, 512, 24, 8, 0.3, Math.PI * 0.85, INK);
  p.arc(850, 512, 24, 8, Math.PI * 0.15, Math.PI - 0.3, INK);
  p.ell(716, 506, 30, 17, BLUSH);
  p.ell(940, 506, 30, 17, BLUSH);
  for (const s of [-1, 1]) for (const dy of [-16, 4, 24])
    p.line([828 + s * 78, 500 + dy], [828 + s * 152, 492 + dy * 1.7], 6, INK);
  p.ell(872, 566, 24, 24, SKY, 5);
  p.ell(864, 558, 7, 7, WHITE);
  // Second front paw tucked under the chin like a pillow.
  p.ellR(742, 580, 74, 34, 0.25, CAT_L, 7);
  for (const dx of [-30, 0, 30]) p.line([700 + dx, 562], [706 + dx, 588], 6, CAT_D);

  // Clock arms pushing up into the belly with all their strength.
  p.path([[204, 706], [176, 626], [238, 566]], 30, INK);
  p.ell(246, 556, 30, 21, RED_D, 6);
  for (const dx of [-16, 0, 16]) p.line([246 + dx, 542], [246 + dx, 528], 8, INK);
  p.path([[566, 720], [628, 646], [584, 578]], 30, INK);
  p.ell(578, 566, 30, 21, RED_D, 6);
  for (const dx of [-16, 0, 16]) p.line([578 + dx, 552], [578 + dx, 538], 8, INK);
  // Strain marks where the little hands sink into the belly.
  p.arc(246, 564, 46, 8, Math.PI * 1.05, Math.PI * 1.75, CAT_D);
  p.arc(578, 574, 46, 8, Math.PI * 1.25, Math.PI * 1.95, CAT_D);

  // Ringing arcs around the free bell only: the other is muffled
  // under the cat's paw, which is exactly the problem.
  ringArcs(p, 178, 412, -1);

  // Failed tools on the floor: megaphone and an emptied bucket.
  p.poly([[58, 852], [188, 792], [188, 914]], TEAL, 7);
  p.ell(188, 853, 20, 61, TEAL_D, 6);
  p.rr(36, 836, 34, 40, 10, TEAL_D, 6);
  p.ell(884, 952, 104, 21, DROP);
  p.poly([[846, 862], [934, 862], [916, 950], [864, 950]], GREY, 7);
  p.ell(890, 862, 44, 15, TEAL_D, 6);
  p.arc(890, 848, 45, 8, Math.PI, Math.PI * 2, INK);
  sweat(p, 796, 922, 0.7);
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(p: Painter): Buffer {
  const raw = Buffer.alloc(OUT * (1 + OUT * 4));
  for (let y = 0; y < OUT; y++) {
    const rowStart = y * (1 + OUT * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < OUT; x++) {
      const o = rowStart + 1 + x * 4;
      for (let k = 0; k < 4; k++) {
        let sum = 0;
        for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++)
          sum += p.px[((y * SS + dy) * W + x * SS + dx) * 4 + k];
        raw[o + k] = Math.round(sum / (SS * SS));
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(OUT, 0);
  ihdr.writeUInt32BE(OUT, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function outputDirectory(env: NodeJS.ProcessEnv): string {
  return env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
}
function checkGate(png: Buffer): void {
  if (png.length > GATE.maxBytes)
    throw new Error(`entry.png ${png.length} bytes exceeds 1 MiB gate`);
}
function main(): void {
  const painter = new Painter();
  draw(painter);
  const png = encodePng(painter);
  checkGate(png);
  const dir = outputDirectory(process.env);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.png"), png);
  console.log(`entry.png ${OUT}x${OUT} ${png.length} bytes`);
}
main();
