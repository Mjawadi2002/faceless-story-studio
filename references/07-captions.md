# 07 · Captions

Captions are drawn by `engine/lib/overlay.js` as an HTML layer **inside the render**, so they are burned into the video and identical in both aspects. Word timings come from `captions.json` (made by `voice.mjs`).

## Styles (`captions.style`)

| Style | Look | Words per phrase | Best for |
|---|---|---|---|
| `marker` | white outlined text; the spoken word sits in an amber highlighter box | up to 5 | story narration (default) |
| `pop` | uppercase heavy display font, words appear as they are spoken, the current word is amber | up to 3 | comedy, fast hooks |
| `karaoke` | the whole line is shown dimmed; spoken words turn white, the current word amber | up to 8 | calm narration, long form |
| `clean` | plain Outfit text with a soft shadow, no highlight | up to 9 | serious tone, subtitles |
| `tale` | storybook: Alegreya serif in warm cream, the spoken word lights up in the speaker's colour, the speaker's name above in Cinzel small caps, narrator in italics | up to 7 | fantasy, adventure
| `quest` | adventure: carved Cinzel capitals in parchment cream with a dark outline and shadow, the spoken word lifts and lights in the speaker's colour, the speaker's name between thin gold lines, narrator in Alegreya italics | up to 5 | action fantasy, the pixel-voxel look (`references/11`), drama with several voices (needs `speakers`, references/03) |

Change a style without re-doing the voice: `node scripts/captions.mjs <story> --style pop`, then re-render.

## Placement and size

- 9:16: baseline at about 66 % of frame height. 16:9: about 84 %. Sizes scale with the frame (`--u` unit in overlay.css).
- Keep clear of the top 12 % and bottom 20 % of a 9:16 frame: the Shorts player overlays buttons and the title there. (Practitioner convention; the exact overlay area changes with app updates, so keep captions inside the centre.)
- **Never over the eyes.** In a close-up the face sits where the caption goes. `render.mjs --check 0.5` flags every moment the caption box covers the speaking or followed character's eyes (only when the face is turned to the camera; a hat or a helmet does not count), then looks at each flagged phrase every 0.1 s and prints the `place` entries that fix it. Move just those phrases, not every caption:
  ```json
  "captions": { "style": "quest", "place": [ { "t0": 6.69, "t1": 6.79, "yp": 30 }, { "t0": 43.2, "t1": 43.3, "yp": 76 } ] }
  ```
  A `place` entry moves every phrase that *starts* inside `[t0, t1)` to `yp` (9:16) or `yl` (16:9), so a phrase never jumps half-way. The check offers few heights (the usual one, a low slot, a high slot at about 30 %), keeps the whole box inside 14-80 % of the height, and gives back-to-back phrases (one sentence split in two) one slot, so captions do not hop around. Captions are part of the picture: moving them means re-rendering those frames (`--range` + `splice.mjs`). Look at a still of each moved phrase: an emote bubble or a title card can sit in the high slot.
- Maximum two lines. Phrases break on punctuation, after the maximum word count, or after a pause longer than 0.45 s.

## Fonts

Storybook: **Cinzel** (`tale` titles and speaker names) and **Alegreya** (`tale` captions), bundled as `.ttf` variable fonts. Display: **Bagel Fat One** (titles/pop), **Bricolage Grotesque**, **Funnel Display**; body **Outfit**; mono **JetBrains Mono**; Arabic **Noto Kufi Arabic**. All are Google Fonts families (all SIL OFL 1.1, see assets/fonts/LICENSES.md) and are bundled as `.woff2` in `assets/fonts/`. Licence text should accompany redistribution; see `assets/fonts/LICENSES.md` (it says what was and was not verified).

## Arabic and other right-to-left text

Set `"captions": {"style": "marker", "rtl": true}`. The caption box gets `dir="rtl"` and the Arabic font. Rules learned in this project's earlier Tunisian films:
- Write Arabic text in the JSON as normal Unicode; do not reverse it.
- Do not mix Latin brand names mid-sentence if you can avoid it; bidirectional text reorders punctuation.
- Check one still of the first Arabic phrase in each aspect before the full render.
- Digits: keep Western digits for prices (4.500 DT) consistently.

## Subtitle files for YouTube

`node scripts/captions.mjs <story> --srt` also writes `captions.srt` and `captions.vtt` (7-word cues). Upload the SRT in YouTube Studio so viewers can turn captions on or translate them, and so the text is indexed.

## Timing accuracy

With ElevenLabs the highlight follows real alignment. With the local voice or `silent`, timings are estimated (the highlight may drift by a fraction of a second). Never judge caption sync on a draft voice.
