---
name: faceless-story-studio
description: Make faceless animated story videos for YouTube in both 9:16 (Shorts) and 16:9 from a story idea. A voxel 3D diorama world with scripted camera, ElevenLabs voice-over (free local draft voice as fallback), animated captions, synthesised music and sound effects, rendered by headless Chrome and ffmpeg with no paid service. Use when the user wants a faceless channel video, a narrated animated story, a story-time Short, or says "make a story video like the landing film".
---

# Faceless Story Studio

You turn a story idea into finished videos: `out/<slug>-9x16.mp4` (1080x1920) and `out/<slug>-16x9.mp4` (1920x1080), narrated, captioned, with music and sound effects, in a voxel-diorama look. Everything runs locally with Node, Chrome and ffmpeg. The only optional paid part is the ElevenLabs voice, and only when the user approves a final render.

**Skill folder:** the directory containing this file. All commands below are run from it (`cd` there first). Stories live in `stories/<slug>/`.

## Ground rules (read once)

1. **Do not invent.** Use only the anchors, shots, looks, props, sfx names and options listed in `references/03` and `references/05`. If a name is rejected the renderer prints the valid list; use that.
2. **Cost gate.** Never call ElevenLabs without (a) `--estimate` shown to the user and (b) their yes. Drafts use `--provider local` or `silent`. Never print, log or store the API key.
3. **Look before you render.** A still in both aspects (about 20 s, free) comes before any full render (3-4 min per aspect).
4. **One render at a time.** Do not start two renders.
5. **Be honest in the report.** Say what you ran and what you did not (for example "voice was the local draft voice", "captions timing is estimated").
6. No decorative emoji in on-screen text or captions; the engine draws icons itself.

## The workflow (follow in order, stop at the marked gates)

### 0. Check the machine
`node scripts/doctor.mjs`. Fix any FAIL using `references/00-stack-and-setup.md`.

### 1. Brief  (GATE: confirm with the user)
Ask or infer: premise, format (Short, long, or both), language, set, cast, voice, mood. Write `stories/<slug>/brief.md` from `templates/brief.md`. Read `references/02-story-craft.md` and propose a hook, a turn and an ending in 3 lines. Do not continue until the user agrees or says "just do it".

**A series** (several episodes with the same cast): write a series bible and a season outline first, then one story folder per episode. Follow the series rules in `references/02-story-craft.md` (characters talk, one human moment, a recurring object, end on a question, no stock phrases, one visual identity, real audio). Model: `examples/the-last-quest-s1e1/series/`.

### 2. Scaffold
`node scripts/new-story.mjs <slug> --set <set>` then edit `stories/<slug>/story.json`.
Sets: `coffee-shop`, `street`, `bedroom`, `forest`, `souk`, `office`, `realm` (fantasy) (anchors and shots in `references/05`).

### 3. Write the story
Fill `story.json` following `references/03-script-format.md`: cast, acts, props, emotes, camera, titles, lines, music, sfx. Tick `templates/script-checklist.md`. Keep lines under 12 words; change the picture every 3-4 s; one hero, one want. Dialogue: give each line `who` and set `speakers` + `captions.style: "tale"` so viewers see who talks. For a script longer than a few beats, generate `story.json` from a small `build-story.cjs` (see the s1e1 example) so timings stay editable.

### 4. Block-out stills  (free, about 20 s)
`node scripts/render.mjs stories/<slug> --aspect 9x16 --stills 1,6,12 --scale 0.5` and again with `--aspect 16x9`. Open the PNGs in `stories/<slug>/out/stills/`. Fix camera or staging until both aspects read well (hidden characters, empty sky, props not visible).

### 5. Draft voice and timing
`node scripts/voice.mjs stories/<slug> --provider local` (Windows) or `--provider silent`. Read the overflow report; shorten lines or move times until every line fits. Then `node scripts/mix.mjs stories/<slug>`.

### 6. Draft render (optional but recommended for long stories)
`node scripts/render.mjs stories/<slug> --aspect 9x16 --scale 0.5` then `node scripts/assemble.mjs stories/<slug> --aspect 9x16`. (`assemble` reports a size mismatch for a scaled draft; that is expected.)

### 7. Final voice  (GATE: cost)
If the user wants the ElevenLabs voice: `node scripts/voice.mjs stories/<slug> --estimate`, show the character count, get a yes, then `node scripts/voice.mjs stories/<slug> --provider eleven`. Listen/check `audio/voice.json` for overflow. Details and the `files` route (takes made with the ElevenLabs connector): `references/06-voice-and-music.md`. Re-run `mix.mjs`.

### 8. Final render and assembly
```
node scripts/captions.mjs stories/<slug> --srt
node scripts/render.mjs   stories/<slug> --aspect both
node scripts/assemble.mjs stories/<slug>
```
`assemble` must print OK for both files. Extract and look at 3 frames from each final (`ffmpeg -ss 5 -i file.mp4 -frames:v 1 f.png`). Run the QA list in `references/08-render-and-export.md`.

### 9. Optional polish and publish
Extra title/end-screen graphics: HyperFrames (see `references/08`, last section, and the installed `hyperframes` skill). Publishing: `references/09-youtube-publishing.md` and `templates/youtube-metadata.md`. Thumbnail: `templates/thumbnail-spec.md`.

## Routing to other skills (use them, do not duplicate them)

| Need | Skill |
|---|---|
| Extra HyperFrames graphics, transitions, end cards | `hyperframes`, `hyperframes-animation`, `hyperframes-creative`, `hyperframes-cli` |
| A different kind of faceless video (typography/diagram explainer, no 3D world) | `faceless-explainer` |
| Captions on real footage | `embedded-captions` |
| Music, sfx, voiceover helpers, stock media | `media-use`, `music-to-video` |
| Hook/caption writing for Reels and Shorts text | `ig-reel`, `ig-caption`, `ig-human` |
| Visual taste, palettes, type | `taste-skill`, `ui-ux-pro-max`, `design-dna` |
| Motion and camera feel | `motion-design`, `game-feel`, `camera-systems`, `gsap-core`, `gsap-timeline` |
| Sound design principles | `audio-design` |
| three.js lighting/materials if you extend the engine | `threejs-scene-setup`, `threejs-materials-lighting` |
| Existing Remotion code to convert | `remotion-to-hyperframes` (Remotion itself is not part of this stack) |

Only use a skill that is installed; if it is not in your skill list, skip it.

## Extending

New look, prop or set: `references/04-world-engine.md`. Tell the user which files you changed.

## Honest limits

- Narration plays over faceless characters: there is **no lip sync**.
- The local draft voice is robotic; caption timing under it is estimated.
- Derja/Arabic voice quality from ElevenLabs is an approximation: have a native speaker check it.
- Nothing here guarantees views. The craft rules in `references/01-02` are heuristics.
- The live ElevenLabs call and the HyperFrames polish step are documented but were not executed when this skill was built (`references/sources.md`).
