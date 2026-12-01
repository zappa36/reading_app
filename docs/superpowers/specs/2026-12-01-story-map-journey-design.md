# Story map journey — design

Date: 2026-12-01 · Status: approved by the owner on 2026-12-01

## Intent

The Speech test page becomes a story journey across a map, to make reading more engaging for the
owner's daughter (7, year 2, Italian mother tongue, reads German slowly). She follows one connected
story, "Flocke und die kleine Eule", stop by stop. Each stop is a place on the map and the passage
she reads takes place there. She reads **one or two stops a day**, over several days; the map shows
how far she got and what comes next. The motivation is the point: wanting to reach the end of the map.

## Goals

- The Speech test page (`/`) opens on a map of 7 stops (layout A from the Claude Design canvas: one
  illustrated landscape with a river, waterfall, rope bridge, cave, snowy mountain and big tree, a
  dotted path linking the stops, Flocke and the little owl at today's stop, and a bar below with
  today's stop). The story ends at the last stop.
- Each stop: one passage of about 80–120 German words (a few minutes at her pace), one recording,
  the same analysis as today (fluency, hard words), then **a buddy after every stop**, then a stars
  screen and back to the map.
- After the last stop: **a final buddy** with questions about the whole story, then a celebration.
- Progress is saved per reader (and per language) in this browser; she continues where she stopped.
- Every stop has an English version, so a parent can follow or try the journey in English.
- Grown-ups see each stop's results in the existing tabbed feedback page.

## Non-goals

- No new story per journey and no AI-written stories: one fixed story, written by us.
- No saving across devices (that is milestone 2, Supabase).
- No change to the Reading check (its fixed texts stay the measurement for comparing over time).
- No points, outfits or reward economy beyond the existing stars screen.
- No professional illustrations yet: simple drawn place pictures like the mockup.

## Anti-goals (a failure even if it works)

- A day that feels like a long test: more than about 10 minutes for a stop and its buddy.
- Losing her progress on a refresh or a closed tab.
- Getting stuck because the microphone or the buddy doesn't work.
- Asking questions a 7-year-old can't answer (definitions, personal questions).

## Constraints

- Privacy as today: audio is never stored; results stay in the browser's localStorage; the
  conversation runs on ElevenLabs (no audio kept, transcripts deleted after 30 days).
- Recording limit per stop: 4 minutes (as the Reading check); the transcribe route's 4 MB cap holds.
- German level as the Reading check texts: partner language level A/B, partly C (SPEC.md,
  Curriculum basis); common, concrete words, mostly short sentences, one or two longer ones per stop.
- The hero's name, Flocke, is an ordinary German word so the speech recognition spells it one way.
  Names in the story are never asked about and are left out of hard words.
- No story title is shown on the reading card (she might read it aloud and spoil the timing); the
  place picture identifies the stop.

## Approaches considered

1. **Turn the Speech test into the journey, reusing the Reading check's child screens** — chosen.
   The Reading check screens (story card, Vorlesen/Stopp, buddy, stars) were made for a child and are
   tested; the new work is the map, the story and saved progress.
2. Add the map on top of the current Speech test page (Reader box, language switch, table). Least
   work, but it stays a grown-up's tool: no step bar or stars, the table under the story. Rejected:
   works against "more engaging".
3. A separate Journey page, keeping the Speech test as it is. Rejected: one more page to explain, and
   the owner asked for the journey in the Speech test.

## The story (decided with the owner)

"Flocke und die kleine Eule": after a stormy night Flocke, a small white unicorn, finds a baby owl
that fell out of its nest. The nest is in the big old tree beyond the mountain; Flocke brings the
owl home.

| Stop | Place (map picture) | What happens |
|---|---|---|
| 1 | Blumenwiese (flower meadow) | Flocke finds the little owl; they set off |
| 2 | Wald (forest) | A squirrel shows them the path |
| 3 | Wasserfall (waterfall) | They find a hidden way behind the falling water |
| 4 | Hängebrücke (rope bridge) | A wobbly bridge over the river; being brave together |
| 5 | Höhle (cave) | Glow-worms light the way in the dark |
| 6 | Schneeberg (snowy mountain) | Cold wind; the little owl tries its wings |
| 7 | Großer Baum (big tree, the end) | Mother owl; a party with the animals they met |

- Each stop's passage mentions its place (the waterfall stop has the waterfall in it), continues from
  the stop before, and, except the last, ends with a small teaser for the next place ("Plötzlich
  hören sie ein lautes Rauschen …").
- Animals other than Flocke are not given names (der Eichhörnchen-Freund, die kleine Eule, Mama Eule)
  so there are no hard-to-recognise names.
- Each stop has: German text, English text, a one-line teaser in both languages for the map card,
  and **2 spoken questions** (one about what happened, one "why"/"how"), each with what a right answer
  must contain — the same shape as the Reading check's spoken questions.
- The journey has **3 final questions**: retell the whole journey; who helped Flocke and the owl;
  why Flocke made the journey.
- We (Claude) write the texts; the owner reviews them before release. A teacher check is welcome but
  not required (this is not a measurement text).

## The design

### Map (start screen)

Layout A from the Claude Design canvas (the owner first picked B, then chose A):

- Header as today (Lesebuddy, story title, "Stopp n von 7").
- **One illustrated landscape** on the green of mockup A (`#DCEFD3`): flower meadow, forest, a river
  coming down from the snowy mountain, under the rope bridge and over the waterfall, the cave and the
  big tree, drawn with simple shapes like the mockup.
- A dotted path links the 7 stops. Finished stops: green circle with a tick. Today's stop: bigger
  blue circle with a halo, Flocke and the little owl standing next to it. Later stops: white circles
  with a grey number, not tappable. Every stop has its place name on a label; the last stop shows a
  star.
- **Today's bar** under the map (white): the place picture, "Heute · Stopp n", the place name, the
  teaser, and the big button ("Los geht's" for stop 1, "Weiterlesen" after). Tapping today's stop on
  the map does the same as the button.
- **Phones:** the landscape keeps a readable size and scrolls sideways; it opens scrolled to today's
  stop. Today's bar sits under it.
- After stop 7: the big tree becomes a final-questions step ("Letzte Fragen"); after the final buddy
  the map shows the journey as finished, with a celebration and a grown-ups' "Start the journey again".
- A **For grown-ups** area on the map screen: Reader box (whose journey this is; defaults to the last
  reader), Deutsch/English, and the results (below).

### A stop

The Reading check's child flow, unchanged in look:
1. Reading: step bar (Lesen → Fragen → Fertig), story card with the place picture and the passage,
   Vorlesen/Stopp with sound bars and timer, "Record the reading again" before moving on, then
   "Weiter zu den Fragen →".
2. Buddy: the spoken questions as today — the stop's 2 questions, then up to 2 hard places from this
   stop's reading (fewer than the Reading check's 3, to keep the day short). The buddy gets this
   stop's text; earlier stops are given only as a short "story so far" line for context.
3. Stars screen ("Super gemacht!") with "Zur Karte" (back to the map), where the next stop is now
   unlocked.

- **No daily limit** (decided with the owner): after each stop she is back on the map and can go on
  to the next stop if she wants; the grown-up decides when it's enough for the day.

- **If the buddy can't run** (no microphone, connection problem): a grown-ups' "Skip the questions"
  finishes the stop without them; the stop is marked "questions skipped".
- Leaving mid-stop keeps whatever was saved (a recording without questions resumes at the questions).

### Final buddy

After stop 7 (right away or another day): the buddy asks the 3 final questions about the whole
story, with the full story text (all 7 stops) as its instructions; no hard places. Then a celebration
screen.

### Results for grown-ups

- On the map screen, under For grown-ups: a list of this reader's stops with date, words per minute,
  understood (yes / partly / not yet) and hard words; clicking a stop opens the existing tabbed
  feedback page (Overview, What to work on, Answers, Reading) for that stop.
- The final buddy's answers appear as their own entry.
- CSV export: one row per stop (same columns as the Speech test today, plus stop number and place).
- The earlier single-story Speech test attempts (Mia story) stay viewable, read-only, in a collapsed
  "Earlier speech tests" section.

### Data

- Story content in a new `lib/journeys.ts` (a `Journey` with id, version, title, 7 stops, final
  questions; each stop with place id, German and English text, teasers, spoken questions), plus a
  readable copy for the owner/teacher in `content/journeys/flocke.md`, kept in sync by a test like the
  benchmark texts.
- Progress in a new localStorage store (`journey-runs-v1`): one run per reader and language with the
  journey id and version, start time, one entry per stop (the reading as an `Attempt`, the spoken
  answers as a `VoiceResult`, finished time, "questions skipped"), the final buddy's `VoiceResult`,
  and a finished time. The current stop is the first one not finished. "Start the journey again"
  creates a new run; the old one stays in the results.
- Analysis per stop reuses `analyse`, `findHardWords`, `pickHardSpots`, `reviewAfterQuestions` and
  `readingProfile` with the stop's text; names list: Flocke.

### What goes away

- The Mia story and the one-text Speech test (kept only as "Earlier speech tests").
- The browser's own speech recognition comparison (the journey uses Scribe only, as the Reading
  check does).
- The nav label "Speech test" becomes "Story map"; the URL stays `/`.

## Left to the builder

- Component structure, and how to share the child flow between the Reading check and the journey.
- The landscape and the place pictures (simple inline SVG like mockup A, one small picture per place
  for today's bar and the reading card).
- Exact wording of grown-up texts, CSV column names, and the "story so far" line given to the buddy.
- Tests: story texts (word counts per stop, every stop names its place, English for every part),
  progress logic (current stop, resume, start again), and the final buddy's inputs.
