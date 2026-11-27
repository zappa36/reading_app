# German Reading Buddy

The full concept is in [SPEC.md](SPEC.md). Built so far: **Milestone 1, the speech test page**.
It shows how well speech-to-text understands a child reading German aloud,
before the real app is built.

## Run it on your PC

You need [Node.js](https://nodejs.org) 22 or newer and an ElevenLabs API key.

1. Install: `npm install`
2. Copy `.env.example` to `.env.local` and paste your key after `ELEVENLABS_API_KEY=`.
   The key stays on the server; never give it a `NEXT_PUBLIC_` prefix.
3. Start: `npm run dev`
4. Open http://localhost:3000 in **Chrome** (or Edge) and allow the microphone.

## What the page does

For each sentence she reads aloud, the same recording goes to:

- **Scribe with hints**: ElevenLabs Scribe (`scribe_v3`), in the page's language,
  with Italian as a second language and the sentence's words as key terms.
- **Scribe, no hints**: the same without key terms. If only the hinted score is
  high, the hints are covering up misread words.
- **Browser**: Chrome's built-in recognition (de-DE or en-US). Chrome sends this audio
  to Google.

A **Deutsch / English** switch at the top changes the sentences and the language both
services listen for. The English sentences are translations of the German ones, so a
parent who doesn't read German can try the page.

Plus a **loudness timer** (no AI) that counts how long someone spoke, which is the cheap
"she has read" check planned for version 1.

Each attempt shows the words recognised (green) and missed (red), the % recognised, reading
time and words per minute, pauses over 1 second, and spoke-vs-expected time. All attempts
are listed in a table with a CSV export.

## Change the sentences

Edit [`lib/sentences.ts`](lib/sentences.ts) (German and English lists). The expected reading speed, the
pass share for the "has read" check and the pause length are set there too.

## Privacy

- Audio is never saved. The server forwards it to ElevenLabs and keeps nothing.
  Playback uses a copy in browser memory that's replaced by the next recording.
- Results (text and numbers only) are kept in this browser's local storage until you press Clear.
- ElevenLabs keeps request logs by default; their zero-retention mode is for enterprise
  customers only. Check this before opening the app to other families.

## Tests

`npm test` runs the word-matching, timing and server-route tests.
