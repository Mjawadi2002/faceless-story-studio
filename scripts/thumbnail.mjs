#!/usr/bin/env node
// Thumbnail and cover from a frame of the story: a clean still (no captions), a soft dark gradient, and a short title.
//   node scripts/thumbnail.mjs <story-dir> --t 12.4 --title "WHO RANG THE BELLS?" [--sub "Episode 2"] [--aspect 16x9|9x16|both]
//                                          [--pos bottom|top] [--color FFD36B] [--font cinzel|alegreya]
// Out: out/thumb/<slug>-16x9.jpg  1280x720 (YouTube thumbnail, < 2 MB)
//      out/thumb/<slug>-9x16.jpg  1080x1920 (Shorts / Reels cover; the title sits above the bottom 20 % the apps cover)
//      out/thumb/<slug>-16x9-feed.png  168x94: how small it shows in the feed. Open it: can you still read the words?
// Pick --t from the storyboard: one face or the key prop, big, with clear space for the words. Keep the title to 2-5 words.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8')), slug = story.slug || 'story';
const t = Number(opt('t', NaN)), title = opt('title', ''), sub = opt('sub', '');
if (!Number.isFinite(t) || !title) { console.error('usage: node scripts/thumbnail.mjs <story-dir> --t <seconds> --title "SHORT TITLE" [--sub "Episode 1"]'); process.exit(2); }
const aspects = opt('aspect', 'both') === 'both' ? ['16x9', '9x16'] : [opt('aspect', 'both')];
const pos = opt('pos', 'bottom'), color = opt('color', 'FFD36B').replace('#', ''), font = opt('font', 'cinzel') === 'alegreya' ? 'alegreya.ttf' : 'cinzel.ttf';
const outDir = join(dir, 'out', 'thumb'); mkdirSync(outDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'fss-thumb-'));
copyFileSync(join(root, 'assets/fonts', font), join(tmp, 't.ttf')); copyFileSync(join(root, 'assets/fonts/alegreya.ttf'), join(tmp, 's.ttf'));
/* split the title into at most 2 balanced lines */
const words = title.trim().split(/\s+/); let lines = [title.trim()];
if (title.length > 14 && words.length > 1) { let best = null; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { a, b, d }; } lines = [best.a, best.b]; }
lines.forEach((l, i) => writeFileSync(join(tmp, `l${i}.txt`), l)); if (sub) writeFileSync(join(tmp, 'sub.txt'), sub);
const made = [];
for (const a of aspects) {
  const [W, H] = a === '16x9' ? [1280, 720] : [1080, 1920];
  const r = spawnSync(process.execPath, [join(root, 'scripts/render.mjs'), dir, '--aspect', a, '--stills', String(t), '--nocaps', '--out', tmp], { encoding: 'utf8' });
  const still = join(tmp, 'stills', `${slug}-${a}-t${String(t).replace('.', '_')}.png`);
  if (r.status || !existsSync(still)) { console.error(r.stdout + r.stderr); console.error('could not render the still'); process.exit(1); }
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.round(Math.min(a === '16x9' ? H * 0.19 : W * 0.15, (W * 0.88) / (longest * 0.72))), lh = Math.round(fs * 1.08);
  const block = lines.length * lh + (sub ? Math.round(fs * 0.55) : 0);
  const bottomSafe = a === '9x16' ? Math.round(H * 0.2) : Math.round(H * 0.07);
  const y0 = pos === 'top' ? Math.round(H * 0.08) + (sub ? Math.round(fs * 0.55) : 0) : H - bottomSafe - lines.length * lh;
  const gh = Math.round(Math.min(H, block + bottomSafe + H * 0.22));
  const grad = pos === 'top' ? `a='200*pow(1-Y/H,1.4)'` : `a='200*pow(Y/H,1.4)'`;
  let fc = `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}[b];color=c=black:s=${W}x${gh}:d=1,format=rgba,geq=r=0:g=0:b=0:${grad}[g];[b][g]overlay=0:${pos === 'top' ? 0 : H - gh}:format=auto[c0]`;
  let last = 'c0';
  if (sub) { fc += `;[${last}]drawtext=fontfile=s.ttf:textfile=sub.txt:fontcolor=white:fontsize=${Math.round(fs * 0.42)}:x=(w-tw)/2:y=${y0 - Math.round(fs * 0.55)}:borderw=3:bordercolor=black@0.8[cs]`; last = 'cs'; }
  lines.forEach((l, i) => { fc += `;[${last}]drawtext=fontfile=t.ttf:textfile=l${i}.txt:fontcolor=0x${color}:fontsize=${fs}:x=(w-tw)/2:y=${y0 + i * lh}:borderw=${Math.max(3, Math.round(fs / 14))}:bordercolor=black:shadowcolor=black@0.6:shadowx=0:shadowy=${Math.round(fs / 16)}[c${i + 1}]`; last = `c${i + 1}`; });
  const o = join(outDir, `${slug}-${a}.jpg`);
  const q = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', still, '-filter_complex', fc, '-map', `[${last}]`, '-frames:v', '1', '-q:v', '2', o], { cwd: tmp, encoding: 'utf8' });
  if (q.status) { console.error(q.stderr); process.exit(1); }
  made.push(o); console.log(`${a}: ${o}  ${W}x${H}, ${(statSync(o).size / 1e6).toFixed(2)} MB${statSync(o).size > 2e6 ? '  CHECK: over 2 MB' : ''}`);
  if (a === '16x9') { const f = join(outDir, `${slug}-16x9-feed.png`); spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', o, '-vf', 'scale=168:94:flags=area', f]); console.log(`feed size check: ${f}  (open it: the face and the words must still read)`); }
}
rmSync(tmp, { recursive: true, force: true });
