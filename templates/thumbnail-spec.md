# Thumbnail spec

- Size 1280x720 (16:9), under 2 MB, PNG or JPG. Shorts do not use a custom thumbnail in the feed; pick the cover frame in YouTube Studio.
- One subject (the hero or the key prop) filling about 40 % of the frame, one short line of text (max 4 words), high contrast.
- Make the still with: node scripts/render.mjs <story-dir> --aspect 16x9 --nocaps --stills <t>
  then add the text in any editor, or ask Claude to build it as an HTML page and screenshot it.
- Check at 168x94 px (how small it appears in the feed): the subject and the words must still read.
