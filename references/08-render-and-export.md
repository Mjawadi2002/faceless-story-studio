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

It renders **one video at a time** (a lock file in the temp folder stops two renders fighting over the GPU/software renderer). Speed on the build machine (software GL, no GPU): about 3-4 minutes per aspect for a 25 s, 30 fps story.

## Output spec

| | 9:16 | 16:9 |
|---|---|---|
| Size | 1080 x 1920 | 1920 x 1080 |
| Codec | H.264 High, `yuv420p`, limited range, BT.709 tags | same |
| Frame rate | 30 | 30 |
| Audio | AAC 192 kbps, 48 kHz, -14 LUFS | same |
| Container | MP4, `faststart` | same |

`assemble.mjs` prints `OK` only if size, pixel format, codecs and duration (within 0.25 s of `story.json`) all match.

## QA checklist before upload

1. `assemble.mjs` says OK for both files.
2. Watch the first 3 seconds and the last 3 seconds in a player, with sound.
3. Captions: inside the safe area, no clipped words, highlight on the spoken word.
4. Loudness: mix.mjs reported about -14 LUFS.
5. Open a still in both aspects at the turn of the story: is the key prop visible?
6. File size: a 25 s story is about 15 MB per aspect at the default quality, far below upload limits.

## Optional polish with HyperFrames

Use it for things this renderer does not do: an animated end screen, a title sequence, a branded transition between two scenes. Method: render the story video with this skill, then in a HyperFrames project use the story video as a `<video>` clip and put the extra graphics on top, following the installed `hyperframes` skill (`npx hyperframes lint`, `check --json`, `snapshot`, `render`). Check the HyperFrames result with `ffprobe` against the original duration. This step is optional and **has not been run end to end in this skill's own tests**; the core pipeline does not depend on it.
