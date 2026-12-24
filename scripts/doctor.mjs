#!/usr/bin/env node
// Checks that everything the pipeline needs is present. Never prints secrets.   node scripts/doctor.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statfsSync } from 'node:fs';
import { homedir, tmpdir, platform } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const row = (ok, name, info = '', fix = '') => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'}  ${name.padEnd(22)} ${info}${!ok && fix ? '\n        fix: ' + fix : ''}`); };
const run = (c, a) => { try { const r = spawnSync(c, a, { encoding: 'utf8', shell: false }); return r.status === 0 ? (r.stdout || r.stderr).split('\n')[0] : null; } catch { return null; } };
const node = parseInt(process.versions.node); row(node >= 22, 'Node >= 22', 'v' + process.versions.node, 'install Node 22+ (global WebSocket is required by render.mjs)');
const ffm = run('ffmpeg', ['-version']); row(!!ffm, 'ffmpeg', ffm?.slice(0, 40) || '', 'install ffmpeg and put it on PATH');
if (ffm) {
  const has = (kind, name) => { const r = spawnSync('ffmpeg', ['-hide_banner', `-${kind}`], { encoding: 'utf8' }); return r.status === 0 && new RegExp(`\\s${name}\\s`).test(r.stdout); };
  row(has('encoders', 'libx264'), 'ffmpeg libx264', '', 'install an ffmpeg build with libx264 (the gyan.dev or BtbN builds on Windows, the distro ffmpeg on Linux, brew ffmpeg on macOS)');
  row(has('filters', 'drawtext'), 'ffmpeg drawtext', '', 'install an ffmpeg build with freetype/drawtext (needed by storyboard, framesheet and thumbnail)');
}
const ffp = run('ffprobe', ['-version']); row(!!ffp, 'ffprobe', ffp?.slice(0, 40) || '', 'ships with ffmpeg');
let chrome = process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH) ? process.env.CHROME_PATH : null;
for (const b of [join(homedir(), '.cache/puppeteer/chrome'), join(homedir(), '.cache/hyperframes/chrome')]) if (!chrome && existsSync(b)) for (const v of readdirSync(b)) for (const p of ['chrome-win64/chrome.exe', 'chrome-linux64/chrome', 'chrome.exe']) if (!chrome && existsSync(join(b, v, p))) chrome = join(b, v, p);
for (const p of ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if (!chrome && existsSync(p)) chrome = p;
row(!!chrome, 'Chrome', chrome || '', 'npx puppeteer browsers install chrome   (or set CHROME_PATH)');
try { const s = statfsSync(tmpdir()); const gb = (s.bavail * s.bsize) / 1e9; row(gb > 1, 'free disk (temp)', gb.toFixed(1) + ' GB', 'free at least 1 GB: a render can stall or go blank on a full disk'); } catch { row(true, 'free disk (temp)', 'not checked'); }
let key = !!process.env.ELEVENLABS_API_KEY; for (const f of [join(root, '.env')]) if (!key && existsSync(f)) key = /^ELEVENLABS_API_KEY\s*=\s*\S+/m.test(readFileSync(f, 'utf8'));
console.log(`INFO  ElevenLabs key        ${key ? 'found (value not shown)' : 'not set: voice.mjs will use the local voice or takes you provide'}`);
if (platform() === 'win32') { const v = run('powershell', ['-NoProfile', '-Command', 'Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices().Count']); console.log(`INFO  local SAPI voices     ${v ?? 'unavailable'}`); }
const hf = run('npx', ['--no-install', 'hyperframes', '--version']); console.log(`INFO  HyperFrames CLI       ${hf || 'not installed (optional: only for the polish step)'}`);
for (const f of ['engine/world.html', 'engine/vendor/three.min.js', 'assets/fonts/bagel-fat-one-latin.woff2']) row(existsSync(join(root, f)), f);
console.log(bad ? `\n${bad} problem(s).` : '\nAll required checks passed.'); process.exit(bad ? 1 : 0);
