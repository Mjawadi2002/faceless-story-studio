#!/usr/bin/env node
// Self test: proves a fresh copy of the skill works on this machine, end to end, without an API key and without touching your stories.
//   node scripts/selftest.mjs [--quick]
// Runs: doctor, syntax of every script, every example story renders a still, the shot check on the Fifth Seat example,
// splice (frame-exact), framesheet, deliver (loudness fix + phone copy) and thumbnail. Everything is written to a temp folder
// and deleted at the end. About 3-6 minutes (software GL); --quick skips the example stills and the thumbnail.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const quick = process.argv.includes('--quick');
const tmp = mkdtempSync(join(tmpdir(), 'fss-selftest-'));
const node = (script, a, o = {}) => spawnSync(process.execPath, [join(root, 'scripts', script), ...a], { encoding: 'utf8', maxBuffer: 64 << 20, ...o });
const ff = (a, o = {}) => spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: 'utf8', ...o });
const frames = (f) => +spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();
let fails = 0; const results = [];
async function step(name, fn) {
  const t0 = Date.now(); let ok = false, info = '';
  try { const r = await fn(); ok = r !== false && !(r && r.ok === false); info = (r && r.info) || ''; } catch (e) { info = e.message.split('\n')[0]; }
  if (!ok) fails++;
  const line = `${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(34)} ${((Date.now() - t0) / 1000).toFixed(0).padStart(4)} s  ${info}`;
  console.log(line); results.push(line);
}
const story = (dir, s) => { mkdirSync(join(dir, 'out'), { recursive: true }); writeFileSync(join(dir, 'story.json'), JSON.stringify(s)); return dir; };

await step('doctor', () => { const r = node('doctor.mjs', []); return { ok: r.status === 0, info: r.status ? r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).join('; ') : 'all required checks passed' }; });

await step('syntax of every script', () => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) { if (!['vendor', 'node_modules', 'out', '.git'].includes(f.name)) walk(p); } else if (/\.(mjs|cjs|js)$/.test(f.name)) files.push(p); } };
  ['scripts', 'engine', 'examples'].forEach((d) => walk(join(root, d)));
  const bad = files.filter((f) => spawnSync(process.execPath, ['--check', f]).status !== 0);
  return { ok: !bad.length, info: bad.length ? 'broken: ' + bad.join(', ') : `${files.length} files` };
});

const examples = readdirSync(join(root, 'examples')).filter((d) => existsSync(join(root, 'examples', d, 'story.json')));
await step('example stories are valid', () => {
  const sets = readdirSync(join(root, 'engine/sets')).map((f) => f.replace(/\.js$/, ''));
  const bad = [];
  for (const e of examples) {
    const s = JSON.parse(readFileSync(join(root, 'examples', e, 'story.json'), 'utf8'));
    if (!sets.includes(s.set)) bad.push(`${e}: unknown set ${s.set}`);
    if (!(s.duration > 0)) bad.push(`${e}: no duration`);
    const ts = (s.camera || []).map((k) => k.t); if (ts.some((t, i) => i && t < ts[i - 1])) bad.push(`${e}: camera keys out of order`);
  }
  return { ok: !bad.length, info: bad.join('; ') || examples.join(', ') };
});

if (!quick) for (const e of examples) {
  await step(`still: ${e}`, () => {
    const d = story(join(tmp, 'ex-' + e), JSON.parse(readFileSync(join(root, 'examples', e, 'story.json'), 'utf8')));
    const s = JSON.parse(readFileSync(join(d, 'story.json'), 'utf8')), t = +(s.duration / 2).toFixed(1);
    const r = node('render.mjs', [d, '--aspect', '9x16', '--stills', String(t), '--scale', '0.25', '--nocaps']);
    const f = join(d, 'out', 'stills', `${s.slug || 'story'}-9x16-t${String(t).replace('.', '_')}.png`);
    const sz = existsSync(f) ? statSync(f).size : 0;
    return { ok: r.status === 0 && sz > 15000, info: r.status ? (r.stderr || r.stdout).trim().split('\n').pop() : `${(sz / 1000).toFixed(0)} kB at ${t} s` };
  });
}

await step('shot check (Fifth Seat example)', () => {
  const src = join(root, 'examples/the-fifth-seat-s1e2/story.json');
  if (!existsSync(src)) return { ok: false, info: 'example missing' };
  const capF = join(root, 'examples/the-fifth-seat-s1e2/captions.json'), withCaps = (dir) => { if (existsSync(capF)) copyFileSync(capF, join(dir, 'captions.json')); return dir; };
  const d = withCaps(story(join(tmp, 'check'), JSON.parse(readFileSync(src, 'utf8'))));
  /* clean: the moments this episode used to be blocked (an actor through the lens, a soldier in front of the archer) and three
     close-ups whose captions were moved off the eyes. Must hit: 22.5, where Brokk stomps past the low camera on purpose. */
  const clean = [7.5, 9.0, 9.5, 17.3, 26.2, 30.0, 35.5, 35.8, 47.8], hit = 22.5;
  const r = node('render.mjs', [d, '--aspect', '9x16', '--scale', '0.25', '--check', '--at', [...clean, hit].join(',')]);
  const j = existsSync(join(d, 'out', 'check-9x16.json')) ? JSON.parse(readFileSync(join(d, 'out', 'check-9x16.json'), 'utf8')) : null;
  if (!j) return { ok: false, info: (r.stderr || r.stdout).trim().split('\n').pop() };
  const bad = j.samples.filter((s) => s.t !== hit && s.issues.length), h = j.samples.find((s) => s.t === hit);
  const fired = !!(h && h.issues.some((i) => /hidden by brokk/.test(i)));
  /* the caption test must fire too: the same story without its caption places has Vera's eyes under the caption at 9.5 s */
  const st = JSON.parse(readFileSync(src, 'utf8')); delete st.captions.place;
  const d2 = withCaps(story(join(tmp, 'check2'), st));
  node('render.mjs', [d2, '--aspect', '9x16', '--scale', '0.25', '--check', '--at', '9.5']);
  const j2 = existsSync(join(d2, 'out', 'check-9x16.json')) ? JSON.parse(readFileSync(join(d2, 'out', 'check-9x16.json'), 'utf8')) : null;
  const capFired = !!(j2 && j2.samples[0].issues.some((i) => /caption covers vera's eyes/.test(i)) && j2.captionPlace && j2.captionPlace.length);
  return { ok: j.samples.length === clean.length + 1 && !bad.length && j.samples.every((s) => s.subject) && fired && capFired,
    info: bad.length ? bad.map((s) => `${s.t}: ${s.issues[0]}`).join('; ') : `${clean.length} trouble spots clean; the meant hit at ${hit} s ${fired ? 'found' : 'NOT found'}; caption over the eyes ${capFired ? 'found without the caption places' : 'NOT found'}` };
});

await step('splice (frame-exact)', () => {
  const d = story(join(tmp, 'splice'), { slug: 'st', duration: 3, fps: 30 });
  ff(['-f', 'lavfi', '-i', 'color=c=blue:s=64x112:r=30:d=3', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', join(d, 'out', 'st-9x16.silent.mp4')]);
  ff(['-f', 'lavfi', '-i', 'color=c=red:s=64x112:r=30:d=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', join(d, 'out', 'st-9x16.range-30-60.mp4')]);
  const r = node('splice.mjs', [d, '--aspect', '9x16']);
  const f = join(d, 'out', 'st-9x16.silent.mp4');
  const px = (t) => { const o = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', f, '-frames:v', '1', '-vf', 'scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 20 }).stdout; return [...o]; };
  const a = px(0.5), b = px(1.5), c = px(2.5), n = frames(f);
  const ok = r.status === 0 && n === 90 && a[2] > 150 && b[0] > 150 && c[2] > 150 && !existsSync(join(d, 'out', 'st-9x16.range-30-60.mp4'));
  return { ok, info: ok ? '90 frames, the new shot sits at 1.0-2.0 s' : (r.stderr || r.stdout).trim().split('\n').pop() + ` (frames ${n})` };
});

await step('mix: voiceLevels evens lines', () => {
  /* three "voices" 12 dB apart, all plain lines: after leveling they must sit within 1.5 dB of each other in the mix */
  const d = story(join(tmp, 'levels'), { slug: 'lv', duration: 6, fps: 30, music: { mood: 'none' }, voiceLevels: true,
    lines: [{ id: 'a', t: 0.2, text: 'one' }, { id: 'b', t: 2.2, text: 'two' }, { id: 'c', t: 4.2, text: 'three' }] });
  mkdirSync(join(d, 'audio'), { recursive: true });
  ff(['-f', 'lavfi', '-i', "aevalsrc='sin(2*PI*300*t)*(0.4*between(t,0.2,1.6)+0.1*between(t,2.2,3.6)+0.2*between(t,4.2,5.6))':s=48000:d=6", join(d, 'audio', 'voice.wav')]);
  writeFileSync(join(d, 'audio', 'voice.json'), JSON.stringify({ provider: 'files', report: [{ id: 'a', start: 0.2, dur: 1.4 }, { id: 'b', start: 2.2, dur: 1.4 }, { id: 'c', start: 4.2, dur: 1.4 }] }));
  const r = node('mix.mjs', [d]);
  const L = (s0) => { const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(s0 + 0.1), '-t', '1.2', '-i', join(d, 'audio', 'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return parseFloat((e.slice(e.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]); };
  const lv = [L(0.2), L(2.2), L(4.2)], spread = Math.max(...lv) - Math.min(...lv);
  return { ok: r.status === 0 && spread < 1.5 && /voice levels:/.test(r.stdout), info: `before 12.0 dB apart, after ${spread.toFixed(1)} dB` };
});

await step('framesheet', () => {
  const v = join(tmp, 'sheet.mp4'); ff(['-f', 'lavfi', '-i', 'testsrc=s=320x568:r=30:d=6', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', v]);
  const r = node('framesheet.mjs', [v, '--every', '0.5', '--out', join(tmp, 'sheets')]);
  const made = existsSync(join(tmp, 'sheets')) ? readdirSync(join(tmp, 'sheets')) : [];
  return { ok: r.status === 0 && made.length === 1, info: `${made.length} sheet(s) for 12 frames` };
});

await step('deliver (loudness fix, phone copy)', () => {
  const d = story(join(tmp, 'deliver'), { slug: 'dl', duration: 6, fps: 30 });
  /* a quiet voice-like tone (-32 dBFS) with a gap: deliver must lift it to about -14.5 LUFS and keep the true peak under -1 dB */
  ff(['-f', 'lavfi', '-i', 'color=c=gray:s=1080x1920:r=30:d=6', '-f', 'lavfi', '-i', "aevalsrc='0.035*sin(2*PI*220*t)*(lt(t,2)+gt(t,4))':s=48000:d=6", '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', join(d, 'out', 'dl-9x16.mp4')]);
  const r = node('deliver.mjs', [d, '--aspect', '9x16', '--name', 'Test']);
  const out = r.stdout; const I = parseFloat((out.match(/out: (-?[\d.]+) LUFS/) || [])[1]), TP = parseFloat((out.match(/true peak (-?[\d.]+) dB (OK|CHECK)/g) || []).pop()?.match(/-?[\d.]+/)[0]);
  const phone = existsSync(join(d, 'out', 'deliver', 'Test_9x16_PHONE_720p.mp4'));
  const gap = /silent gaps[^\n]*2\.\d-4\.\d s/.test(out);
  return { ok: r.status === 0 && I >= -16 && I <= -13 && TP <= -1 && phone && gap, info: `${I} LUFS, true peak ${TP} dB, gap found: ${gap}, phone copy: ${phone}` };
});

if (!quick) await step('thumbnail', () => {
  const e = examples.includes('the-last-bean') ? 'the-last-bean' : examples[0];
  const d = story(join(tmp, 'thumb'), JSON.parse(readFileSync(join(root, 'examples', e, 'story.json'), 'utf8')));
  const s = JSON.parse(readFileSync(join(d, 'story.json'), 'utf8'));
  const r = node('thumbnail.mjs', [d, '--t', String(+(s.duration / 2).toFixed(1)), '--title', 'THE LAST ONE', '--sub', 'Episode 1', '--aspect', '16x9']);
  const f = join(d, 'out', 'thumb', `${s.slug || 'story'}-16x9.jpg`);
  const ok = r.status === 0 && existsSync(f) && statSync(f).size < 2e6 && existsSync(join(d, 'out', 'thumb', `${s.slug || 'story'}-16x9-feed.png`));
  return { ok, info: ok ? `${(statSync(f).size / 1000).toFixed(0)} kB` : (r.stderr || r.stdout).trim().split('\n').pop() };
});

rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
console.log(fails ? `\n${fails} step(s) failed.` : '\nAll self-test steps passed.');
process.exit(fails ? 1 : 0);
