#!/usr/bin/env node
// Mux the silent picture with the mixed audio -> out/<slug>-<aspect>.mp4 (H.264 + AAC), then verify with ffprobe.
//   node scripts/assemble.mjs <story-dir> [--aspect 9x16|16x9|both]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8')), slug = story.slug || 'story';
const aspects = opt('aspect', 'both') === 'both' ? ['9x16', '16x9'] : [opt('aspect', 'both')];
const SIZE = { '9x16': [1080, 1920], '16x9': [1920, 1080] };
const mix = join(dir, 'audio', 'mix.wav');
if (!existsSync(mix)) { console.error('audio/mix.wav missing: run scripts/mix.mjs first'); process.exit(2); }
for (const a of aspects) {
  const v = join(dir, 'out', `${slug}-${a}.silent.mp4`), out = join(dir, 'out', `${slug}-${a}.mp4`);
  if (!existsSync(v)) { console.error(`missing ${v}: run scripts/render.mjs --aspect ${a}`); process.exit(2); }
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', v, '-i', mix, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out]);
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,pix_fmt,r_frame_rate:format=duration', '-of', 'json', out]).toString());
  const vs = p.streams.find((s) => s.codec_name === 'h264'), as = p.streams.find((s) => s.codec_name === 'aac');
  const [w, h] = SIZE[a], dur = parseFloat(p.format.duration);
  const ok = vs && as && vs.width === w && vs.height === h && vs.pix_fmt === 'yuv420p' && Math.abs(dur - story.duration) < 0.25;
  console.log(`${ok ? 'OK  ' : 'CHECK'} ${out}  ${vs?.width}x${vs?.height} ${vs?.pix_fmt} ${vs?.r_frame_rate} + ${as?.codec_name}, ${dur.toFixed(2)} s (story ${story.duration} s)`);
  if (!ok) console.log('      expected ' + w + 'x' + h + ' yuv420p h264 + aac. A draft render with --scale is smaller on purpose.');
}
