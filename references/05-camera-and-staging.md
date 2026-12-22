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

If a name is wrong the renderer stops and prints the valid names.

## Time of day and mood

`tod` runs from **0 (bright day)** through 0.33 (golden afternoon) and 0.67 (dusk) to **1 (night)**, and blends smoothly, so `[[0,0.1],[30,0.7]]` is a day sliding into dusk. Lamps and window glow switch on as it gets darker. Night scenes read well in `bedroom` (it has a lamp) and `forest` (the campfire light flickers).
