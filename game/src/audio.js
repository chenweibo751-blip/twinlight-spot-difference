// audio.js — every sound in Twinlight is synthesised here: the chime that
// rises with your combo, the soft thud of a wrong tap, the hint shimmer and
// the little ledger fanfare. No audio files, nothing fetched.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

export function sfxFind(combo) {
  ensureAudio();
  const base = SCALE[Math.min(combo, SCALE.length - 1)];
  tone(base, 0, 0.5, 'sine', 0.18);
  tone(base * 2, 0.02, 0.34, 'triangle', 0.07);
  tone(base * 1.5, 0.07, 0.42, 'sine', 0.1);
}

export function sfxWrong() {
  ensureAudio();
  tone(164.81, 0, 0.22, 'triangle', 0.14);
  tone(155.56, 0.05, 0.26, 'triangle', 0.1);
}

export function sfxHint() {
  ensureAudio();
  for (let i = 0; i < 5; i++) tone(1046.5 + i * 220, i * 0.06, 0.3, 'sine', 0.07);
}

export function sfxTick() {
  tone(880, 0, 0.08, 'square', 0.035);
}

export function sfxComplete() {
  ensureAudio();
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, i * 0.11, 0.7, 'triangle', 0.15));
  tone(261.63, 0, 1.1, 'sine', 0.1);
}

export function sfxTimeout() {
  ensureAudio();
  [392, 349.23, 311.13, 261.63].forEach((f, i) =>
    tone(f, i * 0.16, 0.5, 'triangle', 0.13));
}

export function sfxClick() {
  ensureAudio();
  tone(659.25, 0, 0.1, 'triangle', 0.08);
}
