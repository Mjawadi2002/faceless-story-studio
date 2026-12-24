# Faceless Story Studio

A [Claude Code](https://claude.com/claude-code) skill that turns a story idea into a narrated, captioned, animated video for a faceless YouTube channel. One script file renders **both 9:16 (Shorts) and 16:9 (long form)**.

The look is a small voxel 3D diorama with a scripted camera and sticker-style captions. Everything runs on your own computer with Node, Chrome and ffmpeg. The only optional paid part is the ElevenLabs voice, and nothing is sent to ElevenLabs unless you run it.

<p align="center">
  <img src="docs/ep01-9x16.gif" alt="9:16 clip of The Last Quest episode 1: the gate reveal" height="420">
  &nbsp;&nbsp;
  <img src="docs/ep01-16x9.gif" alt="16:9 clip of The Last Quest episode 1: the gate reveal" height="236">
</p>
<p align="center"><sub><b>The Last Quest, Episode 1 "The Fifth Bedroll"</b> (<a href="examples/the-last-quest-s1e1"><code>examples/the-last-quest-s1e1</code></a>): a 60 s episode with a narrator and five character voices from ElevenLabs, speaker-coloured storybook captions, a night camp, a sepia flashback and a reveal at the gate. GIFs are silent; <b>watch the MP4s with sound in the <a href="../../releases/tag/v0.3.0">v0.3.0 release</a></b>.</sub></p>

<p align="center"><img src="docs/ep01-frames.jpg" alt="Ten frames from episode 1, from the night camp to the title card" width="100%"></p>

The same repo also ships a series bible and an eight-episode season outline for it, as a model for running a channel as a series rather than one-off videos.

<p align="center">
  <img src="docs/preview-9x16.gif" alt="9:16 preview of the example story" height="420">
  &nbsp;&nbsp;
  <img src="docs/preview-16x9.gif" alt="16:9 preview of the example story" height="236">
</p>
<p align="center"><sub>First 14 seconds of <code>examples/the-last-bean</code>, rendered by this repo (local draft voice, so the GIFs are silent). Full MP4s: see the <a href="../../releases">Releases</a>.</sub></p>

<p align="center">
  <img src="docs/quest-9x16.gif" alt="9:16 preview of the fantasy example" height="420">
  &nbsp;&nbsp;
  <img src="docs/quest-16x9.gif" alt="16:9 preview of the fantasy example" height="236">
</p>
<p align="center"><sub><code>examples/the-last-quest</code>: a 20 s fantasy intro in the <code>realm</code> set with an ElevenLabs narrator, music and sound effects. GIFs are silent; the MP4s with sound are in the <a href="../../releases">Releases</a>.</sub></p>

### New: the pixel-voxel cinematic look

<p align="center"><img src="docs/fifth-seat-9x16.gif" alt="9:16 clip of The Fifth Seat episode 2: a soldier claws out of the ground" height="420"></p>
<p align="center"><img src="docs/fifth-seat-frames.jpg" alt="Eight frames from The Fifth Seat episode 2, from the bell on the road to the King in the doorway" width="100%"></p>
<p align="center"><sub><b>The Fifth Seat, Episode 2 "Black Bells"</b> (<a href="examples/the-fifth-seat-s1e2"><code>examples/the-fifth-seat-s1e2</code></a>): a blocky world built from pixel-textured blocks, characters with pixel skins and faces, soft shadows, ambient occlusion, a fight with arrows and shockwaves, and adventure captions. GIF is silent.</sub></p>

Turn it on with `"look": "cinematic"` in `story.json` (details in [`references/11-pixel-look.md`](references/11-pixel-look.md)). Older stories keep the original flat look. Every texture is drawn in code: the blocky style is a genre look, nothing is taken from any game.

## What you get

- **A voxel world engine** with seven sets (below), 22 character looks (including a witch, elf, knight, dwarf, healer and a Devil King), 22 hand props and 8 emote icons. Fully deterministic: the same script always draws the same frame.
- **Voice-over** from ElevenLabs (with exact word timings for the captions), a free Windows draft voice, your own recorded takes, or silence while you block the story out.
- **Dialogue with a cast of voices**: each line names its speaker; the `tale` caption style shows the speaker's name in their colour (narrator in italics).
- **Scene tools**: per-scene skies, colour grades for flashbacks, campfire flares, props that characters carry.
- **Six caption styles** (`marker`, `pop`, `karaoke`, `clean`, `tale`, `quest`) burned into the picture, right-to-left text supported, plus `.srt`/`.vtt` files for YouTube.
- **Music and sound effects** synthesised in Node (no samples, nothing to license) for quick drafts, or your own / ElevenLabs-generated music and effect files for cinematic pieces; ducked under the voice and normalised to -14 LUFS.
- **The pixel-voxel cinematic look** (optional): four blocky sets (`spire`, `throne`, `showcase`, `stage`), pixel-skinned characters with faces and mouths that move while they talk, six animals, PBR materials, soft shadows, ambient occlusion, bloom on light sources, action effects (arrows, bolts, shockwaves, smoke), shot-by-shot light, slow-motion ramps and a frame-range re-render to fix one shot.
- **A shot check that sees blocked shots for you**: `render.mjs --check 0.5` poses the story every half second and finds an actor walking through the lens, a post or a hat filling the frame, a speaker hidden behind someone, a camera inside a character. It reports the time range and who blocks whom, and saves a still of each problem. It caught every blocked shot of *The Fifth Seat* episode 2 that was first found by eye.
- **Fix one shot, not the episode**: `render.mjs --range` + `splice.mjs` re-render a single shot and put it back frame-exact; `framesheet.mjs` makes time-stamped contact sheets every 0.5 s for the eye check.
- **A checked delivery**: `assemble.mjs` verifies size, codec, pixel format and duration with ffprobe; `deliver.mjs` measures loudness, true peak, clipping and silent gaps, fixes loudness only when needed, and makes a small phone copy; `thumbnail.mjs` builds a YouTube thumbnail and a Shorts/Reels cover with a feed-size preview.
- **A self test**: `node scripts/selftest.mjs` proves a fresh copy works end to end on your machine (no API key needed).
- **A guided workflow** in `SKILL.md` that Claude follows step by step, with approval gates: a story interview that keeps asking until Claude can read your story back to you, a look preview, a storyboard sheet before any full render, and any ElevenLabs spend, plus 12 reference guides.

![The seven sets](docs/sets.png)

## Install

Needs **Node 22+**, **ffmpeg** (with ffprobe) and **Chrome or Chromium**. About 1 GB of free disk for renders.

```bash
git clone https://github.com/Mjawadi2002/faceless-story-studio.git
cd faceless-story-studio
node scripts/doctor.mjs        # tells you exactly what is missing
node scripts/selftest.mjs      # optional, 3-6 min: renders, checks and deletes a few test files
```

To make it a Claude Code skill, either copy the folder into `~/.claude/skills/faceless-story-studio` (or a project's `.claude/skills/`), or run the installer:

```bash
# Windows
powershell -ExecutionPolicy Bypass -File install.ps1
# macOS / Linux
sh install.sh
```

## Make a video

With Claude Code, in any project:

> Use the faceless-story-studio skill. Make a 40-second story about a barista who hides the last bean of a rare coffee for a regular customer. 9:16 and 16:9, draft voice first.

Or by hand:

```bash
node scripts/new-story.mjs my-story --set coffee-shop
# edit stories/my-story/story.json   (format: references/03-script-format.md)

node scripts/render.mjs   stories/my-story --aspect 9x16 --stills 1,8,15 --scale 0.5   # free preview frames
node scripts/voice.mjs    stories/my-story --provider local                              # draft voice (Windows)
node scripts/mix.mjs      stories/my-story
node scripts/render.mjs   stories/my-story --aspect 9x16 --scale 0.5 --check 0.5       # blocked shots? fix before the full render
node scripts/render.mjs   stories/my-story --aspect both
node scripts/framesheet.mjs stories/my-story/out/my-story-9x16.silent.mp4               # look at a frame every 0.5 s
node scripts/assemble.mjs stories/my-story                                               # out/my-story-9x16.mp4 + -16x9.mp4
node scripts/deliver.mjs  stories/my-story --aspect both                                 # loudness check + phone copy in out/deliver/
```

Three finished examples: [`examples/the-last-quest-s1e1`](examples/the-last-quest-s1e1) (a 60 s series episode with six voices, plus the series bible and season outline), [`examples/the-last-quest`](examples/the-last-quest) (20 s fantasy teaser) and [`examples/the-last-bean`](examples/the-last-bean) (slice of life). Each README says how its audio was made. Open a `story.json` to see how a story is written.

## ElevenLabs voice

Put `ELEVENLABS_API_KEY=...` in an environment variable or in a `.env` file in this folder (git-ignored), set a `voiceId` in your story, and **always** run `node scripts/voice.mjs <story> --estimate` first: it prints the number of characters that would be sent and sends nothing. Details in [`references/06-voice-and-music.md`](references/06-voice-and-music.md).

## How it works

```
story.json ──► engine/world.html (three.js, headless Chrome) ──► frames ──► ffmpeg ──► silent MP4  ┐
   │                                                                                                ├─► assemble ──► final MP4 (x2 aspects)
   └─► voice.mjs (ElevenLabs / local) ──► mix.mjs (music + sfx + ducking + loudnorm) ──► mix.wav ───┘
              └─► captions.json (word timings) ──► drawn into the frames
```

## Repository map

| Path | What |
|---|---|
| `SKILL.md` | the workflow Claude follows |
| `references/` | stack, strategy, story craft, script format, engine, camera, voice, captions, export, YouTube, troubleshooting, `sources.md` |
| `engine/` | the voxel world: `world.html`, `lib/`, `sets/`, vendored three.js |
| `scripts/` | `render` (also `--check`, `--range`), `storyboard`, `voice`, `captions`, `mix`, `sfx`, `assemble`, `splice`, `framesheet`, `deliver`, `thumbnail`, `doctor`, `selftest`, `new-story` |
| `templates/` | story interview, series bible, story template, brief, script checklist, shot plan, thumbnail and YouTube metadata sheets |
| `assets/` | fonts (SIL OFL, licences included), palettes, caption presets |
| `examples/` | `the-fifth-seat-s1e2` (69 s episode in the pixel-voxel look; story generator, captions, script), `the-last-quest-s1e1` (60 s episode, 6 ElevenLabs voices, series bible + outline), `the-last-quest` (20 s fantasy teaser), `the-last-bean` (slice of life, draft voice) |

## Honest limits

- **No lip sync.** Flat-look characters are faceless; pixel-look characters open and close their mouth while their line plays, which is not lip sync.
- The free draft voice is Windows-only and robotic, and caption highlight timing under it is estimated. Judge caption sync only with ElevenLabs audio or takes that have word timings.
- **Not tested end to end:** the live ElevenLabs request (it follows the documentation; test one line first), and the optional HyperFrames polish step. Both are marked in [`references/sources.md`](references/sources.md).
- ElevenLabs voices for Arabic dialects, including Tunisian Derja, are approximations: get a native speaker to check them.
- Nothing here can promise views. The writing and pacing advice is practitioner craft, labelled as such, not research.
- The pixel-voxel look is slow: about 6.5 s per frame at 720x1280 (a 70 s Short is about 4 hours) on the machine it was built on. Use stills and `--range` to fix single shots.
- Rendering uses software GL (no GPU needed): about 3-4 minutes per aspect for a 25-second story, and 7-9 minutes per aspect for the 60 s episode, on the machine this was built on.
- Voices were chosen from their ElevenLabs library descriptions and the example audio was checked by measurement (loudness, timing, frame checks), not by ear. Listen before you publish.
- Check YouTube's current rules on disclosing AI-generated content, and your ElevenLabs plan's terms before you monetise.

## Licence

MIT for the code in this repository ([LICENSE](LICENSE)). Bundled third-party files keep their own licences: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Contributions welcome: [CONTRIBUTING.md](CONTRIBUTING.md).

The voxel engine began as the landing-page film world of Tawelti, a venue operating system I am building, and was generalised into this standalone toolkit.
