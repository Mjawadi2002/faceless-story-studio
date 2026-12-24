# 03 · story.json format

One file describes the whole film. The engine is **deterministic**: the same file always draws the same frame for the same time `t`. Every time is in **seconds from the start**.

Scaffold one: `node scripts/new-story.mjs <slug> --set coffee-shop` (creates `stories/<slug>/story.json` + `brief.md`). A finished example: `examples/the-last-bean/story.json`.

## Top level

| Key | Meaning |
|---|---|
| `title`, `slug` | `slug` names the output files (`out/<slug>-9x16.mp4`) |
| `fps` | 30 |
| `duration` | seconds. `assemble.mjs` checks the final file against it |
| `set` | `coffee-shop` · `street` · `bedroom` · `forest` · `souk` · `office` · `realm` |
| `setOptions` | per-set options, e.g. coffee-shop `{name, sub, board:[[item,price],...]}`, street `{shops:[3 names]}`, souk `{stalls:[3 names]}`, realm `{camp:true, clear:[[x0,x1,z0,z1]], fireFlare:[t], bed5Until:t}` (night camp with a campfire and five bedrolls; `clear` removes trees and rocks from rectangles; `fireFlare` makes the campfire flare at those times; `bed5Until` hides the fifth bedroll from that time) |
| `tod` | time of day: a number or keys `[[t, value], ...]`. **0 = bright day, 0.33 = golden afternoon, 0.67 = dusk, 1 = night** (smoothly blended between) |
| `handle` | small channel tag shown top-right (`"@yourchannel"`); omit for none |
| `fades` | `{"in":0.4,"out":0.6}` seconds of black at start/end (default 0.3 / 0.5) |
| `progress` | `true` draws a thin progress bar |
| `portraitPull` | how far the camera backs off in 9:16 (default 1.18) |
| `sky` | per-scene sky: `[{"t0":0,"t1":13.6,"color":"0x121829","fog":"0x121829"}]` overrides the set's sky inside each window (night camp, warm flashback, dawn) |
| `grade` | colour grade on the 3D picture, e.g. a flashback: `[{"t0":13.6,"t1":20.2,"fade":0.25,"sepia":0.55,"saturate":0.8,"brightness":1.06,"contrast":0.94}]`. Captions and titles are not graded |
| `titleStyle` | `"tale"` gives every title card the storybook look (Cinzel, gold accent); a card can also set `"style"` itself |
| `speakers` | who talks, for coloured captions: `{"narrator":{"narrator":true,"color":"#E8C77A"},"maren":{"name":"Maren","color":"#C3A6F2"}}` |

## cast

```json
"cast": { "mina": { "look": "heroine", "at": "door", "state": "idle", "yaw": 180 } }
```
`look` is a name from `engine/lib/looks.js` (guest, hero, heroine, kid, grandma, grandpa, baker, barista, merchant, veil, student, traveller, stranger, boss, owner, waiter) or a hex-colour object (see looks.js `resolveLook`). `at` is an **anchor** of the set (or `[x,z,yaw]`; an anchor can take an offset suffix like `"counter_front+0.5,-0.3"`). Keep at most 3 characters in a shot.

## acts: what actors do, in time order

```json
{ "who": "mina", "t": 1.0, "go": "counter_front", "via": ["mid"], "speed": 2.2, "face": "sami" }
```
| Field | Effect |
|---|---|
| `go` | walk to an anchor (smooth path, `via` = waypoints, `speed` units/s, `"run": true` to run) |
| `sit` | sit at a seat anchor (e.g. `t3.L`) |
| `stand` | leave the seat |
| `state` | pose: `idle walk run sit sip make type hand carry chat wave point cheer think sad sleep`, plus for fantasy casts `stand cast aim raise march menace` |
| `move` | how `go` travels: `walk` (default), `run`, or `march` (slower, heavier step) |
| `face` | turn towards an anchor, an angle in degrees, or **another actor's id** |
| `at` | teleport to an anchor at that time |
| `hide: true` / `show: true` | make an actor disappear/appear |

Anchors are listed per set in references/05. An unknown anchor makes the renderer stop with a message that lists the valid ones.

## props, emotes

```json
"props": [{ "id": "cup", "kind": "cup", "scale": 1.3, "from": 21.2, "to": 30,
            "keys": [[21.2, 0.7, 0.9, -1.3]],
            "attach": { "actor": "sami", "from": 14.6, "to": 16.9, "off": [0, -0.6, 0.18] } }]
"emotes": [{ "who": "mina", "t": 8.3, "kind": "q", "d": 1.6 }]
```
- Prop `kind`: cup plate croissant bean book letter phone bag gift lantern key coin flower crate suitcase star umbrella map envelope lamp cake. `keys` are `[t, x, y, z]` positions; `attach` pins the prop to an actor's hand for a time window.
- Emote `kind`: bang q heart idea zzz dots star sweat (drawn icons, not emoji).

## camera

```json
"camera": [ { "t": 0, "shot": "door" }, { "t": 3, "shot": "wide" }, { "t": 11, "shot": "counter_close", "ease": "out" } ]
```
Consecutive keys are **interpolated**, so a long gap between two different shots is a slow move; two keys with the same shot are a hold. `ease` is one of `smooth` (default), `linear`, `in`, `out`. A key can be a named `shot` of the set, explicit `p` (position) + `l` (look-at) arrays, `pp`/`pl` as portrait-only overrides, `orbit: {c, a0, a1, ...}`, or `follow: "<actor id>"` with `off`. `fov` animates field of view. Camera shake: top-level `"shake": [{ "t": 12, "d": 0.5, "amp": 0.15 }]`.

## titles (cards)

```json
"titles": [{ "t0": 0.3, "t1": 2.6, "kicker": "A short story", "text": "The Last *Bean*", "sub": "Luna Coffee" }]
```
`*word*` highlights a word in the accent colour.

## voice, lines, captions

```json
"voice":    { "provider": "auto", "voiceId": "", "model": "eleven_v3", "localVoice": "Microsoft Zira Desktop", "rate": 0, "stability": 0.5 },
"lines":    [ { "id": "l1", "t": 2.6, "text": "[curious] Every morning, Mina came for one thing." } ],
"captions": { "style": "marker", "rtl": false }
```
- Each line starts at `t` and may run until the next line starts. `voice.mjs` fits the take into that window (speeds up at most 1.15x) and **reports an overflow**; fix overflow by shortening the text or moving the next line, not by rushing the voice.
- `[tags]` go to ElevenLabs v3 only; they are removed from captions and from the local voice.
- Caption `style`: `pop` · `marker` · `karaoke` · `clean` · `tale` (references/07). `rtl: true` for Arabic. `yp` / `yl` move the captions in 9:16 / 16:9 (percent of frame height; defaults 66 / 84). `place: [{t0,t1,yp,yl}]` moves single phrases off a face (references/07, "Never over the eyes").
- **Several voices (dialogue):** give each line `"who"` (a key of `speakers`) and, for the ElevenLabs API route, `"voiceId"` (overrides `voice.voiceId` for that line). A new speaker always starts a new caption phrase; with the `tale` style the speaker's name is shown above the words in their colour, the narrator is shown in italics with no name. See `examples/the-last-quest-s1e1`.

## music, sfx

```json
"music": { "mood": "warm", "gain": 0.3 },            // moods: warm playful tense sad none, or "file": "path.mp3"
"voiceLevels": true,                                   // optional: even out dialogue levels per line (references/06)
"sfx":   [ { "t": 0.8, "name": "door", "gain": 0.7 } ]  // names: node scripts/sfx.mjs list
//   or  { "t": 3.25, "file": "audio/sfx/staff.mp3", "gain": 0.55 }  // a recorded or generated file, path relative to the story folder
//   add "dur": 13.6 to cut a long file (an ambience bed) with a 0.8 s fade-out
```

## Pixel-voxel look keys

`look`, `pbr`, `fx`, `light`, `rim`, `bloom`, `ramp`, `talk`, `handheld`, `dust`, `noDust`, `duckSfx`, the act fields `glide`, `mv`, `hop`, `back`, `y`, camera keys with `follow`/`off`/`ly`, and the `quest` caption style are described in `references/11-pixel-look.md`.

## Validate before you render

1. `node scripts/render.mjs <story> --aspect 9x16 --stills 1,8,15 --scale 0.5` (about 20 s, free) and look at the PNGs in `out/stills/`.
2. Read any error text: unknown anchor/shot/look names are reported with the valid list.
