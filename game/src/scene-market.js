// scene-market.js — Level 2, "Lantern Alley at Nine".
// A night-market lane after rain: noodle steam, fruit crates, a parked
// scooter and forty lanterns. Nine differences, most of them small and
// warm-lit, so the magnifier earns its keep here.

import {
  PANEL_W, PANEL_H, fillRR, circle, ring, ellipse, poly, line, curve,
  text, vgrad, glow, seeded, stars, lantern, cat, plant,
} from './paint.js';

export const MARKET_DIFFS = [
  { x: 86, y: 70, r: 38, label: 'Moon phase' },
  { x: 306, y: 118, r: 40, label: 'Grand lantern' },
  { x: 514, y: 148, r: 34, label: 'Lit window' },
  { x: 380, y: 122, r: 36, label: 'Roof cat' },
  { x: 212, y: 186, r: 32, label: 'Dark bulb' },
  { x: 128, y: 356, r: 38, label: 'Odd fruit' },
  { x: 468, y: 298, r: 36, label: 'Sign arrow' },
  { x: 198, y: 448, r: 36, label: 'Chopsticks' },
  { x: 492, y: 372, r: 36, label: 'Scooter mirror' },
];

function building(g, x, y, w, h, wall, roof) {
  vgrad(g, x, y, w, h, [[0, wall], [1, '#241d33']]);
  poly(g, [[x - 8, y + 4], [x + w + 8, y + 4], [x + w - 14, y - 26], [x + 14, y - 26]], roof);
  for (let i = 0; i < 6; i++) line(g, x + 8 + i * (w / 6), y - 20, x + 2 + i * (w / 6), y + 2, 'rgba(0,0,0,0.3)', 2.4);
}

function windowGrid(g, x, y, cols, rows, seed, litRatio) {
  const rnd = seeded(seed);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * 34;
      const wy = y + r * 46;
      const lit = rnd() < litRatio;
      fillRR(g, wx, wy, 22, 30, 3, lit ? '#ffca7a' : '#2c3550');
      if (lit) glow(g, wx + 11, wy + 15, 26, 'rgba(255,190,100,0.25)');
      line(g, wx + 11, wy, wx + 11, wy + 30, 'rgba(30,24,40,0.7)', 2.4);
      line(g, wx, wy + 15, wx + 22, wy + 15, 'rgba(30,24,40,0.7)', 2.4);
    }
  }
}

function fruitCrate(g, x, y, fruit, leaf, oddIndex = -1) {
  fillRR(g, x - 52, y, 104, 40, 4, '#8a6242');
  line(g, x - 52, y + 14, x + 52, y + 14, 'rgba(50,32,18,0.55)', 3);
  line(g, x - 52, y + 28, x + 52, y + 28, 'rgba(50,32,18,0.55)', 3);
  let n = 0;
  for (let row = 0; row < 3; row++) {
    const count = 6 - row;
    for (let i = 0; i < count; i++) {
      const fx = x - (count - 1) * 15 + i * 30 + (row % 2) * 4;
      const fy = y - 6 - row * 17;
      circle(g, fx, fy, 14, n === oddIndex ? '#8fbf5a' : fruit);
      ellipse(g, fx - 4, fy - 5, 5, 3.4, 'rgba(255,255,255,0.4)', -0.6);
      ellipse(g, fx + 3, fy - 13, 6, 3, leaf, -0.5);
      n++;
    }
  }
}

function scooter(g, x, y, mirror) {
  ellipse(g, x + 6, y + 58, 86, 10, 'rgba(0,0,0,0.4)');
  // wheels
  circle(g, x - 58, y + 44, 21, '#1d1a26');
  circle(g, x - 58, y + 44, 10, '#8d93a5');
  circle(g, x + 66, y + 44, 21, '#1d1a26');
  circle(g, x + 66, y + 44, 10, '#8d93a5');
  // body
  curve(g, x - 58, y + 40, x - 20, y + 6, x + 34, y + 12, '#c94f43', 17);
  poly(g, [[x + 30, y + 16], [x + 58, y - 34], [x + 78, y - 28], [x + 66, y + 40], [x + 44, y + 40]], '#d95f4e');
  fillRR(g, x - 62, y - 8, 74, 15, 7, '#33414f'); // seat
  fillRR(g, x - 70, y - 26, 34, 22, 5, '#e0a458'); // delivery box
  text(g, '麺', x - 53, y - 15, 15, '#5a3428');
  // handlebar + headlamp
  line(g, x + 62, y - 32, x + 84, y - 46, '#33414f', 5);
  glow(g, x + 82, y - 30, 34, 'rgba(255,220,150,0.5)');
  circle(g, x + 80, y - 30, 9, '#ffe9b0');
  ring(g, x + 80, y - 30, 9, '#33414f', 3);
  // mirror (difference 9: missing in the twin)
  if (mirror) {
    line(g, x + 74, y - 42, x + 62, y - 66, '#33414f', 3.4);
    ellipse(g, x + 60, y - 70, 10, 7, '#bcd6e8', -0.5);
    ring(g, x + 60, y - 70, 8, '#33414f', 2.4);
  }
  line(g, x - 10, y + 44, x - 26, y + 62, '#33414f', 4); // stand
}

export function paintMarket(g, twin) {
  vgrad(g, 0, 0, PANEL_W, PANEL_H, [
    [0, '#141b38'], [0.45, '#2a2a52'], [0.75, '#4a3358'], [1, '#2a2038'],
  ]);
  stars(g, 97, 90, 0, 0, PANEL_W, 190);
  // moon (difference 1: full in the original, crescent in the twin)
  glow(g, 86, 70, 66, 'rgba(240,230,200,0.35)');
  circle(g, 86, 70, 25, '#f4ead0');
  circle(g, 78, 62, 5, 'rgba(200,185,150,0.7)');
  circle(g, 94, 80, 4, 'rgba(200,185,150,0.6)');
  if (twin) circle(g, 102, 62, 22, '#1a2145');
  // rooftops
  building(g, -10, 150, 196, 250, '#3a3358', '#241d3d');
  building(g, 426, 138, 196, 262, '#41355c', '#2a2145');
  building(g, 196, 196, 220, 180, '#332b4e', '#201a36');
  windowGrid(g, 18, 178, 4, 4, 7, 0.55);
  windowGrid(g, 452, 196, 4, 3, 13, 0.5);
  windowGrid(g, 232, 222, 5, 2, 23, 0.45);
  // the one window that matters (difference 3)
  fillRR(g, 503, 133, 22, 30, 3, twin ? '#2c3550' : '#ffca7a');
  if (!twin) glow(g, 514, 148, 30, 'rgba(255,190,100,0.4)');
  line(g, 514, 133, 514, 163, 'rgba(30,24,40,0.7)', 2.4);
  line(g, 503, 148, 525, 148, 'rgba(30,24,40,0.7)', 2.4);
  // roof cat (difference 4: gone in the twin)
  if (!twin) cat(g, 392, 128, 0.72, '#1d1a2e', '#2c2745', { bow: null });
  // grand lantern over the lane (difference 2: its character changes)
  line(g, 306, 0, 306, 62, 'rgba(220,200,170,0.7)', 2.4);
  lantern(g, 306, 118, 44, twin ? '#e8a13c' : '#d94f43', '#7a2e28');
  text(g, twin ? '楽' : '福', 306, 118, 40, '#fff3d6');
  // strings of bulbs across the lane (difference 5: one bulb dark)
  const strings = [
    [0, 168, 306, 226, 612, 158],
    [0, 248, 306, 300, 612, 238],
  ];
  let bulbIndex = 0;
  for (const [x1, y1, cx, cy, x2, y2] of strings) {
    curve(g, x1, y1, cx, cy, x2, y2, 'rgba(20,16,30,0.85)', 2.4);
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      const dark = twin && bulbIndex === 3;
      line(g, x, y, x, y + 7, 'rgba(20,16,30,0.85)', 2);
      if (!dark) glow(g, x, y + 12, 17, 'rgba(255,196,100,0.4)');
      circle(g, x, y + 12, 5, dark ? '#3a3f55' : '#ffd98f');
      bulbIndex++;
    }
  }
  // wet lane floor with reflections
  vgrad(g, 0, 400, PANEL_W, 120, [[0, '#3d3157'], [1, '#241d38']]);
  const rnd = seeded(61);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * PANEL_W;
    const y = 408 + rnd() * 104;
    const cols = ['255,190,100', '230,110,90', '140,180,230', '255,220,160'];
    line(g, x, y, x + 8 + rnd() * 26, y, `rgba(${cols[i % 4]},${0.1 + rnd() * 0.25})`, 2.6);
  }
  poly(g, [[196, 400], [416, 400], [520, 520], [92, 520]], 'rgba(255,205,140,0.07)');
  // left stall: fruit
  fillRR(g, 14, 300, 196, 12, 4, '#5a4030');
  for (let i = 0; i < 6; i++) {
    const x = 10 + i * 34;
    poly(g, [[x, 262], [x + 34, 262], [x + 28, 300], [x - 6, 300]], i % 2 ? '#f0e3c8' : '#3f7d8c');
    ellipse(g, x + 11, 300, 17, 6, i % 2 ? '#f0e3c8' : '#3f7d8c');
  }
  line(g, 26, 300, 26, 470, '#4e382a', 7);
  line(g, 198, 300, 198, 470, '#4e382a', 7);
  fillRR(g, 18, 398, 188, 16, 4, '#6e4a34');
  // oranges (difference 6: one green apple hides in the twin pile)
  fruitCrate(g, 128, 384, '#f08a3c', '#4d7d5a', twin ? 7 : -1);
  fruitCrate(g, 66, 452, '#d94f5e', '#4d7d5a');
  fruitCrate(g, 168, 452, '#f2c14e', '#6da377');
  // hanging sign, left
  fillRR(g, 28, 316, 30, 74, 5, '#d94f43');
  text(g, '果', 43, 338, 20, '#fff3d6');
  text(g, '物', 43, 366, 20, '#fff3d6');
  glow(g, 43, 353, 40, 'rgba(230,110,90,0.3)');
  // right stall: noodles
  for (let i = 0; i < 6; i++) {
    const x = 404 + i * 34;
    poly(g, [[x, 262], [x + 34, 262], [x + 28, 300], [x - 6, 300]], i % 2 ? '#d94f43' : '#f0e3c8');
    ellipse(g, x + 11, 300, 17, 6, i % 2 ? '#d94f43' : '#f0e3c8');
  }
  line(g, 416, 300, 416, 470, '#4e382a', 7);
  line(g, 588, 300, 588, 470, '#4e382a', 7);
  fillRR(g, 408, 398, 188, 16, 4, '#6e4a34');
  // steam pot
  ellipse(g, 556, 392, 34, 10, '#8d93a5');
  poly(g, [[522, 392], [590, 392], [582, 414], [530, 414]], '#6d7488');
  for (const sx of [540, 556, 572]) {
    curve(g, sx, 384, sx - 7, 364, sx, 344, 'rgba(240,240,250,0.55)', 3.4);
  }
  // bowls on the counter
  for (const bx of [442, 486]) {
    poly(g, [[bx - 20, 384], [bx + 20, 384], [bx + 12, 400], [bx - 12, 400]], '#e8e2d4');
    ellipse(g, bx, 384, 20, 5.4, '#e8a13c');
    curve(g, bx - 8, 376, bx - 12, 362, bx - 7, 350, 'rgba(240,240,250,0.5)', 2.6);
  }
  // vertical sign, right, with arrow (difference 7: arrow flips)
  fillRR(g, 446, 268, 44, 62, 6, '#f2b04e');
  glow(g, 468, 299, 46, 'rgba(255,190,90,0.35)');
  text(g, '麺', 468, 288, 24, '#5a3428');
  const dir = twin ? -1 : 1;
  poly(g, [
    [468 - 12 * dir, 312], [468 + 6 * dir, 312], [468 + 6 * dir, 306],
    [468 + 16 * dir, 315], [468 + 6 * dir, 324], [468 + 6 * dir, 318],
    [468 - 12 * dir, 318],
  ], '#5a3428');
  // noodle bowl on a stool, foreground left (difference 8: chopsticks)
  fillRR(g, 168, 470, 60, 10, 4, '#6e4a34');
  line(g, 178, 480, 174, 512, '#4e382a', 6);
  line(g, 218, 480, 222, 512, '#4e382a', 6);
  poly(g, [[164, 448], [232, 448], [216, 472], [180, 472]], '#3f7d8c');
  ellipse(g, 198, 448, 34, 8, '#f2c14e');
  for (let i = 0; i < 5; i++) {
    curve(g, 176 + i * 11, 448, 182 + i * 11, 440, 188 + i * 11, 448, '#ffe9b0', 2.6);
  }
  circle(g, 186, 446, 7, '#f7efdc');
  circle(g, 186, 446, 3.4, '#f08a3c');
  if (!twin) {
    line(g, 206, 444, 232, 414, '#8a6242', 3.6);
    line(g, 214, 446, 242, 420, '#8a6242', 3.6);
    curve(g, 214, 444, 222, 430, 228, 420, '#ffe9b0', 2.6);
  }
  curve(g, 190, 434, 182, 418, 190, 404, 'rgba(240,240,250,0.5)', 3);
  // scooter foreground right (difference 9 lives on its handlebar)
  scooter(g, 432, 440, !twin);
  // small lanterns flanking the lane
  lantern(g, 238, 330, 15, '#e86a5a', '#7a2e28');
  lantern(g, 374, 330, 15, '#f2b04e', '#8a5a28');
  lantern(g, 306, 386, 12, '#7fb08a', '#3f6d4a');
  plant(g, 596, 492, 0.9, '#8a4b3a', '#3f6d5a', '#5a8a6a');
  plant(g, 18, 500, 0.8, '#3f6d6a', '#3f6d5a', '#5a8a6a');
  const vg = g.createRadialGradient(306, 250, 230, 306, 260, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,6,24,0.42)');
  g.fillStyle = vg;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}
