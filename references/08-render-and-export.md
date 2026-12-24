# 08 · Render and export

## Commands (in order)

```
node scripts/voice.mjs   <story> [--provider ...]       # audio/voice.wav + captions.json
node scripts/mix.mjs     <story>                         # audio/mix.wav (-14 LUFS)
node scripts/captions.mjs <story> --srt                  # optional: subtitle files
node scripts/render.mjs  <story> --aspect both           # out/<slug>-9x16.silent.mp4 and -16x9.silent.mp4
node scripts/assemble.mjs <story>                        # out/<slug>-9x16.mp4 and -16x9.mp4, checked with ffprobe
```

`<story>` is a folder containing `story.json`, for example `stories/my-story`.

## render.mjs options

| Option | Meaning |
|---|---|
| `--aspect 9x16 \| 16x9 \| both` | which sizes (1080x1920, 1920x1080) |
| `--stills 1,8,15` | PNG stills at those seconds into `out/stills/`, no video. Fast (about 20 s) |
| `--scale 0.5` | half size for drafts (stills and video) |
| `--nocaps` | no caption/title overlay (for thumbnails, or to composite captions elsewhere) |
| `--out dir` | different output folder |
| `--range f0:f1` | render only frames f0 to f1-1 into `out/<slug>-<aspect>.range-f0-f1.mp4`, to fix one shot without re-rendering the episode |
| `--check 0.5` | no video: the shot check every 0.5 s (blocked subject, actor in the lens, scenery filling the foreground, camera inside an actor, caption over the eyes). Prints problem ranges, the caption `place` entries that fix the eye hits, saves a still of each to `out/check/`, writes `out/check-<aspect>.json`. About 1-2 s per sample |
| `--check --at 9,17.3` | the shot check at those times only |

It renders **one video at a time** (a lock file in the temp folder stops two renders fighting over the GPU/software renderer). Speed on the build machine (software GL, no GPU): about 3-4 minutes per aspect for a 25 s, 30 fps story.

## Fixing one shot without a full re-render

A slow look (`references/11`) can take hours per episode, so fix shots one at a time:

1. Find the bad shot (shot check, frame sheets) and note its frame range: frame = seconds x 30, from the shot's first camera key to the next one. A change to a walk or an act can move other shots that show that actor: re-check those too.
2. Fix `story.json` (or its `build-story.cjs`), check again with `--check --at <times>` and `--stills`.
3. `node scripts/render.mjs <story> --aspect 9x16 --range 525:600` (same `--scale` as the full render). Several shots: one `--range` each.
4. `node scripts/splice.mjs <story> --aspect 9x16`: finds every range file, refuses overlaps, wrong sizes and unfinished files, rebuilds the silent video frame-exact and deletes the used range files.
5. `node scripts/framesheet.mjs <story>/out/<slug>-9x16.silent.mp4 --from <s-1> --to <s+1>` around every spliced cut; then `assemble.mjs` and `deliver.mjs`.

## Output spec

| | 9:16 | 16:9 |
|---|---|---|
| Size | 1080 x 1920 | 1920 x 1080 |
| Codec | H.264 High, `yuv420p`, limited range, BT.709 tags | same |
| Frame rate | 30 | 30 |
| Audio | AAC 192 kbps, 48 kHz, -14 LUFS | same |
| Container | MP4, `faststart` | same |

`assemble.mjs` prints `OK` only if size, pixel format, codecs and duration (within 0.25 s of `story.json`) all match.

## Checks and delivery scripts

| Script | What it does |
|---|---|
| `framesheet.mjs <video> [--every 0.5] [--from s] [--to s]` | time-stamped contact sheets (24 frames each) into `<video folder>/sheets/`. The eye check after the automatic one |
| `deliver.mjs <story> [--aspect both] [--name Show_Ep01]` | measures loudness, true peak, LRA, clipping and silent gaps over 1.2 s; fixes loudness/true peak (two-pass loudnorm to -14.5 LUFS plus a limiter) only when needed; writes `out/deliver/<name>_<aspect>.mp4`, a `_PHONE_720p` copy and `<name>_audio-report.txt` |
| `thumbnail.mjs <story> --t 12.4 --title "..."` | clean still at t, soft gradient, title in Cinzel: `out/thumb/<slug>-16x9.jpg` (1280x720), `-9x16.jpg` cover, `-16x9-feed.png` (168x94) to check it still reads |
| `splice.mjs <story> [--aspect]` | puts `--range` renders back into the episode (see above) |
| `selftest.mjs [--quick]` | proves a fresh copy works end to end: doctor, syntax, example stills, shot check, splice, framesheet, deliver, thumbnail |

## QA checklist before upload

1. `render.mjs --check 0.5` said OK (or every hit is explained) and you read every frame sheet.
2. `assemble.mjs` says OK for both files.
3. Watch the first 3 seconds and the last 3 seconds in a player, with sound.
4. Captions: inside the safe area, no clipped words, highlight on the spoken word.
5. Loudness: `deliver.mjs` measured the final file (-16..-13 LUFS, true peak at most -1 dB, no clipping, no unplanned silent gap). AAC encoding can push true peaks about 0.5 dB above the mix; deliver fixes that. Numbers are not listening: you cannot hear the mix, so ask the user to listen once.
6. Open a still in both aspects at the turn of the story: is the key prop visible?
7. File size: a 25 s story is about 15 MB per aspect at the default quality, far below upload limits.

## Optional polish with HyperFrames

Use it for things this renderer does not do: an animated end screen, a title sequence, a branded transition between two scenes. Method: render the story video with this skill, then in a HyperFrames project use the story video as a `<video>` clip and put the extra graphics on top, following the installed `hyperframes` skill (`npx hyperframes lint`, `check --json`, `snapshot`, `render`). Check the HyperFrames result with `ffprobe` against the original duration. This step is optional and **has not been run end to end in this skill's own tests**; the core pipeline does not depend on it.
