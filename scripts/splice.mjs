#!/usr/bin/env node
// Put re-rendered shots back into the episode, frame-exact.
//   node scripts/splice.mjs <story-dir> [--aspect 9x16|16x9] [--keep]
// Finds every out/<slug>-<aspect>.range-<f0>-<f1>.mp4 made by `render.mjs --range f0:f1`, checks that the ranges do not overlap
// and that each file has exactly f1-f0 frames of the same size, then rebuilds out/<slug>-<aspect>.silent.mp4 with ffmpeg
// trim + concat (one re-encode, crf 18). The used range files are deleted afterwards unless --keep. Run assemble.mjs next.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, renameSync, unlinkSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8')), slug = story.slug || 'story', fps = story.fps || 30;
const asp = opt('aspect', '9x16'), out = join(dir, 'out');
const silent = join(out, `${slug}-${asp}.silent.mp4`);
const die = (m) => { console.error(m); process.exit(2); };
if (!existsSync(silent)) die(`missing ${silent}: render the episode first`);
const probe = (f) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,nb_read_packets,r_frame_rate', '-of', 'json', f], { encoding: 'utf8' });
  if (r.status) die(`ffprobe failed on ${f}`);
  const s = JSON.parse(r.stdout).streams[0]; return { w: s.width, h: s.height, n: +s.nb_read_packets, fps: s.r_frame_rate };
};
const re = new RegExp(`^${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-${asp}\\.range-(\\d+)-(\\d+)\\.mp4$`);
const ranges = readdirSync(out).map((f) => { const m = f.match(re); return m ? { f: join(out, f), f0: +m[1], f1: +m[2] } : null; }).filter(Boolean).sort((a, b) => a.f0 - b.f0);
if (!ranges.length) die(`no ${slug}-${asp}.range-*.mp4 files in ${out}: render one with  node scripts/render.mjs ${args[0]} --aspect ${asp} --range f0:f1`);
const base = probe(silent);
console.log(`episode: ${base.n} frames ${base.w}x${base.h} @ ${base.fps}`);
for (let i = 0; i < ranges.length; i++) {
  const r = ranges[i], p = probe(r.f);
  r.f1 = Math.min(r.f1, base.n); /* render.mjs stops at the last frame */
  if (i && r.f0 < ranges[i - 1].f1) die(`ranges overlap: ${ranges[i - 1].f0}-${ranges[i - 1].f1} and ${r.f0}-${r.f1}. Delete the older file.`);
  if (p.w !== base.w || p.h !== base.h) die(`${r.f} is ${p.w}x${p.h}, the episode is ${base.w}x${base.h}: render the range with the same --scale`);
  if (p.n !== r.f1 - r.f0) die(`${r.f} has ${p.n} frames, expected ${r.f1 - r.f0}: the range render did not finish`);
  console.log(`  shot ${r.f0}-${r.f1}  (${(r.f0 / fps).toFixed(2)}-${(r.f1 / fps).toFixed(2)} s)`);
}
/* segments: original, range, original, range, ..., original */
const inputs = ['-i', silent], parts = []; let cur = 0, k = 0;
ranges.forEach((r, i) => {
  if (r.f0 > cur) parts.push(`[0:v]trim=start_frame=${cur}:end_frame=${r.f0},setpts=PTS-STARTPTS[s${k++}]`);
  inputs.push('-i', r.f); parts.push(`[${i + 1}:v]setpts=PTS-STARTPTS[s${k++}]`); cur = r.f1;
});
if (cur < base.n) parts.push(`[0:v]trim=start_frame=${cur}:end_frame=${base.n},setpts=PTS-STARTPTS[s${k++}]`);
const fc = parts.join(';') + ';' + Array.from({ length: k }, (_, i) => `[s${i}]`).join('') + `concat=n=${k}:v=1:a=0[v]`;
const tmp = join(out, `${slug}-${asp}.splicing.mp4`);
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-profile:v', 'high', '-r', String(fps), '-movflags', '+faststart', '-an', tmp], { stdio: 'inherit' });
if (r.status) { try { unlinkSync(tmp); } catch {} die('ffmpeg failed: nothing was changed'); }
const after = probe(tmp);
if (after.n !== base.n) { unlinkSync(tmp); die(`spliced file has ${after.n} frames, expected ${base.n}: nothing was changed`); }
renameSync(tmp, silent);
if (!args.includes('--keep')) ranges.forEach((x) => unlinkSync(x.f));
console.log(`OK  ${silent}  ${after.n} frames, ${(statSync(silent).size / 1e6).toFixed(1)} MB${args.includes('--keep') ? '' : ' (range files removed)'}`);
console.log('next: look at the frames on both sides of every spliced cut (framesheet.mjs --from/--to), then assemble.mjs');
