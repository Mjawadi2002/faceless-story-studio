#!/usr/bin/env node
// Sound synthesis with no samples, no network and no dependencies (adapted from Tawelti marketing/launch-films/build/sound.mjs).
//   node scripts/sfx.mjs list
//   node scripts/sfx.mjs sfx <name> out.wav
//   node scripts/sfx.mjs music <mood> <seconds> out.wav        moods: warm | playful | tense | sad
// As a module: import { sfxWav, musicWav } from './sfx.mjs'  (used by mix.mjs).  Output: mono 44.1 kHz 16-bit WAV, peak about -6 dBFS.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
let seed = 7;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = (dur) => { const a = new Float64Array(Math.floor(SR * dur)); for (let i = 0; i < a.length; i++) a[i] = rnd() * 2 - 1; return a; };
function biquad(type, f, q = 0.707) {
  const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
  let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; } else { b0 = al; b1 = 0; b2 = -al; }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
}
function run(bq, x, i0 = 0, i1 = x.length) { for (let i = i0; i < i1; i++) { const y = bq.b0 * x[i] + bq.b1 * bq.x1 + bq.b2 * bq.x2 - bq.a1 * bq.y1 - bq.a2 * bq.y2; bq.x2 = bq.x1; bq.x1 = x[i]; bq.y2 = bq.y1; bq.y1 = y; x[i] = y; } return x; }
const lp = (x, f) => { run(biquad('lp', f), x); run(biquad('lp', f), x); return x; };
const hp = (x, f) => run(biquad('hp', f), x);
const bp = (x, f0, f1) => run(biquad('bp', Math.sqrt(f0 * f1), Math.sqrt(f0 * f1) / (f1 - f0)), x);
function env(n, a = 0.005, d = 0.2, sus = 0, r = 0.1) { const e = new Float64Array(n), na = Math.floor(a * SR), nd = Math.floor(d * SR), nr = Math.floor(r * SR); for (let i = 0; i < n; i++) { let v = i < na ? i / na : i < na + nd ? 1 - (1 - sus) * ((i - na) / nd) : sus; if (i >= n - nr) v *= (n - i) / nr; e[i] = v; } return e; }
const mul = (a, b) => { for (let i = 0; i < a.length; i++) a[i] *= b[i] ?? 0; return a; };
const sine = (f, dur, a = 0.01, r = 0.1) => { const n = Math.floor(SR * dur), o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = Math.sin((2 * Math.PI * f * i) / SR); return mul(o, env(n, a, 0, 1, r)); };
const saw = (f, n) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = 2 * ((f * i / SR) % 1) - 1; return o; };
const decay = (n, k) => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = Math.exp((-i / SR) * k); return o; };
function pluck(freq, dur = 0.8) { const n = Math.floor(SR * dur), p = Math.max(2, Math.floor(SR / freq)), buf = new Float64Array(p), o = new Float64Array(n); for (let i = 0; i < p; i++) buf[i] = rnd() * 2 - 1; for (let i = 0; i < n; i++) { const j = i % p, j2 = (i + 1) % p; o[i] = buf[j]; buf[j] = 0.5 * (buf[j] + buf[j2]) * 0.996; } return mul(lp(o, 5200), env(n, 0.001, 0.05, 0.9, 0.05)); }
function mix(into, sig, t, g = 1) { const i0 = Math.floor(t * SR); for (let i = 0; i < sig.length && i0 + i < into.length; i++) if (i0 + i >= 0) into[i0 + i] += sig[i] * g; }

// ---- sound effects: each returns a Float64Array
const SFX = {
  pop: () => { const n = Math.floor(SR * 0.14), o = new Float64Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * 520 * (1 + 1.4 * Math.exp(-t * 28))) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 20); } return o; },
  click: () => { const a = mul(bp(noise(0.04), 1800, 5200), decay(Math.floor(SR * 0.04), 130)); for (let i = 0; i < a.length; i++) a[i] *= 3; return a; },
  chime: () => { const o = new Float64Array(Math.floor(SR * 1.2)); [1, 2.01, 3.02].forEach((m, k) => { const s = sine(1568 * m, 1.1, 0.002, 0.5); mul(s, decay(s.length, 4 + 3 * k)); mix(o, s, 0, 0.4 / (k + 1)); }); return o; },
  bell: () => { const o = new Float64Array(Math.floor(SR * 2.2)); [[1, 1], [2.76, .6], [5.4, .35], [8.9, .2]].forEach(([m, g], k) => { const s = sine(660 * m, 2.1, 0.002, 0.4); mul(s, decay(s.length, 2 + k * 1.6)); mix(o, s, 0, g * 0.4); }); return o; },
  coin: () => { const o = new Float64Array(Math.floor(SR * 0.6)); mix(o, mul(sine(1319, 0.08, 0.001, 0.02), decay(Math.floor(SR * 0.08), 10)), 0, 0.5); const s = sine(1976, 0.5, 0.001, 0.3); mul(s, decay(s.length, 7)); mix(o, s, 0.07, 0.5); return o; },
  magic: () => { const o = new Float64Array(Math.floor(SR * 1.6)); [784, 988, 1175, 1568, 1976, 2349].forEach((f, k) => { const s = sine(f, 0.9, 0.002, 0.5); mul(s, decay(s.length, 4)); mix(o, s, k * 0.08, 0.28); }); return o; },
  whoosh: () => { const n = Math.floor(SR * 0.9), x = noise(0.9), out = new Float64Array(n), blk = 1024; for (let s = 0; s < n; s += blk) run(biquad('bp', 300 * Math.pow(20, s / n), 1.2), x, s, Math.min(n, s + blk)); for (let i = 0; i < n; i++) out[i] = x[i] * Math.pow(Math.sin((Math.PI * i) / n), 1.5) * 6; return out; },
  thud: () => { const n = Math.floor(SR * 0.4), o = new Float64Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * (50 + 90 * Math.exp(-t * 20))) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 11); } const nz = lp(noise(0.4), 900); mul(nz, decay(nz.length, 30)); for (let i = 0; i < n; i++) o[i] += nz[i] * 0.4; return o; },
  knock: () => { const o = new Float64Array(Math.floor(SR * 0.7)); [0, 0.22, 0.46].forEach((t) => mix(o, SFX.thud(), t, 0.7)); return o; },
  door: () => { const o = new Float64Array(Math.floor(SR * 1.2)); const cr = lp(noise(0.5), 1400); for (let i = 0; i < cr.length; i++) cr[i] *= Math.sin((Math.PI * i) / cr.length) * (0.5 + 0.5 * Math.sin(i / SR * 70)) * 0.7; mix(o, cr, 0, 0.5); mix(o, SFX.thud(), 0.5, 0.8); mix(o, SFX.chime(), 0.62, 0.35); return o; },
  gasp: () => { const n = Math.floor(SR * 0.5), x = hp(noise(0.5), 900), o = new Float64Array(n); lp(x, 4200); for (let i = 0; i < n; i++) o[i] = x[i] * Math.pow(Math.sin(Math.PI * Math.pow(i / n, .6)), 2) * 2.2; return o; },
  sad: () => { const o = new Float64Array(Math.floor(SR * 1.8)); [440, 415.3, 392, 349.2].forEach((f, k) => mix(o, pluck(f, 1.0), k * 0.32, 0.6)); return o; },
  riser: () => { const n = Math.floor(SR * 2.2), x = noise(2.2), out = new Float64Array(n), blk = 1024; for (let s = 0; s < n; s += blk) run(biquad('bp', Math.min(16000, 400 * Math.pow(14, s / n)), 1.4), x, s, Math.min(n, s + blk)); for (let i = 0; i < n; i++) out[i] = x[i] * Math.pow(i / n, 2.2) * 5; return out; },
  boom: () => { const n = Math.floor(SR * 1.6), o = new Float64Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * (46 + 90 * Math.exp(-t * 9))) / SR; o[i] = Math.sin(ph) * Math.exp(-t * 2.6); } return o; },
  sip: () => { const x = lp(noise(0.5), 1800), n = x.length; for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin((Math.PI * i) / n), 2) * (0.6 + 0.4 * Math.sin(i / SR * 90)) * 0.7; return x; },
  step: () => { const x = lp(noise(0.09), 1100); mul(x, decay(x.length, 55)); return x; },
};

// ---- music: chord loop of plucks + soft pad + bass; deterministic
const MOODS = {
  warm:    { bpm: 84,  chords: [[261.6, 329.6, 392, 523.3], [220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.7, 392]], pat: [0, 2, 1, 3, 2, 1, 3, 2], pad: 0.05, lead: 0.3 },
  playful: { bpm: 118, chords: [[196, 246.9, 293.7, 392], [261.6, 329.6, 392, 523.3], [293.7, 370, 440, 587.3], [196, 246.9, 293.7, 392]], pat: [0, 1, 2, 3, 2, 1, 3, 2], pad: 0.03, lead: 0.34 },
  tense:   { bpm: 96,  chords: [[220, 261.6, 329.6, 440], [207.7, 261.6, 311.1, 415.3], [220, 261.6, 329.6, 440], [196, 233.1, 293.7, 392]], pat: [0, 0, 2, 0, 1, 0, 3, 0], pad: 0.08, lead: 0.2 },
  sad:     { bpm: 66,  chords: [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [261.6, 329.6, 392, 523.3], [196, 246.9, 293.7, 392]], pat: [0, 2, 3, 2, 1, 2, 3, 2], pad: 0.07, lead: 0.26 },
};
export function musicSignal(mood, seconds) {
  const M = MOODS[mood]; if (!M) throw new Error('moods: ' + Object.keys(MOODS).join(', '));
  seed = 7; const N = Math.floor(SR * seconds), out = new Float64Array(N), beat = 60 / M.bpm, step = beat / 2, bar = beat * 4;
  for (let b = 0; b * bar < seconds; b++) {
    const t0 = b * bar, notes = M.chords[b % M.chords.length], bass = notes[0] / 2;
    const bn = sine(bass, bar, 0.02, 0.25); mix(out, lp(bn, 400), t0, 0.32);
    const pn = Math.floor(SR * (bar + 0.4)), pad = new Float64Array(pn); notes.slice(0, 3).forEach((f) => { const s = lp(saw(f, pn), 1400); for (let i = 0; i < pn; i++) pad[i] += s[i]; });
    mul(pad, env(pn, 0.4, 0, 1, 0.5)); mix(out, pad, t0, M.pad);
    for (let k = 0; k < 8; k++) { const f = notes[M.pat[k]] * (k === 3 || k === 6 ? 2 : 1); mix(out, pluck(f, 0.9), t0 + k * step, M.lead * (k % 2 ? 0.8 : 1)); }
    if (mood === 'tense') { mix(out, SFX.thud(), t0, 0.35); mix(out, SFX.thud(), t0 + beat * 2.5, 0.25); }
  }
  const fade = Math.floor(SR * 1.2); for (let i = 0; i < N; i++) out[i] *= Math.min(1, i / (SR * 0.4)) * Math.min(1, (N - i) / fade);
  return norm(out);
}
const norm = (x, peak = 0.5) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); const g = p ? peak / p : 1; const o = new Float64Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.tanh(x[i] * g * 1.1) / Math.tanh(1.1); return o; };
export function wavBuffer(sig) { const n = sig.length, buf = Buffer.alloc(44 + n * 2); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(sig[i] * 32767))), 44 + i * 2); return buf; }
export const sfxNames = () => Object.keys(SFX);
export const moodNames = () => Object.keys(MOODS);
export function sfxWav(name) { if (!SFX[name]) throw new Error('unknown sfx "' + name + '". Names: ' + sfxNames().join(', ')); seed = 7; return wavBuffer(norm(SFX[name](), 0.5)); }
export function musicWav(mood, seconds) { return wavBuffer(musicSignal(mood, seconds)); }

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const [cmd, a, b, c] = process.argv.slice(2);
  if (cmd === 'list') console.log('sfx: ' + sfxNames().join(', ') + '\nmusic moods: ' + moodNames().join(', '));
  else if (cmd === 'sfx' && a && b) { writeFileSync(b, sfxWav(a)); console.log('wrote ' + b); }
  else if (cmd === 'music' && a && b && c) { writeFileSync(c, musicWav(a, parseFloat(b))); console.log('wrote ' + c); }
  else console.log('usage: sfx.mjs list | sfx <name> out.wav | music <mood> <seconds> out.wav');
}
