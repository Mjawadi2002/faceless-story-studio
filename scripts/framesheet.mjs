#!/usr/bin/env node
// Contact sheets of a finished (or silent) video: one frame every N seconds, time-stamped, so every moment gets looked at.
//   node scripts/framesheet.mjs <video.mp4> [--every 0.5] [--from 0] [--to <end>] [--cols 12] [--rows 2] [--width 180] [--out <dir>]
// Writes <out>/<video-name>-sheet-01.png, -02.png ... (default <out> = the video's folder/sheets). Read each sheet: look for an actor or
// a post filling the frame, a hidden speaker, a pop, a caption over a face. render.mjs --check finds blocked shots automatically;
// this is the eye check that follows it.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const video = args[0] && !args[0].startsWith('--') ? resolve(args[0]) : null;
if (!video) { console.error('usage: node scripts/framesheet.mjs <video.mp4> [--every 0.5] [--from s] [--to s]'); process.exit(2); }
const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' });
if (pr.status) { console.error('cannot read ' + video); process.exit(2); }
const dur = parseFloat(pr.stdout), every = Number(opt('every', 0.5)), from = Number(opt('from', 0)), to = Math.min(Number(opt('to', dur)), dur - 0.02);
const cols = Number(opt('cols', 12)), rows = Number(opt('rows', 2)), width = Number(opt('width', 180));
const outDir = resolve(opt('out', join(dirname(video), 'sheets'))); mkdirSync(outDir, { recursive: true });
const name = basename(video, extname(video));
const tmp = mkdtempSync(join(tmpdir(), 'fss-sheet-'));
/* ffmpeg on Windows cannot take a drive-letter font path inside a filter: copy the font next to the work and use a relative name */
copyFileSync(join(root, 'assets/fonts/alegreya.ttf'), join(tmp, 'f.ttf'));
const times = []; for (let t = from; t <= to + 1e-6; t += every) times.push(+t.toFixed(3));
let n = 0;
for (const t of times) {
  n++; const f = `f_${String(n).padStart(4, '0')}.png`;
  writeFileSync(join(tmp, `t${n}.txt`), t.toFixed(2) + ' s');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf',
    `signalstats,metadata=print:file=m${n}.txt,scale=${width}:-2,drawtext=fontfile=f.ttf:textfile=t${n}.txt:fontcolor=white:fontsize=${Math.round(width / 9)}:box=1:boxcolor=black@0.65:boxborderw=4:x=4:y=4`, f], { cwd: tmp });
  if (r.status) { console.error(`could not read a frame at ${t} s`); }
}
/* exposure: signalstats per sampled frame (8-bit video levels: black 16, white 235) */
const expo = [];
times.forEach((t, i) => { try { const m = readFileSync(join(tmp, `m${i + 1}.txt`), 'utf8'); const g = (k) => parseFloat((m.match(new RegExp(`lavfi.signalstats.${k}=([\\d.]+)`)) || [])[1]);
  const avg = g('YAVG'), hi = g('YHIGH'); if (avg > 175 || (hi >= 233 && avg > 140)) expo.push(`${t.toFixed(1)} s very bright (avg ${avg.toFixed(0)})`); else if (avg < 26) expo.push(`${t.toFixed(1)} s near black (avg ${avg.toFixed(0)})`); } catch {} });
const per = cols * rows, sheets = Math.ceil(n / per), made = [];
for (let s = 0; s < sheets; s++) {
  const o = join(outDir, `${name}-sheet-${String(s + 1).padStart(2, '0')}.png`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(s * per + 1), '-framerate', '1', '-i', 'f_%04d.png', '-frames:v', '1', '-vf', `tile=${cols}x${rows}:padding=4:color=0x101018`, o], { cwd: tmp });
  if (!r.status) { made.push(o); console.log(`sheet ${s + 1}/${sheets}: ${times[s * per].toFixed(1)}-${times[Math.min(n, (s + 1) * per) - 1].toFixed(1)} s  ${o}`); }
}
rmSync(tmp, { recursive: true, force: true });
if (!made.length) { console.error('no sheet was written'); process.exit(1); }
console.log(`${n} frames, every ${every} s, on ${made.length} sheet(s). Open each one and look; note any time that needs a fix.`);
console.log(expo.length ? `exposure, CHECK (a fade or a night scene can be meant): ${expo.join(', ')}` : 'exposure: no blown-out or near-black frames');
