// sound.js — synthesised sounds for The Last Lighthouse.
// Every sound is built with Web Audio oscillators and filtered noise:
// no audio files, nothing loaded over the network.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, filterFreq, when = 0, sweepTo = null) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo !== null) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(660, 0.12, 'sine', 0.16);
  tone(880, 0.16, 'sine', 0.16, 0.08);
  tone(1320, 0.2, 'sine', 0.1, 0.16);
}

export function playPour() {
  noise(0.9, 0.14, 900, 0, 420);
  tone(220, 0.5, 'sine', 0.05, 0.1, 160);
}

export function playKeyTurn() {
  tone(180, 0.09, 'square', 0.08);
  tone(180, 0.09, 'square', 0.08, 0.14);
  tone(520, 0.22, 'triangle', 0.14, 0.3);
}

export function playMeow() {
  tone(620, 0.35, 'sawtooth', 0.07, 0, 880);
  tone(880, 0.3, 'sawtooth', 0.05, 0.3, 540);
}

export function playLight() {
  noise(1.1, 0.16, 500, 0, 2600);
  tone(392, 0.5, 'sine', 0.1, 0.25);
  tone(523, 0.6, 'sine', 0.1, 0.4);
}

export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => tone(freq, 0.5, 'triangle', 0.14, i * 0.16));
  tone(1319, 0.9, 'triangle', 0.12, 0.68);
  // A soft low bell underneath the fanfare, for the dawn.
  tone(262, 1.2, 'sine', 0.08, 0.2);
}

export function playStep() {
  noise(0.06, 0.05, 300);
}
