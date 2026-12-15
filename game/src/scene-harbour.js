// scene-harbour.js — Level 1, "Dawn at Café Lumen".
// A harbour café at first light: lighthouse, two sailboats, an awning
// terrace, a cat on a crate and coffee going cold. Eight differences hide
// in the light, the rigging and the small print of the morning.

import {
  PANEL_W, PANEL_H, rr, fillRR, circle, ring, ellipse, poly, line, curve,
  text, vgrad, glow, seeded, cloud, gull, lantern, cat, plant, cup,
} from './paint.js';

export const HARBOUR_DIFFS = [
  { x: 356, y: 74, r: 40, label: 'Sun halo' },
  { x: 148, y: 66, r: 34, label: 'Extra gull' },
  { x: 72, y: 148, r: 34, label: 'Lighthouse lamp' },
  { x: 208, y: 296, r: 38, label: 'Sail stripe' },
  { x: 516, y: 318, r: 40, label: 'Awning stripe' },
  { x: 575, y: 182, r: 34, label: 'Café clock' },
  { x: 302, y: 430, r: 40, label: "Cat's bow" },
  { x: 150, y: 438, r: 36, label: 'Coffee steam' },
];

function sailboat(g, x, y, s, hull, sail, stripe) {
  line(g, x, y - 78 * s, x, y + 6 * s, '#4a3428', 3.4 * s);
  poly(g, [[x + 3 * s, y - 76 * s], [x + 3 * s, y - 8 * s], [x + 44 * s, y - 8 * s]], sail);
  poly(g, [[x - 3 * s, y - 68 * s], [x - 3 * s, y - 8 * s], [x - 32 * s, y - 8 * s]], sail);
  // the stripe across the mainsail — one of the planted differences
  g.save();
  g.beginPath();
  g.moveTo(x + 3 * s, y - 76 * s);
  g.lineTo(x + 3 * s, y - 8 * s);
  g.lineTo(x + 44 * s, y - 8 * s);
  g.closePath();
  g.clip();
  g.fillStyle = stripe;
  g.fillRect(x, y - 34 * s, 48 * s, 13 * s);
  g.restore();
  poly(g, [[x, y - 78 * s], [x + 16 * s, y - 73 * s], [x, y - 68 * s]], '#c94f43');
  poly(g, [[x - 40 * s, y], [x + 48 * s, y], [x + 36 * s, y + 17 * s], [x - 28 * s, y + 17 * s]], hull);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.fillRect(x - 40 * s, y, 88 * s, 4 * s);
  ellipse(g, x + 4 * s, y + 24 * s, 46 * s, 5 * s, 'rgba(255,255,255,0.28)');
}

function lighthouse(g, x, y, lampLit) {
  poly(g, [[x - 46, y + 118], [x + 52, y + 118], [x + 30, y + 88], [x - 24, y + 84]], '#5d5a66');
  poly(g, [[x - 30, y + 118], [x + 6, y + 118], [x - 8, y + 92]], '#4c4a55');
  for (let i = 0; i < 5; i++) {
    const wTop = 17 - i * 1.6;
    const wBot = 19 - i * 1.6;
    const yy = y + 88 - i * 19;
    poly(g, [[x - wBot, yy], [x + wBot, yy], [x + wTop, yy - 19], [x - wTop, yy - 19]],
      i % 2 ? '#e8e2d4' : '#c94f43');
  }
  fillRR(g, x - 15, y - 16, 30, 8, 2, '#33414f');
  if (lampLit) {
    glow(g, x, y - 2, 52, 'rgba(255,214,120,0.55)');
    poly(g, [[x + 12, y - 8], [x + 96, y - 30], [x + 96, y + 16], [x + 12, y + 4]], 'rgba(255,220,140,0.20)');
  }
  fillRR(g, x - 10, y - 10, 20, 17, 2, lampLit ? '#ffd873' : '#7d8a96');
  line(g, x, y - 10, x, y + 7, '#33414f', 2.4);
  poly(g, [[x - 14, y - 16], [x + 14, y - 16], [x, y - 34]], '#33414f');
  circle(g, x, y - 36, 3.4, '#33414f');
  fillRR(g, x - 6, y + 58, 12, 20, 5, '#33414f');
}

export function paintHarbour(g, twin) {
  // sky
  vgrad(g, 0, 0, PANEL_W, 300, [
    [0, '#2e4a73'], [0.42, '#7d86b8'], [0.72, '#e8a37c'], [1, '#f7c98b'],
  ]);
  // sun + halo (difference 1: the twin sun has no halo ring)
  glow(g, 356, 74, 86, 'rgba(255,205,120,0.5)');
  circle(g, 356, 74, 27, '#ffe3a1');
  circle(g, 356, 74, 21, '#fff3cf');
  if (!twin) ring(g, 356, 74, 36, 'rgba(255,236,190,0.85)', 3);
  cloud(g, 120, 52, 1, 'rgba(250,225,205,0.75)');
  cloud(g, 500, 44, 0.8, 'rgba(250,225,205,0.6)');
  cloud(g, 262, 108, 0.62, 'rgba(245,210,195,0.55)');
  // gulls (difference 2: the twin has one gull more)
  gull(g, 196, 58, 1, '#33414f');
  gull(g, 238, 84, 0.75, '#33414f');
  gull(g, 104, 104, 0.8, '#41536a');
  if (twin) gull(g, 148, 66, 0.95, '#33414f');
  // far headland
  poly(g, [[0, 252], [120, 214], [250, 244], [380, 222], [612, 250], [612, 300], [0, 300]], '#51617e');
  poly(g, [[0, 262], [160, 232], [340, 256], [612, 238], [612, 300], [0, 300]], '#3e5069');
  // sea
  vgrad(g, 0, 262, PANEL_W, 140, [[0, '#e9a878'], [0.25, '#7e7fa8'], [1, '#33506e']]);
  const rnd = seeded(41);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * PANEL_W;
    const y = 272 + rnd() * 118;
    const w = 6 + rnd() * 20;
    line(g, x, y, x + w, y, `rgba(255,${200 + Math.floor(rnd() * 40)},160,${0.14 + rnd() * 0.3})`, 2);
  }
  ellipse(g, 356, 330, 30, 62, 'rgba(255,205,130,0.20)');
  // lighthouse (difference 3: lamp lit only in the original)
  lighthouse(g, 72, 150, !twin);
  // boats (difference 4: mainsail stripe changes colour)
  sailboat(g, 208, 322, 1, '#8a4b3a', '#f4ead6', twin ? '#3f7d8c' : '#c94f43');
  sailboat(g, 338, 348, 0.72, '#33506e', '#efe3cc', '#e0a458');
  // little rowboat
  poly(g, [[112, 376], [176, 376], [162, 392], [124, 392]], '#6e4a34');
  line(g, 128, 374, 104, 356, '#8a6a4a', 3.4);
  circle(g, 146, 368, 7, '#c94f43');
  // pier + terrace floor
  vgrad(g, 0, 398, PANEL_W, 122, [[0, '#8a6a52'], [1, '#5f4636']]);
  for (let x = 0; x < PANEL_W; x += 46) line(g, x, 398, x - 14, 520, 'rgba(40,26,18,0.35)', 2.4);
  line(g, 0, 398, PANEL_W, 398, '#a07a5c', 5);
  for (const px of [30, 150, 270, 390]) fillRR(g, px, 388, 10, 26, 3, '#4e382a');
  // café building, right
  vgrad(g, 428, 128, 184, 392, [[0, '#f2dfc2'], [1, '#dfc39c']]);
  poly(g, [[418, 132], [612, 132], [612, 104], [452, 104]], '#8a4b3a');
  for (let x = 448; x < 612; x += 22) line(g, x, 106, x - 8, 130, 'rgba(60,30,20,0.35)', 2.4);
  // sign
  fillRR(g, 438, 142, 112, 34, 6, '#33414f');
  text(g, 'CAFÉ LUMEN', 494, 160, 15, '#ffd873', 'center', 700);
  // clock (difference 6: the twin café opens an hour later)
  circle(g, 575, 182, 0.1, '#000');
  circle(g, 575, 182, 21, '#f7efdc');
  ring(g, 575, 182, 21, '#33414f', 3.4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(g, 575 + Math.cos(a) * 16, 182 + Math.sin(a) * 16,
      575 + Math.cos(a) * 19, 182 + Math.sin(a) * 19, '#33414f', 2);
  }
  const hourA = ((twin ? 8 : 7) / 12) * Math.PI * 2 - Math.PI / 2;
  line(g, 575, 182, 575 + Math.cos(hourA) * 11, 182 + Math.sin(hourA) * 11, '#33414f', 3.6);
  line(g, 575, 182, 575, 182 - 16, '#c94f43', 2.6);
  circle(g, 575, 182, 3, '#33414f');
  // window with warm interior
  fillRR(g, 448, 196, 74, 96, 6, '#5a4030');
  fillRR(g, 454, 202, 62, 84, 4, '#ffca7a');
  vgrad(g, 454, 202, 62, 84, [[0, '#ffd98f'], [1, '#e89a58']]);
  line(g, 485, 202, 485, 286, '#5a4030', 4);
  line(g, 454, 244, 516, 244, '#5a4030', 4);
  ellipse(g, 470, 268, 13, 17, '#8a4b3a'); // patron silhouette
  circle(g, 470, 244, 9, '#a86a4e');
  lantern(g, 502, 226, 9, '#e86a5a', '#8a4b3a');
  // door
  fillRR(g, 540, 300, 56, 120, 6, '#3f6d6a');
  fillRR(g, 548, 312, 40, 44, 4, '#ffca7a');
  circle(g, 586, 368, 4, '#ffd873');
  text(g, 'OPEN', 568, 334, 13, '#33414f');
  // awning (difference 5: one stripe turns teal in the twin)
  for (let i = 0; i < 7; i++) {
    const x = 424 + i * 27;
    const stripe = i === 3 && twin ? '#3f7d8c' : (i % 2 ? '#f4ead6' : '#c94f43');
    poly(g, [[x, 300], [x + 27, 300], [x + 22, 340], [x - 5, 340]], stripe);
    ellipse(g, x + 8.5, 340, 13.5, 6, stripe);
  }
  line(g, 424, 300, 612, 300, 'rgba(60,30,20,0.4)', 3);
  // menu board
  poly(g, [[394, 456], [444, 456], [450, 508], [388, 508]], '#33414f');
  text(g, 'MENU', 419, 472, 13, '#ffd873');
  text(g, 'soup 6', 419, 490, 11, '#e8e2d4', 'center', 400, 'Georgia, serif');
  // terrace tables
  for (const [tx, ty, s] of [[150, 452, 1], [262, 470, 1.12]]) {
    ellipse(g, tx, ty + 34 * s, 44 * s, 8 * s, 'rgba(30,20,14,0.3)');
    line(g, tx, ty + 6 * s, tx, ty + 36 * s, '#33414f', 5 * s);
    ellipse(g, tx, ty, 46 * s, 13 * s, '#f4ead6');
    ellipse(g, tx, ty - 3 * s, 46 * s, 13 * s, '#fff8ea');
    // chairs
    fillRR(g, tx - 66 * s, ty - 6 * s, 8 * s, 40 * s, 3, '#6e4a34');
    fillRR(g, tx - 66 * s, ty + 22 * s, 26 * s, 7 * s, 3, '#8a6a4a');
    fillRR(g, tx + 58 * s, ty - 6 * s, 8 * s, 40 * s, 3, '#6e4a34');
    fillRR(g, tx + 40 * s, ty + 22 * s, 26 * s, 7 * s, 3, '#8a6a4a');
  }
  // coffee (difference 8: no steam in the twin)
  cup(g, 150, 442, 1.05, '#c94f43', !twin);
  cup(g, 282, 458, 1, '#3f7d8c', true);
  ellipse(g, 238, 462, 15, 6, '#e8b06a'); // croissant plate
  ellipse(g, 238, 458, 12, 6, '#d98e4a');
  // crates, barrel, cat (difference 7: bow changes colour)
  fillRR(g, 306, 452, 64, 52, 4, '#9a7350');
  line(g, 306, 470, 370, 470, 'rgba(60,40,24,0.5)', 3);
  line(g, 306, 488, 370, 488, 'rgba(60,40,24,0.5)', 3);
  line(g, 306, 452, 370, 504, 'rgba(60,40,24,0.35)', 3);
  cat(g, 338, 428, 0.95, '#e8e2d4', '#c98a5a', { bow: twin ? '#3f7d8c' : '#c94f43' });
  fillRR(g, 44, 448, 44, 58, 8, '#7a563e');
  line(g, 44, 466, 88, 466, '#4e382a', 4);
  line(g, 44, 490, 88, 490, '#4e382a', 4);
  plant(g, 108, 486, 1, '#b45a41', '#4d7d5a', '#6da377');
  plant(g, 384, 502, 0.72, '#3f6d6a', '#4d7d5a', '#7fb08a');
  // string of lanterns over the terrace
  curve(g, 16, 356, 210, 404, 424, 330, 'rgba(40,30,26,0.8)', 2.4);
  const lanternCols = ['#e86a5a', '#f2b04e', '#7fb08a', '#e86a5a', '#f2b04e', '#7fb08a'];
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.17;
    const x = (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * 210 + t * t * 424;
    const y = (1 - t) * (1 - t) * 356 + 2 * (1 - t) * t * 404 + t * t * 330;
    line(g, x, y, x, y + 10, 'rgba(40,30,26,0.8)', 2);
    lantern(g, x, y + 22, 11, lanternCols[i], '#8a4b3a');
  }
  // vignette
  const vg = g.createRadialGradient(306, 250, 240, 306, 260, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(20,16,34,0.28)');
  g.fillStyle = vg;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}
