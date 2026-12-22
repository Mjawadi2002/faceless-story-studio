# 02 · Story craft for 20-60 second stories

> Practitioner craft rules, not research findings. Use them as a checklist and trust your retention graph over this page.

## The shape of a Short (about 45 s)

| Time | Beat | In the engine |
|---|---|---|
| 0.0-2.0 | **Hook**: the hero is already in motion, one line that raises a question | camera `door`/`wide`, title card optional, first line at t about 0.9-2.6 |
| 2-10 | **Setup**: who wants what, shown not told | one location, 1-2 shots |
| 10-30 | **Obstacle / turn**: something changes | new shot, prop appears, emote (`bang`, `q`, `idea`) |
| 30-40 | **Payoff** | close shot on the key object or face |
| 40-45 | **Button**: last line + a visual echo of the first frame | loop back or end card |

## Rules that make stories work on a phone

1. **One hero, one want.** If you cannot say "X wants Y but Z" you do not have a story yet.
2. **Visual change every 3-4 s.** A new shot, a move, a prop, an emote. Standing still reads as a slideshow.
3. **Lines are short.** Under 12 words per line, one idea per line. The voice needs breathing room and the captions must be readable at a glance.
4. **Show the object.** A cup, a key, a letter, a bean: put it in the hero's hand (`props` with `attach`). Props are what viewers remember.
5. **Emote, then act.** A small emote icon (`q`, `bang`, `idea`, `heart`, `sad`) before the action tells the viewer what to feel.
6. **End on an image.** The last second should be a clean picture of the payoff, not a fade-out line.
7. **Loop when you can.** If the last frame resembles the first, replays feel seamless.
8. **Plant a question in the ending** for the comments ("Would you have waited?").

## Story seeds that suit the engine (no faces, no lip sync needed)

- Small kindnesses (a barista hides the last bean for a regular).
- "What if" micro-fables with a twist in the last line.
- Misunderstandings that resolve (a letter delivered to the wrong stall in the souk).
- Quiet moments (a night in the forest, a bedroom at 3 a.m.).
- Workplace micro-dramas (office set).

Avoid: real people, real brands, news claims, medical or legal advice. Fiction only, labelled as a story.

## Long form (3-8 min)

Chapter the story into 3-5 scenes, each with its own mini-hook. Put a "pattern interrupt" (new set, new music mood) every 60-90 s. One `story.json` per scene is easier to manage; render them separately and join with `ffmpeg -f concat`.

## Writing for the voice

- Write for the ear: contractions, no semicolons, no brackets except audio tags.
- Add ElevenLabs v3 audio tags sparingly, at the start of a line: `[curious]`, `[warmly]`, `[whispers]`. Tags are for emotion; one per line at most. The local SAPI voice cannot perform them, and `voice.mjs` strips them from the caption text.
- Read every line aloud once. If you run out of breath, cut words.

## Making a series that does not look like a slop channel

Practitioner rules (craft, not research), as used for `examples/the-last-quest-s1e1`:

1. **Characters talk.** Keep the narrator to about 40% of the lines; short specific dialogue carries the scenes.
2. **One small human moment per episode** (a joke, a stubborn "No.", a gesture), not only lore narration.
3. **One recurring object carries the emotion** (in the example: a fifth bedroll in the same red as the villain's cape).
4. **End on a question, never a summary,** then a "Next episode" card.
5. **No stock phrases:** "in a world", "embark", "epic journey", "unleash", "destiny awaits", "little did they know".
6. **One visual identity per series:** same cast colours, title card, caption style, numbering, end card.
7. **Real audio:** recorded or generated voices, music and effects; one effect per visible action, no whoosh on every cut.

Write a series bible first (premise, one world rule the whole season follows from, characters, voices with their ids, the rules above) and an outline with hook, turn and closing question per episode. The example folder has both.
