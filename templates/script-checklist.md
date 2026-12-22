# Script checklist (tick every line before rendering)

Hook
- [ ] The first line is spoken inside 1.0 s of the first picture, and the first picture already shows the hero doing something.
- [ ] The first line raises a question or makes a promise. It does not introduce the channel.

Story
- [ ] One hero, one want, one obstacle. Cut any second subplot.
- [ ] A visible change at about the midpoint (new location, new prop, a character reacts).
- [ ] The ending pays off the hook. Loop stories: the last frame matches the first.
- [ ] Every line is speakable in one breath. Under 12 words is safest for 9:16.

Pacing
- [ ] A new picture or camera move at least every 3 to 4 seconds (check camera[] in story.json).
- [ ] No window in lines[] is shorter than the spoken length (voice.mjs reports overflow; fix the text, not the speed).

Captions and safe areas
- [ ] Captions are on, style chosen on purpose (marker for stories, pop for comedy, karaoke for calm narration).
- [ ] Nothing important sits in the bottom 20 % or top 12 % of a 9:16 frame (platform buttons and title cover them).

Sound
- [ ] Music gain 0.25-0.35 under voice. Final loudness reads about -14 LUFS (mix.mjs prints it).
- [ ] At most one sfx every ~2 s; each one lands on a visible action.

Honesty
- [ ] No claim of fact in the story that you cannot source. Fiction is labelled as a story.
