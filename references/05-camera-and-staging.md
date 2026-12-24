# 05 · Camera and staging

## Shot vocabulary

| Want | Do |
|---|---|
| Establish the place | a `wide` key at the start (held about 2-3 s) |
| Show a relationship | two characters in one shot, camera slightly to the side (see `counter` in coffee-shop) |
| Hit an emotion or object | a `*_close` shot, hold >= 2 s |
| Slow push-in | two keys with the same target and a closer `p`, long gap, `ease: "out"` |
| Reveal | start on a tight shot, then a key to `wide` |
| Orbit | `orbit: {c:[x,y,z], a0, a1, ...}` (degrees), see stage.js `resolveKey` |
| Follow a walker | `follow: "<actor id>"` with `off: [dx,dy,dz]` |
| Impact | `shake: [{t, d, amp}]` + an sfx |

Rule: **change the picture every 3-4 seconds**; never hold the same framing for more than about 5 s without a prop, emote or move.

## 9:16 versus 16:9

- 9:16 shows a tall, narrow slice: composition goes **vertical** (floor and ceiling visible, subject in the middle third). Characters seen from the side or back fill a Short well.
- Keep subjects in the **centre 70 %** horizontally for 9:16; the sides are cropped by wide shots.
- Captions sit at about 66 % of the height in 9:16 and 84 % in 16:9 (see overlay.js), which keeps them above the app buttons and the bottom UI of the Shorts player. These positions are this skill's design choice; check a still in both aspects.
- **Always look at a still in both aspects** after changing a camera key (`--stills t1,t2 --scale 0.5`, about 20 s).

## Anchors and shots per set (read from the set files)

| Set | Anchors | Shots |
|---|---|---|
| `coffee-shop` | door, door_out, door2, counter_front, barista, window, sofa, shelf, back, mid, t1..t5 (table centres), t1.L t1.R ... (seats) | wide far top door counter counter_close table1 table2 table3 table5 sofa window low street |
| `street` | left, mid, right, bench (seat), curb, door1..door3, road_l, road_r, crosswalk | wide far shop1 shop2 shop3 bench low top walk |
| `bedroom` | door, bed_side, bed (sit), pillow (lie: `state: "sleep"`), desk_seat (sit), window, wardrobe, mid | wide bed desk window top door low |
| `forest` | path_start, path_end, fire, log1 log2 log3 (sit), tent, bridge, river_bank, clearing, edge_l, edge_r | wide fire tent bridge path top low far |
| `souk` | entrance, exit, stall1..3, keeper1.., fountain, bench (sit), mid, far | wide stall1 stall2 stall3 fountain low top far |
| `office` | door, desk1..desk4 (sit), boss_desk (sit), board, cooler, meeting1..4 (sit), mid, front | wide desks board boss meeting top low door |
| `realm` | pose1..pose4 (hero close-up marks, left to right), m1..m4 (march end marks), path1, path2, bridge, village, gate (on the fortress steps, raised) | world world2 wide top witch witch2 elf elf2 knight knight2 dwarf dwarf2 march_low march_low2 march_wide gate gate_close |

`realm` has its own dusk sky (purple fog) and a fortress whose gate glows, so `tod` around 0.5 reads best. Each hero close-up comes in a pair (`witch` then `witch2`, a slow push-in): put the two keys at the start and end of the beat. The pose marks are spread for four actors; hide the three you are not featuring during a close-up.

### Blocky sets (pixel-voxel look, `references/11`)

| Set | Anchors | Shots |
|---|---|---|
| `spire` | pose1..pose4 (hero marks), m1..m4, road1, road2, bridge, fire, c1..c4 (sit round the fire), fifth (the empty fifth stool, sit), table, cook, stand1..stand4, bell0..bell9 (by the lantern posts), p1..p4 (the plain), gate, door (raised, on the fortress steps), f1..f4 (on the steps), a1..a5, pony, rabbit1, owl1, deer1, raven1, wolf1, wolf2, stump, firev | world world2 wide top road road_low spire spire_close camp_wide camp_table camp_fire camp_empty camp_two bowl props tents ruins bridge_s behind cover aerial vista flash1 flash2 flash3 cu_vera cu_sael cu_brokk cu_edric (each with an `_s` standing variant) hero1..hero4 crown crown2 gate |
| `throne` | throne (sit, on the dais), dais, hall1, hall2, k1, k2 | hall throne |
| `showcase` | a1..a5, s1 | line turn close |
| `stage` | a1..a5, l1..l3, s1 | sheet three single close |

`spire` options (`setOptions`): `fireFrom` (the campfire lights at t), `flare` [t, ...] (fire flares), `fifthBowlUntil`, `bowlsAt`, `starsFrom`, `firefliesFrom`, `firefliesUntil`, `spireGlow` (0..1), `doorGlow` (0..1), `doorOffAt`, `crownFrom` (the crown ignites), `collapse` [t, ...] (the fortress steps shake and blocks fall), `bells` (iron bells on the lantern posts, `{wave: [t0, ...]}` makes them swing), `bloodMoon`, `fogNear`, `fogFar`. Camera keys can also follow an actor: `{"follow": "sael", "off": [2.1, 1.2, -1.15], "ly": 1.45, "fov": 40}` (`off` in world axes, `ly` look height).

If a name is wrong the renderer stops and prints the valid names.

## Time of day and mood

`tod` runs from **0 (bright day)** through 0.33 (golden afternoon) and 0.67 (dusk) to **1 (night)**, and blends smoothly, so `[[0,0.1],[30,0.7]]` is a day sliding into dusk. Lamps and window glow switch on as it gets darker. Night scenes read well in `bedroom` (it has a lamp) and `forest` (the campfire light flickers).

## When a shot is blocked

Run `node scripts/render.mjs stories/<slug> --aspect 9x16 --scale 0.5 --check 0.5` after every camera change. It poses the story every 0.5 s and renders three tiny passes per sample (depth, one flat colour per actor, the subject alone), so it knows exactly whose pixels cover whom. The subject is the camera key's `follow` actor, else the actor nearest the `l` point. It saves a still of the worst moment of every problem range in `out/check/`: open each one.

| The check says | What is happening | Fix (in this order) |
|---|---|---|
| `sael 100% hidden by vera` (follow shot) | another actor walks between the camera and the subject | put the camera on the side the walker is not on; or raise it above head height (y about 1.9, looking down); or cut earlier to the walker's reaction shot (a J-cut: the line keeps playing over the cut) |
| `s2 fills 55% of the frame in front of sael` | someone walks or is knocked into the lens | move the camera back or up, or send the walk behind the subject; keep every path 1 m away from the camera line |
| `62% of the frame is closer than 1.2 m (a post, a wall, a hat?)` | the camera sits in or next to scenery | move the camera 1 m away; the set file comments list fixed posts and walls (for example the bell posts of `spire`) |
| `camera inside brokk` | a `follow` offset or a walk path puts the actor on the camera | bigger `off`, or move the walk |
| `brokk (followed) is not in frame` | the follow target left the frame | bigger `fov`, or follow from further away |

Things that are easy to get wrong:
- `follow` `off` is in **world axes** (x right, z toward the start of the road), not relative to where the actor faces. An actor walking toward -z is seen from the front with a negative z offset.
- Walk paths are gliding keys: an actor between two keys is on the straight line between them. Read the acts around the shot, not only the key at the cut.
- To compare camera ideas quickly, copy `story.json` to `stories/zz-try/`, change only the camera keys of that shot, render `--stills` at the trouble times (and `--check --at <times>`), keep the best, delete the copy.
- A short foreground wipe (an actor crossing the edge of the frame for a few frames) is a real film device. The check reports it; if you keep it, say why in the report.
