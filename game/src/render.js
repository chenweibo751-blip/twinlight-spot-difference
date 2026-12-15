// render.js — everything the player sees: the twin panels with their gold
// markers, the remaining counter that never leaves the top of the frame,
// the found-ledger along the bottom, the magnifier lens, the scene menu
// and the closing ledger. Panels are pre-painted offscreen at 2× so the
// lens can zoom into real detail.

import { SCENES } from './scenes.js';
import { PANEL_W, PANEL_H, rr, fillRR, circle, ring, ellipse, line, text, glow } from './paint.js';
import {
  game, scene, remaining, fmtTime, totalStars, VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
} from './engine.js';
import { isMuted } from './audio.js';

const INK = '#f4ead6';
const GOLD = '#ffd873';
const panelCache = new Map();

export function panelCanvas(level, twin) {
  const key = `${level}-${twin ? 1 : 0}`;
  if (!panelCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = PANEL_W * 2;
    c.height = PANEL_H * 2;
    const g = c.getContext('2d');
    g.scale(2, 2);
    SCENES[level].paint(g, twin);
    panelCache.set(key, c);
  }
  return panelCache.get(key);
}

export const BUTTONS = [
  { id: 'hint', x: 872, y: 640, w: 118, h: 40, label: 'Hint (H)' },
  { id: 'lens', x: 1000, y: 640, w: 132, h: 40, label: 'Magnifier (M)' },
  { id: 'restart', x: 1142, y: 640, w: 122, h: 40, label: 'Restart (R)' },
];

export function menuCards() {
  return SCENES.map((s, i) => ({ level: i, x: 70 + i * 400, y: 208, w: 340, h: 392 }));
}

export function overlayButtons() {
  if (game.mode === 'ledger') {
    return [
      { id: 'next', x: 470, y: 556, w: 160, h: 48, label: game.level < 2 ? 'Next scene →' : 'Menu' },
      { id: 'menu', x: 650, y: 556, w: 160, h: 48, label: 'All scenes' },
    ];
  }
  if (game.mode === 'timeout') {
    return [
      { id: 'retry', x: 470, y: 556, w: 160, h: 48, label: 'Try again' },
      { id: 'menu', x: 650, y: 556, w: 160, h: 48, label: 'All scenes' },
    ];
  }
  return [];
}

function backdrop(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, VIEW_H);
  gr.addColorStop(0, '#1b2138');
  gr.addColorStop(0.55, '#232040');
  gr.addColorStop(1, '#171426');
  g.fillStyle = gr;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint twin moons in the wallpaper
  glow(g, 1210, 40, 90, 'rgba(255,216,115,0.10)');
  glow(g, 70, 690, 110, 'rgba(127,176,216,0.08)');
  void t;
}

function drawMarker(g, x, y, r, t, reveal = false) {
  const pulse = 1 + Math.sin(t * 3.2 + x * 0.02) * 0.05;
  g.save();
  if (reveal) g.setLineDash([7, 6]);
  ring(g, x, y, r * pulse, reveal ? 'rgba(255,150,130,0.95)' : GOLD, 3.6);
  ring(g, x, y, r * pulse + 4.5, reveal ? 'rgba(255,150,130,0.35)' : 'rgba(255,216,115,0.35)', 2);
  g.restore();
  if (!reveal) {
    const bx = x + r * 0.72;
    const by = y - r * 0.72;
    circle(g, bx, by, 11, '#3f9d63');
    ring(g, bx, by, 11, '#eafff0', 2);
    line(g, bx - 5, by, bx - 1.5, by + 4, '#fff', 2.8);
    line(g, bx - 1.5, by + 4, bx + 5.5, by - 4.5, '#fff', 2.8);
  }
}

function drawPanels(g, t) {
  const s = scene();
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p];
    // frame
    fillRR(g, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 14, '#0f1226');
    g.strokeStyle = p === 0 ? 'rgba(244,234,214,0.5)' : s.accent;
    g.lineWidth = 2.4;
    rr(g, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 14);
    g.stroke();
    g.save();
    rr(g, x, PANEL_Y, PANEL_W, PANEL_H, 10);
    g.clip();
    g.drawImage(panelCanvas(game.level, p === 1), x, PANEL_Y, PANEL_W, PANEL_H);
    // found markers, mirrored on both panels
    s.diffs.forEach((d, i) => {
      if (game.found.has(i)) drawMarker(g, x + d.x, PANEL_Y + d.y, d.r, t);
      else if (game.mode === 'timeout') drawMarker(g, x + d.x, PANEL_Y + d.y, d.r, t, true);
    });
    // hint quadrant ring
    if (game.hintMark && game.mode === 'play') {
      const h = game.hintMark;
      const fade = Math.min(1, h.t * 3) * Math.min(1, (2.6 - h.t) * 1.6);
      g.save();
      g.globalAlpha = Math.max(0, fade);
      g.setLineDash([10, 8]);
      ring(g, x + h.x, PANEL_Y + h.y, 86 + Math.sin(t * 5) * 7, '#9fe8ff', 3.4);
      g.restore();
    }
    // ripples
    for (const r of game.ripples) {
      if (r.panel !== p) continue;
      const a = 1 - r.t / 1.1;
      if (r.kind === 'found') {
        ring(g, x + r.x, PANEL_Y + r.y, 16 + r.t * 64, `rgba(255,216,115,${a * 0.9})`, 4);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + r.t;
          circle(g, x + r.x + Math.cos(ang) * (24 + r.t * 52),
            PANEL_Y + r.y + Math.sin(ang) * (24 + r.t * 52), 3.2, `rgba(255,233,176,${a})`);
        }
      } else {
        const m = 13;
        line(g, x + r.x - m, PANEL_Y + r.y - m, x + r.x + m, PANEL_Y + r.y + m, `rgba(255,110,95,${a})`, 4.4);
        line(g, x + r.x + m, PANEL_Y + r.y - m, x + r.x - m, PANEL_Y + r.y + m, `rgba(255,110,95,${a})`, 4.4);
        ring(g, x + r.x, PANEL_Y + r.y, 10 + r.t * 30, `rgba(255,110,95,${a * 0.7})`, 2.6);
      }
    }
    g.restore();
    // panel caption
    fillRR(g, x + 12, PANEL_Y + 12, p === 0 ? 104 : 76, 28, 14, 'rgba(15,18,38,0.78)');
    text(g, p === 0 ? 'ORIGINAL' : 'TWIN', x + (p === 0 ? 64 : 50), PANEL_Y + 27, 14,
      p === 0 ? INK : s.accent, 'center', 700, 'Verdana, sans-serif');
  }
  // keyboard crosshair, mirrored
  if (game.mode === 'play') {
    for (let p = 0; p < 2; p++) {
      const cx = PANEL_X[p] + game.cursor.x;
      const cy = PANEL_Y + game.cursor.y;
      ring(g, cx, cy, 15, 'rgba(159,232,255,0.9)', 2.4);
      line(g, cx - 22, cy, cx - 8, cy, 'rgba(159,232,255,0.9)', 2.4);
      line(g, cx + 8, cy, cx + 22, cy, 'rgba(159,232,255,0.9)', 2.4);
      line(g, cx, cy - 22, cx, cy - 8, 'rgba(159,232,255,0.9)', 2.4);
      line(g, cx, cy + 8, cx, cy + 22, 'rgba(159,232,255,0.9)', 2.4);
    }
  }
  // magnifier lens over the hovered panel
  if (game.magnifier && game.mouse.panel >= 0 && game.mode === 'play') {
    const p = game.mouse.panel;
    const lx = game.mouse.x;
    const ly = game.mouse.y;
    const srcX = (lx - PANEL_X[p]) * 2;
    const srcY = (ly - PANEL_Y) * 2;
    const R = 92;
    const zoom = 2.1;
    g.save();
    g.beginPath();
    g.arc(lx, ly, R, 0, Math.PI * 2);
    g.clip();
    g.drawImage(panelCanvas(game.level, p === 1),
      srcX - (R / zoom) * 2 / 2 * 2, srcY - (R / zoom) * 2 / 2 * 2,
      (R * 2 / zoom) * 2, (R * 2 / zoom) * 2,
      lx - R, ly - R, R * 2, R * 2);
    // markers inside the lens, scaled
    scene().diffs.forEach((d, i) => {
      if (!game.found.has(i)) return;
      const mx = lx + (d.x - (lx - PANEL_X[p])) * zoom;
      const my = ly + (d.y - (ly - PANEL_Y)) * zoom;
      if (Math.hypot(mx - lx, my - ly) < R + d.r * zoom) {
        ring(g, mx, my, d.r * zoom, GOLD, 4);
      }
    });
    g.restore();
    ring(g, lx, ly, R, GOLD, 4);
    ring(g, lx, ly, R + 5, 'rgba(255,216,115,0.35)', 2.4);
    line(g, lx + R * 0.72, ly + R * 0.72, lx + R * 1.18, ly + R * 1.18, '#8a6a3a', 13);
    circle(g, lx, ly, 3, 'rgba(255,216,115,0.9)');
  }
}

function drawHud(g, t) {
  const s = scene();
  text(g, 'TWINLIGHT', 24, 30, 27, GOLD, 'left', 700);
  text(g, `${game.level + 1} · ${s.title}`, 24, 60, 17, INK, 'left', 400);
  text(g, s.place, 24, 80, 13, 'rgba(244,234,214,0.62)', 'left', 400, 'Verdana, sans-serif');
  // the counter the whole game is about
  const left = remaining();
  fillRR(g, 478, 12, 324, 72, 16, 'rgba(15,18,38,0.72)');
  g.strokeStyle = 'rgba(255,216,115,0.55)';
  g.lineWidth = 2;
  rr(g, 478, 12, 324, 72, 16);
  g.stroke();
  text(g, String(left), 566, 48, 52, left === 0 ? '#7fe8a8' : GOLD, 'center', 700);
  text(g, left === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 688, 36, 17, INK, 'center', 700, 'Verdana, sans-serif');
  text(g, 'STILL TO FIND', 688, 60, 15, 'rgba(244,234,214,0.75)', 'center', 700, 'Verdana, sans-serif');
  // progress dots
  s.diffs.forEach((d, i) => {
    const dx = 640 - (s.diffs.length - 1) * 13 + i * 26;
    if (game.found.has(i)) {
      circle(g, dx, 78, 6, '#3f9d63');
      line(g, dx - 3, 78, dx - 1, 81, '#fff', 2);
      line(g, dx - 1, 81, dx + 3.4, 75, '#fff', 2);
    } else {
      ring(g, dx, 78, 6, 'rgba(244,234,214,0.55)', 2);
    }
  });
  // right stats
  const danger = game.timeLeft <= 30 && game.mode === 'play';
  const blink = danger && Math.sin(t * 7) > 0;
  text(g, fmtTime(game.timeLeft), 1010, 34, 34, blink ? '#ff8a7a' : INK, 'center', 700, 'Verdana, sans-serif');
  text(g, 'TIME LEFT', 1010, 62, 12, 'rgba(244,234,214,0.62)', 'center', 700, 'Verdana, sans-serif');
  // time bar
  fillRR(g, 920, 72, 180, 8, 4, 'rgba(244,234,214,0.18)');
  const frac = Math.max(0, game.timeLeft / s.seconds);
  fillRR(g, 920, 72, 180 * frac, 8, 4, danger ? '#ff8a7a' : s.accent);
  text(g, `SCORE ${game.score}`, 1196, 30, 19, GOLD, 'right', 700, 'Verdana, sans-serif');
  text(g, game.combo >= 2 ? `COMBO ×${game.combo}` : `FOUND ${game.found.size}/${s.diffs.length}`,
    1196, 56, 15, game.combo >= 2 ? '#7fe8a8' : 'rgba(244,234,214,0.8)', 'right', 700, 'Verdana, sans-serif');
  text(g, `✦ hints ${game.hintsLeft} · ✕ ${game.mistakes}${isMuted() ? ' · muted' : ''}`,
    1196, 78, 13, 'rgba(244,234,214,0.62)', 'right', 400, 'Verdana, sans-serif');
}

function drawBottom(g) {
  const s = scene();
  // found ledger chips
  let cx = 16;
  const chipFont = s.diffs.length > 8 ? 11 : 13;
  const chipPad = s.diffs.length > 8 ? 15 : 22;
  s.diffs.forEach((d, i) => {
    const label = game.found.has(i) ? `✓ ${d.label}` : '? ? ?';
    g.font = `600 ${chipFont}px Verdana, sans-serif`;
    const w = g.measureText(label).width + chipPad;
    if (cx + w > 862) return;
    fillRR(g, cx, 640, w, 40, 20, game.found.has(i) ? 'rgba(63,157,99,0.32)' : 'rgba(244,234,214,0.09)');
    g.strokeStyle = game.found.has(i) ? 'rgba(127,232,168,0.7)' : 'rgba(244,234,214,0.28)';
    g.lineWidth = 1.6;
    rr(g, cx, 640, w, 40, 20);
    g.stroke();
    text(g, label, cx + w / 2, 661, chipFont, game.found.has(i) ? '#c9f5d8' : 'rgba(244,234,214,0.55)',
      'center', 600, 'Verdana, sans-serif');
    cx += w + (s.diffs.length > 8 ? 5 : 8);
  });
  for (const b of BUTTONS) {
    const active = (b.id === 'lens' && game.magnifier) || (b.id === 'hint' && game.hintsLeft === 0);
    fillRR(g, b.x, b.y, b.w, b.h, 12, active ? 'rgba(255,216,115,0.85)' : 'rgba(244,234,214,0.12)');
    g.strokeStyle = 'rgba(255,216,115,0.6)';
    g.lineWidth = 1.8;
    rr(g, b.x, b.y, b.w, b.h, 12);
    g.stroke();
    const label = b.id === 'hint' ? `Hint ×${game.hintsLeft} (H)` : b.label;
    text(g, label, b.x + b.w / 2, b.y + 21, 14.5, active ? '#2a2038' : INK, 'center', 700, 'Verdana, sans-serif');
  }
  if (game.messageT > 0 && game.message) {
    text(g, game.message, 16, 700, 16, GOLD, 'left', 600, 'Verdana, sans-serif');
  } else {
    text(g, 'Click either picture · Arrows + Enter mark · H hint · M magnifier · 1-3 scenes · Esc menu',
      16, 700, 13.5, 'rgba(244,234,214,0.55)', 'left', 400, 'Verdana, sans-serif');
  }
}

function drawMenu(g, t) {
  text(g, 'TWINLIGHT', VIEW_W / 2, 74, 64, GOLD, 'center', 700);
  text(g, 'the spot-the-difference atelier', VIEW_W / 2, 122, 22, INK, 'center', 400);
  text(g, 'Three hand-painted scenes, each with a twin that is not quite itself. Find every difference before the light runs out.',
    VIEW_W / 2, 156, 15.5, 'rgba(244,234,214,0.75)', 'center', 400, 'Verdana, sans-serif');
  for (const card of menuCards()) {
    const s = SCENES[card.level];
    const locked = card.level >= game.unlocked;
    const hover = game.mouse.x >= card.x && game.mouse.x <= card.x + card.w
      && game.mouse.y >= card.y && game.mouse.y <= card.y + card.h;
    fillRR(g, card.x, card.y, card.w, card.h, 18, 'rgba(15,18,38,0.8)');
    g.strokeStyle = hover && !locked ? GOLD : 'rgba(244,234,214,0.35)';
    g.lineWidth = hover && !locked ? 3 : 2;
    rr(g, card.x, card.y, card.w, card.h, 18);
    g.stroke();
    g.save();
    rr(g, card.x + 14, card.y + 14, card.w - 28, 248, 12);
    g.clip();
    g.drawImage(panelCanvas(card.level, false), card.x + 14, card.y + 14, card.w - 28, 248);
    if (locked) {
      g.fillStyle = 'rgba(10,10,24,0.62)';
      g.fillRect(card.x + 14, card.y + 14, card.w - 28, 248);
    }
    g.restore();
    text(g, s.title, card.x + card.w / 2, card.y + 292, 21, INK, 'center', 700);
    text(g, s.place, card.x + card.w / 2, card.y + 318, 13, s.accent, 'center', 700, 'Verdana, sans-serif');
    text(g, locked ? 'Finish the scene before to unlock.' : s.blurb,
      card.x + card.w / 2, card.y + 342, 13, 'rgba(244,234,214,0.72)', 'center', 400, 'Verdana, sans-serif');
    const result = game.results[card.level];
    const foot = locked
      ? '🔒 LOCKED'
      : `${s.diffs.length} differences · ${fmtTime(s.seconds)}${result ? ` · ${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)} best ${result.score}` : ''}`;
    text(g, foot, card.x + card.w / 2, card.y + 368, 14.5, locked ? 'rgba(244,234,214,0.5)' : GOLD,
      'center', 700, 'Verdana, sans-serif');
  }
  text(g, `Total score ${game.score} · ${totalStars()} of 9 stars · Click a scene, or press 1-3`,
    VIEW_W / 2, 648, 16, 'rgba(244,234,214,0.8)', 'center', 600, 'Verdana, sans-serif');
  text(g, 'Wrong taps cost 25 points and 3 seconds. Hints cost 150 and only narrow the search. Combos pay more.',
    VIEW_W / 2, 678, 13.5, 'rgba(244,234,214,0.55)', 'center', 400, 'Verdana, sans-serif');
  void t;
}

function starRow(g, cx, cy, stars) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 58;
    const on = i < stars;
    g.save();
    g.translate(x, cy);
    g.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      const rad = p % 2 ? 11 : 26;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (p === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = on ? GOLD : 'rgba(244,234,214,0.18)';
    g.fill();
    g.restore();
  }
}

function drawOverlay(g) {
  g.fillStyle = 'rgba(10,10,26,0.55)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  fillRR(g, 390, 150, 500, 470, 22, 'rgba(24,26,48,0.97)');
  g.strokeStyle = 'rgba(255,216,115,0.65)';
  g.lineWidth = 2.4;
  rr(g, 390, 150, 500, 470, 22);
  g.stroke();
  const s = scene();
  if (game.mode === 'ledger') {
    const r = game.results[game.level];
    text(g, 'SCENE COMPLETE', VIEW_W / 2, 196, 17, s.accent, 'center', 700, 'Verdana, sans-serif');
    text(g, s.title, VIEW_W / 2, 232, 30, INK, 'center', 700);
    starRow(g, VIEW_W / 2, 292, r.stars);
    const rows = [
      ['Differences found', `${s.diffs.length} / ${s.diffs.length}`],
      ['Time taken', fmtTime(r.seconds)],
      ['Wrong taps', String(r.mistakes)],
      ['Hints used', String(r.hints)],
      ['Best combo', `×${game.bestCombo}`],
      ['Time bonus', `+${r.timeBonus}`],
      ['Scene score', String(r.score)],
      ['Total score', String(game.score)],
    ];
    rows.forEach(([k, v], i) => {
      const y = 348 + i * 25;
      text(g, k, 470, y, 15.5, 'rgba(244,234,214,0.72)', 'left', 400, 'Verdana, sans-serif');
      text(g, v, 810, y, 15.5, i >= 6 ? GOLD : INK, 'right', 700, 'Verdana, sans-serif');
    });
    if (game.level === 2) {
      text(g, `The atelier is yours: ${totalStars()} of 9 stars.`, VIEW_W / 2, 540, 15, GOLD, 'center', 600, 'Verdana, sans-serif');
    }
  } else {
    text(g, 'THE LIGHT RAN OUT', VIEW_W / 2, 206, 30, '#ff8a7a', 'center', 700);
    text(g, s.title, VIEW_W / 2, 244, 20, INK, 'center', 400);
    text(g, `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden —`,
      VIEW_W / 2, 300, 17, INK, 'center', 400, 'Verdana, sans-serif');
    text(g, 'they are ringed in dashed red on both panels.', VIEW_W / 2, 328, 17, INK, 'center', 400, 'Verdana, sans-serif');
    const missed = s.diffs.filter((d, i) => !game.found.has(i)).map((d) => d.label);
    missed.slice(0, 5).forEach((label, i) => {
      text(g, `· ${label}`, VIEW_W / 2, 372 + i * 26, 15.5, 'rgba(255,180,165,0.9)', 'center', 400, 'Verdana, sans-serif');
    });
    text(g, `Found ${game.found.size} of ${s.diffs.length} · score ${game.score}`,
      VIEW_W / 2, 520, 15, GOLD, 'center', 600, 'Verdana, sans-serif');
  }
  for (const b of overlayButtons()) {
    fillRR(g, b.x, b.y, b.w, b.h, 14, 'rgba(255,216,115,0.92)');
    text(g, b.label, b.x + b.w / 2, b.y + 25, 16.5, '#2a2038', 'center', 700, 'Verdana, sans-serif');
  }
}

export function render(g, t) {
  backdrop(g, t);
  if (game.mode === 'menu') {
    drawMenu(g, t);
    return;
  }
  drawHud(g, t);
  drawPanels(g, t);
  drawBottom(g);
  if (game.mode === 'ledger' || game.mode === 'timeout') drawOverlay(g);
  void ellipse;
}
