# The Last Quest: Series Bible (Season 1)

Example series bible, published as a sample of how this skill is used for a multi-episode series.

## The premise in one line

Four old friends march on the Devil King. The Devil King is the fifth friend, the one they lost ten years ago.

## The world rule (never break it)

**The fire needs a keeper.** A living fire sleeps under the northern fortress. Without a keeper it spreads and burns the valley. Ten years ago the party "won" because Corin, their healer, walked into the fire and took the crown, so that no one else had to. Nobody outside the fortress knows this. The four survivors only half-know it, and each of them carries a different piece of the blame.

Everything in Season 1 follows from that rule. If a scene contradicts it, the scene is wrong.

## Characters

| Character | Who they are | What they want / hide | Look (engine) | Caption colour |
|---|---|---|---|---|
| **Narrator** | Tells only what the characters cannot say themselves. Never explains a feeling a character can show. | none | none | gold `#E8C77A`, italic |
| **Maren**, the witch | Dry, sharp, the group's mouth. Speaks to fire. | Loved Corin. Will never say it out loud. | `witch` | violet `#C3A6F2` |
| **Ilo**, the elf | Quick, jokes to dodge grief. "Never misses." | Once she did not shoot, on purpose. | `elf` | green `#9BD98F` |
| **Sir Oswin**, the knight | Leader, rigid, carries the guilt. "Never kneels." | Knelt once, to beg Corin not to go. | `knight` | steel blue `#A9C4E6` |
| **Bran**, the dwarf | Stubborn, the heart. Still lays out the fifth bedroll every night. | Held the gate open for Corin. | `dwarf` | rust `#EBA26A` |
| **Corin**, the Devil King | Was the party's healer, the kindest of them. Speaks softly, never shouts. | Is fading. Needs a new keeper. | `devilking` now, `healer` in flashbacks (same dark red cape) | red `#E0584F`, tagged "The King" until the season reveals his name on screen |

### Voices (ElevenLabs, model `eleven_v4`, one take per line)

| Character | Voice | voice_id |
|---|---|---|
| Narrator | George, warm British storyteller (premade) | `JBFqnCBsd6RMkjVDRZzb` |
| Maren | Elise, warm British | `sO0mf3I4bsr9RdQaNd0J` |
| Ilo | Elowen, playful British elf | `3bMMFnv44fDwVPsFtKwZ` |
| Sir Oswin | Gravel Midnight, rough British | `M5E055lOUxMi0kJpGyE9` |
| Bran | Fjalar, gruff Scottish dwarf | `TLS15X9bCEDl1vGoUK57` |
| Corin / The King | Jonah Vale, calm and soft-spoken | `vveagfomyMCJLZsOPRP2` |

The narrator was Odysseus in the 20 s teaser. It was replaced by George for the series (user feedback: the first narrator sounded bad). Do not mix the two.

Voices were picked from their library descriptions. Swapping a character's voice only costs that character's lines; keep the same voice for the whole season once it is approved.

## The seven rules that keep this from looking like a slop channel

1. **Characters talk.** The narrator has at most 40% of the lines. The heroes carry scenes with short, specific dialogue.
2. **One small human moment per episode.** A joke, a gesture, a stubborn "No." Not only lore narration.
3. **One recurring object carries the emotion: the fifth bedroll.** Dark red, the same red as the king's cape. Attentive viewers match it before the reveal.
4. **Every episode ends on a question, never a summary,** then the "Next episode" card.
5. **No stock phrases.** Never: "in a world", "embark", "epic journey", "unleash", "destiny awaits", "little did they know", "an ancient evil".
6. **One visual identity.** Same cast colours, Cinzel title card with gold accent, Alegreya captions with the speaker's name in small caps, episode numbering, end card. Shots are composed for 9:16 first, then checked in 16:9.
7. **Audio is real.** ElevenLabs voices, music and effects only. No synth beeps, no whoosh on every cut. Every effect lands on something the viewer sees.

## Visual grammar

- **Night camp:** dark navy sky, the campfire is the only warm light.
- **Flashbacks:** warm sepia grade (`story.grade`), pale warm sky, daylight. Corin always wears the cream robe and the red cape.
- **Dawn and the road:** soft pink-orange sky, the fortress always visible on the horizon.
- **The fortress and the gate:** purple dusk sky, lava light, the king framed in the burning gate.
- **Captions:** `captions.style: "tale"`, portrait position `yp: 74` (below the faces).

## Production notes

- Engine: `faceless-story-studio`, set `realm` with `setOptions.camp` (night camp, fifth bedroll), `clear` (no trees on the plain), `fireFlare`, `bed5Until`.
- Each episode lives in its own story folder (this example: `examples/the-last-quest-s1e1/`) with `build-story.cjs` (generates `story.json`), `SCRIPT.md`, and `audio/`.
- Sets still to build for later episodes: the village street (Ep. 2), the fortress interior and the long table (Ep. 7), the crown room (Ep. 8).
