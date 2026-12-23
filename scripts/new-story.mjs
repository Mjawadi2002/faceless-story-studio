#!/usr/bin/env node
// Scaffold a new story folder.   node scripts/new-story.mjs <slug> [--set coffee-shop] [--look cinematic] [--dir stories]
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const slug = args[0]; if (!slug || slug.startsWith('--')) { console.error('usage: new-story.mjs <slug> [--set coffee-shop] [--look cinematic] [--dir stories]'); process.exit(2); }
const out = resolve(opt('dir', 'stories'), slug); if (existsSync(join(out, 'story.json'))) { console.error('already exists: ' + out); process.exit(2); }
mkdirSync(out, { recursive: true });
const s = JSON.parse(readFileSync(join(root, 'templates', 'story.template.json'), 'utf8')); s.slug = slug; s.title = slug.replace(/-/g, ' '); s.set = opt('set', s.set);
if (opt('look', null)) { s.look = opt('look', null); if (s.look === 'cinematic') s.captions = Object.assign({}, s.captions, { style: 'quest' }); }
writeFileSync(join(out, 'story.json'), JSON.stringify(s, null, 2)); copyFileSync(join(root, 'templates', 'brief.md'), join(out, 'brief.md'));
console.log('created ' + out + '\nnext: fill brief.md, then edit story.json (see references/03-script-format.md)');
