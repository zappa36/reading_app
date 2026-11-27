@AGENTS.md

# Project rules

- The concept and build plan are in `SPEC.md`. Build one milestone at a time.
- **Changelog:** every change you push must add an entry at the top of `lib/changelog.ts`
  (the time in UTC, a short title, and plain-language details). The site shows it at
  `/changelog`. The owner is not a developer, so describe what changed for them, not the code.
- The ElevenLabs key is only ever `ELEVENLABS_API_KEY` in `.env.local` or Vercel's environment
  variables. Never commit it and never give it a `NEXT_PUBLIC_` prefix.
- Before pushing, run `npm test`, `npm run lint` and `npm run build`.
