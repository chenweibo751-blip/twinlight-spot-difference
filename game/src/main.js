// main.js — boot, input and the frame loop for Twinlight.
// Mouse: click either panel to mark, hover with the magnifier to zoom.
// Keyboard: arrows/WASD move the mirrored crosshair, Enter marks,
// H hint, M magnifier, R restart, 1-3 pick a scene, Esc menu, 0 mute.

import { PANEL_W, PANEL_H } from './paint.js';
import {
  game, startLevel, toMenu, markAt, useHint, update, VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
} from './engine.js';
import { render, BUTTONS, menuCards, overlayButtons } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, toggleMute, sfxClick } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toView(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return -1;
  for (let p = 0; p < 2; p++) {
    if (x >= PANEL_X[p] && x <= PANEL_X[p] + PANEL_W) return p;
  }
  return -1;
}

function hitButton(list, x, y) {
  return list.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}

function pressButton(id) {
  ensureAudio();
  sfxClick();
  if (id === 'hint') useHint();
  else if (id === 'lens') game.magnifier = !game.magnifier;
  else if (id === 'restart' || id === 'retry') startLevel(game.level);
  else if (id === 'next') {
    if (game.level < 2) startLevel(game.level + 1);
    else toMenu();
  } else if (id === 'menu') toMenu();
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toView(ev);
  game.mouse = { x, y, panel: panelAt(x, y) };
  if (game.mouse.panel >= 0 && game.mode === 'play') {
    game.cursor = { x: x - PANEL_X[game.mouse.panel], y: y - PANEL_Y };
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  const { x, y } = toView(ev);
  if (game.mode === 'menu') {
    const card = hitButton(menuCards(), x, y);
    if (card && card.level < game.unlocked) {
      sfxClick();
      startLevel(card.level);
    }
    return;
  }
  const overlay = hitButton(overlayButtons(), x, y);
  if (overlay) {
    pressButton(overlay.id);
    return;
  }
  if (game.mode !== 'play') return;
  const button = hitButton(BUTTONS, x, y);
  if (button) {
    pressButton(button.id);
    return;
  }
  const panel = panelAt(x, y);
  if (panel >= 0) markAt(x - PANEL_X[panel], y - PANEL_Y, panel);
});

const keys = new Set();
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  keys.add(k);
  ensureAudio();
  if (k === 'escape') toMenu();
  else if (k === 'h') useHint();
  else if (k === 'm') game.magnifier = !game.magnifier;
  else if (k === 'r' && game.mode !== 'menu') startLevel(game.level);
  else if (k === '0') toggleMute();
  else if (['1', '2', '3'].includes(k)) {
    const level = Number(k) - 1;
    if (level < game.unlocked) startLevel(level);
  } else if ((k === 'enter' || k === ' ') && game.mode === 'play') {
    ev.preventDefault();
    markAt(game.cursor.x, game.cursor.y, 0);
  } else if (k === 'enter' && (game.mode === 'ledger' || game.mode === 'timeout')) {
    pressButton(game.mode === 'ledger' ? 'next' : 'retry');
  }
});
window.addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));

function moveCursor(dt) {
  if (game.mode !== 'play') return;
  const speed = keys.has('shift') ? 520 : 260;
  let dx = 0;
  let dy = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
  if (keys.has('arrowright') || keys.has('d')) dx += 1;
  if (keys.has('arrowup') || keys.has('w')) dy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) dy += 1;
  if (dx || dy) {
    const len = Math.hypot(dx, dy);
    game.cursor.x = Math.max(8, Math.min(PANEL_W - 8, game.cursor.x + (dx / len) * speed * dt));
    game.cursor.y = Math.max(8, Math.min(PANEL_H - 8, game.cursor.y + (dy / len) * speed * dt));
  }
}

const params = new URLSearchParams(window.location.search);
applyShot(params.get('shot'));

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  moveCursor(dt);
  update(dt);
  const sx = canvas.width / VIEW_W;
  const sy = canvas.height / VIEW_H;
  g.setTransform(sx, 0, 0, sy, 0, 0);
  render(g, now / 1000);
  if (game.message && game.message !== announced) {
    announced = game.message;
    status.textContent = game.message;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
