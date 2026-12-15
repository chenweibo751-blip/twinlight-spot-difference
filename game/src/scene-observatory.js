// scene-observatory.js — Level 3, "The Astronomer's Greenhouse".
// A glass dome, a brass telescope, hanging planets and an owl who has seen
// every comet twice. Ten differences, the smallest of the three scenes —
// this is the set that separates a glance from a hunt.

import {
  PANEL_W, PANEL_H, fillRR, circle, ring, ellipse, poly, line, curve,
  text, vgrad, glow, seeded, stars, lantern, plant, bookRow,
} from './paint.js';

export const OBSERVATORY_DIFFS = [
  { x: 306, y: 148, r: 42, label: "Saturn's ring" },
  { x: 148, y: 118, r: 34, label: 'Mobile planet' },
  { x: 468, y: 104, r: 34, label: 'Extra star' },
  { x: 520, y: 186, r: 36, label: "Owl's eyes" },
  { x: 92, y: 302, r: 36, label: 'Missing book' },
  { x: 424, y: 292, r: 38, label: 'Telescope lens' },
  { x: 214, y: 384, r: 34, label: 'Desk candle' },
  { x: 514, y: 382, r: 38, label: 'Globe meridian' },
  { x: 118, y: 442, r: 36, label: 'Glasshouse flower' },
  { x: 306, y: 474, r: 38, label: 'Rug diamond' },
];

function owl(g, x, y, awake) {
  ellipse(g, x, y + 26, 30, 7, 'rgba(0,0,0,0.35)');
  line(g, x - 34, y + 22, x + 34, y + 22, '#6e4a34', 7); // perch
  ellipse(g, x, y, 24, 30, '#8a6a52');
  ellipse(g, x, y + 8, 16, 20, '#e8dcc4');
  for (let i = 0; i < 4; i++) {
    curve(g, x - 10 + i * 7, y + 2, x - 6 + i * 7, y + 8, x - 2 + i * 7, y + 2, '#b89a76', 2);
  }
  poly(g, [[x - 22, y - 22], [x - 14, y - 38], [x - 6, y - 24]], '#6e5240');
  poly(g, [[x + 22, y - 22], [x + 14, y - 38], [x + 6, y - 24]], '#6e5240');
  circle(g, x - 10, y - 14, 10, '#f4ead6');
  circle(g, x + 10, y - 14, 10, '#f4ead6');
  if (awake) {
    circle(g, x - 10, y - 14, 4.6, '#22303c');
    circle(g, x + 10, y - 14, 4.6, '#22303c');
    circle(g, x - 11.5, y - 15.5, 1.5, '#fff');
    circle(g, x + 8.5, y - 15.5, 1.5, '#fff');
  } else {
    curve(g, x - 16, y - 14, x - 10, y - 10, x - 4, y - 14, '#22303c', 2.6);
    curve(g, x + 4, y - 14, x + 10, y - 10, x + 16, y - 14, '#22303c', 2.6);
  }
  poly(g, [[x - 4, y - 6], [x + 4, y - 6], [x, y + 1]], '#e0a458');
  ellipse(g, x - 22, y + 2, 8, 20, '#75573f', 0.25);
  ellipse(g, x + 22, y + 2, 8, 20, '#75573f', -0.25);
  line(g, x - 8, y + 28, x - 8, y + 22, '#e0a458', 3.4);
  line(g, x + 8, y + 28, x + 8, y + 22, '#e0a458', 3.4);
}

function telescope(g, x, y, lensLit) {
  // tripod
  line(g, x, y + 40, x - 44, y + 118, '#5a4030', 7);
  line(g, x, y + 40, x + 8, y + 120, '#6e4a34', 7);
  line(g, x, y + 40, x + 52, y + 114, '#5a4030', 7);
  circle(g, x, y + 40, 11, '#8a6a3a');
  // tube, angled up toward the dome slit
  g.save();
  g.translate(x, y + 34);
  g.rotate(-0.62);
  const tube = g.createLinearGradient(0, -16, 0, 16);
  tube.addColorStop(0, '#e8c078');
  tube.addColorStop(0.5, '#b8894a');
  tube.addColorStop(1, '#8a6234');
  g.fillStyle = tube;
  g.fillRect(-86, -15, 172, 30);
  fillRR(g, -96, -11, 14, 22, 3, '#6e4a2a'); // eyepiece end
  fillRR(g, 78, -18, 16, 36, 3, '#6e4a2a'); // objective rim
  for (const bx of [-52, -6, 42]) g.fillRect(bx, -16, 7, 32);
  g.restore();
  // objective lens (difference 6: it catches starlight only in the original)
  const lx = x + Math.cos(-0.62) * 88;
  const ly = y + 34 + Math.sin(-0.62) * 88;
  if (lensLit) glow(g, lx, ly, 40, 'rgba(160,210,255,0.55)');
  ellipse(g, lx, ly, 9, 15, lensLit ? '#bfe2ff' : '#4a5a72', -0.62);
  // finder scope
  line(g, x - 30, y + 6, x + 34, y - 30, '#8a6234', 7);
}

export function paintObservatory(g, twin) {
  vgrad(g, 0, 0, PANEL_W, PANEL_H, [
    [0, '#101a36'], [0.5, '#1d2c50'], [1, '#2c3a5c'],
  ]);
  // glass dome ribs
  for (let i = -3; i <= 3; i++) {
    curve(g, 306 + i * 26, -10, 306 + i * 120, 130, 306 + i * 150, 330,
      'rgba(150,190,230,0.20)', 3);
  }
  for (const [ry, rw] of [[70, 250], [140, 300], [220, 330]]) {
    g.strokeStyle = 'rgba(150,190,230,0.16)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(306, ry + 160, rw, 150, 0, Math.PI, Math.PI * 2);
    g.stroke();
  }
  stars(g, 131, 130, 0, 0, PANEL_W, 300);
  // Saturn through the dome (difference 1: the twin planet lost its ring)
  glow(g, 306, 148, 84, 'rgba(240,210,160,0.35)');
  if (!twin) {
    g.strokeStyle = '#e8d8ae';
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(306, 148, 62, 17, -0.18, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(200,175,130,0.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(306, 148, 74, 21, -0.18, 0, Math.PI * 2);
    g.stroke();
  }
  circle(g, 306, 148, 34, '#e8c898');
  ellipse(g, 306, 136, 33, 12, '#f2d8ae');
  ellipse(g, 306, 158, 33, 10, '#d8b078');
  ellipse(g, 292, 140, 10, 6, 'rgba(255,255,255,0.35)', -0.4);
  if (!twin) {
    g.strokeStyle = '#f0e0b8';
    g.lineWidth = 6;
    g.beginPath();
    g.ellipse(306, 148, 62, 17, -0.18, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  // crescent moon + comet
  circle(g, 66, 66, 19, '#f4ead0');
  circle(g, 78, 58, 16, '#142040');
  curve(g, 470, 52, 520, 74, 566, 66, 'rgba(180,220,255,0.65)', 3.4);
  circle(g, 468, 52, 4.4, '#dff2ff');
  glow(g, 468, 52, 22, 'rgba(180,220,255,0.5)');
  // hanging planet mobile (difference 2: one planet changes colour)
  line(g, 60, 30, 252, 30, 'rgba(200,190,170,0.6)', 2.4);
  const mobile = [
    [84, 84, 15, '#7fb0d8'], [148, 118, 19, twin ? '#e86a8a' : '#7fc8a8'],
    [212, 78, 12, '#e8a13c'],
  ];
  for (const [mx, my, mr, mc] of mobile) {
    line(g, mx, 30, mx, my - mr, 'rgba(200,190,170,0.55)', 1.8);
    circle(g, mx, my, mr, mc);
    ellipse(g, mx - mr * 0.35, my - mr * 0.4, mr * 0.4, mr * 0.24, 'rgba(255,255,255,0.4)', -0.5);
  }
  ring(g, 212, 78, 19, 'rgba(240,220,180,0.8)', 3);
  // star chart on the right wall (difference 3: an extra star in the twin)
  fillRR(g, 428, 62, 92, 84, 5, '#16264a');
  g.strokeStyle = '#8a6a3a';
  g.lineWidth = 4;
  g.strokeRect(428, 62, 92, 84);
  const constellation = [[444, 128], [460, 104], [478, 116], [492, 88], [506, 100]];
  for (let i = 0; i < constellation.length - 1; i++) {
    line(g, constellation[i][0], constellation[i][1],
      constellation[i + 1][0], constellation[i + 1][1], 'rgba(180,210,255,0.55)', 1.8);
  }
  for (const [sx, sy] of constellation) circle(g, sx, sy, 3.2, '#dff2ff');
  if (twin) {
    circle(g, 468, 104, 4.2, '#ffe9b0');
    line(g, 468, 92, 468, 116, 'rgba(255,233,176,0.8)', 1.8);
    line(g, 456, 104, 480, 104, 'rgba(255,233,176,0.8)', 1.8);
  }
  text(g, 'CYGNUS', 474, 138, 10, 'rgba(200,220,255,0.8)');
  // bookshelf, left (difference 5: one book is missing in the twin)
  fillRR(g, 22, 216, 140, 196, 5, '#4e382a');
  fillRR(g, 30, 224, 124, 180, 3, '#3a2a20');
  const palette = ['#a84a42', '#3f6d8c', '#c99846', '#4d7d5a', '#7a5a8c', '#b87355'];
  bookRow(g, 36, 282, 112, 31, palette);
  line(g, 30, 284, 154, 284, '#5a4030', 6);
  if (twin) {
    bookRow(g, 36, 344, 40, 47, palette);
    bookRow(g, 104, 344, 44, 53, palette);
    // the gap where a book stood
    fillRR(g, 80, 306, 20, 38, 2, '#2c2018');
  } else {
    bookRow(g, 36, 344, 112, 47, palette);
  }
  line(g, 30, 346, 154, 346, '#5a4030', 6);
  bookRow(g, 36, 402, 112, 59, palette);
  lantern(g, 92, 252, 0.1, '#000', '#000', false);
  // owl on its perch (difference 4: awake in the original, asleep in the twin)
  line(g, 520, 214, 520, 330, '#4e382a', 8);
  poly(g, [[492, 330], [548, 330], [536, 344], [504, 344]], '#4e382a');
  owl(g, 520, 186, !twin);
  // floor
  vgrad(g, 0, 412, PANEL_W, 108, [[0, '#4a3a52'], [1, '#2e2438']]);
  for (let x = 0; x < PANEL_W; x += 52) line(g, x, 412, x - 18, 520, 'rgba(0,0,0,0.3)', 2.4);
  // rug (difference 10: the centre diamond changes colour)
  poly(g, [[176, 520], [236, 438], [376, 438], [436, 520]], '#6d3a4e');
  poly(g, [[196, 520], [248, 452], [364, 452], [416, 520]], '#7d465c');
  poly(g, [[306, 452], [338, 486], [306, 518], [274, 486]], twin ? '#3f7d8c' : '#e0a458');
  poly(g, [[306, 466], [322, 486], [306, 504], [290, 486]], '#f4ead6');
  for (const rx of [232, 380]) {
    poly(g, [[rx, 470], [rx + 14, 488], [rx, 506], [rx - 14, 488]], '#e0a458');
  }
  // desk with charts + candle (difference 7: candle lit only in the original)
  fillRR(g, 168, 398, 150, 14, 4, '#6e4a34');
  line(g, 182, 412, 178, 466, '#4e382a', 8);
  line(g, 304, 412, 308, 466, '#4e382a', 8);
  poly(g, [[196, 398], [268, 398], [258, 380], [206, 380]], '#e8dcc4'); // chart
  circle(g, 232, 389, 8, 'none');
  ring(g, 232, 389, 8, '#8a6a3a', 1.8);
  line(g, 210, 394, 254, 384, 'rgba(90,70,50,0.6)', 1.6);
  fillRR(g, 206, 366, 16, 32, 3, '#f0e3c8'); // candle
  line(g, 214, 366, 214, 358, '#5a4030', 2.4);
  if (!twin) {
    glow(g, 214, 350, 40, 'rgba(255,190,100,0.55)');
    ellipse(g, 214, 350, 5.4, 10, '#ffb84e');
    ellipse(g, 214, 353, 2.8, 5.4, '#fff3cf');
  }
  fillRR(g, 282, 378, 30, 20, 3, '#a84a42'); // stacked books
  fillRR(g, 286, 364, 24, 15, 3, '#3f6d8c');
  // telescope (difference 6 lives on its lens)
  telescope(g, 356, 316, !twin);
  // globe (difference 8: the meridian ring is gone in the twin)
  line(g, 514, 420, 514, 452, '#6e4a34', 8);
  poly(g, [[486, 452], [542, 452], [530, 466], [498, 466]], '#4e382a');
  glow(g, 514, 382, 54, 'rgba(140,190,230,0.25)');
  circle(g, 514, 382, 36, '#5a90b8');
  ellipse(g, 498, 366, 15, 10, '#7fb08a', -0.5);
  ellipse(g, 528, 392, 13, 9, '#7fb08a', 0.4);
  ellipse(g, 506, 402, 9, 6, '#6da377', 0.2);
  ellipse(g, 502, 364, 12, 6, 'rgba(255,255,255,0.35)', -0.5);
  if (!twin) {
    g.strokeStyle = '#c99846';
    g.lineWidth = 3.6;
    g.beginPath();
    g.ellipse(514, 382, 42, 36, 0.35, 0, Math.PI * 2);
    g.stroke();
  }
  // glasshouse plants (difference 9: the flower changes colour)
  plant(g, 118, 470, 1.25, '#b45a41', '#4d7d5a', '#6da377');
  for (const [fx, fy] of [[92, 424], [118, 410], [144, 428]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(g, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, twin ? '#7fb0d8' : '#e86a8a');
    }
    circle(g, fx, fy, 3.6, '#ffe9b0');
  }
  plant(g, 576, 478, 1, '#3f6d6a', '#4d7d5a', '#7fb08a');
  plant(g, 44, 492, 0.85, '#8a4b3a', '#3f6d5a', '#5a8a6a');
  lantern(g, 196, 300, 13, '#f2b04e', '#8a5a28');
  line(g, 196, 240, 196, 282, 'rgba(200,190,170,0.5)', 2);
  const vg = g.createRadialGradient(306, 250, 230, 306, 260, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(6,8,26,0.45)');
  g.fillStyle = vg;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}
