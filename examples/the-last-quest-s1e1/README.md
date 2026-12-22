# The Last Quest, Episode 1: "The Fifth Bedroll" (example)

A 60 s episode with a cast of five and a narrator, rendered in 9:16 and 16:9 from one script. The finished MP4s with sound are attached to the v0.3.0 release.

Four old friends march on the Devil King. At his gate he says softly: "You still carry my bedroll." He is the fifth friend, the one who never came home.

| File | What |
|---|---|
| `SCRIPT.md` | the episode as a screenplay, with final times |
| `build-story.cjs` | generates `story.json` (beats, cast, camera, lines, audio). Edit this, then `node build-story.cjs` |
| `story.json` | what the engine renders |
| `captions.*` | word timings from the voice takes, and `.srt`/`.vtt` subtitles for YouTube |
| `series/BIBLE.md` | the series bible: premise, world rule, characters, voices, the seven rules against slop |
| `series/S1-OUTLINE.md` | the eight episodes of Season 1: hook, turn, closing question, next-episode card |

## What this example shows

- **Dialogue with several voices.** 19 lines in 6 ElevenLabs voices (narrator plus five characters). Each line has `who`; the `tale` caption style shows the speaker's name in their colour above the words, and the narrator in italics.
- **Scenes that change the world.** Per-scene skies (`sky`), a warm sepia flashback (`grade`), a night camp with a flaring campfire (`setOptions.camp`, `fireFlare`), trees cleared from the plain (`setOptions.clear`).
- **A recurring object.** The red fifth bedroll is laid out at camp, disappears at dawn (`bed5Until`) and is carried by Bran for the rest of the episode (`props[].attach`).
- **Storybook titles.** `titleStyle: "tale"` (Cinzel, gold accent) for the episode title on the music hit, then a "Next episode" card.

## How the audio was made

All audio is generated with ElevenLabs through the Claude ElevenLabs connector. None of it comes from the built-in synth.

| Part | Model | Notes |
|---|---|---|
| Narrator, 7 lines | `eleven_v4`, voice "George" (`JBFqnCBsd6RMkjVDRZzb`) | warm British storyteller |
| Characters, 12 lines | `eleven_v4`, one voice each (ids in `series/BIBLE.md`) | one take per line; connector word timings saved as `audio/raw/<id>.words.json` |
| Music, 60 s | `eleven_music_v2_5`, instrumental | the prompt timed each section to the script (solo cello at camp, warm flashback theme, walking strings, near silence at the gate, one hit at 51.7 s). It came back exactly 60 s and was used uncut; the title card was moved to land on the measured hit |
| Effects, 5 | `eleven_text_to_sound_v3` | campfire bed (cut to 13.6 s with `dur`), fire flare, bow draw, low boom, gate fire roar |

Cost on the author's account: about 1,050 credits (voices about 560, music 450, effects about 40). A first narrator voice was tried and replaced, which is included in that figure.

The audio files are **not** in this repo: they were generated on a personal ElevenLabs account and are not covered by the MIT licence. To remake the video, generate your own takes and effects, save them under `audio/` with the names used in `story.json`, and run the build below.

## Build

```
node examples/the-last-quest-s1e1/build-story.cjs
node scripts/voice.mjs    examples/the-last-quest-s1e1 --provider files
node scripts/mix.mjs      examples/the-last-quest-s1e1
node scripts/captions.mjs examples/the-last-quest-s1e1 --srt
node scripts/render.mjs   examples/the-last-quest-s1e1 --aspect both
node scripts/assemble.mjs examples/the-last-quest-s1e1
```

Rendering took about 9 minutes per aspect on the machine this was made on (software GL, no GPU).

## Not checked

The video was checked frame by frame in both aspects, and the mix was measured (-14 LUFS, true peak -1.5 dB). The audio itself was not listened to by the author of this example before publishing; judge the voices and the music for yourself.
