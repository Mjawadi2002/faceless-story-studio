# 10 · Troubleshooting (every problem hit while building this skill, plus the fixes)

| Symptom | Cause | Fix |
|---|---|---|
| `Chrome not found` | no Chrome in the usual places | `npx puppeteer browsers install chrome` or set `CHROME_PATH` |
| `Another render holds ...lock` / a render died and later runs refuse to start | lock file `faceless-story-studio.lock` in the temp folder is stale | make sure no `chrome` or `ffmpeg` of yours is running, delete that file from the temp folder (`%TEMP%` on Windows, `/tmp` on macOS/Linux). A lock older than 3 hours is ignored automatically |
| `Output file does not contain any stream` from ffmpeg | the renderer stopped before the first frame (old versions treated the black first frame as blank) | use the current render.mjs; the guard now fails only after **1 s of consecutive blank frames** |
| Frames blank for more than a second | GL context lost or **disk full** | free disk (>1 GB), re-run; render one video at a time |
| Final MP4 reports `yuvj420p` | JPEG frames are full-range | fixed in render.mjs (`scale=in_range=pc:out_range=tv,format=yuv420p`); re-run render, or re-encode once with that filter |
| `unknown anchor "x"` / `unknown shot "x"` / unknown look | typo or wrong set | the message lists the valid names; see references/05 |
| A character is hidden behind another or behind the counter | camera sits on the wrong side | change the shot or give explicit `p` and `l`; look at a **still in both aspects** |
| 9:16 looks too wide or has empty sky | landscape key reused | add `pp`/`pl` for portrait or raise `portraitPull` |
| Voice line overflows its window | text too long for the gap | shorten the text or start the next line later; do not rely on speed-up (max 1.15x) |
| Caption highlight is late or early | estimated timings (local/silent voice) | judge sync only with the ElevenLabs voice or a `words.json` |
| `local` voice fails | not Windows, or no SAPI voice | use `files`, `eleven` or `silent`; `node scripts/doctor.mjs` shows how many SAPI voices exist |
| SAPI word events drift about 0.66 s | the Windows event stream is ahead of the audio | already handled: this skill does not use SAPI word events |
| `ELEVENLABS_API_KEY` not found | key not in env or `.env` | set it; doctor.mjs says only found / not set, never the value |
| ElevenLabs returns an error | wrong voice id, quota, or model id | read the message, test one line with `--only l1`, check your plan's credits |
| Python audio tools hang on this kind of Windows machine | scipy / onnx native libraries | this skill needs no Python; keep to the Node scripts |
| Shell mangles quotes in a one-liner (Windows) | PowerShell vs Git Bash quoting | put code in a `.mjs` file and run `node file.mjs` |
| Paths with spaces break a command | unquoted paths | quote every path |
| A render is slow | software GL (no GPU) | use `--scale 0.5` and `--stills` while iterating; final render at full size overnight |
| A face reads washed white (pixel-voxel look) | face turned straight into the sun plus rim light and bloom | add a `light` window for that shot with `sun` about 0.55, `amb` about 0.6, `bloom` 0.05 |
| Big glowing blocks or a white screen | bloom on a large light source (fire, door) close to the camera | move the camera back or lower `bloom`; only small light sources should glow |
| A thin line or grey bar crosses a face | the camera sits inside or a few cm from an object (a lantern, a bell, a branch) | move the camera at least 1 m from any object; check the frame, not only the shot plan |
| A character walks through the camera's view | a moving actor crosses between the camera and the subject | use a `follow` camera key, or move the camera to the other side |
| A speech bubble faces the wrong way on the first frame after a cut | old engine evaluated emotes before the camera moved | fixed: emotes are placed after the camera update |
| An old story looks different | it was written for the flat look | the new defaults only apply with `"look": "cinematic"` or `pbr`; leave them out to keep the old look |

## When something looks wrong in the picture

1. `node scripts/render.mjs <story> --stills <t> --aspect 9x16 --nocaps` shows the 3D scene alone.
2. Same with `16x9`.
3. If only one aspect is wrong, it is a camera key (`pp`/`pl`) problem, not the set.
| `--check` reports `X 100% hidden by Y` | an actor walks between the camera and the subject | `references/05`, "When a shot is blocked": other side, higher camera, or cut earlier to a reaction shot |
| `--check` reports a hit you meant (an over-the-shoulder shot, a soldier still under the ground, a quick foreground wipe) | the check sees geometry, not intent | look at the still it saved in `out/check/`; keep the shot and say why in the report |
| `--check` reports `the caption covers X's eyes` | a close-up puts the face where the caption sits | add the `captions.place` entries the check prints (references/07), re-run the check, look at a still of each moved phrase, re-render those frames |
| `--check` picks the wrong subject in a static shot | the subject of a shot without `follow` is the actor nearest the `l` point | aim `l` at the subject, or use a `follow` key |
| `splice.mjs`: `has N frames, expected M` | the range render stopped early (closed, disk full) | render that range again |
| `splice.mjs`: `is WxH, the episode is ...` | the range was rendered with another `--scale` | render it with the scale of the episode |
| `splice.mjs`: `ranges overlap` | two renders of the same shot are in `out/` | delete the older range file |
| ffmpeg `drawtext` cannot open a font on Windows | a `C:` path inside a filter string | the scripts copy the font into a temp folder and use a relative name; do the same in your own commands |
| True peak above -1 dB after encoding | AAC adds about 0.5 dB | `deliver.mjs` fixes it (two-pass loudnorm + limiter) |
| `selftest` fails at `doctor` | something required is missing | fix what doctor prints first, then run the self test again |

