# Thumbnail and cover spec

- YouTube thumbnail: 1280x720 (16:9), under 2 MB, JPG or PNG. Shorts show no custom thumbnail in the feed: pick the cover frame in YouTube Studio, and give Instagram Reels / TikTok the 9:16 cover.
- One subject (a face or the key prop) filling about 40 % of the frame, 2-5 words of text, high contrast, the words away from the face.
- Make both from a frame of the story:
  `node scripts/thumbnail.mjs <story-dir> --t <seconds> --title "WHO RANG THE BELLS?" --sub "Episode 2"`
  It renders a clean still (no captions), adds a soft dark gradient and the title (Cinzel, gold, black outline), and writes
  `out/thumb/<slug>-16x9.jpg`, `out/thumb/<slug>-9x16.jpg` and `out/thumb/<slug>-16x9-feed.png`.
  Options: `--pos top` when the subject is low in the frame, `--color FFFFFF`, `--font alegreya`, `--aspect 16x9|9x16|both`.
- Pick `--t` from the storyboard sheet: a frame where the subject is big and the top or bottom third is calm.
- Open the 168x94 `-feed.png`: the face and the words must still read at that size. If not: fewer words, a closer frame.
- The 9:16 cover keeps the title above the bottom 20 % (the apps put buttons and the caption there).
- Do not use another show's logo, a real person or a game's art. The title text must match what the episode delivers.
