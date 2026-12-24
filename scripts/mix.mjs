#!/usr/bin/env node
// Final audio: voice + music (ducked under the voice) + sound effects -> audio/mix.wav, loudness-normalised to -14 LUFS (true peak -1.5 dB).
//   node scripts/mix.mjs <story-dir>
// story.json:  "music": { "mood": "warm|playful|tense|sad|none", "gain": 0.35, "file": "optional/your-track.mp3" }
//              "sfx":   [ { "t": 3.2, "name": "door", "gain": 0.8 } ]     (names: node scripts/sfx.mjs list)
//                       or { "t": 3.2, "file": "audio/sfx/my-recorded-or-generated.mp3", "gain": 0.8 }
//              "voiceLevels": true   or { "shout": 4, "quiet": -3, "whisper": -6, "max": 9 }
//                       even out the dialogue: every line is measured on its own and moved to the median level of the plain lines,
//                       shouted lines (text tag [shouts]/[yells]) a little above it, [quietly]/[softly] and [whispers] below; a line's own
//                       "level": -2 (dB from the median) wins. Different voices and takes come out of ElevenLabs at very different levels.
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

/* even dialogue levels (story.voiceLevels): one volume window per line on the voice track */
let vchain = '';
if (vi >= 0 && story.voiceLevels && existsSync(join(aud, 'voice.json'))) {
  const VL = Object.assign({ shout: 4, quiet: -3, whisper: -6, max: 9 }, typeof story.voiceLevels === 'object' ? story.voiceLevels : {});
  const byId = Object.fromEntries((story.lines || []).map((l) => [l.id, l]));
  const kind = (l) => { const t = ((byId[l.id] || {}).text || '').toLowerCase(); return /\[(shouts?|yells?|screams?)\]/.test(t) ? 'shout' : /\[whispers?\]/.test(t) ? 'whisper' : /\[(quietly|softly|quiet|soft)\]/.test(t) ? 'quiet' : 'plain'; };
  const meas = (JSON.parse(readFileSync(join(aud, 'voice.json'), 'utf8')).report || []).filter((l) => l.dur >= 0.4).map((l) => {
    const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(l.start), '-t', String(l.dur), '-i', join(aud, 'voice.wav'), '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
    const s = e.slice(e.lastIndexOf('Summary:')); return { ...l, I: parseFloat((s.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]), k: kind(l) };
  }).filter((l) => Number.isFinite(l.I) && l.I > -60);
  const plain = meas.filter((l) => l.k === 'plain').map((l) => l.I).sort((a, b) => a - b);
  if (plain.length) {
    const med = plain[Math.floor((plain.length - 1) / 2)];
    const rows = meas.map((l) => { const own = (byId[l.id] || {}).level; const want = med + (own != null ? own : l.k === 'plain' ? 0 : VL[l.k]); const g = Math.max(-VL.max, Math.min(VL.max, want - l.I)); return { ...l, g }; });
    vchain = rows.filter((r) => Math.abs(r.g) >= 0.5).map((r) => `volume=${r.g.toFixed(2)}dB:enable='between(t,${Math.max(0, r.start - 0.02).toFixed(3)},${(r.start + r.dur + 0.06).toFixed(3)})'`).join(',');
    console.log(`voice levels: median of plain lines ${med.toFixed(1)} LUFS; ` + rows.map((r) => `${r.id}${r.k !== 'plain' ? '(' + r.k + ')' : ''} ${r.g >= 0 ? '+' : ''}${r.g.toFixed(1)}`).join(', ') + ' dB');
  }
}
const lab = [];
if (mi >= 0) graph.push(`[${mi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${M.gain},atrim=0:${D},apad=whole_dur=${D}[mus]`);
si.forEach(({ i, s }, k) => graph.push(`[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${s.gain ?? 0.8},${s.dur ? `atrim=0:${s.dur},afade=t=out:st=${Math.max(0, s.dur - 0.8)}:d=0.8,` : ''}adelay=${Math.round(s.t * 1000)}:all=1[s${k}]`));
const DS = story.duckSfx && vi >= 0 && si.length ? Object.assign({ threshold: 0.02, ratio: 6 }, story.duckSfx) : null;
/* one copy of the voice per consumer: the music sidechain (v1), the mix (v2), the sfx sidechain (v3). A voice-only story needs just v2 */
if (vi >= 0) { const outs = [...(mi >= 0 ? ['[v1]'] : []), '[v2]', ...(DS ? ['[v3]'] : [])]; graph.push(`[${vi}:a]aformat=sample_rates=44100:channel_layouts=stereo,${vchain ? vchain + ',' : ''}asplit=${outs.length}${outs.join('')}`); }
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
