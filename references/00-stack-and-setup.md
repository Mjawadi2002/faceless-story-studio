# 00 · Stack and setup

## What the pipeline is made of

| Job | Tool | Cost |
|---|---|---|
| Picture (voxel 3D diorama, camera, characters, captions overlay) | `engine/world.html` = three.js r128 (vendored) rendered by headless Chrome | free |
| Frame capture + encode | `scripts/render.mjs` (Chrome DevTools protocol, frames piped into ffmpeg, H.264) | free |
| Voice-over | `scripts/voice.mjs`: ElevenLabs (final) · Windows SAPI (free draft) · your own takes · silent | ElevenLabs credits only on a real call |
| Music + sound effects | `scripts/sfx.mjs` (synthesised in Node, no samples) or your own music file | free |
| Mix | `scripts/mix.mjs` (ffmpeg: sidechain duck, loudnorm to -14 LUFS, true peak -1.5 dB) | free |
| Final file | `scripts/assemble.mjs` (mux + ffprobe check) | free |
| Optional polish | HyperFrames (HTML video framework) for extra title cards, transitions, end screens | free (CLI) |

Nothing here needs Python. (On the machine this was built on, Python audio libraries hung, so everything is Node + ffmpeg.)

## Requirements

- **Node 22 or newer** (the renderer uses the global `WebSocket` and `fetch`).
- **ffmpeg and ffprobe** on PATH.
- **Chrome or Chromium.** The renderer looks, in order, at `CHROME_PATH`, `~/.cache/puppeteer/chrome/*`, `~/.cache/hyperframes/chrome/*`, then the usual install folders. To get one: `npx puppeteer browsers install chrome`.
- **About 1 GB of free disk** before a render. A 25 s story at 1080p makes ~15 MB per aspect, but Chrome and ffmpeg need scratch space, and a full disk shows up as blank frames.
- Windows only, for the free draft voice: PowerShell + the built-in SAPI voices (`Add-Type -AssemblyName System.Speech`). On macOS/Linux use ElevenLabs, your own takes, or `silent`.

Check everything with one command:

```
node scripts/doctor.mjs
```

It prints OK/FAIL per requirement and whether an ElevenLabs key exists (never the key itself).

## ElevenLabs key (never commit it)

Two ways, pick one:

1. **Environment variable:** `ELEVENLABS_API_KEY=...` in your shell.
2. **A `.env` file** in the skill folder containing `ELEVENLABS_API_KEY=...` (the folder's `.gitignore` already excludes `.env`).

No key? Three free paths still work: `--provider local` (Windows SAPI), `--provider silent`, or `--provider files` with takes you generated elsewhere (for example with the ElevenLabs connector inside Claude, saved as `audio/raw/<line id>.mp3`).

Always run `node scripts/voice.mjs <story> --estimate` first: it prints the character count that would be sent and sends nothing.

## HyperFrames (optional polish)

The skill works without it. If you want it, the CLI is `npx hyperframes` (checked here at version 0.9.25). The installed `hyperframes*` skills hold the composition rules; the commands this skill relies on are the ones those skills document: `npx hyperframes lint`, `check --json`, `snapshot`, `preview`, `render --quality draft|looks|delivery --output out.mp4`. See [SKILL.md](../SKILL.md) step 9 for how to use it with a finished story video.

## Install the skill

- Windows: `powershell -ExecutionPolicy Bypass -File install.ps1`
- macOS/Linux: `sh install.sh`

Both copy this folder to `~/.claude/skills/faceless-story-studio`. For one project only, copy the folder into that project's `.claude/skills/`.

## Folder map

```
SKILL.md          what Claude reads first
engine/           the voxel world (world.html, lib/, sets/, vendor/)
scripts/          render, voice, captions, mix, sfx, assemble, doctor, new-story
templates/        story.template.json + planning sheets
assets/           fonts (see LICENSES.md), palettes, caption presets
examples/         the-last-bean (finished, both aspects)
stories/          YOUR stories (created by new-story.mjs, git-ignored)
```
