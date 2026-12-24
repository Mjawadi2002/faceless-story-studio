# The Fifth Seat, Episode 2: "Black Bells" (example)

A 69 s Short in the pixel-voxel cinematic look (`references/11-pixel-look.md`). Four adventurers walk the road to the Hollow King's fortress. Every bell they pass plays the tune their lost friend used to hum, the ground opens, soldiers claw out, and at the gate two red eyes open in the dark.

| File | What |
|---|---|
| `SCRIPT.md` | the lines with their final times |
| `build-story.cjs` | generates `story.json`: blocking for 168 actor keys, 29 effects, 60 camera keys, light windows, slow-motion ramps. Edit this, then `node build-story.cjs` |
| `story.json` | what the engine renders (set `spire`, `pbr`, `quest` captions) |
| `captions.json` | word timings from the voice takes (the generator reads them so mouths move on the right words) |

Audio is not included: `story.json` still names the voice, music and effect files that were used, so `render.mjs` and `storyboard.mjs` work, while `mix.mjs` and `assemble.mjs` need your own audio (see `references/06`).

## Try it

```
node scripts/storyboard.mjs examples/the-fifth-seat-s1e2 --scale 0.35
node scripts/render.mjs examples/the-fifth-seat-s1e2 --aspect 9x16 --stills 28.6,44 --scale 0.6667
```

## What this example shows

- **Pixel-skinned cast** with faces and moving mouths: `vera`, `sael`, `brokk`, `edric`, the possessed priest `hollow`, the King's soldiers `hsoldier`, a `pony`.
- **Action**: soldiers claw out of the ground, a shield bash, arrows, a staff shockwave (`fx`), jumps and runs with dust, slow-motion ramps, camera shake.
- **Shot-by-shot light**: `light` windows dim the sun on faces turned into it; `sky` and `grade` windows; bells that swing on cue (`setOptions.bells`).
- **What went wrong, and how it was fixed.** The first delivered cut had blocked shots that were only caught by eye after the full render: Vera walking through the lens in Sael's shot (0:09), Sael running through Brokk's close-up (0:17.3), Brokk and the pony walking into the low bridge camera (0:22.5), Vera hiding Edric's charge (0:30) and a soldier filling the frame in front of Sael (0:35.5). The shot check (`render.mjs --check 0.5`) now finds all of them in a few minutes. The fixes in this version, each one re-rendered alone with `--range` and spliced back:
  - 0:06.8 Sael is filmed from high front-right, and the cut to Vera's close-up comes at 0:08.8 instead of 0:09.6 (a reaction shot while his line finishes), before Vera's path crosses the lens.
  - 0:15.5 Brokk's close-up moved to his right side, and Sael's run passes behind the camera.
  - 0:20 the low bridge camera stops 1 m short of the lamp post and of Brokk's path.
  - 0:29.6 Edric's charge is followed from his right, out of Vera's way.
  - 0:35.5 the arrow shot is a high reverse angle from behind the soldiers: the whole crew, the arrow and the hit read in one frame.
  - Captions: the close-ups put faces where the caption sits, so nine phrases covered a speaker's eyes (Sael at 0:07, Vera at 0:09-0:12 and 0:47, Brokk at 0:44...). The check now flags that too and printed the `captions.place` entries in `build-story.cjs`: eight phrases move up to the high slot (30 %), one down to the low slot (76 %). The two lines at 0:26 sit a little lower (37 %) so the `!` bubble does not cover Sael's name tag: always look at a still of each moved phrase.
  - Sound: Vera's ElevenLabs takes came out 6-9 dB louder than the other voices (her `[softly]` line was the loudest of the episode). `"voiceLevels": true` levels every line in `mix.mjs`; `deliver.mjs` measures each line again in the final sound.

  Try it: `node scripts/render.mjs examples/the-fifth-seat-s1e2 --aspect 9x16 --scale 0.5 --check 0.5`. It reports four moments, and each is meant: Brokk's close-up at 0:04.5 (the check picks the pony as subject), the over-the-shoulder at 0:18, Brokk stomping past the low camera at 0:22.5, and a soldier still under the ground at 0:28.
