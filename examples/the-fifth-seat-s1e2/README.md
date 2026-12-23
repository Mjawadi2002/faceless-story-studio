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
- **What still went wrong** and was only caught after the full render: an actor walking through the camera at about 0:09, 0:29.6 and 0:36. Check frames every 0.5 s around action, not only one per shot.
