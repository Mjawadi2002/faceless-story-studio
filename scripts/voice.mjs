#!/usr/bin/env node
// Voice-over: story.json "lines" -> audio/voice.wav (one track, lines placed at their start times) + captions.json (word timings).
//
//   node scripts/voice.mjs <story-dir> [--provider auto|eleven|local|files|silent] [--estimate] [--only l3,l4]
//
// Providers
//   eleven  ElevenLabs "with-timestamps" endpoint, real character alignment -> exact word timings. Needs ELEVENLABS_API_KEY (env or <skill>/.env).
//   local   Windows SAPI (scripts/sapi.ps1). Free, robotic: for drafts. Word timings are estimated from the measured speech.
//   files   takes you already have in <story-dir>/audio/raw/<line id>.(mp3|wav|m4a) (made with the ElevenLabs connector in Claude, or your own voice).
//           Optional <id>.words.json = [{w,t0,t1}] (seconds from the start of the take, e.g. from a transcription) gives exact timings.
//   silent  no audio, timings from reading speed (2.5 words/s). Use it to block out a story before spending anything.
//   auto    eleven if a key exists, else local on Windows, else silent.
//
// story.json: "voice": { "provider":"auto", "voiceId":"...", "model":"eleven_v3", "localVoice":"Microsoft Zira Desktop", "rate":0, "stability":0.5 }
//             "lines": [ { "id":"l1", "t":0.8, "text":"[whispers] It was the last bean.", "end":4.2 } ]   (text may carry v3 audio tags in [brackets]; they are never captioned)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const flag = (n) => args.includes('--' + n);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8'));
const V = Object.assign({ provider: 'auto', model: 'eleven_v3', localVoice: 'Microsoft Zira Desktop', rate: 0 }, story.voice || {});
const lines = story.lines || [];
if (!lines.length) { console.error('story.json has no "lines".'); process.exit(2); }
const only = opt('only', null)?.split(',');
const audioDir = join(dir, 'audio'), rawDir = join(audioDir, 'raw'), fitDir = join(audioDir, 'fit');
[audioDir, rawDir, fitDir].forEach((d) => mkdirSync(d, { recursive: true }));

const ff = (a, quiet = true) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: quiet ? 'pipe' : 'inherit' });
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const stripTags = (s) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  for (const f of [join(dir, '.env'), join(root, '.env')]) if (existsSync(f)) { const m = readFileSync(f, 'utf8').match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m); if (m) return m[1].trim().replace(/^["']|["']$/g, ''); }
  return null;
}
let provider = opt('provider', V.provider);
if (provider === 'auto') provider = apiKey() ? 'eleven' : process.platform === 'win32' ? 'local' : 'silent';

// ---- word timing helpers
const WEIGHT = (w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + (/[.!?…؟]$/.test(w) ? 5 : /[,;:،]$/.test(w) ? 2.5 : 0) + 1;
function estimateWords(text, t0, t1) {
  const ws = stripTags(text).split(' ').filter(Boolean), tot = ws.reduce((s, w) => s + WEIGHT(w), 0);
  let t = t0; return ws.map((w) => { const d = ((t1 - t0) * WEIGHT(w)) / tot; const o = { w, t0: t, t1: t + d * 0.92 }; t += d; return o; });
}
// ElevenLabs alignment (characters + start/end per character) -> words, skipping [tags]
function wordsFromAlignment(al, text) {
  const out = []; let cur = null, depth = 0;
  for (let i = 0; i < al.characters.length; i++) {
    const ch = al.characters[i];
    if (ch === '[') { depth++; continue; } if (ch === ']') { depth = Math.max(0, depth - 1); continue; } if (depth) continue;
    if (/\s/.test(ch)) { if (cur) { out.push(cur); cur = null; } continue; }
    if (!cur) cur = { w: '', t0: al.character_start_times_seconds[i], t1: al.character_end_times_seconds[i] };
    cur.w += ch; cur.t1 = al.character_end_times_seconds[i];
  }
  if (cur) out.push(cur); return out;
}

// ---- providers: each returns { file (wav), words|null (relative to take start, seconds) }
async function takeEleven(line) {
  const key = apiKey(); if (!key) throw new Error('ELEVENLABS_API_KEY not set (env var or <skill>/.env). Use --provider local to draft for free.');
  const voiceId = line.voiceId || V.voiceId;
  if (!voiceId) throw new Error('story.json voice.voiceId (or lines[].voiceId) is missing (pick one from the ElevenLabs voice library or the connector tool creative_list_voices).');
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`;
  const body = { text: line.text, model_id: V.model };
  if (V.stability != null) body.voice_settings = { stability: V.stability, similarity_boost: V.similarity ?? 0.75, style: V.style ?? 0 };
  const r = await fetch(url, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const mp3 = join(rawDir, line.id + '.mp3'); writeFileSync(mp3, Buffer.from(j.audio_base64, 'base64'));
  const al = j.alignment || j.normalized_alignment;
  const words = al ? wordsFromAlignment(al, line.text) : null;
  if (words) writeFileSync(join(rawDir, line.id + '.words.json'), JSON.stringify(words));
  return { file: mp3, words };
}
function takeLocal(line) {
  if (process.platform !== 'win32') throw new Error('The local voice uses Windows SAPI. On other systems use --provider files or silent.');
  const out = join(rawDir, line.id + '.wav');
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'scripts', 'sapi.ps1'), '-Text', stripTags(line.text), '-OutFile', out, '-Voice', V.localVoice, '-Rate', String(V.rate)], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('sapi.ps1 failed: ' + (r.stderr || r.stdout));
  return { file: out, words: null };
}
function takeFiles(line) {
  const f = ['mp3', 'wav', 'm4a'].map((e) => join(rawDir, line.id + '.' + e)).find(existsSync);
  if (!f) throw new Error(`no take for line "${line.id}" in ${rawDir} (expected ${line.id}.mp3|wav|m4a)`);
  const wj = join(rawDir, line.id + '.words.json');
  return { file: f, words: existsSync(wj) ? JSON.parse(readFileSync(wj, 'utf8')) : null };
}

if (flag('estimate')) {
  const chars = lines.reduce((s, l) => s + l.text.length, 0);
  console.log(`${lines.length} lines, ${chars} characters (tags included). Provider would be: ${provider}.`);
  console.log('ElevenLabs bills by characters on your plan; how many credits a character costs depends on the model: check your plan page. Nothing was sent.');
  process.exit(0);
}

const D = story.duration, report = [], allWords = [], placed = [];
const tag = (arr, line) => line.who ? arr.map((w) => ({ ...w, who: line.who })) : arr;   // speaker, for coloured captions
for (let i = 0; i < lines.length; i++) {
  const line = lines[i]; if (!line.id) line.id = 'l' + (i + 1);
  const nextT = lines[i + 1] ? lines[i + 1].t - 0.12 : D - 0.1, room = Math.max(0.3, (line.end ?? nextT) - line.t);
  if (only && !only.includes(line.id) && provider !== 'silent' && existsSync(join(fitDir, line.id + '.wav')) && existsSync(join(fitDir, line.id + '.json'))) {
    const m = JSON.parse(readFileSync(join(fitDir, line.id + '.json'), 'utf8')); placed.push({ file: join(fitDir, line.id + '.wav'), t: line.t }); allWords.push(...tag(m.words.map((w) => ({ ...w, t0: w.t0 + line.t, t1: w.t1 + line.t })), line)); report.push({ id: line.id, kept: true }); continue;
  }
  if (provider === 'silent') {
    const nw = stripTags(line.text).split(' ').filter(Boolean).length, d = Math.min(room, nw / 2.5);
    allWords.push(...tag(estimateWords(line.text, line.t, line.t + d), line)); report.push({ id: line.id, start: line.t, dur: +d.toFixed(2), room: +room.toFixed(2), ok: true, provider }); continue;
  }
  const take = provider === 'eleven' ? await takeEleven(line) : provider === 'local' ? takeLocal(line) : takeFiles(line);
  // trim leading/trailing silence, measure
  const trimmed = join(fitDir, line.id + '.trim.wav');
  const sil = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03';
  ff(['-i', take.file, '-af', `${sil},areverse,${sil},areverse`, '-ar', '44100', '-ac', '1', trimmed]);
  // leading silence removed from the raw take (to shift ElevenLabs/words timings)
  const lead = (() => { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', take.file, '-af', 'silencedetect=noise=-45dB:d=0.02', '-f', 'null', '-'], { encoding: 'utf8' }); const m = /silence_end: ([\d.]+)/.exec(r.stderr || ''); const s = /silence_start: (-?[\d.]+)/.exec(r.stderr || ''); return m && s && parseFloat(s[1]) <= 0.01 ? Math.max(0, parseFloat(m[1]) - 0.03) : 0; })();
  let d = dur(trimmed), tempo = 1;
  if (d > room) tempo = Math.min(1.15, d / room);
  const fit = join(fitDir, line.id + '.wav');
  if (tempo > 1.001) ff(['-i', trimmed, '-af', `atempo=${tempo.toFixed(3)}`, fit]); else ff(['-i', trimmed, fit]);
  d = dur(fit);
  let words = take.words ? take.words.map((w) => ({ w: w.w, t0: (w.t0 - lead) / tempo, t1: (w.t1 - lead) / tempo })) : estimateWords(line.text, 0, d);
  if (take.words) { const mx = Math.max(...words.map((w) => w.t1)); if (mx > d + 0.5) words = estimateWords(line.text, 0, d); }
  writeFileSync(join(fitDir, line.id + '.json'), JSON.stringify({ words }));
  placed.push({ file: fit, t: line.t });
  allWords.push(...tag(words.map((w) => ({ ...w, t0: w.t0 + line.t, t1: w.t1 + line.t })), line));
  const over = d - room; report.push({ id: line.id, start: line.t, dur: +d.toFixed(2), room: +room.toFixed(2), tempo: +tempo.toFixed(2), ok: over <= 0.05, over: over > 0.05 ? +over.toFixed(2) : 0, provider, timings: take.words ? 'aligned' : 'estimated' });
  console.log(`${line.id}: ${d.toFixed(2)} s in a ${room.toFixed(2)} s window${tempo > 1.001 ? ` (sped up ${tempo.toFixed(2)}x)` : ''}${over > 0.05 ? `   !! ${over.toFixed(2)} s too long: shorten the line or move the next one` : ''}`);
}

// ---- one track
if (placed.length) {
  const inputs = placed.flatMap((p) => ['-i', p.file]);
  const filt = placed.map((p, i) => `[${i}:a]adelay=${Math.round(p.t * 1000)}:all=1[a${i}]`).join(';') + ';' + placed.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${placed.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`;
  ff([...inputs, '-filter_complex', filt, '-map', '[o]', '-ar', '44100', '-ac', '1', join(audioDir, 'voice.wav')]);
  console.log('wrote ' + join(audioDir, 'voice.wav'));
}
const cs = story.captions || {};
writeFileSync(join(dir, 'captions.json'), JSON.stringify({ style: cs.style || 'marker', rtl: !!cs.rtl, words: allWords.map((w) => ({ w: w.w, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3), ...(w.who ? { who: w.who } : {}) })) }, null, 1));
writeFileSync(join(audioDir, 'voice.json'), JSON.stringify({ provider, report }, null, 1));
console.log(`wrote captions.json (${allWords.length} words, style ${cs.style || 'marker'}). ${report.some((r) => r.over) ? 'SOME LINES OVERFLOW their window.' : 'All lines fit.'}`);
