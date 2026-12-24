#!/usr/bin/env node
// Renders a story to a silent MP4 (picture + captions overlay) by driving engine/world.html in headless Chrome.
// No npm dependencies: Node 22+ (global WebSocket + fetch), Chrome, ffmpeg on PATH.  Pattern from Tawelti marketing/hero-film/render.mjs.
//
//   node scripts/render.mjs <story-dir> [--aspect 9x16|16x9|both] [--stills 1,5,12] [--scale 0.5] [--nocaps] [--out <dir>] [--range f0:f1] [--check 0.5 [--at t1,t2]]
//
// <story-dir> contains story.json (and, once voice.mjs ran, captions.json). Output: <story-dir>/out/<slug>-<aspect>.silent.mp4
// Sizes: 9x16 = 1080x1920, 16x9 = 1920x1080 (times --scale). One render at a time (lock file).
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, unlinkSync, statSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir, platform } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const storyDir = resolve(args.find((a) => !a.startsWith('--') && args.indexOf(a) === 0) || '.');
if (!existsSync(join(storyDir, 'story.json'))) { console.error('No story.json in ' + storyDir); process.exit(2); }
const story = JSON.parse(readFileSync(join(storyDir, 'story.json'), 'utf8'));
const slug = story.slug || 'story';
const outDir = resolve(opt('out', join(storyDir, 'out')));
const scale = parseFloat(opt('scale', '1'));
const aspects = opt('aspect', 'both') === 'both' ? ['9x16', '16x9'] : [opt('aspect', 'both')];
const stillsArg = opt('stills', null);
/* --check [step]: no video. Pose the story every <step> seconds and report shots where the subject is hidden, something fills the
   foreground, or the camera is inside an actor. Writes out/check-<aspect>.json and a still of each problem to out/check/. */
const checkStep = flag('check') ? (Number(opt('check', '0.5')) > 0 ? Number(opt('check', '0.5')) : 0.5) : 0;
const SIZE = { '9x16': [1080, 1920], '16x9': [1920, 1080] };

// ---- find Chrome
function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const cands = [];
  for (const base of [join(homedir(), '.cache/puppeteer/chrome'), join(homedir(), '.cache/hyperframes/chrome')]) {
    if (!existsSync(base)) continue;
    for (const v of readdirSync(base)) for (const p of ['chrome-win64/chrome.exe', 'chrome-linux64/chrome', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome.exe']) cands.push(join(base, v, p));
  }
  cands.push('C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return cands.find((p) => existsSync(p));
}
const CHROME = findChrome();
if (!CHROME) { console.error('Chrome not found. Set CHROME_PATH (see references/00-stack-and-setup.md).'); process.exit(2); }
const fr = spawnSync('ffmpeg', ['-version']); if (fr.status !== 0) { console.error('ffmpeg not found on PATH'); process.exit(2); }

// ---- one render at a time
const lock = join(tmpdir(), 'faceless-story-studio.lock');
if (existsSync(lock) && Date.now() - statSync(lock).mtimeMs < 3 * 3600e3) { console.error('Another render holds ' + lock + ' (delete it if that render is dead).'); process.exit(3); }
writeFileSync(lock, String(process.pid));
const unlock = () => { try { unlinkSync(lock); } catch {} };

// ---- static server: /s/* = story dir, everything else = skill root
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const base = p.startsWith('/s/') ? storyDir : root, rel = p.startsWith('/s/') ? p.slice(3) : p;
    const f = resolve(base, '.' + (rel.startsWith('/') ? rel : '/' + rel));
    if (!f.startsWith(base)) { res.writeHead(403).end(); return; }
    const body = await readFile(f);
    res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

let chrome, browser, profile, killed = false;
async function cleanup(code = 0) {
  if (killed) return; killed = true;
  try { browser?.close(); } catch {}
  try { chrome?.kill(); } catch {}
  server.close(); unlock();
  await new Promise((r) => setTimeout(r, 600)); /* Windows keeps the profile locked briefly after kill */
  if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }).catch(() => {});
  process.exit(code);
}
process.on('uncaughtException', (e) => { console.error(e); cleanup(1); });
process.on('SIGINT', () => cleanup(130)); process.on('SIGTERM', () => cleanup(143));

async function openPage(W, H, captions) {
  profile = mkdtempSync(join(tmpdir(), 'fss-'));
  chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${W},${H}`,
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--disable-background-timer-throttling', '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => {
    let buf = '';
    chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/ws:\/\/[^\s]+/); if (m) ok(m[0]); });
    chrome.on('exit', () => no(new Error('Chrome exited early:\n' + buf)));
    setTimeout(() => no(new Error('Chrome did not start:\n' + buf)), 30000);
  });
  browser = new WebSocket(wsUrl); await new Promise((ok) => (browser.onopen = ok));
  let id = 0; const pending = new Map();
  browser.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const [ok, no] = pending.get(d.id); pending.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; pending.set(i, [ok, no]); browser.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cdp = (m, p) => send(m, p, sessionId);
  await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.enable'); await cdp('Runtime.enable');
  const evalJs = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval failed'); return r.result.value; };
  const capq = captions && existsSync(join(storyDir, 'captions.json')) ? '&captions=/s/captions.json' : '&nocaps=1';
  await cdp('Page.navigate', { url: `${base}/engine/world.html?story=/s/story.json&film=1${capq}` });
  for (let i = 0; i < 480; i++) {
    if (await evalJs('!!window.__storyReady')) break;
    const err = await evalJs('window.__storyError||null'); if (err) throw new Error('world page error: ' + err);
    await new Promise((r) => setTimeout(r, 250)); if (i === 479) throw new Error('world page never became ready');
  }
  const shot = async (t, format = 'jpeg', quality = 92) => {
    await evalJs(`window.__story.seek(${t})`);
    const r = await cdp('Page.captureScreenshot', { format, quality: format === 'jpeg' ? quality : undefined, captureBeyondViewport: false });
    return Buffer.from(r.data, 'base64');
  };
  return { evalJs, shot };
}
const closePage = async () => { try { browser.close(); } catch {} try { chrome.kill(); } catch {} await new Promise((r) => setTimeout(r, 600)); if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }).catch(() => {}); };

try {
  await mkdir(outDir, { recursive: true });
  for (const asp of aspects) {
    const [bw, bh] = SIZE[asp]; const W = Math.round(bw * scale / 2) * 2, H = Math.round(bh * scale / 2) * 2;
    const page = await openPage(W, H, !flag('nocaps'));
    const { duration, fps } = await page.evalJs('({duration:window.__story.duration,fps:window.__story.fps})');
    console.log(`[${asp}] ${W}x${H}, ${duration}s @ ${fps}fps`);
    if (checkStep) {
      const rows = [];
      const at = opt('at', null) ? opt('at', null).split(',').map(Number) : null; /* --at 9,17.3: check only these times */
      for (let t = 0, n = 0; at ? n < at.length : t <= duration + 1e-6; t += checkStep, n++) {
        const tt = at ? at[n] : Math.min(+t.toFixed(3), duration - 1 / fps);
        rows.push(await page.evalJs(`(()=>{window.__story.seek(${tt},true);return ShotCheck.measure(${tt});})()`));
      }
      const bad = rows.filter((r) => r.issues.length);
      /* group neighbouring bad samples into one problem range */
      const groups = [];
      for (const r of bad) { const g = groups[groups.length - 1]; if (g && r.t - g.t1 <= checkStep + 1e-6) { g.t1 = r.t; g.rows.push(r); } else groups.push({ t0: r.t, t1: r.t, rows: [r] }); }
      const dir = join(outDir, 'check'); await rm(dir, { recursive: true, force: true }); if (groups.length) await mkdir(dir, { recursive: true });
      console.log(`[${asp}] shot check every ${checkStep}s: ${rows.length} samples, ${bad.length} with problems, ${groups.length} problem range(s)`);
      for (const g of groups) {
        const worst = g.rows.reduce((a, b) => (b.issues.length > a.issues.length || (b.hidden || 0) > (a.hidden || 0) ? b : a));
        const f = join(dir, `${slug}-${asp}-t${String(worst.t).replace('.', '_')}.png`);
        await writeFile(f, await page.shot(worst.t, 'png'));
        console.log(`  ${g.t0.toFixed(1)}-${g.t1.toFixed(1)}s  ${[...new Set(g.rows.flatMap((r) => r.issues))].slice(0, 4).join(' | ')}`);
        console.log(`      look: ${f}`);
      }
      /* captions over eyes: for each phrase with a hit, look at its whole span every 0.1 s and find the nearest height that keeps it
         off the eyes in every frame of the phrase (the box inside 14-80 % of the height, clear of the platform's own buttons and title) */
      const place = [], info = [];
      const hitP = [...new Set(rows.filter((r) => r.cap && r.issues.some((i) => i.startsWith('the caption covers'))).map((r) => r.cap.p0))].sort((a, b) => a - b);
      for (const p0 of hitP) {
        const c0 = rows.find((r) => r.cap && r.cap.p0 === p0).cap, span = [];
        for (let t = Math.max(0, p0); t <= c0.p1 + 0.3 + 1e-6; t += 0.1) span.push(await page.evalJs(`(()=>{window.__story.seek(${t.toFixed(3)},true);return ShotCheck.measure(${t.toFixed(3)});})()`));
        const mine = span.filter((r) => r.cap && r.cap.p0 === p0);
        info.push({ p0, p1: c0.p1, y: c0.y, text: c0.text, eyes: mine.filter((r) => r.eyes).map((r) => r.eyes), h: Math.max(c0.bot - c0.top, ...mine.map((r) => r.cap.bot - r.cap.top)) });
      }
      /* the whole box stays inside 14-80 % (the platform's title, buttons and progress bar sit outside it); few fixed slots so captions
         do not hop around: the usual height, then low, then high, then the nearest that works. Phrases less than 1 s apart (one sentence
         split in two) share one slot when one slot clears them all. */
      const clearFor = (q, y) => y - q.h / 2 >= 14 && y + q.h / 2 <= 80 && q.eyes.every(([e0, e1]) => y + q.h / 2 < e0 - 1.5 || y - q.h / 2 > e1 + 1.5);
      const slots = (qs) => { const h = Math.max(...qs.map((q) => q.h)); return [qs[0].y, Math.floor(80 - h / 2), Math.ceil(Math.max(14 + h / 2, 30))]; };
      const runs = []; for (const q of info) { const r = runs[runs.length - 1]; if (r && q.p0 - r[r.length - 1].p1 < 1.0) r.push(q); else runs.push([q]); }
      for (const run of runs) {
        const shared = slots(run).find((y) => run.every((q) => clearFor(q, y)));
        for (const q of run) {
          let best = shared ?? slots([q]).find((y) => clearFor(q, y)) ?? null;
          for (let d = 1; d <= 60 && best == null; d++) for (const y of [q.y + d, q.y - d]) if (best == null && clearFor(q, y)) best = y;
          place.push({ t0: +(q.p0 - 0.05).toFixed(2), t1: +(q.p0 + 0.05).toFixed(2), [asp === '9x16' ? 'yp' : 'yl']: best, text: q.text });
        }
      }
      if (place.length) {
        console.log(`[${asp}] captions over eyes in ${place.length} phrase(s). Move just those phrases: add to story.json "captions": { "place": [ ... ] }`);
        for (const q of place) console.log(`  ${JSON.stringify({ t0: q.t0, t1: q.t1, ...(q.yp !== undefined ? { yp: q.yp } : { yl: q.yl }) })}   "${q.text}"${(q.yp ?? q.yl) == null ? '  NO HEIGHT CLEARS THE EYES: shorten the phrase or change the shot' : ''}`);
      }
      await writeFile(join(outDir, `check-${asp}.json`), JSON.stringify({ step: checkStep, samples: rows, captionPlace: place, problems: groups.map((g) => ({ t0: g.t0, t1: g.t1, issues: [...new Set(g.rows.flatMap((r) => r.issues))] })) }, null, 1));
      if (!groups.length) console.log(`[${asp}] OK: no blocked shots found (still watch the frames: this check sees geometry, not taste)`);
      await closePage(); continue;
    }
    if (stillsArg) {
      const dir = join(outDir, 'stills'); await mkdir(dir, { recursive: true });
      for (const s of stillsArg.split(',')) { const t = Number(s); const f = join(dir, `${slug}-${asp}-t${String(t).replace('.', '_')}.png`); await writeFile(f, await page.shot(t, 'png')); console.log('still', f); }
      await closePage(); continue;
    }
    const rng = opt('range', null) ? opt('range', null).split(':').map(Number) : null; /* frame range f0:f1 (end exclusive), for re-rendering one shot to splice */
    const out = rng ? join(outDir, `${slug}-${asp}.range-${rng[0]}-${rng[1]}.mp4`) : join(outDir, `${slug}-${asp}.silent.mp4`);
    const enc = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-profile:v', 'high', '-r', String(fps), '-movflags', '+faststart', '-an', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(duration * fps), t0 = Date.now(); let tiny = 0;
    for (let f = rng ? rng[0] : 0; f < (rng ? Math.min(rng[1], total) : total); f++) {
      const buf = await page.shot(f / fps);
      tiny = buf.length < (W * H) / 60 ? tiny + 1 : 0; /* a fade from/to black is normal; a whole second of empty frames means GL was lost or the disk is full */
      if (tiny > fps) { console.error(`frames ${f - tiny + 1}..${f} are blank (${buf.length} bytes): GL lost or disk full?`); enc.stdin.destroy(); await cleanup(1); }
      if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
      if (f % 60 === 0) console.log(`[${asp}] frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    enc.stdin.end(); await new Promise((ok) => enc.on('close', ok));
    console.log(`[${asp}] wrote ${out}`);
    await closePage();
  }
  await cleanup(0);
} catch (e) { console.error(e.message); await cleanup(1); }
