# The Last Quest (example)

A 20 s fantasy intro in the `realm` set: a witch, an elf, a knight and a dwarf, then the Devil King. Rendered in 9:16 and 16:9. The finished MP4s are attached to the v0.2.0 release.

## How the audio was made

All audio is real generated audio from ElevenLabs (made through the Claude ElevenLabs connector), not the built-in synth.

| Part | Model | Notes |
|---|---|---|
| Narration, 7 lines | `eleven_v4`, voice "Odysseus - Deep, Epic, Story Narrator" | one take per line; the connector returns word timings, saved as `audio/raw/<id>.words.json` so captions are exact |
| Music | `eleven_music_v2_5`, instrumental | asked for 20 s, came back 52 s; edited down (below) |
| Sound effects | `eleven_text_to_sound_v3` | staff ignite, bowstring draw, sword drawn, deep impact |

Cost on the author's account: about 290 credits in total (narration 109, music 150, effects 32).

The audio files are **not** in this repo (they are generated on a personal ElevenLabs account and are not covered by the MIT licence). To remake the video you generate your own, save them under `audio/`, and run the steps below.

### Music edit

The 52 s cue was measured every 0.5 s, then the build (0 to 16.2 s) was joined to a big hit and its decay (35.6 to 39.4 s), so the hit lands on the Devil King reveal at 16.6 s:

```
ffmpeg -i audio/raw/music.mp3 -filter_complex "[0:a]atrim=0:16.2,asetpts=PTS-STARTPTS,afade=t=out:st=15.95:d=0.25[a];[0:a]atrim=35.6:39.4,asetpts=PTS-STARTPTS,afade=t=out:st=2.9:d=0.9[b];[a][b]concat=n=2:v=0:a=1[m]" -map "[m]" -ar 44100 -ac 2 audio/music-edit.wav
```

Your own cue will differ: measure it and pick your own cut points.

## Build

```
node scripts/voice.mjs examples/the-last-quest --provider files
node scripts/mix.mjs examples/the-last-quest
node scripts/captions.mjs examples/the-last-quest --srt
node scripts/render.mjs examples/the-last-quest --aspect both
node scripts/assemble.mjs examples/the-last-quest
```
