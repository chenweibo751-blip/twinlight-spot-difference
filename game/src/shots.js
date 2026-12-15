// shots.js — deterministic screenshot states (?shot=harbour|market|
// observatory|ledger|menu). Each one stages a real moment of the hunt:
// markers on the differences already found, several still unfound, and the
// remaining counter doing its job — exactly what the game looks like
// mid-play, frozen so screenshots can be retaken byte-for-byte.

import { game, startLevel } from './engine.js';

const PRESETS = {
  // Cover: dawn harbour, three found, five still hiding.
  harbour() {
    startLevel(0);
    game.found = new Set([0, 3, 6]);
    game.combo = 3;
    game.bestCombo = 3;
    game.score = 375;
    game.levelScore = 375;
    game.timeLeft = 186;
    game.elapsed = 54;
    game.cursor = { x: 516, y: 318 };
    game.message = "Cat's bow found. +150";
    game.messageT = 99;
  },
  // Night market through the magnifier, four found, five to go.
  market() {
    startLevel(1);
    game.found = new Set([0, 1, 5, 7]);
    game.combo = 2;
    game.bestCombo = 4;
    game.score = 1240;
    game.levelScore = 520;
    game.timeLeft = 154;
    game.elapsed = 116;
    game.mistakes = 1;
    game.magnifier = true;
    game.mouse = { x: 652 + 468, y: 96 + 298, panel: 1 };
    game.cursor = { x: 468, y: 298 };
    game.message = 'Odd fruit found. +125';
    game.messageT = 99;
  },
  // Observatory with a hint ring burning, five found, five remain.
  observatory() {
    startLevel(2);
    game.found = new Set([0, 1, 3, 5, 8]);
    game.combo = 5;
    game.bestCombo = 5;
    game.score = 2385;
    game.levelScore = 760;
    game.timeLeft = 201;
    game.elapsed = 99;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.hintMark = { x: 306, y: 474, t: 0.6 };
    game.cursor = { x: 214, y: 384 };
    game.message = 'A hint glimmers… −150. 2 hints left.';
    game.messageT = 99;
  },
  // The closing ledger over the finished market scene.
  ledger() {
    startLevel(1);
    game.found = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    game.bestCombo = 6;
    game.score = 2130;
    game.levelScore = 1410;
    game.timeLeft = 96;
    game.elapsed = 174;
    game.mistakes = 2;
    game.hintsUsed = 1;
    game.hintsLeft = 2;
    game.results[0] = { score: 720, seconds: 121, mistakes: 1, hints: 0, stars: 2, timeBonus: 238 };
    game.results[1] = { score: 1410, seconds: 174, mistakes: 2, hints: 1, stars: 2, timeBonus: 192 };
    game.unlocked = 3;
    game.mode = 'ledger';
    game.messageT = 0;
  },
  menu() {
    game.mode = 'menu';
    game.unlocked = 3;
    game.score = 2130;
    game.results[0] = { score: 720, seconds: 121, mistakes: 1, hints: 0, stars: 2, timeBonus: 238 };
    game.results[1] = { score: 1410, seconds: 174, mistakes: 2, hints: 1, stars: 2, timeBonus: 192 };
  },
};

export function applyShot(name) {
  if (!name || !PRESETS[name]) return false;
  game.shot = name;
  PRESETS[name]();
  return true;
}
