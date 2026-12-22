# 09 · Publishing on YouTube

## Rules verified from YouTube Help (checked 2026-12-22, see sources.md)

- A video is categorised as a **Short** when it is **up to 3 minutes long** and has a **square or vertical** aspect ratio (uploads on or after 15 October 2024). So a 9:16 file of 3 minutes or less becomes a Short; to keep a video out of Shorts use a wider ratio such as **16:9**.
- Upload the 9:16 file for the Shorts feed and the 16:9 file as a normal video: they are different uploads (this skill renders both).
- YouTube's help pages mention a maximum Shorts resolution of 1080p; this skill outputs 1080x1920.
- Community threads report some Shorts over 1 minute still showing under "Videos". Those are user reports; the help pages are the authority, and policies change, so re-check the pages in sources.md before a big batch.

## Title, description, thumbnail (practitioner patterns, not guarantees)

- **Title:** the promise first, plain words, about 60 characters. Do not promise what the video does not deliver.
- **Description line 1** is what shows before "more": say what the story is. Put the series name and episode number on line 2.
- **Thumbnail** (long form): one subject, at most 4 words, readable at 168x94 px. Spec in `templates/thumbnail-spec.md`. For Shorts, choose the cover frame in Studio.
- **Captions:** upload `captions.srt` (made by `captions.mjs --srt`).
- **Pinned comment:** one question the ending raises.
- Template: `templates/youtube-metadata.md`.

## Disclosure of AI content (check before you publish)

YouTube asks creators to disclose some realistic altered or synthetic content. Whether a clearly animated voxel story with an AI voice needs the disclosure label is a policy question **this skill did not verify**. Read YouTube's current policy page on altered or synthetic content in Studio's upload form and decide; add an honest line to the description either way ("Animated story. Narration: AI voice.").

## Monetisation and licences

- Voice: ElevenLabs terms for your plan decide whether you may use generated voices commercially. Check them before enabling monetisation.
- Music: this skill's synthesised music is generated here; if you swap in your own track, you need the rights.
- Fonts: SIL OFL 1.1, text in assets/fonts/licenses/ (fine for videos you monetise).
- YouTube has its own policies about repetitive or mass-produced content. Make each story genuinely different (different premise, cast, ending) and put real craft into the writing; do not publish the same template with swapped words.

## Upload checklist

1. `assemble.mjs` OK for both files. 2. Title, description, pinned comment ready. 3. Captions file uploaded. 4. Disclosure decision made. 5. 9:16 uploaded first, 16:9 later (or a different story).
