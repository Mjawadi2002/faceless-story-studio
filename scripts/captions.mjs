#!/usr/bin/env node
// Caption tools on <story-dir>/captions.json (made by voice.mjs).
//   node scripts/captions.mjs <story-dir> --style pop|marker|karaoke|clean   change the on-screen style (re-render to see it)
//   node scripts/captions.mjs <story-dir> --srt                               also write captions.srt and captions.vtt (to upload as YouTube subtitles)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const dir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const f = join(dir, 'captions.json'), c = JSON.parse(readFileSync(f, 'utf8'));
const style = opt('style', null);
if (style) { if (!['pop', 'marker', 'karaoke', 'clean'].includes(style)) { console.error('styles: pop, marker, karaoke, clean'); process.exit(2); } c.style = style; writeFileSync(f, JSON.stringify(c, null, 1)); console.log('style = ' + style); }
if (args.includes('--srt')) {
  const MAX = 7, cues = []; let cur = [];
  c.words.forEach((w, i) => { cur.push(w); const nx = c.words[i + 1]; if (/[.!?؟…]$/.test(w.w) || cur.length >= MAX || !nx || nx.t0 - w.t1 > 0.45) { cues.push(cur); cur = []; } });
  const ts = (t, sep) => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`; };
  writeFileSync(join(dir, 'captions.srt'), cues.map((q, i) => `${i + 1}\n${ts(q[0].t0, ',')} --> ${ts(q[q.length - 1].t1 + 0.1, ',')}\n${q.map((w) => w.w).join(' ')}\n`).join('\n'));
  writeFileSync(join(dir, 'captions.vtt'), 'WEBVTT\n\n' + cues.map((q) => `${ts(q[0].t0, '.')} --> ${ts(q[q.length - 1].t1 + 0.1, '.')}\n${q.map((w) => w.w).join(' ')}\n`).join('\n'));
  console.log(`wrote captions.srt + captions.vtt (${cues.length} cues)`);
}
