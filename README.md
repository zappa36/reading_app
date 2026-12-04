# German Reading Buddy

The full concept is in [SPEC.md](SPEC.md). Built so far: **Milestone 1**. It began as a speech
test (how well speech-to-text understands a child reading German aloud, before the real app is
built) and is now the **Story map**: a story she reads stop by stop across a map, with a voice
buddy asking about each stop. There is also a **Reading check** page for the benchmark texts.

## Run it on your PC

You need [Node.js](https://nodejs.org) 22 or newer and an ElevenLabs API key.

1. Install: `npm install`
2. Copy `.env.example` to `.env.local` and paste your key after `ELEVENLABS_API_KEY=`.
   The key stays on the server; never give it a `NEXT_PUBLIC_` prefix.
3. Start: `npm run dev`
4. Open http://localhost:3000 in **Chrome** (or Edge) and allow the microphone.

## Use it on a phone or tablet

The app works on phones and tablets too: the text, buttons and results fit the screen, and the story
map scrolls sideways and opens where Flocke is. While she reads (a journey stop or the Reading check)
the whole story fits on one screen, with the Record / Stop button above it: the text is made as large
as the screen allows (at least 17 px; only on a very small screen does the page scroll).

- Open the app's **Vercel address** on the phone (Chrome on Android, Safari on iPhone) and allow
  the microphone. Browsers only allow the microphone on a secure (https) address, so the
  `npm run dev` version on your PC can't be used from a phone.
- Progress and results are kept in each browser separately: a journey started on the phone
  continues on the phone, not on the PC, and reading checks done on the phone are listed there.
  Use **Export CSV** to keep the results together.
- iPhones record in a different audio format (mp4) from Chrome (webm); the app handles both,
  but it has only been tested in Chrome so far.

## The look

The child's screens show only the story and one big German button per step (Vorlesen, Stopp,
Fragen starten, Fertig), with a step bar (Lesen → Fragen → Fertig) and a friendly buddy face
that is blue while it talks and green while it listens. The grown-ups' controls (Show English,
Back to the map, Stop the reading check) sit in the top bar. The results for grown-ups have four
tabs: **Overview** (a one-line summary, four result tiles, what went well, next steps), **What to
work on**, **Answers** and **Reading** (word timings, hard words). Fonts: Lexend for
reading, Fredoka for headings; both are served from the site itself, not from Google. The designs
are on a Claude Design canvas (private to the owner).

## The story map

The first page (`/`, **Story map**) is the story "Flocke und die kleine Eule": after a stormy
night Flocke, a small white unicorn, finds a baby owl that fell out of its nest and brings it home
to the big old tree beyond the snowy mountain. The story is split into 7 stops on an illustrated
landscape (flower meadow, forest, waterfall, rope bridge, cave, snowy mountain, big tree). She
reads one or two stops a day; the map shows how far she got and what comes next.

How a journey works:

1. The map shows today's stop, with Flocke and the little owl next to it, and a bar under the map
   with the place and a short teaser. She presses **Los geht's** (from stop 2: **Weiterlesen**).
2. She reads the stop's passage (about 110 words) aloud in one go: **Vorlesen** (above the story),
   then **Stopp** (up to 4 minutes). **Record the reading again** is there if something went wrong.
3. **Weiter zu den Fragen →**: the voice buddy asks the stop's 2 questions, then up to 2 about
   places where her reading was hard (see **Questions by voice** below).
4. **Word cards:** up to 3 cards with her own hard words from the stop (and, from stop 2, a word
   from an earlier stop that comes back, the ones she missed first). Each card shows the word and
   three pictures, or three Italian words for words that can't be drawn; when she taps the right
   one she hears the word and sees its sentence from the story, then **Weiter**. A stop with no
   hard words goes straight on. **For grown-ups → See all word cards** under the map shows every
   card with its pictures (`/word-cards`). The pictures are drawn in code (`app/card-pictures/`).
5. Stars ("Super gemacht!") and **Zur Karte**: the stop gets a tick and the next one opens. There
   is no daily limit; you decide when it's enough for the day.
6. After stop 7 the big tree becomes **Letzte Fragen**: the buddy asks 3 questions about the
   whole story (tell it briefly, who helped on the way, why Flocke made the journey). Then a
   celebration ("Ihr habt es geschafft!"), and the map shows the journey as finished, with a star
   on the big tree.

- **Progress is saved in this browser, for each reader and language.** The **Reader** box under
  the map chooses whose journey it shows (it starts with the last reader). A new journey needs a
  name in the Reader box: with an empty box, **Los geht's** asks for the name first. **Journeys in
  this browser** lists every saved journey (reader, language, how far); click one to show it. A reload or a closed
  tab keeps her place: a stop she has read but not answered starts at the questions next time, and
  a stop left during the word cards comes back at the first card not answered yet.
  **Back to the map** during the questions pauses the stop: the questions start again next time.
- **If the buddy can't run** (no microphone, a connection problem), **Skip the questions** under
  the buddy goes on without them (the stop, or at the end the journey, is finished); the results
  show "skipped". The cards come after skipped questions too (with her slow words), and **Skip the
  cards** under them finishes the stop without them (the words not answered come back later).
- **Start the journey again** under For grown-ups starts a new journey at stop 1 (if the journey
  isn't finished, it asks first); the old journey's results stay in the list.
- **Deutsch / English:** English lets a parent try the journey: the story and the buddy are in
  English, and it is saved separately from her German journey. During her German reading, the
  grown-ups' **Show English** shows the English text under the story.

**Results for grown-ups**, under the map: each stop she has read, with the date, words per minute,
whether she understood it and the number of possible hard words, and the final questions as their
own entry. Click one to open its results with the four tabs (see **The look**). **Export CSV**
downloads one row per stop: the stop and its place, then the same columns as the earlier speech
test's CSV (without the browser recognition, which the journey doesn't use).

Each reading goes to:

- **Scribe with hints**: ElevenLabs Scribe (`scribe_v3`), in the journey's language, with Italian
  as a second language and the passage's words as key terms.
- **Scribe, no hints**: the same without key terms. If only the hinted score is high, the hints
  are covering up misread words.

Each stop's results show:

- **Understanding: questions by voice** (see below).
- **Fluency**, the main reading measure: a timeline with one block per word, as wide as the time it
  took (slow words in orange, pauses as dotted gaps), plus words per minute, syllables per
  second, the share of time spent in pauses over 1 second, and the longest pause. Timings come
  from Scribe with hints, which finds the most words.
- **Possible hard words:** slow words, words the reader stopped before, and words Scribe
  without hints didn't recognise. Names (Flocke) are never asked about and never counted.
- **Finished reading?:** Scribe with hints heard most of the words, including the last one.
  A loudness timer (no AI) is shown as the backup check if Scribe fails.
- **Words heard by the speech recognition:** the words each service heard (green) and missed
  (red). This is not a reading score: it shows whether the words were said, not whether they
  were understood.

**Earlier speech tests:** before the story map, this page was a speech test with one short story
(Mia the little unicorn, six sentences) that also compared Chrome's built-in speech recognition.
Those readings are still listed, read-only, in the collapsed **Earlier speech tests** section at
the bottom of the page, with their results and a CSV export.

## Questions by voice

After reading, press **▶ Fragen starten** (or **▶ Start the questions** in English). A voice
buddy (an ElevenLabs voice agent) asks out loud:

1. two questions about what she just read (on the story map, that stop; on the Reading check, the
   whole text), the same for every child: what happens, and one "why" or "how" question. These
   catch reading fast without understanding;
2. up to two (story map) or three (Reading check) questions about the places where the reading
   was hard: what a hard word means, or a simple question about a hard sentence.

At the end of the story map, the final buddy asks 3 questions about the whole story, with no
hard places.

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
  The rules it gets are written in `lib/voice-questions.ts`; the story map's story and questions
  are in `lib/journeys.ts`, the Reading check's in `lib/benchmarks.ts`.
  `scripts/try-agent.mjs` runs a pretend child against it (text only) and prints the
  conversation and the results, to check its behaviour after a change:
  `ELEVENLABS_API_KEY=... node scripts/try-agent.mjs`
- The key needs the **ElevenLabs Agents** permission as well as speech to text. The agent's ID
  is in the code; set `ELEVENLABS_AGENT_ID` to use another one.

## Word card sounds

After she finds the right picture on a word card, the word is spoken. The sounds are ready-made
mp3 files in `public/word-sounds/de/` and `public/word-sounds/en/` (one per card and language, named
after the card in `lib/word-cards.ts`), made once with ElevenLabs text to speech in the voice buddy's
voice, a little slower. Nothing is sent to ElevenLabs while she plays.

When cards are added or their words change, make the missing sounds (the key needs the **Text to
Speech** permission):

`ELEVENLABS_API_KEY=... NODE_USE_ENV_PROXY=1 node scripts/make-word-sounds.mjs`

Files that exist are kept; add `--force` to make them all again, or `--force berg sturm` for just
those cards. `NODE_USE_ENV_PROXY=1` is only needed behind a proxy. `npm test` checks that every card
has its sound.

## Testing with different children

Both pages have a **Reader** box: type the child's first name or a nickname before they read.
It keeps the last name you used, so you only change it when the child changes. On the story map
each child has their own journey: the Reader box chooses whose map and results are shown. On the
Reading check, the table shows who read each time, a **Show** menu filters it by reader, and the
CSV includes the name.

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

- **The story map's story** is in [`lib/journeys.ts`](lib/journeys.ts): the German and English text of each
  stop, the teasers on the map, and the buddy's questions with what a right answer must contain.
  A readable copy for you and the teacher is in [`content/journeys/flocke.md`](content/journeys/flocke.md); keep the two
  the same (a test checks the German text). Once a child has read the story, don't edit it: add
  a new version. Journeys started on the old version then ask to be started again.
- **The settings** are in [`lib/sentences.ts`](lib/sentences.ts): the "finished" share, the slow-word factor, the
  pause length, when a reading counts as flowing, when the story counts as understood, the
  recording limits and the backup loudness check. The old Mia story is there too, for the earlier
  speech tests.

## Privacy

- Audio is never saved. The server forwards it to ElevenLabs and keeps nothing. The voice
  buddy's conversations aren't recorded either (see Questions by voice).
- On a story map stop, the browser also streams the reading to ElevenLabs' live speech recognition
  (Scribe v3 Live) while she reads, only to colour the words she has read. The server just hands
  out a single-use token (`/api/live-token`); nothing from the live stream is saved, and the
  results still come from the normal recording. If the live recognition fails, the words simply
  don't change colour.
- Results and journey progress (text and numbers only) are kept in this browser's local storage.
- ElevenLabs keeps request logs by default; their zero-retention mode is for enterprise
  customers only. Check this before opening the app to other families.

## Tests

`npm test` runs the word-matching, timing, spoken-questions, story journey (texts, progress,
the buddy's inputs, CSV) and server-route tests.
