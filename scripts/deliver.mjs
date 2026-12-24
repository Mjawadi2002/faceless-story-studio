#!/usr/bin/env node
// Last step: measure the sound of the assembled video, fix loudness/true peak if needed, and make the copies to hand over.
//   node scripts/deliver.mjs <story-dir> [--aspect 9x16|16x9|both] [--name The_Show_Ep01] [--no-phone]
// In:  out/<slug>-<aspect>.mp4 (from assemble.mjs)
// Out: out/deliver/<name>_<aspect>.mp4          full size, picture copied, audio checked (AAC 192k, -14.5 LUFS, true peak <= -1.0 dB)
//      out/deliver/<name>_<aspect>_PHONE_720p.mp4  small copy to watch anywhere (send this one first)
//      out/deliver/<name>_audio-report.txt        the numbers below
// It reports: integrated loudness, true peak, loudness range, clipped samples, silent gaps longer than 1.2 s, and each voice line's level.
// Numbers are not listening: Claude cannot hear the mix. Say so, and ask the user to listen with headphones.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const story = JSON.parse(readFileSync(join(dir, 'story.json'), 'utf8')), slug = story.slug || 'story';
const aspects = opt('aspect', '9x16') === 'both' ? ['9x16', '16x9'] : [opt('aspect', '9x16')];
const name = opt('name', slug), outDir = join(dir, 'out', 'deliver'); mkdirSync(outDir, { recursive: true });
const ff = (a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8', maxBuffer: 64 << 20 });
export function measure(f) {
  const e = ff(['-i', f, '-af', 'ebur128=peak=true,astats=metadata=0:reset=0', '-f', 'null', '-']).stderr;
  const sum = e.slice(e.lastIndexOf('Summary:'));
  const I = parseFloat((sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]), LRA = parseFloat((sum.match(/LRA:\s+(-?[\d.]+) LU/) || [])[1]);
  const TP = parseFloat((sum.match(/Peak:\s+(-?[\d.inf]+) dBFS/) || [])[1]);
  /* astats 'Overall': a sample peak at 0 dBFS that repeats (Peak count) means clipping */
  const ov = e.slice(e.lastIndexOf('Overall'));
  const pk = parseFloat((ov.match(/Peak level dB:\s+(-?[\d.inf]+)/) || [])[1]), pc = parseFloat((ov.match(/Peak count:\s+([\d.]+)/) || [])[1]) || 0;
  const clip = pk > -0.1 ? Math.round(pc) : 0;
  const s = ff(['-i', f, '-af', 'silencedetect=noise=-50dB:d=1.2', '-f', 'null', '-']).stderr;
  const gaps = [...s.matchAll(/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  return { I, TP, LRA, clip, gaps, peak: pk };
}
const lines = []; const say = (l) => { console.log(l); lines.push(l); };
for (const a of aspects) {
  const src = join(dir, 'out', `${slug}-${a}.mp4`);
  if (!existsSync(src)) { console.error(`missing ${src}: run assemble.mjs --aspect ${a} first`); process.exit(2); }
  const dur = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], { encoding: 'utf8' }).stdout);
  const m0 = measure(src);
  say(`[${a}] in:  ${m0.I} LUFS, true peak ${m0.TP} dB, LRA ${m0.LRA} LU`);
  const full = join(outDir, `${name}_${a}.mp4`);
  let af = null;
  if (!(m0.I >= -16 && m0.I <= -13) || !(m0.TP <= -1.0)) {
    /* two-pass loudnorm to -14.5 LUFS, then a gentle limiter: AAC encoding adds about 0.5 dB of true peak */
    const p1 = ff(['-i', src, '-af', 'loudnorm=I=-14.5:TP=-2:LRA=11:print_format=json', '-f', 'null', '-']).stderr.match(/\{[\s\S]*?\}/);
    const j = p1 ? JSON.parse(p1[0]) : null;
    af = `loudnorm=I=-14.5:TP=-2:LRA=11${j ? `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true` : ''},alimiter=limit=0.8:attack=1:release=50:level=false,aresample=48000`;
  }
  const r = ff(['-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', ...(af ? ['-af', af] : []), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', full]);
  if (r.status) { console.error(r.stderr); process.exit(1); }
  let m = measure(full);
  /* AAC can still overshoot the true peak after the limiter: lower the ceiling by the overshoot and encode once more */
  for (let k = 0; k < 2 && !(m.TP <= -1.0) && Number.isFinite(m.TP); k++) {
    const lim = Math.pow(10, (-(m.TP + 1.0) - 0.3) / 20) * (af ? Number((af.match(/alimiter=limit=([\d.]+)/) || [])[1]) || 0.8 : Math.pow(10, -1.5 / 20));
    af = (af ? af.replace(/alimiter=limit=[\d.]+/, `alimiter=limit=${lim.toFixed(3)}`) : `alimiter=limit=${lim.toFixed(3)}:attack=1:release=50:level=false`);
    const r2 = ff(['-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', full]);
    if (r2.status) { console.error(r2.stderr); process.exit(1); }
    m = measure(full);
  }
  const okI = m.I >= -16 && m.I <= -13, okTP = m.TP <= -1.0;
  say(`[${a}] out: ${m.I} LUFS ${okI ? 'OK' : 'CHECK (aim -16..-13)'}, true peak ${m.TP} dB ${okTP ? 'OK' : 'CHECK (aim <= -1.0)'}, LRA ${m.LRA} LU${af ? '  (loudness fixed)' : ''}`);
  say(`[${a}] clipped samples: ${m.clip}${m.clip ? '  CHECK: find the loud moment and lower that sound' : ''}`);
  const inner = m.gaps.filter(([s, e]) => s > 0.5 && e < dur - 1.5);
  say(`[${a}] silent gaps > 1.2 s inside the story: ${inner.length ? inner.map(([s, e]) => `${s.toFixed(1)}-${e.toFixed(1)} s`).join(', ') + '  CHECK: intended?' : 'none'}`);
  say(`[${a}] full: ${full}  ${(statSync(full).size / 1e6).toFixed(1)} MB`);
  if (!args.includes('--no-phone')) {
    const phone = join(outDir, `${name}_${a}_PHONE_720p.mp4`);
    const sc = a === '9x16' ? 'scale=720:-2:flags=lanczos' : 'scale=-2:720:flags=lanczos';
    const q = ff(['-v', 'error', '-y', '-i', full, '-vf', sc, '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', phone]);
    if (q.status) { console.error(q.stderr); process.exit(1); }
    say(`[${a}] phone copy: ${phone}  ${(statSync(phone).size / 1e6).toFixed(1)} MB`);
  }
}
/* voices: every line measured on its own in the DELIVERED sound (voice + music + effects, after mix.mjs levelled it), against the
   level it is meant to have: plain lines together, [shouts] above, [quietly]/[softly] and [whispers] below (same numbers as mix.mjs) */
const vj = join(dir, 'audio', 'voice.json'), heard = join(outDir, `${name}_${aspects[0]}.mp4`);
if (existsSync(vj) && existsSync(heard)) {
  const rep = (JSON.parse(readFileSync(vj, 'utf8')).report || []);
  const VL = Object.assign({ shout: 4, quiet: -3, whisper: -6 }, typeof story.voiceLevels === 'object' ? story.voiceLevels : {});
  const byId = Object.fromEntries((story.lines || []).map((l) => [l.id, l]));
  const want = (id) => { const l = byId[id] || {}, t = (l.text || '').toLowerCase(); if (l.level != null) return l.level;
    return /\[(shouts?|yells?|screams?)\]/.test(t) ? VL.shout : /\[whispers?\]/.test(t) ? VL.whisper : /\[(quietly|softly|quiet|soft)\]/.test(t) ? VL.quiet : 0; };
  const lv = rep.filter((l) => l.dur >= 0.6).map((l) => {
    const e = ff(['-ss', String(l.start), '-t', String(l.dur), '-i', heard, '-af', 'ebur128', '-f', 'null', '-']).stderr;
    const s = e.slice(e.lastIndexOf('Summary:')); return { id: l.id, I: parseFloat((s.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]), w: want(l.id) };
  }).filter((l) => Number.isFinite(l.I) && l.I > -70);
  const plain = lv.filter((l) => l.w === 0).map((l) => l.I).sort((a, b) => a - b);
  const med = (plain.length ? plain : lv.map((l) => l.I).sort((a, b) => a - b))[Math.floor(((plain.length || lv.length) - 1) / 2)];
  const odd = lv.filter((l) => Math.abs(l.I - med - l.w) > 5).map((l) => `${l.id} ${(l.I - med > 0 ? '+' : '') + (l.I - med).toFixed(1)} LU${l.w ? ` (meant ${l.w > 0 ? '+' : ''}${l.w})` : ''}`);
  say(`voices: ${lv.length} lines measured in the final sound, plain lines around ${med?.toFixed(1)} LUFS${odd.length ? `; off by more than 5 LU: ${odd.join(', ')}  CHECK: set "voiceLevels": true in story.json and re-run mix.mjs, or give that line a "level"` : '; every line within 5 LU of where it should sit'}${story.voiceLevels ? ' (mix.mjs voiceLevels on)' : ''}`);
  const over = rep.filter((l) => l.ok === false || l.over > 0).map((l) => `${l.id} (+${(l.over || 0).toFixed(2)} s)`);
  if (over.length) say(`voices: lines longer than their slot: ${over.join(', ')}  CHECK: they run into the next line`);
} else say('voices: no audio/voice.json, per-line levels not checked');
say('Not checked by these numbers: how it sounds. Claude cannot hear audio: ask the user to listen once with headphones (voice clear over music? any pop or harsh effect?).');
writeFileSync(join(outDir, `${name}_audio-report.txt`), lines.join('\n') + '\n');
