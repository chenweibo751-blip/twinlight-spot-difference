// engine.js — the hunt itself: found sets, the clock, combo scoring,
// hints that cost, wrong taps that bite, and the ledger at the end of
// each scene. Rendering lives in render.js; this file only decides.

import { SCENES } from './scenes.js';
import { PANEL_W, PANEL_H } from './paint.js';
import { sfxFind, sfxWrong, sfxHint, sfxComplete, sfxTimeout, sfxTick } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_Y = 96;
export const PANEL_X = [16, 652]; // original, twin

export const game = {
  mode: 'menu', // menu | play | ledger | timeout
  level: 0,
  unlocked: 1,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  levelScore: 0,
  combo: 0,
  bestCombo: 0,
  timeLeft: 0,
  elapsed: 0,
  magnifier: false,
  mouse: { x: -100, y: -100, panel: -1 },
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2 }, // keyboard crosshair, panel space
  ripples: [], // {x, y, panel, kind, t}
  hintMark: null, // {x, y, t}
  message: '',
  messageT: 0,
  results: {}, // level -> {score, seconds, mistakes, stars}
  lastTickSecond: -1,
  shot: null,
};

export function scene() {
  return SCENES[game.level];
}

export function remaining() {
  return scene().diffs.length - game.found.size;
}

export function startLevel(level) {
  game.level = level;
  game.mode = 'play';
  game.found = new Set();
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.levelScore = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.timeLeft = scene().seconds;
  game.elapsed = 0;
  game.ripples = [];
  game.hintMark = null;
  game.message = `${scene().diffs.length} differences hide in the twin. Tap either picture.`;
  game.messageT = 4;
  game.cursor = { x: PANEL_W / 2, y: PANEL_H / 2 };
  game.lastTickSecond = -1;
}

export function toMenu() {
  game.mode = 'menu';
  game.ripples = [];
  game.hintMark = null;
}

// Mark a point in panel space (either panel — the twin mirrors the original).
export function markAt(x, y, panel) {
  if (game.mode !== 'play') return;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    game.found.add(best);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.levelScore += gained;
    game.score += gained;
    const d = diffs[best];
    game.ripples.push({ x: d.x, y: d.y, panel, kind: 'found', t: 0 });
    game.message = game.combo >= 3
      ? `${d.label} — combo ×${game.combo}! +${gained}`
      : `${d.label} found. +${gained}`;
    game.messageT = 2.6;
    sfxFind(game.combo);
    if (remaining() === 0) finishLevel();
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.levelScore = Math.max(0, game.levelScore - 25);
    game.score = Math.max(0, game.score - 25);
    game.timeLeft = Math.max(0, game.timeLeft - 3);
    game.ripples.push({ x, y, panel, kind: 'wrong', t: 0 });
    game.message = 'Nothing differs there. −25 and −3 seconds.';
    game.messageT = 2.2;
    sfxWrong();
    if (game.timeLeft <= 0) timeoutLevel();
  }
}

export function useHint() {
  if (game.mode !== 'play' || game.hintsLeft <= 0) return;
  const left = scene().diffs
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => !game.found.has(i));
  if (!left.length) return;
  // Hint the difference nearest the middle of the hunt, shown as a quadrant
  // ring — it narrows the search, it never points at the answer.
  const pick = left[Math.floor(left.length / 2)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.levelScore = Math.max(0, game.levelScore - 150);
  game.score = Math.max(0, game.score - 150);
  game.combo = 0;
  game.hintMark = { x: pick.d.x, y: pick.d.y, t: 0 };
  game.message = `A hint glimmers… −150. ${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left.`;
  game.messageT = 2.6;
  sfxHint();
}

function starsFor() {
  if (game.mistakes === 0 && game.hintsUsed === 0) return 3;
  if (game.mistakes <= 3 && game.hintsUsed <= 1) return 2;
  return 1;
}

function finishLevel() {
  const timeBonus = Math.round(game.timeLeft) * 2;
  game.levelScore += timeBonus;
  game.score += timeBonus;
  game.results[game.level] = {
    score: game.levelScore,
    seconds: Math.round(game.elapsed),
    mistakes: game.mistakes,
    hints: game.hintsUsed,
    stars: starsFor(),
    timeBonus,
  };
  game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.level + 2));
  game.mode = 'ledger';
  sfxComplete();
}

function timeoutLevel() {
  game.mode = 'timeout';
  sfxTimeout();
}

export function update(dt) {
  if (game.messageT > 0) game.messageT -= dt;
  for (const r of game.ripples) r.t += dt;
  game.ripples = game.ripples.filter((r) => r.t < 1.1);
  if (game.hintMark) {
    game.hintMark.t += dt;
    if (game.hintMark.t > 2.6) game.hintMark = null;
  }
  if (game.mode !== 'play' || game.shot) return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole >= 1 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    sfxTick();
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    timeoutLevel();
  }
}

export function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function totalStars() {
  return Object.values(game.results).reduce((sum, r) => sum + r.stars, 0);
}
