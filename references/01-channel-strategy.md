# 01 · Channel strategy

> **Status of this page:** practitioner heuristics, not studies. Nobody can promise a video will go viral, and neither can this skill. What follows are choices that make a faceless story channel *repeatable*, which is what lets you learn from your own analytics.

## Pick one lane, one look, one voice

- **One series format** repeated: for example "60-second Coffee Shop Tales". A viewer who liked episode 1 knows what episode 2 is.
- **One recurring visual identity**: same engine, same fonts, same palette (`assets/palettes.json`), same caption style. The voxel look is already distinctive; do not switch looks per video.
- **One narrator voice** per series. Changing voices resets the viewer's expectation.
- **Recurring characters** are free to produce here (a look in `engine/lib/looks.js`), so use them: a returning barista is worth more than a new face each time.

## Two formats, two jobs

| | Shorts (9:16) | Long form (16:9) |
|---|---|---|
| Length | 20-60 s is the sweet spot for stories; YouTube allows up to 3 min | 3-8 min |
| Job | reach new viewers | deepen the relationship, collect watch time |
| Render | `--aspect 9x16` | `--aspect 16x9` |
| Reuse | A strong Short can become the first minute of a long video | Cut a 9:16 teaser from the best scene |

Make both from the same `story.json`: the renderer re-frames the camera per aspect (see references/05).

## Cadence

Pick a rhythm you can sustain for 3 months (for example 3 Shorts + 1 long per week) before judging results. Batch: write 5 stories in one sitting, render overnight. A render runs one at a time (about 3-4 minutes per aspect for a 25 s story on the build machine, software GL).

## Learn from your own numbers

After 10+ videos, YouTube Studio shows per-video retention. Look at the first 3 seconds and the drop-off point, change one thing (hook line, first shot, length), and keep a log in `stories/NOTES.md`. That log is worth more than any generic advice.

## Platform rules to respect

- Disclose realistic AI-generated or altered content when YouTube's policy requires it; check the current wording (references/09).
- Do not use someone else's music, voice or characters. This skill's music is synthesised; ElevenLabs voices are used under your ElevenLabs plan terms (check that plan's commercial-use terms before monetising).
