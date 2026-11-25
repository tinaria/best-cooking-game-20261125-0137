// audio.js — every sound in Warung Kilat is synthesized with WebAudio.
// No audio files, no network. Music is a light pentatonic loop.

let ctx = null;
let musicOn = true;
let musicTimer = null;
let musicStep = 0;
let userGestured = false;

// Only resume the context after a real user gesture; headless runs and
// the title screen stay silent instead of spamming autoplay warnings.
window.addEventListener('keydown', () => { userGestured = true; }, { once: true });
window.addEventListener('click', () => { userGestured = true; }, { once: true });

// A tiny pentatonic line that loops while the shift runs.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 0, 659, 784, 0, 587, 659, 0];

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended' && userGestured) ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, vol, when) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function sfxPickup() { ensureAudio(); tone(660, 0.08, 'triangle', 0.10); tone(880, 0.08, 'triangle', 0.08, 0.05); }
export function sfxChop() { ensureAudio(); tone(180, 0.05, 'square', 0.08); }
export function sfxCook() { ensureAudio(); tone(440, 0.10, 'sine', 0.10); }
export function sfxDone() { ensureAudio(); tone(880, 0.12, 'sine', 0.12); tone(1174, 0.16, 'sine', 0.10, 0.09); }
export function sfxServe() {
  ensureAudio();
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.12, i * 0.07));
}
export function sfxFail() { ensureAudio(); tone(220, 0.25, 'sawtooth', 0.10); tone(165, 0.3, 'sawtooth', 0.10, 0.12); }
export function sfxClick() { ensureAudio(); tone(520, 0.05, 'square', 0.06); }
export function sfxOrder() { ensureAudio(); tone(740, 0.09, 'sine', 0.09); tone(988, 0.12, 'sine', 0.08, 0.08); }

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (!musicOn || !ctx) return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    if (note) tone(note, 0.22, 'sine', 0.035);
  }, 260);
}

export function toggleMusic() {
  musicOn = !musicOn;
  return musicOn;
}
