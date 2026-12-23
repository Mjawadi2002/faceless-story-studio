# 11 · The pixel-voxel cinematic look

A second look for the same engine: a blocky world built from 1-unit pixel-textured blocks, characters with pixel "skins" and simple faces, physically based materials, soft shadows, ambient occlusion, bloom on things that give light, action effects and adventure captions. It is the look of the worked example `examples/the-fifth-seat-s1e2/` (a 69 s episode).

The blocky look is a genre style only. Every texture, skin, block and emblem is drawn in code (`engine/lib/pix.js`). Nothing is copied from any game, and nothing should be: no game textures, skins, logos, characters or music.

## Turn it on

| Key in `story.json` | What it does |
|---|---|
| `"look": "cinematic"` | rim light (`rim`), bloom post pass, handheld drift (`handheld` 0.035), dust puffs under running actors, and on the blocky sets that are tuned for it (`spire`, `throne`, `showcase`) PBR materials with ambient occlusion |
| `"pbr": true` or `{...}` | forces PBR on any set (also switches on the cinematic defaults above). The flat sets and `stage` were built for flat light and wash out white in PBR, so do not force it there. `"pbr": false` with `"look": "cinematic"` keeps the post pass and rim light on flat materials |
| neither | the original flat look. Older stories render as before |

`pbr` options (all optional): `smap` shadow map size (2048), `ao` AO strength (1.9, `0` = off), `aoRadius` (0.8), `normal` normal-map strength (1), `pcss: 0` hard shadows, `shadowSoft` (0.045), `shadowMask` (0.78), `charMask` (0.5), `env: 0` no environment light.

What PBR adds, per material: a roughness and metalness palette picked from the texture name (metal shines, cloth stays matte), a normal map and a roughness map made from each pixel texture, world-space noise on world blocks so tiling does not show, skin with soft wrap light and back-light translucency (a cheap subsurface scattering), and soft sun shadows that are sharp at contact.

Cost: about 6.5 s per frame at 720x1280 on the laptop it was built on (the flat look is several times faster), so a 70 s Short is about 3.5-4 hours. Work in stills (`--stills`) and re-render single shots (`--range`, see `references/08`).

## Characters with pixel skins (`px: true`)

Any look with `px: true` gets textured cloth, skin and hair, a face (eyes with a highlight, brows, mouth that moves while the character talks) and these extra fields:

`pat` (cloth pattern: `stars` `leather` `chain` `plate` `fur`; anything else is plain woven cloth), `eyec`, `brow`, `browTilt`, `blush: false`, `freckles`, `stubble`, `scar`, `pale`, `trim`, `cuff`, `collar`, `vneck`, `belt`, `buckle`, `strap`, `stole`, `stoleSun`, `tabard`, `emblem` + `emblemc` (`star` `sun` `sunbroken` `leaf` `tower` `anvil`), `capeTrim`, `torn`, `noFace` (helmets that hide the face).

Costume pieces: `hat` adds `hood` (with `hatc`, `void` for a dark face hole, or `void: "open"`), `greathelm` (`metal`, `slit`, `crest`), `kinghelm`; `halo` (`haloBroken`, `haloScale`, `haloY`, `haloZ`), `pendant` (`pendantBroken`), `mask`, `glowEyes` with `glowc`; weapons add `sunstaff`; `hold` adds `candle` (`candlec`) and `book`.

`acc` adds any number of extra boxes: `[part, w, h, d, colour, x, y, z, rotZ, rotX, glow]`, where part is `body`, `head`, `armL`, `armR`, `legL` or `legR`.

Ready looks (the example's cast, use them or copy them): `vera` (mage), `sael` (elf archer), `brokk` (dwarf), `edric` (knight), `aldric` (priest), `hollow` (the possessed priest), `hsoldier`.

## Animals (`mob`)

`{ "look": "wolf" }`, `shadowwolf`, `pony`, `deer`, `rabbit`, `raven`, `owl`. They use the same poses as people: `idle`, `walk`, `run`, `crouch` (pounce), `fly` (birds), `sleep`. A custom animal: `{"look": {"mob": "wolf", "fur": "0x1C1617", "glowEyes": true, "glowc": "0xFF3A1A"}}`.

## New poses

`aim` `shoot` `slash` `chop` `bash` `push` `pray` `kneel` `hit` `down` `jump` `crouch` `spin` (turns the whole body) `fly` `talk`. Pose changes now blend over a short time instead of snapping.

## Moving actors

| Field on an act | Meaning |
|---|---|
| `at` + `glide: true` | move smoothly from the previous key to this place (without `glide`, `at` is a cut) |
| `mv` | the pose while moving there: `walk`, `run` (leans forward, kicks up dust), `jump` (an arc, squash on landing) |
| `hop` | jump height in metres (default from the distance) |
| `back: true` | move while facing backwards (backing away) |
| `y` | height of the place (stairs, a wall, a dais) |

## Blocky sets

Sets built from blocks use `PX.BlockWorld`: `W.b(type, x, y, z, w, h, d, ry)` (centre x and z, bottom y) collects blocks, `W.build(scene)` makes one instanced mesh per type. Types: `grass grassLush grassDry ash blackstone dirt stone cobble path brick brickMoss spire spireDark log dead planks leaves leavesAut pine clothRed clothBlue clothCream flowerRed flowerYellow flowerBlue flowerWhite tuft soup iron gold water obsidian hay barrel crate mushroom hellbrick hellbrickDark magma basalt horn bone clothBlood clothBloodPlain darkiron slate snow mountain banner`, and glowing ones that ignore light: `lava redglass crystal crystalWarm flame moon`.

| Set | What |
|---|---|
| `spire` | a fantasy valley: camp with fire, table and five bowls, tents, a stream and plank bridge, a cobble road with lantern posts (optional bells), ruins, a black fortress with a skull gate and a burning crown, mountains, stars, moon, fireflies |
| `throne` | the fortress throne hall: lava channels, rune pillars, a dais, a horned throne, a broken sun on the back wall |
| `showcase` | a bright block meadow for character and prop sheets |
| `stage` | a dark turnaround stage for concept sheets (5 marks across) |

Anchors, shots and options of each are in `references/05`. A new blocky set that is lit for PBR declares it with `SETS['name'].pbr = true` after its function; test a still with and without before you add the flag.

## Action effects (`fx`)

`"fx": [{"kind": "arrow", "t": 31.2, "from": "sael@1.4", "to": "w1@0.8", "d": 0.35}]`. Kinds: `arrow` `bolt` `smoke` `ring` `shield` `chips` `burst` `spark` `eyes` `glow` `flash` (screen flash) `speed` (speed lines). A position is `[x,y,z]`, an actor id, `"id@height"` or `{actor, y, dx, dz}`. All effects are a pure function of time, so every render of a frame is identical.

## Shot-by-shot light, sky and grade

| Key | Example | Use |
|---|---|---|
| `rim` | `{"color": "0xFFD9A8", "i": 0.45}` | default rim light from behind the subject |
| `bloom` | `0.4` | default bloom strength; `0` switches the post pass off |
| `light` | `[{"t0": 17.5, "t1": 20, "ri": 0.1, "bloom": 0.05, "sun": 0.55, "amb": 0.6}]` | per-shot windows. `sun` and `amb` multiply the sun and sky light: use them when a face turned into the sun reads white |
| `sky` | `[{"t0": 0, "t1": 13, "color": "0x121829", "fog": "0x121829"}]` | per-scene sky and fog |
| `grade` | `[{"t0": 26, "t1": 32, "sepia": 0.55, "saturate": 0.7}]` | colour grade (flashbacks). The last matching window wins |
| `ramp` | `[{"t0": 40, "t1": 42, "k": 0.6}]` | slow motion inside the window; every key after it keeps its time |
| `talk` | `[{"who": "vera", "t0": 3.1, "t1": 4.6}]` | mouths move while a character talks (generate it from `captions.json`) |
| `dust`, `noDust`, `dustColor` | `false`, `["owl"]`, `"0x8E8070"` | running dust on or off, per actor |

Rule from the example: only things that give light may glow. Keep `bloom` at or under 0.4 and check faces in fire light and in frontal sun.

## Adventure captions (`quest`)

`"captions": {"style": "quest"}`: carved gold-cream capitals (Cinzel) with a dark outline, the spoken word lit in the speaker's colour, the speaker's name between thin gold lines, the narrator in storybook italics (Alegreya). Set `speakers` with a colour per character. Up to 5 words a screen.
