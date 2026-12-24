# 06 · Voice-over, music and the mix

## The three voice routes (choose with `voice.provider` in story.json or `--provider`)

| Provider | Quality | Cost | Word timing for captions |
|---|---|---|---|
| `eleven` | production voice | ElevenLabs credits per character | **exact**, from the API's character alignment |
| `files` | whatever you bring | depends | exact only if you add `<id>.words.json`, otherwise estimated |
| `local` (Windows SAPI) | robotic, **drafts only** | free | estimated from the measured speech |
| `silent` | none | free | estimated at 2.5 words/s, to block out a story |
| `auto` | | | `eleven` if a key exists, else `local` on Windows, else `silent` |

**Workflow that keeps cost at zero until it matters:** block out with `silent`, check timing with `local`, and only then spend credits on `eleven` for the final.

## ElevenLabs route

1. Pick a voice id (`creative_list_voices` in the ElevenLabs connector, or the ElevenLabs dashboard) and put it in `voice.voiceId`. Do not guess ids from memory.
2. `node scripts/voice.mjs <story> --estimate` shows the characters that will be sent. Nothing is sent.
3. `node scripts/voice.mjs <story> --provider eleven` calls `POST /v1/text-to-speech/{voice_id}/with-timestamps` once per line with `model_id` from `voice.model` (default `eleven_v3`). The response carries the audio and a character-level `alignment` (`character_start_times_seconds`, `character_end_times_seconds`); `voice.mjs` turns that into word timings in `captions.json`. Re-run one line with `--only l3`.
4. Each take is trimmed of silence and sped up by at most 1.15x if it does not fit its window. The script prints which lines overflow.

Facts checked on 2026-12-22 against ElevenLabs docs (see sources.md): the `with-timestamps` endpoint and its `alignment` fields exist; `model_id` defaults to `eleven_multilingual_v2`, so `eleven_v3` must be passed explicitly (this script does); v3 supports audio tags and has a 5,000-character limit per request. ElevenLabs also lists a newer model. The Tawelti hero-film voice-over (made earlier in this same project, through the ElevenLabs connector) used model id `eleven_v4`, so that id is accepted there; this skill still defaults to `eleven_v3` because its request format is the one checked against the docs. To use v4 set `"voice": {"model": "eleven_v4"}` and test one line with `--only l1` first (the v4 path through *this* script is untested).

**Not verified:** this skill's live ElevenLabs call has not been executed (no key was available when it was built). The request and response shapes follow the documentation. Run one short line first and read `audio/voice.json`.

### Audio tags (v3)

Put a tag at the start of a line: `[curious]`, `[warmly]`, `[whispers]`, `[excited]`. One per line, only where the emotion changes. Tags are removed from captions. Check that a tag is not read aloud by listening to the first take.

### Voice settings

`stability` (lower = more expressive, higher = steadier), `similarity`, `style` in the `voice` block are passed through when set. Start with `stability: 0.5`.

### Languages

English first. For French, Arabic or Tunisian Derja: write the lines in that language, choose a voice that speaks it, set `captions.rtl: true` for Arabic script. ElevenLabs' Derja output is an approximation of the dialect, not a native recording: **listen before publishing** and have a native speaker approve the first episode.

## Using the ElevenLabs connector inside Claude instead of an API key

If Claude has the ElevenLabs connector, it can generate each line with `creative_generate_speech`; save each result as `stories/<slug>/audio/raw/<line id>.mp3` and run `voice.mjs --provider files`. Generations spend your ElevenLabs credits, so check the estimate first.

The connector's status result carries word timings (`media[].words`: `text`, `start`, `end`). Save them as `audio/raw/<line id>.words.json` in the form `[{"w":"Every","t0":0.24,"t1":0.4}]` and the captions are exact. **Drop the audio-tag words first:** a tag like `[quiet, warm]` comes back as several words (`[quiet,` and `warm]`), so skip every word from one that starts with `[` to the one that ends with `]`.

**A cast of voices.** For dialogue, pick one voice per character with `creative_list_voices` (and one narrator), keep the ids in a series bible, and generate each line with its speaker's voice. Mark each line with `"who"` so the captions show who is talking. `examples/the-last-quest-s1e1` has 19 lines in 6 voices.

## Music and sound effects

- `music.mood`: `warm` `playful` `tense` `sad` (synthesised in `scripts/sfx.mjs`, no samples, royalty-free because it is generated here), or `music.file` to use your own track that you have the rights to.
- `sfx[]`: `pop click chime bell coin magic whoosh thud knock door gasp sad riser boom sip step`. List them: `node scripts/sfx.mjs list`.
- `sfx[]` also takes `"file"` instead of `"name"`: a recorded or generated clip (for example an ElevenLabs sound effect saved to `audio/sfx/`), path relative to the story folder.
- Rule: every sfx lands on a visible action; at most one every 2 s.

### When the synth is not good enough

The built-in synth music and sfx are fine for cosy slice-of-life drafts. For a cinematic piece (trailer, fantasy, drama) they sound cheap; use real audio instead. With the ElevenLabs connector: one music cue (`eleven_music_v2_5`, `instrumental: true`, describe the arc second by second) and a few sound effects (`eleven_text_to_sound_v3`, one per visible action, "close up, no music" in the prompt). A music generation can come back longer than asked (a 20 s request returned 52 s in `examples/the-last-quest`): measure the level every 0.5 s and cut the parts you need with ffmpeg, as the README in that example shows. Check the cost estimate first; it is your credits.

## The mix (`scripts/mix.mjs`)

Optional `"duckSfx": {"threshold": 0.02, "ratio": 6}` in story.json also ducks the sound effects under the voice (one sidechain on the whole effects bus), so a line never drowns under a fight.

Optional `"voiceLevels": true` evens out the dialogue before the mix. Different ElevenLabs voices and takes come out at very different levels (in *The Fifth Seat* episode 2 one character's lines were 6-8 dB louder than everyone else's, and her line tagged `[softly]` was the loudest of the episode). With `voiceLevels` each line is measured on its own and moved to the median level of the plain lines; lines whose text starts with a tag sit relative to it: `[shouts]`/`[yells]` +4 dB, `[quietly]`/`[softly]` -3 dB, `[whispers]` -6 dB. A line's own `"level": -2` (dB from the median) wins. No line moves more than 9 dB (`{"max": 9}`; the other numbers are options too: `{"shout": 4, "quiet": -3, "whisper": -6}`). mix.mjs prints what it changed. `deliver.mjs` reports any line still more than 5 LU away from the others.


Music is **ducked** under the voice with a sidechain compressor, then everything is normalised in two passes with ffmpeg `loudnorm` to **-14 LUFS integrated, true peak -1.5 dB**. The script prints the before value and writes `audio/mix.wav`. -14 LUFS is a common streaming target (practitioner convention; YouTube normalises playback loudness itself, so there is no reward for being louder).
