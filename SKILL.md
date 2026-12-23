---
name: faceless-story-studio
description: Make faceless animated story videos for YouTube in both 9:16 (Shorts) and 16:9 from a story idea. A voxel 3D diorama world (or a blocky pixel-textured cinematic look with PBR, soft shadows and action effects) with scripted camera, ElevenLabs voice-over (free local draft voice as fallback), animated captions, synthesised music and sound effects, rendered by headless Chrome and ffmpeg with no paid service. Use when the user wants a faceless channel video, a narrated animated story, a story-time Short, or says "make a story video like the landing film".
---

# Faceless Story Studio

You turn a story idea into finished videos: `out/<slug>-9x16.mp4` (1080x1920) and `out/<slug>-16x9.mp4` (1920x1080), narrated, captioned, with music and sound effects, in a voxel-diorama look, or in the optional pixel-voxel cinematic look (`references/11-pixel-look.md`). Everything runs locally with Node, Chrome and ffmpeg. The only optional paid part is the ElevenLabs voice, and only when the user approves a final render.

**Skill folder:** the directory containing this file. All commands below are run from it (`cd` there first). Stories live in `stories/<slug>/`.

## Ground rules (read once)

1. **Do not invent.** Use only the anchors, shots, looks, props, sfx names and options listed in `references/03`, `references/05` and `references/11`. If a name is rejected the renderer prints the valid list; use that.
2. **Cost gate.** Never call ElevenLabs without (a) `--estimate` shown to the user and (b) their yes. Drafts use `--provider local` or `silent`. Never print, log or store the API key.
3. **Look before you render.** A still in both aspects (about 20 s, free) comes before any full render (3-4 min per aspect; hours for the pixel-voxel look). After a full render, check frames every 0.5 s around each cut and every action beat, not only one per shot: an actor walking through the camera is easy to miss. Fix single shots with `--range` (`references/08`).
4. **One render at a time.** Do not start two renders.
5. **Be honest in the report.** Say what you ran and what you did not (for example "voice was the local draft voice", "captions timing is estimated").
6. No decorative emoji in on-screen text or captions; the engine draws icons itself.

## The workflow (follow in order, stop at the marked gates)

### 0. Check the machine
`node scripts/doctor.mjs`. Fix any FAIL using `references/00-stack-and-setup.md`.

### 1. Interview  (GATE: the user confirms the read-back)
Do not write a script from a one-line idea. Interview the user in rounds with `templates/interview.md`: the idea, the characters, the world and look, the beats, production. 3 to 5 questions per round, concrete options with your recommendation first (use a multiple-choice question tool if your client has one), and build on what they already said. Ask for references (screenshots, channels, films) and describe back what you see in them.

After each round send the read-back block from the template ("HERE IS WHAT I UNDERSTOOD"). Keep asking until every line is filled or marked `(assumed)` and the user says it is right. If they say "just do it", decide the gaps yourself, mark them `(assumed)` and show them.

Then write `stories/<slug>/brief.md` (`templates/brief.md`). Read `references/02-story-craft.md` and propose a hook, a turn and an ending in 3 lines.

**A series** (several episodes with the same cast): write the series bible and season outline from `templates/series-bible.md` and a `LORE.md` for canon, and get a yes on them before any episode. Follow the series rules in `references/02-story-craft.md`. Models: `examples/the-last-quest-s1e1/series/`, `examples/the-fifth-seat-s1e2/`.

### 1b. Look preview  (GATE: the user approves the look)
Before any episode, show the user what their world will look like, as stills only (each about 20 s, free):
- the cast together and each main character from front, side and back (sets `showcase` or `stage`, marks `a1..a5`),
- each main place from two or three angles, the villain alone and next to the hero it mirrors,
- for the cinematic look, a close-up of a face in the scene's light.
Make a `story.json` per sheet with `duration` 1 and the cast on the marks, render with `--stills 0.5 --nocaps`, and tile them (`scripts/storyboard.mjs <story> --times 0.5` or any image tool). Ask what to change; change it and show again. Note every approved design decision in the bible.

### 2. Scaffold
`node scripts/new-story.mjs <slug> --set <set>` then edit `stories/<slug>/story.json`.
Sets: `coffee-shop`, `street`, `bedroom`, `forest`, `souk`, `office`, `realm` (fantasy), and the blocky sets `spire`, `throne`, `showcase`, `stage` (anchors and shots in `references/05`).

**Pixel-voxel cinematic look:** `node scripts/new-story.mjs <slug> --set spire --look cinematic`, then follow `references/11-pixel-look.md` (pixel looks with `px: true`, animals, `fx`, `light` windows, `quest` captions). Model: `examples/the-fifth-seat-s1e2/` (a `build-story.cjs` generator, captions and the script). Rules from it: only light sources may glow; faces turned into the sun need a `light` window; keep the camera at least 1 m from any object.

### 3. Write the story
Fill `story.json` following `references/03-script-format.md`: cast, acts, props, emotes, camera, titles, lines, music, sfx. Tick `templates/script-checklist.md`. Keep lines under 12 words; change the picture every 3-4 s; one hero, one want. Dialogue: give each line `who` and set `speakers` + `captions.style: "tale"` so viewers see who talks. For a script longer than a few beats, generate `story.json` from a small `build-story.cjs` (see the s1e1 example) so timings stay editable.

### 4. Shot plan and storyboard  (GATE: the user approves the storyboard)
Write the shot plan from `templates/shotlist.md`: per shot the time, camera move, what every character physically does (walks, turns, draws a weapon, sits), the line and the sound. Characters should move while they talk; a static two-shot for longer than about 3 s reads as a slideshow.

Then `node scripts/storyboard.mjs stories/<slug>` (one still per shot, cuts found from the camera keys) and the same with `--aspect 16x9` if you deliver both. Look at every frame yourself first: a character hidden behind another or behind the camera, a face washed out, an empty sky, a camera inside an object. Fix, re-run, then send the sheet and the plan to the user. **Do not start a full render until they approve it.** Every later episode goes through this gate again.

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
`assemble` must print OK for both files. Send the user a small phone copy first (720x1280, `ffmpeg -i in.mp4 -vf scale=720:-2 -crf 26 out.mp4`) so they can watch it anywhere, and say what you did and did not check (you cannot hear the audio: say so). Extract and look at 3 frames from each final (`ffmpeg -ss 5 -i file.mp4 -frames:v 1 f.png`). Run the QA list in `references/08-render-and-export.md`.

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

- There is **no lip sync**: flat-look characters are faceless, pixel-look mouths open and close while a line plays.
- The local draft voice is robotic; caption timing under it is estimated.
- Derja/Arabic voice quality from ElevenLabs is an approximation: have a native speaker check it.
- Nothing here guarantees views. The craft rules in `references/01-02` are heuristics.
- The live ElevenLabs call and the HyperFrames polish step are documented but were not executed when this skill was built (`references/sources.md`).
