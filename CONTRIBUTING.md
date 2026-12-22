# Contributing

Small, focused pull requests are welcome: new sets, character looks, props, caption styles, fixes for other operating systems, better docs.

Ground rules
- **No invention in the docs.** If you document a command, option or platform rule, you must have run it or linked the source. Put sources in `references/sources.md` with the date checked.
- **Keep the engine deterministic.** No `Math.random`, no wall-clock time inside `engine/`: the same time must always draw the same frame. Check by rendering the same still twice and comparing hashes.
- **Look at the picture.** A new set or camera shot needs a still in both 9:16 and 16:9 (`node scripts/render.mjs <story> --aspect both --stills 1 --scale 0.5`) attached to the PR.
- **No dependencies** in `scripts/` unless unavoidable (they run on plain Node 22 + ffmpeg + Chrome).
- Do not commit API keys, `.env`, rendered videos or `audio/raw/`.

Good first additions: a `macOS/Linux` local draft voice provider in `scripts/voice.mjs`, more sets (beach, train, library), more looks.
