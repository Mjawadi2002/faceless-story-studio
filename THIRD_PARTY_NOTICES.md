# Third-party notices

This repository's own code is MIT (see `LICENSE`). It bundles the following third-party files, which keep their own licences.

| Component | File(s) | Licence |
|---|---|---|
| three.js r128 | `engine/vendor/three.min.js` | MIT. Copyright 2010-2021 three.js Authors (header kept in the file). https://github.com/mrdoob/three.js |
| Bagel Fat One, Bricolage Grotesque, Funnel Display, Outfit, JetBrains Mono, Noto Kufi Arabic, Cinzel, Alegreya | `assets/fonts/*.woff2`, `assets/fonts/*.ttf` | SIL Open Font License 1.1. Full texts and copyright lines: `assets/fonts/licenses/`. Overview: `assets/fonts/LICENSES.md` |

Not bundled but used at run time if you install them: Node.js, ffmpeg, Chrome/Chromium (each under its own licence), and the ElevenLabs API (governed by your ElevenLabs plan and terms).

## Voices and music

- Music and sound effects are synthesised by `scripts/sfx.mjs` from code, with no samples.
- Voices from ElevenLabs are generated under **your** ElevenLabs account; check your plan's terms for commercial use before monetising videos.

## Example media

The MP4s attached to the releases contain audio generated with ElevenLabs on the author's account (narration voice "Odysseus", music and sound effects for `the-last-quest`). That audio is not part of this repository and is not covered by the MIT licence. Generate your own for your videos.
