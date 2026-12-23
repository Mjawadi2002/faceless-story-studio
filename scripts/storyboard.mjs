#!/usr/bin/env node
// Storyboard sheet: one still per shot (or at the times you give), tiled into one labelled PNG for the user to approve before any full render.
//
//   node scripts/storyboard.mjs <story-dir> [--aspect 9x16|16x9] [--times 0.9,4,8.5 | --every 3] [--scale 0.5] [--cols 6] [--width 300] [--nocaps]
//
// Without --times or --every it finds the cuts in story.camera (two keys less than 0.15 s apart) and takes the middle of every shot.
// Output: <story-dir>/out/storyboard-<aspect>.png. Needs ffmpeg on PATH; renders through scripts/render.mjs (one render at a time).
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d), flag = n => args.includes('--' + n);
const dir = args[0]; if (!dir || dir.startsWith('--')) { console.error('usage: storyboard.mjs <story-dir> [--aspect 9x16] [--times 1,4,8 | --every 3] [--scale 0.5] [--cols 6]'); process.exit(2); }
const storyDir = resolve(dir), story = JSON.parse(readFileSync(join(storyDir, 'story.json'), 'utf8'));
const asp = opt('aspect', '9x16'), dur = story.duration || 20, por = asp === '9x16';
const cols = Number(opt('cols', por ? 6 : 4)), width = Number(opt('width', por ? 300 : 480));

function shotTimes() {
  const keys = (story.camera || []).map(k => k.t).filter(t => typeof t === 'number').sort((a, b) => a - b);
  const starts = [0];
  for (let i = 1; i < keys.length; i++) if (keys[i] - keys[i - 1] < 0.15 && keys[i] - starts[starts.length - 1] > 0.5) starts.push(keys[i]);
  if (starts.length < 3) return null;
  return starts.map((s, i) => { const e = i + 1 < starts.length ? starts[i + 1] : dur; return Math.min(dur - 0.05, (s + e) / 2); });
}
let times;
if (opt('times', null)) times = opt('times').split(',').map(Number);
else if (opt('every', null)) { const d = Number(opt('every')); times = []; for (let t = Math.min(0.9, dur / 2); t < dur; t += d) times.push(t); }
else times = shotTimes() || (() => { const r = []; for (let t = 0.9; t < dur; t += 3) r.push(t); return r; })();
times = [...new Set(times.map(t => Math.round(t * 10) / 10))].filter(t => t >= 0 && t < dur);
if (!times.length) { console.error('no times to render'); process.exit(2); }
console.log(`storyboard: ${times.length} frames at ${times.join(', ')} s`);

const ra = [join(root, 'scripts', 'render.mjs'), storyDir, '--aspect', asp, '--stills', times.join(','), '--scale', opt('scale', '0.5')];
if (flag('nocaps')) ra.push('--nocaps');
const r = spawnSync(process.execPath, ra, { stdio: 'inherit' });
if (r.status !== 0) { console.error('render.mjs failed'); process.exit(1); }

const tmp = mkdtempSync(join(tmpdir(), 'fss-board-'));
try {
  copyFileSync(join(root, 'assets', 'fonts', 'cinzel.ttf'), join(tmp, 'f.ttf'));
  const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  let list = '';
  times.forEach((t, i) => {
    const src = join(storyDir, 'out', 'stills', `${story.slug}-${asp}-t${String(t).replace('.', '_')}.png`);
    if (!existsSync(src)) { console.error('missing still ' + src); process.exit(1); }
    writeFileSync(join(tmp, `t${i}.txt`), `${i + 1}  ${mmss(t)}`);
    const o = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-vf',
      `scale=${width}:-2,drawtext=fontfile=f.ttf:textfile=t${i}.txt:fontcolor=white:fontsize=${Math.round(width / 16)}:box=1:boxcolor=black@0.6:boxborderw=8:x=10:y=10`,
      '-frames:v', '1', `o${i}.png`], { cwd: tmp, stdio: 'inherit' });
    if (o.status !== 0) process.exit(1);
    list += `file 'o${i}.png'\n`;
  });
  writeFileSync(join(tmp, 'l.txt'), list);
  const rows = Math.ceil(times.length / cols), out = join(storyDir, 'out', `storyboard-${asp}.png`);
  const t2 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'l.txt', '-vf',
    `tile=${Math.min(cols, times.length)}x${rows}:padding=8:color=0x0b0d14`, '-frames:v', '1', out], { cwd: tmp, stdio: 'inherit' });
  if (t2.status !== 0) process.exit(1);
  console.log('storyboard ' + out);
} finally { rmSync(tmp, { recursive: true, force: true }); }
