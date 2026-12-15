// paint.js — tiny vector-painting helpers shared by every Twinlight scene.
// Scenes are drawn twice from the same code: once as the original panel and
// once as its twin, with a handful of `diff` flags flipped. Because both
// panels come from one painter, everything that is not a planted difference
// is pixel-identical, which is what makes the hunt fair.

export const PANEL_W = 612;
export const PANEL_H = 520;

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function fillRR(g, x, y, w, h, r, color) {
  g.fillStyle = color;
  rr(g, x, y, w, h, r);
  g.fill();
}

export function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function ring(g, x, y, r, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
}

export function ellipse(g, x, y, rx, ry, color, rot = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
}

export function poly(g, pts, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}

export function line(g, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = cap;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

export function curve(g, x1, y1, cx, cy, x2, y2, color, width = 2) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo(cx, cy, x2, y2);
  g.stroke();
}

export function text(g, str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function vgrad(g, x, y, w, h, stops) {
  const gr = g.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) gr.addColorStop(at, color);
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  return gr;
}

export function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

// Deterministic pseudo-random from a seed, so stars, planks and sprinkles
// land in exactly the same place on both panels.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stars(g, seed, count, x0, y0, x1, y1, color = 'rgba(255,246,220,0.9)') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const y = y0 + rnd() * (y1 - y0);
    const r = 0.8 + rnd() * 1.7;
    circle(g, x, y, r, color);
    if (rnd() > 0.82) {
      line(g, x - r * 3, y, x + r * 3, y, color, 1);
      line(g, x, y - r * 3, x, y + r * 3, color, 1);
    }
  }
}

export function cloud(g, x, y, s, color) {
  ellipse(g, x, y, 34 * s, 13 * s, color);
  ellipse(g, x - 24 * s, y + 4 * s, 24 * s, 10 * s, color);
  ellipse(g, x + 26 * s, y + 4 * s, 26 * s, 11 * s, color);
  ellipse(g, x + 2 * s, y - 9 * s, 22 * s, 12 * s, color);
}

export function gull(g, x, y, s, color) {
  curve(g, x - 11 * s, y, x - 4 * s, y - 6 * s, x, y, color, 2.2 * s);
  curve(g, x, y, x + 4 * s, y - 6 * s, x + 11 * s, y, color, 2.2 * s);
}

export function lantern(g, x, y, r, body, trim, lit = true) {
  if (lit) glow(g, x, y, r * 3.1, 'rgba(255,190,90,0.35)');
  ellipse(g, x, y, r * 0.82, r, body);
  for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) {
    g.strokeStyle = 'rgba(120,40,20,0.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x, y, Math.abs(f) * r * 1.5 + 2, r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  fillRR(g, x - r * 0.42, y - r - 4, r * 0.84, 7, 2, trim);
  fillRR(g, x - r * 0.42, y + r - 3, r * 0.84, 7, 2, trim);
  line(g, x, y + r + 4, x, y + r + 13, trim, 2);
  circle(g, x, y + r + 16, 3, trim);
}

export function cat(g, x, y, s, fur, patch, opts = {}) {
  // Sitting cat, side profile facing left. opts: bow color or null, tailUp.
  const tail = opts.tailUp === false ? 0.25 : 1;
  curve(g, x + 20 * s, y + 6 * s, x + 42 * s, y + 2 * s, x + 38 * s, y - 30 * s * tail, fur, 7 * s);
  ellipse(g, x, y, 24 * s, 20 * s, fur); // haunch
  ellipse(g, x - 12 * s, y - 14 * s, 15 * s, 20 * s, fur); // chest
  circle(g, x - 16 * s, y - 38 * s, 14 * s, fur); // head
  poly(g, [[x - 28 * s, y - 46 * s], [x - 26 * s, y - 60 * s], [x - 17 * s, y - 50 * s]], fur);
  poly(g, [[x - 12 * s, y - 50 * s], [x - 6 * s, y - 62 * s], [x - 2 * s, y - 48 * s]], fur);
  poly(g, [[x - 25 * s, y - 48 * s], [x - 24 * s, y - 56 * s], [x - 19 * s, y - 50 * s]], patch);
  ellipse(g, x - 4 * s, y + 2 * s, 12 * s, 13 * s, patch); // flank patch
  line(g, x - 20 * s, y + 2 * s, x - 20 * s, y + 18 * s, fur, 7 * s); // front leg
  ellipse(g, x - 22 * s, y + 19 * s, 8 * s, 4 * s, fur);
  ellipse(g, x + 14 * s, y + 18 * s, 11 * s, 4.5 * s, fur);
  circle(g, x - 22 * s, y - 39 * s, 2.1 * s, '#22303c'); // eye
  poly(g, [[x - 30 * s, y - 34 * s], [x - 26 * s, y - 34 * s], [x - 28 * s, y - 31 * s]], '#d9777f');
  if (opts.bow) {
    poly(g, [[x - 8 * s, y - 52 * s], [x + 4 * s, y - 58 * s], [x + 3 * s, y - 46 * s]], opts.bow);
    poly(g, [[x - 8 * s, y - 52 * s], [x - 18 * s, y - 60 * s], [x - 17 * s, y - 47 * s]], opts.bow);
    circle(g, x - 8 * s, y - 52 * s, 3.4 * s, opts.bow);
  }
}

export function plant(g, x, y, s, pot, leaf, leaf2) {
  poly(g, [[x - 13 * s, y], [x + 13 * s, y], [x + 9 * s, y + 20 * s], [x - 9 * s, y + 20 * s]], pot);
  fillRR(g, x - 15 * s, y - 5 * s, 30 * s, 7 * s, 2, pot);
  const rnd = seeded(Math.round(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.7;
    const len = (26 + rnd() * 26) * s;
    const tx = x + Math.cos(a) * len;
    const ty = y - 4 * s + Math.sin(a) * len;
    curve(g, x, y - 4 * s, x + Math.cos(a) * len * 0.5, y - 4 * s + Math.sin(a) * len * 0.7, tx, ty, i % 2 ? leaf : leaf2, 3.4 * s);
    ellipse(g, tx, ty, 7 * s, 3.6 * s, i % 2 ? leaf2 : leaf, a);
  }
}

export function cup(g, x, y, s, body, steam = true) {
  if (steam) {
    curve(g, x - 4 * s, y - 12 * s, x - 8 * s, y - 20 * s, x - 4 * s, y - 28 * s, 'rgba(255,255,255,0.75)', 2.4 * s);
    curve(g, x + 5 * s, y - 12 * s, x + 1 * s, y - 20 * s, x + 5 * s, y - 28 * s, 'rgba(255,255,255,0.6)', 2.4 * s);
  }
  poly(g, [[x - 11 * s, y - 10 * s], [x + 11 * s, y - 10 * s], [x + 8 * s, y + 7 * s], [x - 8 * s, y + 7 * s]], body);
  ellipse(g, x, y - 10 * s, 11 * s, 3.2 * s, '#5a3a26');
  g.strokeStyle = body;
  g.lineWidth = 3 * s;
  g.beginPath();
  g.arc(x + 14 * s, y - 2 * s, 6 * s, -1.2, 1.2);
  g.stroke();
  ellipse(g, x, y + 10 * s, 15 * s, 3.4 * s, 'rgba(240,230,215,0.95)');
}

export function bookRow(g, x, y, w, seed, palette) {
  const rnd = seeded(seed);
  let cx = x;
  while (cx < x + w - 8) {
    const bw = 9 + rnd() * 9;
    const bh = 34 + rnd() * 16;
    const c = palette[Math.floor(rnd() * palette.length)];
    fillRR(g, cx, y - bh, bw, bh, 2, c);
    g.fillStyle = 'rgba(255,240,200,0.55)';
    g.fillRect(cx + 2, y - bh + 6, bw - 4, 2.4);
    g.fillRect(cx + 2, y - 10, bw - 4, 2.4);
    cx += bw + 2.5;
  }
}
