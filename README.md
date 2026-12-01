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

## Use it on a phone or tablet

The app works on phones and tablets too: the text, buttons and results fit the screen, and on
the Reading check the Record / Stop button stays at the bottom of the screen while she reads.

- Open the app's **Vercel address** on the phone (Chrome on Android, Safari on iPhone) and allow
  the microphone. Browsers only allow the microphone on a secure (https) address, so the
  `npm run dev` version on your PC can't be used from a phone.
- Results are kept in each browser separately: reading checks done on the phone are listed on the
  phone, not on the PC. Use **Export CSV** to keep them together.
- iPhones record in a different audio format (mp4) from Chrome (webm); the app handles both,
  but it has only been tested in Chrome so far.

## The look

The child's screens show only the story and one big German button per step (Vorlesen, Stopp,
Fragen starten, Fertig), with a step bar (Lesen → Fragen → Fertig) and a friendly buddy face
that is blue while it talks and green while it listens. The grown-ups' controls (Show English,
Stop the reading check) sit in the top bar. The results for grown-ups have four tabs:
**Overview** (a one-line summary, four result tiles, what went well, next steps), **What to work
on**, **Answers** and **Reading** (word timings, hard words, playback). Fonts: Lexend for reading,
Fredoka for headings; both are served from the site itself, not from Google. The designs are on
a Claude Design canvas (private to the owner).

## What the page does

She reads a short story (Mia the little unicorn, six sentences) aloud in one go, then a voice
buddy asks her a few questions about it (see **Questions by voice** below). The recording goes to:

- **Scribe with hints**: ElevenLabs Scribe (`scribe_v3`), in the page's language,
  with Italian as a second language and the text's words as key terms.
- **Scribe, no hints**: the same without key terms. If only the hinted score is
  high, the hints are covering up misread words.
- **Browser**: Chrome's built-in recognition (de-DE or en-US). Chrome sends this audio
  to Google.

A **Deutsch / English** switch at the top changes the text and the language both
services listen for. The English text is a translation of the German one, so a
parent who doesn't read German can try the page.

Each attempt shows:

- **Understanding: questions by voice** (see below).
- **Fluency**, the main reading measure: a timeline with one block per word, as wide as the time it
  took (slow words in orange, pauses as dotted gaps), plus words per minute, syllables per
  second, the share of time spent in pauses over 1 second, and the longest pause. Timings come
  from Scribe with hints, which finds the most words.
- **Possible hard words:** slow words, words the reader stopped before, and words Scribe
  without hints didn't recognise.
- **Finished reading?:** Scribe with hints heard most of the words, including the last one.
  A loudness timer (no AI) is shown as the backup check if Scribe fails.
- **Words heard by the speech recognition:** the words each service heard (green) and missed
  (red). This is not a reading score: it shows whether the words were said, not whether they
  were understood.

All attempts are listed in a table with a CSV export (including every word's timing).

## Questions by voice

After reading, press **▶ Fragen starten** (or **▶ Start the questions** in English). A voice
buddy (an ElevenLabs voice agent) asks out loud:

1. two questions about the whole story, the same for every child: "Tell me briefly what
   happens" and one "why" question. These catch reading fast without understanding;
2. up to three questions about the places where the reading was hard: what a hard word means,
   or a simple question about a hard sentence.

The child answers by talking, in German, Italian or English. The buddy judges each answer
(right, partly or not yet) with a short reason in English, and never tells the child whether an
answer was right. You see each question and answer with an English translation, can change any
result, and get one line combining reading and understanding, for example *"Read fluently but
didn't understand the story"*. It takes about two minutes; a quiet room helps.

After the questions, **What to work on** revises the possible hard words with the answers:
words whose meaning wasn't known come first, then words from sentences that weren't understood,
then words that were understood but hard to read. Small words that only tripped the speech
recognition are left out. Below that are the **areas to improve** (the story questions that
weren't answered right, sentences to read again together, words to explain, reading flow) and
**what went well**. It updates when you change a result.

- The conversation runs between the browser and ElevenLabs. The app's server only hands out a
  short-lived signed link (`/api/agent-session`), so the agent can't be used by anyone else.
- The agent records no audio, and ElevenLabs deletes the written conversation after 30 days.
- The agent is set up by `scripts/setup-agent.mjs` (run it again after changing its settings).
  The story, questions and rules it gets are written in `lib/voice-questions.ts`.
  `scripts/try-agent.mjs` runs a pretend child against it (text only) and prints the
  conversation and the results, to check its behaviour after a change:
  `ELEVENLABS_API_KEY=... node scripts/try-agent.mjs`
- The key needs the **ElevenLabs Agents** permission as well as speech to text. The agent's ID
  is in the code; set `ELEVENLABS_AGENT_ID` to use another one.

## Testing with different children

Both pages have a **Reader** box: type the child's first name or a nickname before they read.
It keeps the last name you used, so you only change it when the child changes. The tables
show who read each time, a **Show** menu filters them by reader, and the CSV includes the name.

Names and results stay in the browser on that device. The recordings go to ElevenLabs to be
transcribed, so ask the other children's parents before testing with them.

## Reading check

The **Reading check** page (`/benchmark`, linked at the top) is for the benchmark texts: fixed
texts she reads once a season, so her fluency can be compared fairly over time.

- Choose the text (this season's is picked for you), type her hero's name and press **Start**.
- **Deutsch / English:** English lets you try the reading check yourself: you read the English
  version of the text, the buddy asks in English, and the click questions are in English. Her real
  checks are in Deutsch; English readings are marked "English" in the table and the CSV.
  Use the same hero name every time; it's left out of the timing.
- She reads the whole text in one go (Record, then Stop; up to 4 minutes), then the voice buddy
  asks her questions about it. If voice doesn't work (no microphone, a noisy room), **Use the
  click questions instead** shows three multiple-choice questions.
- You then see the results for the whole text and paragraph by paragraph, and every reading check is
  listed with a CSV export. Chrome's own speech recognition isn't used on this page.
- The texts are in `lib/benchmarks.ts`, with a copy for the teacher in
  `content/benchmarks/year-2.md`.

The **What's new** page (`/changelog`, linked at the top) lists every change with the time it
was pushed, and shows which version is live.

## Change the text

Edit [`lib/sentences.ts`](lib/sentences.ts) (the German and English texts, and the spoken questions with what a
right answer must contain). The "finished" share, the slow-word factor, the pause length, when a
reading counts as flowing, when the story counts as understood and the backup loudness check are
set there too.

## Privacy

- Audio is never saved. The server forwards it to ElevenLabs and keeps nothing. The voice
  buddy's conversations aren't recorded either (see Questions by voice).
  Playback uses a copy in browser memory that's replaced by the next recording.
- Results (text and numbers only) are kept in this browser's local storage until you press Clear.
- ElevenLabs keeps request logs by default; their zero-retention mode is for enterprise
  customers only. Check this before opening the app to other families.

## Tests

`npm test` runs the word-matching, timing, spoken-questions and server-route tests.
