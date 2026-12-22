# Sources and what was verified

Checked on **2026-12-22**. "Verified" = read in the source on that date. Everything else in this skill is either this project's own code (tested by running it) or labelled as a practitioner heuristic.

## YouTube

- Understand three-minute YouTube Shorts: https://support.google.com/youtube/answer/15424877?hl=en : Shorts up to 3 minutes, square or vertical; applies to uploads on or after 15 Oct 2024; use a wider ratio such as 16:9 for long-form. **Verified through the search summary of the page, not by reading the full page text.**
- Upload YouTube Shorts: https://support.google.com/youtube/answer/12779649 : same limits, 1080p mention. (search summary)
- Not verified: AI/synthetic content disclosure policy wording; recommended thumbnail size (1280x720 is a widely used convention).

## ElevenLabs

- Create speech with timing: https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps : endpoint returns `alignment` with `character_start_times_seconds` and `character_end_times_seconds` (and `normalized_alignment`); `model_id` default `eleven_multilingual_v2`. (search summary)
- Text to Speech overview: https://elevenlabs.io/docs/overview/capabilities/text-to-speech : v3 supports audio tags; v3 limit 5,000 characters; v4 is recommended by ElevenLabs. (search summary)
- Not verified: whether audio tags survive in the timestamps response exactly as written (the script strips tags from captions itself); v4 behaviour through voice.mjs (the id `eleven_v4` was used successfully for the Tawelti hero film per the project memory, not re-tested here); Derja quality; plan commercial terms.
- **The live ElevenLabs call in `voice.mjs` has never been executed** (no key was available). It follows the documented shapes.

## HyperFrames

- Installed CLI `hyperframes` version 0.9.25 (run on the build machine). Commands cited (`lint`, `check --json`, `snapshot`, `preview`, `render --quality draft|looks|delivery`) come from the installed `hyperframes-cli` skill text. The optional polish step was **not executed** end to end.

## Engine and tools (tested by running them on 2026-12-22)

- three.js r128 (vendored, from the Tawelti landing world), headless Chrome 148 (puppeteer cache), ffmpeg 9.0.1, Node 24.5.
- Windows SAPI voices present on the build machine: Zira, David (en-US), Hortense (fr-FR).
- Loudness measured with ffmpeg two-pass loudnorm: the example mix reads about -14.1 LUFS, true peak -1.5 dBFS.
- v0.3.0 (the-last-quest-s1e1): both finals passed `assemble.mjs` (1080x1920 and 1920x1080, yuv420p, AAC, 60.00 s) and read -14.0 LUFS in the final MP4s. The 19 ElevenLabs voice takes were generated through the Claude ElevenLabs connector, and their word timings came from the connector's status result. Not checked: listening to the audio. After the engine changes, stills of `the-last-bean` and `the-last-quest` (12 frames, both aspects) were byte-identical to the previous engine's.

## Heuristics (not studies)

Everything in references/01 and 02 about hooks, pacing, cadence and caption placement is practitioner craft. There are no citations because there is no study behind them. Treat your own retention data as the evidence.

## Licences (verified 2026-12-22)

- Font licence texts downloaded from https://github.com/google/fonts (`ofl/<family>/OFL.txt`); each contains the SIL OFL 1.1 text. Stored in `assets/fonts/licenses/`. Cinzel and Alegreya (added for the `tale` style) came from the same repository, with their font files (`ofl/cinzel`, `ofl/alegreya`).
- three.js r128: the vendored file's own header reads `SPDX-License-Identifier: MIT`, copyright 2010-2021 three.js Authors.
