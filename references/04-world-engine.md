# 04 · How the world engine works (and how to extend it)

## The idea in one paragraph

`engine/world.html` loads three.js r128 (`engine/vendor/three.min.js`), the libraries in `engine/lib/`, one **set** from `engine/sets/`, and your `story.json`. It builds a voxel diorama out of merged boxes (fast, flat-shaded, one draw call per colour group), compiles the story into keyframe tracks, and exposes `window.__story.seek(t)`. The renderer calls `seek(t)` for t = 0, 1/30, 2/30 ... and screenshots each frame. Because nothing uses `Math.random` or the wall clock, the same `t` always gives the same picture, so renders are reproducible and any frame can be re-made on its own (`--stills`).

## Files

| File | Job |
|---|---|
| `lib/voxel.js` | `window.VX`: box builder `Bld`, colour constants `K`, `makeChar` + `pose` (the character and its 16 states) |
| `lib/looks.js` | named character looks, `resolveLook()` |
| `lib/stage.js` | renderer, lights, shadows, fog, time of day, camera keys (`camAt`) with portrait/landscape field of view |
| `lib/pix.js` | `window.PX`: procedural pixel textures (all drawn in code), pixel skins and faces for `px:true` looks, block materials and `PX.BlockWorld` for blocky sets |
| `lib/mobs.js` | blocky animals (wolf, pony, deer, rabbit, raven, owl) on the same rig as people |
| `lib/pbr.js` | physically based materials, normal and roughness maps, skin translucency, soft shadows (on with `look: "cinematic"` or `pbr`) |
| `lib/fx.js` | action effects from `story.fx` (arrows, bolts, smoke, rings, shields, sparks, flashes) |
| `lib/props.js` | `Props.make(kind)` hand props, `Props.emote(kind)` emote icons (canvas drawn) |
| `lib/kit.js` | furniture helpers used by the sets: chair, table, plant, tree, pine, rock, lampPost, bench, pendant, crate, window, rug, awning |
| `lib/story.js` | `StoryBoot`: story.json -> tracks -> `seek(t)` |
| `lib/overlay.js` + `.css` | captions, title cards, end card, fades, handle chip, progress bar (HTML over the canvas) |
| `sets/*.js` | the starter locations plus the blocky sets `spire`, `throne`, `showcase`, `stage`. Each registers `SETS['name'] = function(ctx){...}` and returns `{anchors, shots, ...}` |
| `world.html` | glue. Without `film=1` it is also a **browser preview**: open it, Space plays, arrow keys scrub |

Preview in a browser: run any static file server at the skill root and open
`engine/world.html?story=/s/story.json` is what the renderer uses. The simplest preview is `node scripts/render.mjs <story> --stills ...`.

## Aspect ratios

The page is created at the exact output size. In portrait the field of view is 54 degrees and the camera is pulled back by `portraitPull` (1.18); landscape uses 36 degrees. For a shot that needs a different frame in portrait, give the shot `pp` and `pl` (portrait position and look-at).

## realm set: camp, flashback and road kit

With `setOptions.camp` the realm set adds a night camp on the east meadow (campfire with light, two log seats, five bedrolls, the fifth in dark red). Anchors: `fire`, `camp1..camp4` (seated round the fire), `bed5` (kneeling by the fifth bedroll, use state `tend`), `stand1..stand4` (dawn line), `line1..line5` (five across, for a flashback), `q1..q4` (column across the bridge), `p1..p4` (on the scorched plain facing the fortress). Shots: `camp_beds camp_beds2 camp_wide camp_bran camp_two camp_fire camp_dawn camp_oswin camp_ilo camp_pack lineup corin_walk bridge_a bridge_b plain ilo_plain bran_plain`, all with portrait variants. Look `healer` (cream robe, dark red cape), prop `bedroll` (carry it with `attach`), pose `tend` (sitting on the ground, smoothing something).

## Adding a character look

Fantasy looks ship ready: `witch`, `elf`, `knight`, `dwarf` (scale 0.74) and `devilking` (scale 1.6). Costume fields any look can use, all built from boxes: `hat` (`witch` `helm` `horned` `crown`, with `hatc` `band` `metal` `plume`), `ears: 'elf'`, `beard`, `cape`, `robe`, `armor`, `horns`, `glowEyes: true`, `weapon` (`staff` with `glow`, `bow`, `sword`, `axe`), `shield` with `shieldMark`. Weapons follow the arm in every pose; `cast` lights the staff orb.

Edit `engine/lib/looks.js`: copy a line of `LOOKS2`, change colours (hex), hair style (`bun`, `cap`, `curly`, `hijab`, `long`), scale. Use it in `cast.<id>.look`.

## Adding a prop

In `engine/lib/props.js`, add a case to `Props.make(kind)` built from `Bld` boxes. Keep props about 0.3 units big; the story scales them with `scale`.

## The pixel-voxel look

See `references/11-pixel-look.md`: how to switch it on, pixel looks, animals, block types, effects, per-shot light and the `quest` captions.

## Adding a set

1. Copy the closest `engine/sets/<name>.js`.
2. Change the `SETS['your-name']` key and the geometry. Everything is boxes: `S.box(...)` for static shapes, `G.box(...)` for group-merged items, see existing sets.
3. Return `anchors` (named places actors can walk to or sit at: `[x, z, yaw]` or `{x,z,yaw,sit:true}`) and `shots` (named camera positions `{p:[x,y,z], l:[x,y,z], pp?, pl?}`).
4. Put the anchors and shots in the file's header comment, and in references/05.
5. Test with stills in both aspects before using it in a story.

## Things the engine will not do (by design)

- No lip sync (characters are faceless voxels). Narration plays over the scene.
- No physics and no random motion: every motion is a keyframe, so renders are identical.
- No imported 3D models. Everything is built from boxes to keep the look consistent and the file small.
