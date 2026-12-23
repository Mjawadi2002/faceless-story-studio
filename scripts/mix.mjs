#!/usr/bin/env node
// Final audio: voice + music (ducked under the voice) + sound effects -> audio/mix.wav, loudness-normalised to -14 LUFS (true peak -1.5 dB).
//   node scripts/mix.mjs <story-dir>
// story.json:  "music": { "mood": "warm|playful|tense|sad|none", "gain": 0.35, "file": "optional/your-track.mp3" }
//              "sfx":   [ { "t": 3.2, "name": "door", "gain": 0.8 } ]     (names: node scripts/sfx.mjs list)
//                       or { "t": 3.2, "file": "audio/sfx/my-recorded-or-generated.mp3", "gain": 0.8 }
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sfxWav, musicWav } from './sfx.mjs';

const dir = resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8'));
const D = story.duration, aud = join(dir, 'audio'), sfxDir = join(aud, 'sfx');
mkdirSync(sfxDir, { recursive: true });
const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'pipe' });

const inputs = [], graph = [];
const add = (file) => { inputs.push('-i', file); return inputs.length / 2 - 1; };
const hasVoice = existsSync(join(aud, 'voice.wav'));
const M = Object.assign({ mood: 'warm', gain: 0.3 }, story.music || {});
const sfx = story.sfx || [];

// music
let mi = -1;
if (M.file) mi = add(resolve(dir, M.file));
else if (M.mood && M.mood !== 'none') { const f = join(aud, 'music.wav'); writeFileSync(f, musicWav(M.mood, D + 1)); mi = add(f); }
// sfx
const si = sfx.map((s) => { if (s.file) return { i: add(resolve(dir, s.file)), s }; const f = join(sfxDir, s.name + '.wav'); if (!existsSync(f)) writeFileSync(f, sfxWav(s.name)); return { i: add(f), s }; });
const vi = hasVoice ? add(join(aud, 'voice.wav')) : -1;

const lab = [];
if (mi >= 0) graph.push(`[${mi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${M.gain},atrim=0:${D},apad=whole_dur=${D}[mus]`);
si.forEach(({ i, s }, k) => graph.push(`[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${s.gain ?? 0.8},${s.dur ? `atrim=0:${s.dur},afade=t=out:st=${Math.max(0, s.dur - 0.8)}:d=0.8,` : ''}adelay=${Math.round(s.t * 1000)}:all=1[s${k}]`));
const DS = story.duckSfx && vi >= 0 && si.length ? Object.assign({ threshold: 0.02, ratio: 6 }, story.duckSfx) : null;
if (vi >= 0) graph.push(`[${vi}:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=${DS ? 3 : 2}[v1][v2]${DS ? '[v3]' : ''}`);
let musLabel = null;
if (mi >= 0) { if (vi >= 0) { graph.push('[mus][v1]sidechaincompress=threshold=0.02:ratio=12:attack=15:release=350[md]'); musLabel = '[md]'; } else musLabel = '[mus]'; lab.push(musLabel); }
if (vi >= 0) lab.push('[v2]');
if (DS) { graph.push(`${si.map((_, k) => `[s${k}]`).join('')}amix=inputs=${si.length}:normalize=0:duration=longest[sbus]`); graph.push(`[sbus][v3]sidechaincompress=threshold=${DS.threshold}:ratio=${DS.ratio}:attack=10:release=300[sd]`); lab.push('[sd]'); }
else si.forEach((_, k) => lab.push(`[s${k}]`));
if (!lab.length) { console.error('Nothing to mix: no voice, no music, no sfx.'); process.exit(2); }
graph.push(`${lab.join('')}amix=inputs=${lab.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[pre]`);
const base = [...inputs, '-filter_complex', graph.join(';'), '-map', '[pre]'];
const pre = join(aud, 'pre.wav'); ff([...base, '-ar', '44100', '-ac', '2', pre]);

// two-pass loudnorm
const TARGET = { I: -14, TP: -1.5, LRA: 11 };
const p1 = spawnSync('ffmpeg', ['-hide_banner', '-i', pre, '-af', `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
const js = /\{[\s\S]*"target_offset"[\s\S]*?\}/.exec(p1.stderr || '');
let af = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}`;
if (js) { const m = JSON.parse(js[0]); af += `:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`; console.log(`before: ${m.input_i} LUFS, peak ${m.input_tp} dBTP`); }
const out = join(aud, 'mix.wav'); ff(['-i', pre, '-af', af, '-ar', '48000', '-ac', '2', out]);
const chk = spawnSync('ffmpeg', ['-hide_banner', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
const sum = /Integrated loudness:[\s\S]*?I:\s+(-?[\d.]+) LUFS[\s\S]*?True peak:[\s\S]*?Peak:\s+(-?[\d.]+) dBFS/.exec(chk.stderr || '');
console.log(`wrote ${out}` + (sum ? `  (${sum[1]} LUFS, true peak ${sum[2]} dBFS)` : ''));
