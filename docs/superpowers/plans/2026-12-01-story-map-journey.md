# Story Map Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Speech test page into a 7-stop story journey ("Flocke und die kleine Eule") on an illustrated landscape map, with a reading and a voice buddy at every stop, a final buddy, and per-reader progress saved in the browser.

**Architecture:** Story content and pure progress/buddy logic live in `lib/` with `node --test` tests. The Reading check's child screens (recording, story card, stars) are pulled out into shared client components and reused by the journey. `app/page.tsx` becomes a small state machine (map → stop: reading → questions → done → map … → final buddy → celebration) over a new localStorage store; the old one-story Speech test moves into a read-only "Earlier speech tests" section.

**Tech Stack:** Next.js 16 App Router (client components), React 19, TypeScript, plain CSS (`app/globals.css`), `node --test` with type stripping, ElevenLabs Scribe and Agents through the existing routes and `app/voice-questions.tsx`.

**Spec:** `docs/superpowers/specs/2026-12-01-story-map-journey-design.md`

## Global Constraints

- One journey, "Flocke und die kleine Eule", **7 stops** in this order: Blumenwiese, Wald, Wasserfall, Hängebrücke, Höhle, Schneeberg, Großer Baum.
- Each stop's German passage is **80–120 words**; every stop also has an English version, an English one-line teaser and a German one.
- Each stop has **exactly 2** spoken questions; the journey has **exactly 3** final questions. Every question has German, English and `expected` (what a right answer contains, in English).
- Stop buddy: the stop's 2 questions plus **up to 2** hard places (`pickHardSpots(..., 2, names)`); final buddy: 3 questions, **no** hard places, the whole story as its text.
- Only **Flocke** has a name; `names: ["Flocke"]` is excluded from hard words and hard places.
- No story or place title on the reading card; the place picture identifies the stop.
- Map background **`#DCEFD3`**; cards white. Layout A (one landscape, dotted path, stop circles, Flocke at today's stop, today's bar below).
- Progress: localStorage key **`journey-runs-v1`**, one run per reader **and** language; no daily limit.
- Recording limit per stop: `SETTINGS.benchmarkMaxRecordingSeconds` (240 s). Scribe only (`browserRecognition: false`). Audio never stored.
- Nav label for `/` becomes **"Story map"**.
- Project rules (CLAUDE.md): every push adds an entry at the top of `lib/changelog.ts` (UTC time, short title, plain-language details); run `npm test`, `npm run lint`, `npm run build` before pushing; the ElevenLabs key is only `ELEVENLABS_API_KEY`, never `NEXT_PUBLIC_`.
- Before writing Next.js-specific code, read the relevant guide in `node_modules/next/dist/docs/` (AGENTS.md).
- Every new `*.test.ts` file is added to the `"test"` script in `package.json`.

## Review Focus

1. **Switching the Reader box mid-journey, or leaving it empty** — each reader (including the empty name) sees only their own journey; switching back restores it. Pinned in Task 2.
2. **Re-recording a stop** before or after its questions — the new reading replaces the old one and clears that stop's answers and "done" state. Pinned in Task 2.
3. **Refreshing or closing the tab mid-stop** — a stop with a saved reading but no answers reopens at the questions, not at the start. Pinned in Task 2.
4. **The buddy can't run** — "Skip the questions" finishes the stop, marks it skipped, and unlocks the next stop. Pinned in Task 2.
5. **The story is edited later (new version) while a run is in progress** — the old run is shown as finished/unavailable for continuing and "Start the journey again" starts the new version; nothing crashes. Pinned in Task 2.

---

### Task 1: Story content

**Files:**
- Create: `lib/journeys.ts`
- Create: `content/journeys/flocke.md` (readable copy for the owner/teacher)
- Test: `lib/journeys.test.ts`
- Modify: `package.json` (add the test file)

**Interfaces:**
- Consumes: `Language` from `lib/sentences.ts`; `wordCount` from `lib/compare.ts`; `OverallQuestion` from `lib/voice-questions.ts`.
- Produces:
  ```ts
  export type PlaceId = "meadow" | "forest" | "waterfall" | "bridge" | "cave" | "mountain" | "tree";
  export type Bilingual = { de: string; en: string };
  export type JourneyQuestion = Bilingual & { expected: string };
  export type JourneyStop = {
    place: PlaceId;
    name: Bilingual;        // "Blumenwiese" / "Flower meadow"
    placeWord: Bilingual;   // must appear in the text, e.g. "Wiese" / "meadow"
    text: Bilingual;        // the passage; "\n\n" between paragraphs
    teaser: Bilingual;      // one line for today's bar
    summary: string;        // one English sentence: what happens here (for the buddy's "story so far")
    questions: JourneyQuestion[]; // exactly 2
  };
  export type Journey = {
    id: string; version: string; title: Bilingual; names: string[];
    stops: JourneyStop[]; finalQuestions: JourneyQuestion[]; // 7 stops, 3 final questions
  };
  export const FLOCKE: Journey;          // id "flocke", version "1"
  export const JOURNEYS: Journey[];      // [FLOCKE]
  export function journeyById(id: string, version: string): Journey | undefined;
  export function stopText(j: Journey, index: number, language: Language): string;
  export function storyText(j: Journey, language: Language): string; // all stops, joined with "\n\n"
  export function questionsIn(qs: JourneyQuestion[], language: Language): OverallQuestion[];
  ```

- [ ] **Step 1: Write the failing tests** in `lib/journeys.test.ts`:

```ts
test("the Flocke journey has 7 stops in map order, 2 questions each and 3 final questions", () => {
  assert.deepEqual(FLOCKE.stops.map((s) => s.place), ["meadow", "forest", "waterfall", "bridge", "cave", "mountain", "tree"]);
  assert.deepEqual(FLOCKE.stops.map((s) => s.name.de), ["Blumenwiese", "Wald", "Wasserfall", "Hängebrücke", "Höhle", "Schneeberg", "Großer Baum"]);
  for (const s of FLOCKE.stops) assert.equal(s.questions.length, 2, s.place);
  assert.equal(FLOCKE.finalQuestions.length, 3);
  assert.deepEqual(FLOCKE.names, ["Flocke"]);
});
test("every German passage is 80–120 words and mentions its place, in both languages", () => {
  for (const s of FLOCKE.stops) {
    const n = wordCount(s.text.de);
    assert.ok(n >= 80 && n <= 120, `${s.place}: ${n} words`);
    assert.ok(s.text.de.includes(s.placeWord.de), `${s.place}: German mentions ${s.placeWord.de}`);
    assert.ok(s.text.en.toLowerCase().includes(s.placeWord.en.toLowerCase()), `${s.place}: English mentions ${s.placeWord.en}`);
    for (const t of [s.teaser.de, s.teaser.en, s.summary, s.text.en]) assert.ok(t.trim().length > 0, s.place);
    for (const q of s.questions) assert.ok(q.de && q.en && q.expected, s.place);
  }
});
test("no names other than Flocke, and the readable copy matches", () => {
  const md = readFileSync(new URL("../content/journeys/flocke.md", import.meta.url), "utf8");
  for (const s of FLOCKE.stops) for (const p of s.text.de.split("\n\n")) assert.ok(md.includes(p), `${s.place} in flocke.md`);
});
test("helpers pick the language and join the story", () => {
  assert.equal(stopText(FLOCKE, 2, "en"), FLOCKE.stops[2].text.en);
  assert.equal(storyText(FLOCKE, "de").split("\n\n").length >= 7, true);
  assert.deepEqual(questionsIn(FLOCKE.finalQuestions, "en")[0], { question: FLOCKE.finalQuestions[0].en, expected: FLOCKE.finalQuestions[0].expected });
  assert.equal(journeyById("flocke", "1"), FLOCKE);
  assert.equal(journeyById("flocke", "0"), undefined);
});
```

- [ ] **Step 2: Run** `node --test lib/journeys.test.ts` — expected: FAIL (module not found).

- [ ] **Step 3: Write `lib/journeys.ts`** with the types and helpers above and the story content. Content rules from the spec: German partner-language level A/B, partly C (common, concrete words, mostly short sentences, one or two longer ones per stop); each stop takes place at its place and continues from the stop before; stops 1–6 end with a small teaser line for the next place (e.g. stop 2 ends "Plötzlich hören sie ein lautes Rauschen …"); stop 7 ends the story (mother owl, party with the squirrel and the other animals they met). Other animals are unnamed (das Eichhörnchen, die kleine Eule, Mama Eule, die Glühwürmchen). Questions: per stop one "what happened" and one "why/how", both answerable from that stop; final: (1) retell the whole journey, (2) who helped Flocke and the owl, (3) why Flocke made the journey. No definition questions. Write `content/journeys/flocke.md` with each stop's German and English text and its questions.

- [ ] **Step 4: Run** `node --test lib/journeys.test.ts` — expected: PASS. Add `lib/journeys.test.ts` to `package.json` "test"; run `npm test` — all pass.

- [ ] **Step 5: Commit** `git add lib/journeys.ts lib/journeys.test.ts content/journeys/flocke.md package.json && git commit -m "Add the Flocke story journey content"`

---

### Task 2: Journey progress (pure logic and store)

**Files:**
- Create: `lib/journey-progress.ts` (pure), `lib/journey-runs.ts` (localStorage store)
- Test: `lib/journey-progress.test.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: `Journey`, `journeyById` (Task 1); `Attempt` (`lib/compare.ts`); `VoiceResult` (`lib/voice-questions.ts`); `createLocalStore` (`lib/local-store.ts`).
- Produces:
  ```ts
  export type StopRun = { reading: Attempt | null; voice?: VoiceResult; questionsSkipped?: boolean; finishedAt: string | null };
  export type JourneyRun = {
    id: string; journeyId: string; version: string; reader: string; language: Language;
    startedAt: string; stops: StopRun[]; final?: VoiceResult; finishedAt: string | null;
  };
  export type NextStep = { kind: "stop"; index: number } | { kind: "final" } | { kind: "finished" } | { kind: "unavailable" };
  export function newJourneyRun(j: Journey, reader: string, language: Language, id: string, now: Date): JourneyRun;
  export function nextStep(run: JourneyRun): NextStep;            // "unavailable" when journeyById(run.journeyId, run.version) is undefined
  export function stopPhase(run: JourneyRun, index: number): "reading" | "questions" | "done";
  export function withReading(run: JourneyRun, index: number, reading: Attempt): JourneyRun; // clears voice, questionsSkipped, finishedAt of that stop
  export function withStopDone(run: JourneyRun, index: number, voice: VoiceResult | null, now: Date): JourneyRun; // null => questionsSkipped: true
  export function withFinal(run: JourneyRun, voice: VoiceResult, now: Date): JourneyRun; // sets final and finishedAt
  export function latestRun(runs: JourneyRun[], reader: string, language: Language): JourneyRun | undefined; // newest startedAt; reader compared trimmed
  // lib/journey-runs.ts
  export const subscribeJourneyRuns, getJourneyRuns, getServerJourneyRuns; // from createLocalStore<JourneyRun>("journey-runs-v1")
  export function saveJourneyRun(run: JourneyRun): void; // insert or replace by id
  ```

- [ ] **Step 1: Write the failing tests** in `lib/journey-progress.test.ts` (use a minimal fake `Attempt`/`VoiceResult` built in the test):

```ts
test("a new run starts at stop 1 and walks through the stops, then the final buddy", () => {
  let run = newJourneyRun(FLOCKE, "Sofia", "de", "r1", new Date("2026-12-01T10:00:00Z"));
  assert.equal(run.stops.length, 7);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 0 });
  assert.equal(stopPhase(run, 0), "reading");
  run = withReading(run, 0, attempt);
  assert.equal(stopPhase(run, 0), "questions");            // refresh mid-stop resumes at the questions
  run = withStopDone(run, 0, voice, now);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 1 });
  for (let i = 1; i < 7; i++) run = withStopDone(withReading(run, i, attempt), i, voice, now);
  assert.deepEqual(nextStep(run), { kind: "final" });
  run = withFinal(run, voice, now);
  assert.deepEqual(nextStep(run), { kind: "finished" });
  assert.ok(run.finishedAt);
});
test("skipping the questions finishes the stop and unlocks the next", () => {
  const run = withStopDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, null, now);
  assert.equal(run.stops[0].questionsSkipped, true);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 1 });
});
test("re-recording a stop clears its answers and done state", () => {
  const done = withStopDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, voice, now);
  const again = withReading(done, 0, attempt2);
  assert.equal(again.stops[0].voice, undefined);
  assert.equal(again.stops[0].finishedAt, null);
  assert.deepEqual(nextStep(again), { kind: "stop", index: 0 });
});
test("each reader and language has their own journey, including an empty name", () => {
  const runs = [
    newJourneyRun(FLOCKE, "Sofia", "de", "a", new Date("2026-12-01T10:00:00Z")),
    newJourneyRun(FLOCKE, "", "de", "b", new Date("2026-12-01T11:00:00Z")),
    newJourneyRun(FLOCKE, "Sofia", "en", "c", new Date("2026-12-01T12:00:00Z")),
    newJourneyRun(FLOCKE, "Sofia", "de", "d", new Date("2026-12-02T10:00:00Z")),
  ];
  assert.equal(latestRun(runs, "Sofia", "de")?.id, "d");
  assert.equal(latestRun(runs, " Sofia ", "de")?.id, "d");
  assert.equal(latestRun(runs, "", "de")?.id, "b");
  assert.equal(latestRun(runs, "Sofia", "en")?.id, "c");
  assert.equal(latestRun(runs, "Leo", "de"), undefined);
});
test("a run of a story version that no longer exists can't be continued", () => {
  const old = { ...newJourneyRun(FLOCKE, "", "de", "r", now), version: "0" };
  assert.deepEqual(nextStep(old), { kind: "unavailable" });
});
```

- [ ] **Step 2: Run** `node --test lib/journey-progress.test.ts` — expected: FAIL.
- [ ] **Step 3: Implement** the functions in `lib/journey-progress.ts` (all return new objects; never mutate) and the store in `lib/journey-runs.ts` following `lib/benchmark-runs.ts`.
- [ ] **Step 4: Run** the test file — PASS; add it to `package.json`; `npm test` — all pass.
- [ ] **Step 5: Commit** `git commit -m "Add journey progress logic and store"`

---

### Task 3: Buddy inputs for a stop and for the end

**Files:**
- Create: `lib/journey-questions.ts`; Test: `lib/journey-questions.test.ts`
- Modify: `lib/voice-questions.ts` (`buildAgentPrompt` gains `storySoFar`), `lib/voice-questions.test.ts`, `app/voice-questions.tsx` (`VoiceQuestions` gains `storySoFar?: string`, passed through), `package.json`

**Interfaces:**
- Consumes: Task 1 helpers; `pickHardSpots`, `HardSpot`, `OverallQuestion`, `buildAgentPrompt` (`lib/voice-questions.ts`); `HardWord` (`lib/compare.ts`).
- Produces:
  ```ts
  // lib/voice-questions.ts
  buildAgentPrompt(opts: { language; story; questions; hardSpots; storySoFar?: string }): string
  // lib/journey-questions.ts
  export type BuddyInputs = { story: string; storySoFar?: string; questions: OverallQuestion[]; hardSpots: HardSpot[] };
  export function stopBuddy(j: Journey, index: number, language: Language, hardWords: HardWord[]): BuddyInputs;
  export function finalBuddy(j: Journey, language: Language): BuddyInputs;
  // app/voice-questions.tsx
  <VoiceQuestions ... storySoFar?: string />
  ```

- [ ] **Step 1: Write the failing tests:**

```ts
// lib/voice-questions.test.ts
test("buildAgentPrompt adds the story so far, without asking about it", () => {
  const p = buildAgentPrompt({ language: "de", story: "Text.", questions: [], hardSpots: [], storySoFar: "Flocke found a baby owl." });
  assert.ok(p.includes("WHAT HAPPENED BEFORE") && p.includes("Flocke found a baby owl.") && p.includes("Don't ask about it"));
  assert.ok(!buildAgentPrompt({ language: "de", story: "Text.", questions: [], hardSpots: [] }).includes("WHAT HAPPENED BEFORE"));
});
// lib/journey-questions.test.ts
test("a stop's buddy gets that stop, the summaries before it, 2 questions and at most 2 hard places", () => {
  const hard = [/* 4 HardWords at indexes inside stop 3's German text, one of them "Flocke" */];
  const b = stopBuddy(FLOCKE, 2, "de", hard);
  assert.equal(b.story, FLOCKE.stops[2].text.de);
  assert.equal(b.storySoFar, `${FLOCKE.stops[0].summary} ${FLOCKE.stops[1].summary}`);
  assert.equal(b.questions.length, 2);
  assert.ok(b.hardSpots.length <= 2 && !b.hardSpots.some((s) => s.kind === "word" && s.word === "Flocke"));
  assert.equal(stopBuddy(FLOCKE, 0, "en", []).storySoFar, undefined);
});
test("the final buddy gets the whole story and the 3 final questions, no hard places", () => {
  const f = finalBuddy(FLOCKE, "en");
  assert.equal(f.story, storyText(FLOCKE, "en"));
  assert.equal(f.questions.length, 3);
  assert.deepEqual(f.hardSpots, []);
});
```

- [ ] **Step 2: Run** both test files — FAIL.
- [ ] **Step 3: Implement.** In `buildAgentPrompt`, when `storySoFar` is set, put before the story block: `WHAT HAPPENED BEFORE THIS PART (for context only. Don't ask about it):\n${storySoFar}` and title the story block `THE PART OF THE STORY THE CHILD JUST READ:`. `stopBuddy` uses `pickHardSpots(stopText(...), hardWords, 2, j.names)` and joins earlier summaries with a space.
- [ ] **Step 4: Run** — PASS; add the test file to `package.json`; `npm test`.
- [ ] **Step 5: Commit** `git commit -m "Add buddy inputs for journey stops and the final buddy"`

---

### Task 4: Shared child screens (pulled out of the Reading check)

**Files:**
- Create: `app/use-reading-recorder.ts`, `app/child-screens.tsx`
- Modify: `app/benchmark/page.tsx` (use them; behaviour unchanged)

**Interfaces:**
- Consumes: `startRecording` (`lib/recorder.ts`), `transcribe` (`lib/transcribe-client.ts`), `keytermsFor` (`lib/compare.ts`), `RecordBar`, `Stars` (`app/ui.tsx`).
- Produces:
  ```ts
  // app/use-reading-recorder.ts
  export function useReadingRecorder(opts: { lang: Language; maxSeconds: number; onRecorded: (a: Attempt) => void }): {
    phase: "idle" | "recording" | "checking"; level: number; elapsed: number; error: string | null;
    start(): Promise<void>; stop(text: string): Promise<void>; cancel(): void;
  };
  // app/child-screens.tsx
  export function ReadingCard(props: {
    paragraphs: string[]; lang: Language; picture?: ReactNode; recorder: ReturnType<typeof useReadingRecorder>;
    text: string; read: boolean; nextLabel: string; onNext: () => void; onRedo: () => void;
  }): JSX.Element; // story card + RecordBar; when read && idle the button becomes nextLabel; "Record the reading again" link
  export function DoneCard(props: { lang: Language; title: string; sub: string; button: string; onButton: () => void; note?: string }): JSX.Element; // Stars + texts + big button
  ```
  The `Attempt` built by `stop(text)` is the same as the Reading check's today: `sentence: text`, `language: lang`, Scribe with key terms and without, `browser` from the recorder, `note: ""`.

- [ ] **Step 1: Record the current behaviour.** Build, start the app, run the existing Reading check browser test (`node <scratchpad>/e2e-bench-redesign.cjs` and `e2e-bench-en.cjs`, which drive Start → Vorlesen/Read aloud → Stopp → questions → stars → results) and keep the output.
- [ ] **Step 2: Implement** the hook and the two components by moving the code out of `app/benchmark/page.tsx`; make the page use them.
- [ ] **Step 3: Verify:** `npx tsc --noEmit -p .`, `npm run lint`, `npm run build`, then rerun both browser tests — expected: same results as Step 1 (100% heard for the matching text, the same tiles, no page errors).
- [ ] **Step 4: Commit** `git commit -m "Share the child reading and stars screens"`

---

### Task 5: The landscape map

**Files:**
- Create: `app/story-map.tsx`; Modify: `app/globals.css`

**Interfaces:**
- Consumes: `Journey`, `PlaceId` (Task 1); `JourneyRun`, `NextStep` (Task 2).
- Produces:
  ```ts
  export function PlacePicture(props: { place: PlaceId; size?: number }): JSX.Element; // small square picture per place (mockup shapes)
  export function StoryMap(props: {
    journey: Journey; run: JourneyRun | null; language: Language; step: NextStep;
    onOpen: () => void; // today's stop or the final step
  }): JSX.Element;
  ```
- Drawing: the scene is one SVG with `viewBox="0 0 1280 600"` on `#DCEFD3`, using mockup A's shapes and these stop centres in story order: (130,470), (330,330), (540,420), (730,300), (910,430), (1050,240), (1180,420). Stop markers and their labels are **HTML buttons/labels positioned over the SVG in percent** (`left: x/1280`, `top: y/600`) so they are real, tappable controls; only today's stop (or the big tree for the final step) is enabled. Done = green circle with a tick; today = 56 px blue circle with halo and Flocke + owl beside it; later = white circle, grey number, `disabled`. Today's bar below: `PlacePicture`, "Heute · Stopp n" / "Today · Stop n", place name, teaser, big button ("Los geht's"/"Let's go" for stop 1, "Weiterlesen"/"Read on" after, "Letzte Fragen"/"Last questions" for the final step).
- Phones (`max-width: 600px`): the SVG wrapper keeps `min-width: 900px` inside a horizontally scrolling box, scrolled on mount so today's stop is centred.

- [ ] **Step 1: Implement** `PlacePicture` and `StoryMap` with the CSS.
- [ ] **Step 2: Verify visually:** a temporary page or the Task 6 page with a fixture run (stops 1–2 done) — take desktop (1280×800) and phone (Pixel 7) screenshots; check the labels don't overlap, today's stop is centred on the phone, no sideways scroll of the page itself (`document.documentElement.scrollWidth <= innerWidth`).
- [ ] **Step 3: Commit** `git commit -m "Add the landscape story map"`

---

### Task 6: The journey page

**Files:**
- Create: `app/earlier-attempts.tsx` (the current Speech test table, CSV and `AttemptDetails`, moved, read-only: no recording and no voice start)
- Modify: `app/page.tsx` (replace with the journey), `app/ui.tsx` (`PageNav` label "Story map"), `app/globals.css`

**Interfaces:**
- Consumes: everything above; `VoiceQuestions` (with `storySoFar`), `RecordBar`, `Steps`, `TopBar`, `PageNav` (`app/ui.tsx`).
- Produces: `export function EarlierSpeechTests(): JSX.Element` (collapsed `<details>` "Earlier speech tests", only rendered when old attempts exist).
- Page state: `view: "map" | "stop" | "final"` plus a local `showDone` flag for the stars screens. The stop shown is `nextStep(run)`; inside a stop the screen follows `stopPhase` (reading → questions) and `showDone` after `withStopDone`. Child words (pinned copy):

  | key | de | en |
  |---|---|---|
  | steps | Lesen · Fragen · Fertig | Read · Questions · Done |
  | next | Weiter zu den Fragen → | On to the questions → |
  | doneTitle / doneSub | Super gemacht! / Flocke und die kleine Eule gehen weiter. | Well done! / Flocke and the little owl walk on. |
  | toMap | Zur Karte | Back to the map |
  | endTitle / endSub | Ihr habt es geschafft! / Die kleine Eule ist wieder zu Hause. | You made it! / The little owl is home again. |

- Grown-ups area on the map screen (English): Reader box (defaults to the last reader used on any page), Deutsch/English toggle, "Skip the questions" shown on the questions screen as a grown-ups' link, "Start the journey again" when the run is finished or `unavailable`.
- This task covers the 7 stops only: when `nextStep` is `final`, today's bar shows "Letzte Fragen" but what it opens is Task 8.
- On load with no run for the reader+language, the map shows stop 1 as today's stop; the run is created (`newJourneyRun`) when the child presses the first button. Every change goes through `saveJourneyRun`.

- [ ] **Step 1: Move** the old page's table, CSV export and `AttemptDetails` into `app/earlier-attempts.tsx` (read-only); verify `npx tsc --noEmit -p .`.
- [ ] **Step 2: Implement** the new `app/page.tsx` flow and the nav label.
- [ ] **Step 3: Verify with a browser test** (new script in the scratchpad, fake ElevenLabs WebSocket as in the earlier tests; fake microphone playing an ElevenLabs TTS recording of stop 1's German text): reader "Test" → map shows stop 1 → Los geht's → Vorlesen → Stopp → Weiter zu den Fragen → Fragen starten (fake buddy records 2 answers and ends) → Super gemacht! → Zur Karte → stop 2 is today's stop and stop 1 shows a tick. Reload the page: stop 2 is still today's stop. Start stop 2, record, then reload before the questions: it reopens at the questions; use "Skip the questions": stop 3 unlocked. Switch Reader to "Leo": stop 1 is today's stop; switch back to "Test": stop 3. Expected: all of these hold, no page errors, no sideways scroll on phone size.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build` — pass.
- [ ] **Step 5: Commit** `git commit -m "Turn the Speech test into the story journey"`

---

### Task 7: Results for grown-ups and the final buddy's answers

**Files:**
- Create: `app/journey-results.tsx`, `lib/journey-csv.ts`; Test: `lib/journey-csv.test.ts`
- Modify: `app/page.tsx` (show results under the grown-ups area), `package.json`

**Interfaces:**
- Consumes: `Feedback`, `resultTiles` (`app/feedback.tsx`), `VoiceAnswers` (`app/voice-questions.tsx`), `analyse`, `sentenceRanges` (`lib/compare.ts`), `summariseVoice`, `readingWasSmooth`, `midSentencePausedShare`, `readingProfile`, `readingOnlyLine` (`lib/voice-questions.ts`), `reviewAfterQuestions`, `hardPlaceResults`, `describeReview` (`lib/review.ts`), Tasks 1–3.
- Produces:
  ```ts
  // lib/journey-csv.ts
  export const JOURNEY_CSV_HEADER: string[]; // reader, language, journey_version, stop, place, date, reading_s, wpm,
    // syllables_per_s, paused_pct, longest_pause_s, hard_words, understood, story_questions_pct,
    // hard_place_questions_pct, questions_skipped, words_to_practise, areas_to_improve, voice_answers
  export function journeyCsvRows(runs: JourneyRun[], settings: Settings): (string | number)[][]; // one row per stop with a reading
  // app/journey-results.tsx
  export function JourneyResults(props: { runs: JourneyRun[]; onChange: (run: JourneyRun) => void }): JSX.Element;
  ```
  The list shows each stop with a reading (date, place, wpm, understood yes/partly/not yet or "skipped", hard words); clicking one opens the tabbed `Feedback` for that stop (same tiles, What to work on, Answers with editable results that call `onChange`, Reading with timings, hard words and the words heard). A finished run also lists "Final questions" opening `VoiceAnswers` for `run.final`. "Export CSV" downloads `journeyCsvRows` with a BOM, as the other pages do.

- [ ] **Step 1: Write the failing test:**

```ts
test("one CSV row per stop with a reading, with the stop's place and the skipped flag", () => {
  const rows = journeyCsvRows([runWithTwoStops /* stop 1 answered, stop 2 skipped */], SETTINGS);
  assert.equal(rows.length, 2);
  const at = (name: string) => JOURNEY_CSV_HEADER.indexOf(name);
  assert.equal(rows[0][at("place")], "meadow");
  assert.equal(rows[1][at("stop")], 2);
  assert.equal(rows[1][at("questions_skipped")], "yes");
  assert.equal(rows[0][at("questions_skipped")], "no");
});
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** `lib/journey-csv.ts` and `app/journey-results.tsx`; wire them into the map screen.
- [ ] **Step 4: Verify:** the test passes; extend the Task 6 browser script: after stop 1, the grown-ups' list shows "Stop 1 · Blumenwiese" with an Understood value; clicking opens the four tabs; the CSV downloads with 1 row. `npm test`, `npm run lint`, `npm run build`.
- [ ] **Step 5: Commit** `git commit -m "Add journey results and CSV export"`

---

### Task 8: Final buddy, celebration, docs and release

**Files:**
- Modify: `app/page.tsx` (what the final step opens, and the celebration), `README.md`, `SPEC.md`, `lib/changelog.ts`

**Interfaces:**
- Consumes: `finalBuddy` (Task 3), `withFinal`, `nextStep` (Task 2), `DoneCard` (Task 4).

- [ ] **Step 1: Implement** the final step: when `nextStep(run).kind === "final"`, today's bar offers "Letzte Fragen"; it opens `VoiceQuestions` with `finalBuddy(...)`; on done → `withFinal` → `DoneCard` with endTitle/endSub and "Zur Karte"; the map then shows all stops ticked, the star on the big tree, and the grown-ups' "Start the journey again" (creates a new run; the old one stays in the results).
- [ ] **Step 2: Verify in the browser** with a fixture run where stops 1–7 are done (seed localStorage before load): Letzte Fragen → fake buddy (3 answers) → "Ihr habt es geschafft!" → map shows finished; the buddy received the whole story and "Speak only German" (inspect the fake socket's `conversation_initiation_client_data`). Start again → stop 1 is today's stop; the old run is still in the results.
- [ ] **Step 3: Docs:** README (the Speech test is now the story map: how a journey works, progress per reader and browser, Earlier speech tests); SPEC.md (Build plan, milestone 1 note; the Speech test section describes the journey); changelog entry in plain language at the top of `lib/changelog.ts`.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build`; push; wait for Vercel and check `/changelog` lists the entry and `/` shows the map.
- [ ] **Step 5: Commit and push** `git commit -m "Finish the story journey: final buddy, celebration, docs"` then `git push -u origin claude/upbeat-bell-et67lw`.
