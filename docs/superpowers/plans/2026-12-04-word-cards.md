# Word Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After the voice buddy at each stop of the story map, show the child up to 3 word cards with her own hard words (3 pictures, or 3 Italian words, per card), speak the word when she finds the right one, bring missed words back at later stops, and show the results to grown-ups.

**Architecture:** The word list (every longer story word → a card entry with a picture or Italian choices) and the round logic (which 3 cards, in which order) are pure `lib/` modules tested with `node --test`. A stop's round is chosen once, when the questions end, and saved in the existing journey run (`StopRun.cards`). Pictures are inline SVG React components in `app/card-pictures/`, drawn in batches; a card whose pictures aren't drawn yet is never shown to the child. Word sounds are mp3 files made once by a script with ElevenLabs text-to-speech and served from `public/`.

**Tech Stack:** Next.js 16 App Router (client components), React 19, TypeScript, plain CSS (`app/globals.css`), `node --test` with type stripping (Node 22), ElevenLabs text-to-speech (script only, not at runtime).

**Spec:** `docs/superpowers/specs/2026-12-03-word-cards-design.md` (read it first). The nine approved sample pictures are in `docs/superpowers/specs/2026-12-03-word-card-samples/` (and on the canvas https://claude.ai/artifact/YMsgxba6oK5uysk6nATpBw).

## Global Constraints

- **A round has at most 3 cards.** Stop 1: up to 3 new words. From stop 2 on: up to **2** new words plus **1** earlier word whenever one is due; with fewer new words, earlier words fill the gap, still at most 3.
- **Earlier words, in this order:** words hard again at this stop that already had a card; words not right on the first try the last time they came up (oldest first); words waiting from earlier stops; words right on the first try that haven't come back yet. A missed word comes back until it is right on the first try; a right word comes back once; no word twice in a round. Cards not answered (skipped) count as not shown.
- **New words, in this order:** the stop's practice words as `reviewAfterQuestions` orders them (`meaning`, `sentence`, `reading`, `not_asked`); when the questions were skipped, the reading's hard words in story order. Never names (`journey.names`, i.e. Flocke) and never words `isAskableWord` rejects.
- **Each card has exactly 3 choices**: the right one and two others, shuffled once when the round is chosen (Fisher–Yates from the last element, `j = Math.floor(random() * (i + 1))`) and saved.
- **Child texts, exactly:**

  | | de | en |
  |---|---|---|
  | step bar | Lesen · Fragen · Wörter · Fertig | Read · Questions · Words · Done |
  | picture card | Welches Bild passt? | Which picture fits? |
  | Italian card | Was heißt das auf Italienisch? | What is it in Italian? |
  | wrong tap | Schau noch mal! | Look again! |
  | right tap | Super! | Great! |
  | next card | Weiter | Next |
  | speaker button (aria-label) | Wort anhören | Hear the word |
  | picture buttons (aria-label) | Bild 1 / Bild 2 / Bild 3 | Picture 1 / Picture 2 / Picture 3 |

  Grown-up texts are in English (`lang="en"`), as elsewhere in the app; the skip link reads "Skip the cards".
- **Look (from the approved samples):** choice border `5px solid #E1E6F0`, radius `26px`, white; right choice border `#1F9D57`, background `#E8F6EE`, a `44px` green (`#1F9D57`) tick badge top right; faded choices `opacity: 0.35`; word in Fredoka 600 (`var(--display)`), up to `60px`, with a leading article (der/die/das/the) in `#8A90A6`, weight 500; "Schau noch mal!" pill `#FFF1DF` on `#874200`; speaker button `60px` circle `#3A57D6`. Pictures: 200×200 viewBox, flat shapes in the story map's colours (`#DCEFD3`, `#C9E6B8`, `#3F8A4D`, `#4E9A5B`, `#8A6A47`, `#8CC8F0`, `#B9C2D0`, `#FFC94D`, `#F49AC1`, `#3A57D6`, owl `#B08A5B`/`#DCC39A`/`#8F6D45`).
- **Sounds:** `public/word-sounds/<de|en>/<entryId>.mp3`, made once by `scripts/make-word-sounds.mjs`; no new server route. The sound plays only after the right tap (she reads first). For Italian cards the German (or, in English mode, the English) word is spoken.
- **Never remove or rename a card entry id or a picture id once pushed**: saved rounds refer to them. Pictures may be redrawn.
- **Saved progress** stays in localStorage key `journey-runs-v1`; `StopRun.cards` is a new optional field, so older saved journeys keep working.
- **Project rules (CLAUDE.md):** every push adds an entry at the top of `lib/changelog.ts` (UTC time from `date -u +%Y-%m-%dT%H:%M:%SZ`, a short title, plain-language details for a non-developer owner; say when nothing visible changes yet); run `npm test`, `npm run lint`, `npm run build` before pushing; the ElevenLabs key is only `ELEVENLABS_API_KEY`, never `NEXT_PUBLIC_`. Every new `*.test.ts` file is added to the `"test"` script in `package.json`. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js-specific code (AGENTS.md).
- **Every task ends with "Finish"**: add the changelog entry, run the three checks, commit with the given message (ending with the session's attribution lines), and `git push -u origin claude/vigilant-hopper-xnagek`.

## Review Focus

1. **Leaving during the cards** (refresh, closed tab, "Back to the map") — coming back shows the same round at the first card not yet answered, with the same choice order. Pinned in Task 3 (`firstOpenCard`) and Task 4 (phase stays `cards`).
2. **Re-recording a stop after its questions or during its cards** — the new reading clears the stop's answers and its round. Pinned in Task 4.
3. **A stop with many hard words, or none** — at most 3 cards and the rest wait; with nothing to show the stop finishes straight away. Pinned in Task 3 and Task 4.
4. **Word forms, punctuation and homographs** ("Äste"/"Ästen", „Mama!“, "weiß" = knows at stop 2 but white at stop 6) — each finds its one card. Pinned in Task 2.
5. **Journeys saved before this change** — finished stops have no round, add nothing to the history and show no card results or CSV cells; a stop waiting at its questions gets cards. Pinned in Task 4 and Task 9.

---

### Task 1: Card entries and lookup

**Files:**
- Create: `lib/card-pictures.ts`, `lib/word-cards.ts`
- Test: `lib/word-cards.test.ts`
- Modify: `package.json` (add the test file)

**Interfaces:**
- Consumes: `normalizeWord` (`lib/compare.ts`), `Bilingual`, `Journey`, `FLOCKE` (`lib/journeys.ts`), `Language` (`lib/sentences.ts`).
- Produces:
  ```ts
  // lib/card-pictures.ts — every picture a card can show: id → what it shows, in English
  export const PICTURES = {
    berg: "a snowy mountain",
    hund: "a dog",
    fluss: "a winding river",
    eichhoernchen: "a squirrel holding a nut",
    fisch: "a yellow fish",
    schnecke: "a snail on a leaf",
    singen: "the little owl singing in the sun",
    schlafen: "the little owl asleep in its nest at night",
    zittern: "the little owl shivering in the snow",
  } as const satisfies Record<string, string>;
  export type PictureId = keyof typeof PICTURES;
  export function isPictureId(id: string): id is PictureId;

  // lib/word-cards.ts
  export type CardEntry = {
    id: string;            // lowercase ASCII (ä→ae, ö→oe, ü→ue, ß→ss), unique; also the sound file name
    display: Bilingual;    // shown and spoken; "" for a language with no forms
    italian: string;       // the Italian translation (the right answer of an Italian card)
    forms: { de: string[]; en: string[] }; // the story's forms, as normalizeWord() gives them
    stops?: number[];      // 0-based stops where these forms mean this entry (homographs only)
  } & (
    | { kind: "picture"; picture: PictureId; others: [PictureId, PictureId] }
    | { kind: "italian"; others: [string, string] }
  );
  export type CardDeck = { journeyId: string; version: string; entries: CardEntry[] };
  export const FLOCKE_CARDS: CardDeck; // journeyId "flocke", version "1"
  export function deckFor(journeyId: string, version: string): CardDeck | undefined;
  export function entryById(deck: CardDeck, id: string): CardEntry | undefined;
  /** The one entry for a story word at this stop; undefined when none, or more than one, fits. */
  export function entryAt(deck: CardDeck, language: Language, stop: number, word: string): CardEntry | undefined;
  export function rightChoice(e: CardEntry): string; // picture id, or e.italian
  export function choicesOf(e: CardEntry): [string, string, string]; // right choice first, then others
  /** Index = stop: the entries first met there (German text first, else English), each listed once. */
  export function entriesByFirstStop(deck: CardDeck, journey: Journey): CardEntry[][];
  ```
  In this task `FLOCKE_CARDS` holds only the three sample words: `berg` (der Berg / the mountain / la montagna; picture `berg`, others `hund`, `fluss`), `eichhoernchen` (das Eichhörnchen / the squirrel / lo scoiattolo; others `fisch`, `schnecke`), `zittern` (zittert / shivering / trema; picture `zittern`, others `singen`, `schlafen`). Task 2 completes it.

- [ ] **Step 1: Write the failing tests** in `lib/word-cards.test.ts`, with this inline deck:

  ```ts
  const deck: CardDeck = { journeyId: "test", version: "1", entries: [
    { id: "berg", display: { de: "der Berg", en: "the mountain" }, italian: "la montagna",
      forms: { de: ["berg"], en: ["mountain"] }, kind: "picture", picture: "berg", others: ["hund", "fluss"] },
    { id: "wissen", display: { de: "weiß", en: "" }, italian: "sa", forms: { de: ["weiss"], en: [] },
      stops: [1], kind: "italian", others: ["dorme", "mangia"] },
    { id: "weiss", display: { de: "weiß", en: "white" }, italian: "bianco", forms: { de: ["weiss", "weisse"], en: ["white"] },
      stops: [0, 5], kind: "picture", picture: "schnecke", others: ["hund", "fisch"] },
  ] };

  test("entryAt finds a story word's card by its form and stop", () => {
    assert.equal(entryAt(deck, "de", 4, "Berg,")?.id, "berg");
    assert.equal(entryAt(deck, "en", 4, "mountain.")?.id, "berg");
    assert.equal(entryAt(deck, "de", 1, "weiß")?.id, "wissen");
    assert.equal(entryAt(deck, "de", 5, "weiß")?.id, "weiss");
    assert.equal(entryAt(deck, "de", 3, "weiß"), undefined); // no entry for this stop
    assert.equal(entryAt(deck, "de", 0, "Hund"), undefined);
  });
  test("choices: the right one first", () => {
    assert.deepEqual(choicesOf(deck.entries[0]), ["berg", "hund", "fluss"]);
    assert.deepEqual(choicesOf(deck.entries[1]), ["sa", "dorme", "mangia"]);
    assert.equal(rightChoice(deck.entries[1]), "sa");
  });
  test("the Flocke deck and lookups", () => {
    assert.equal(deckFor("flocke", "1"), FLOCKE_CARDS);
    assert.equal(deckFor("flocke", "0"), undefined);
    assert.equal(entryById(deck, "berg"), deck.entries[0]);
    const first = entriesByFirstStop(FLOCKE_CARDS, FLOCKE).map((es) => es.map((e) => e.id));
    assert.ok(first[0].includes("zittern"));        // "zittert" at the meadow
    assert.ok(first[1].includes("eichhoernchen"));  // the forest
    assert.ok(first[3].includes("berg"));           // "Unten am Berg" at the rope bridge
    assert.equal(first.flat().filter((id) => id === "zittern").length, 1);
  });
  test("picture ids", () => {
    assert.equal(isPictureId("berg"), true);
    assert.equal(isPictureId("nope"), false);
  });
  ```

- [ ] **Step 2: Run** `node --test lib/word-cards.test.ts` — Expected: FAIL (modules not found).
- [ ] **Step 3: Implement** both modules with the interfaces above. `entryAt` normalizes the word with `normalizeWord`, keeps entries whose `forms[language]` contain it and whose `stops` (if any) contain `stop`, and returns the only match. `entriesByFirstStop` splits each stop's text on whitespace and normalizes each word.
- [ ] **Step 4: Run** `node --test lib/word-cards.test.ts` — Expected: PASS. Add the file to `package.json`'s test script; run `npm test` — all pass.
- [ ] **Step 5: Finish** — commit "Word cards: card entries and lookup".

---

### Task 2: The Flocke word list and its readable copy

**Files:**
- Modify: `lib/word-cards.ts` (complete `FLOCKE_CARDS`), `lib/card-pictures.ts` (every picture the deck uses)
- Create: `content/journeys/flocke-cards.md`
- Test: `lib/word-cards.test.ts`

**Interfaces:**
- Consumes: Task 1; `FLOCKE`, `isAskableWord` (`lib/voice-questions.ts`).
- Produces: the complete `FLOCKE_CARDS` and `PICTURES`. Later tasks rely on these entry ids: `sturm`, `ast` (Ast/Äste/Ästen), `zittern`, `ruecken`, `berg`, `eichhoernchen`, `fluss`, `mama`, `wissen` (weiß = knows, stop 2), `weiss` (white: weiße at stop 1, weiß at stop 6), `fest` (Fest = party, stop 7), `festhalten` (hält sich … fest, stop 3), `ploetzlich`, `endlich`, `wirklich`, `geheim`, `schoen`, `wild`, `hundert`.

Content rules (from the spec): a picture entry for every word that can be drawn (about 130 pictures in all); an Italian entry for words that can't be drawn: small words that hold sentences together, when/where/how much words, and ideas or actions you can't see (the spec's list: mein, kann, habe, zwischen, alle, jetzt, plötzlich, endlich, überall, oben, bisschen, wirklich, wollt, kenne, bleibt, gibt, beginnt, geschafft, schwer, …); `geheim`, `schoen`, `wild`, `hundert` are pictures. One entry per word whatever its form; nouns displayed with their article ("der Berg", "die Äste" when the story only has the plural); verbs and adjectives in one form the child knows from the story, usually the one it uses most; English nouns with "the". Feelings and actions are drawn as a story moment (`zittern`: the owl shivering in the snow; `angst`: Flocke frozen on the wobbly bridge). Each picture entry's two others are clearly different in meaning but in the same style and, where it fits, with the same characters or kind of scene (`zittern` → `singen`, `schlafen`); others may be other entries' pictures or extra pictures added to `PICTURES` only for this. Each Italian entry's two others are clearly different Italian words. English words map to the same entries where the meaning matches; an English word with no German counterpart gets its own entry (German forms `[]`, display de `""`). If the coverage test asks for "über"/"Über" (a known bug: `isAskableWord` doesn't drop it because of the umlaut; fixing it is a separate task), give it an Italian entry (`ueber`, sopra): it is harmless once the bug is fixed.

`flocke-cards.md` starts with a short explanation for the owner and teacher, then one section per stop (the stop where each word is first met, as `entriesByFirstStop`), one line per entry:
`- **der Berg** · the mountain · la montagna — picture: a snowy mountain; others: a dog, a winding river`
`- **plötzlich** · suddenly · all'improvviso — Italian: all'improvviso, lentamente, di notte`

- [ ] **Step 1: Write the failing tests:**

  ```ts
  test("every longer word of every stop has exactly one card, in both languages", () => {
    for (const lang of ["de", "en"] as const) FLOCKE.stops.forEach((s, stop) => {
      for (const w of s.text[lang].split(/\s+/)) {
        const n = normalizeWord(w);
        if (!n || !isAskableWord(w) || FLOCKE.names.map(normalizeWord).includes(n)) continue;
        const fits = FLOCKE_CARDS.entries.filter((e) => e.forms[lang].includes(n) && (!e.stops || e.stops.includes(stop)));
        assert.equal(fits.length, 1, `${lang} stop ${stop + 1}: "${w}" fits ${fits.map((e) => e.id).join(", ") || "nothing"}`);
      }
    });
  });
  test("entries are well formed", () => {
    // ids unique and /^[a-z0-9-]+$/; every form equals normalizeWord(form); display[lang] is non-empty
    // exactly when forms[lang] is non-empty; italian is non-empty
  });
  test("each card has three different choices that exist", () => {
    // picture: picture and both others are keys of PICTURES and all three differ;
    // italian: italian and both others are non-empty and all three differ
  });
  test("word forms, punctuation and homographs find their card", () => {
    assert.equal(entryAt(FLOCKE_CARDS, "de", 0, "Äste")?.id, "ast");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "Ästen")?.id, "ast");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "„Mama!“")?.id, "mama");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 1, "weiß")?.id, "wissen");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 5, "weiß")?.id, "weiss");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 2, "fest.")?.id, "festhalten");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 6, "Fest.")?.id, "fest");
    assert.equal(entryAt(FLOCKE_CARDS, "de", 0, "Flocke"), undefined);
    for (const id of ["ploetzlich", "endlich", "wirklich"]) assert.equal(entryById(FLOCKE_CARDS, id)?.kind, "italian", id);
    for (const id of ["berg", "zittern", "geheim", "schoen", "wild", "hundert"]) assert.equal(entryById(FLOCKE_CARDS, id)?.kind, "picture", id);
  });
  test("the readable copy lists every card", () => {
    const md = readFileSync(new URL("../content/journeys/flocke-cards.md", import.meta.url), "utf8");
    // for each entry: md includes display.de (if any), display.en (if any) and italian;
    // picture entries: PICTURES[picture] and both others' descriptions; italian entries: both others
  });
  ```
  Write the commented assertions out in full.
- [ ] **Step 2: Run** `node --test lib/word-cards.test.ts` — Expected: FAIL, listing the uncovered words.
- [ ] **Step 3: Write the entries and pictures** until the coverage test passes, following the content rules; then write `flocke-cards.md`.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Finish** — changelog: the word list is ready for review in `content/journeys/flocke-cards.md` (nothing changes in the app yet); commit "Word cards: the Flocke word list".

---

### Task 3: Choosing a round of cards

**Files:**
- Create: `lib/word-card-round.ts`
- Test: `lib/word-card-round.test.ts`; `package.json`

**Interfaces:**
- Consumes: Task 1 (`CardDeck`, `CardEntry`, `entryAt`, `entryById`, `rightChoice`, `choicesOf`); `HardWord`, `normalizeWord`, `sentenceRanges`, `splitSentences` (`lib/compare.ts`); `Review` (`lib/review.ts`); `isAskableWord`.
- Produces:
  ```ts
  export const CARDS_PER_ROUND = 3;
  export const NEW_WHEN_EARLIER_DUE = 2;
  export type Candidate = { entryId: string; word: string; sentence: string; stop: number }; // word: the form she read; sentence: where it was hard
  export type CardShown = Candidate & {
    isNew: boolean;
    right: string;          // the right choice
    choices: string[];      // the 3 choices, in screen order
    wrongTaps: string[];    // wrong choices tapped, each once, in order
    answeredAt: string | null;
  };
  export type CardRound = { chosenAt: string; cards: CardShown[]; waiting: Candidate[]; skipped?: boolean };

  /** The words to turn into cards, most important first: the review's words, else the hard words in story order. */
  export function practiceOrder(review: Review | null, hardWords: HardWord[]): string[];
  /** This stop's words that have a card, most important first, one per entry. */
  export function cardCandidates(opts: {
    deck: CardDeck; language: Language; stop: number; text: string;
    ordered: string[]; hardWords: HardWord[]; names: string[];
    canShow?: (e: CardEntry) => boolean; // false: leave the word out (its pictures aren't drawn yet)
  }): Candidate[];
  /** Earlier words due to come back, most urgent first (missed oldest first, then waiting, then right once). */
  export function dueWords(earlier: CardRound[]): Candidate[];
  /** The round for a stop, or null when there is nothing to show. */
  export function chooseRound(opts: {
    deck: CardDeck; candidates: Candidate[]; earlier: CardRound[]; // earlier stops' rounds, in stop order
    now: Date; random: () => number;
  }): CardRound | null;
  export function withCardTap(round: CardRound, cardIndex: number, choice: string, now: Date): CardRound;
  export function rightFirstTry(card: CardShown): boolean; // answered with no wrong tap
  export function roundFinished(round: CardRound): boolean; // every card answered
  export function firstOpenCard(round: CardRound): number;  // first unanswered card, else the last card
  ```
  `cardCandidates` skips names, words `isAskableWord` rejects, words with no entry (`entryAt`), entries already listed and entries `canShow` rejects; the sentence is the one holding the first hard word with the same `normalizeWord` form (via `sentenceRanges`/`splitSentences`; `HardWord.index` counts the text's words), else the first sentence containing the word. `chooseRound`: candidates whose entry was answered in an earlier round are "hard again" and go to the front of the earlier words; the rest are new. `dueWords` treats unanswered cards and `waiting` as waiting.

- [ ] **Step 1: Write the failing tests** with an inline deck of Italian entries `a`…`f` (`forms` = their id, `others` = `["<id>-x", "<id>-y"]`), `cand(id, stop = 0)` making a `Candidate`, and `answered(round, missed: string[] = [])` answering every card (one wrong tap first for ids in `missed`):

  ```ts
  test("the first stop: up to 3 new cards; the rest wait", () => {
    const round = chooseRound({ deck, candidates: ["a", "b", "c", "d", "e"].map((id) => cand(id)), earlier: [], now, random: () => 0 })!;
    assert.deepEqual(round.cards.map((c) => [c.entryId, c.isNew]), [["a", true], ["b", true], ["c", true]]);
    assert.deepEqual(round.waiting.map((c) => c.entryId), ["d", "e"]);
    assert.deepEqual(round.cards[0].choices, ["a-x", "a-y", "a"]); // Fisher–Yates with random() = 0
    assert.equal(round.cards[0].right, "a");
  });
  test("from the second stop: 2 new cards and 1 earlier word when one is due", () => {
    const stop1 = answered(chooseRound({ deck, candidates: [cand("a")], earlier: [], now, random: () => 0 })!, ["a"]);
    const round = chooseRound({ deck, candidates: ["b", "c", "d"].map((id) => cand(id, 1)), earlier: [stop1], now, random: () => 0 })!;
    assert.deepEqual(round.cards.map((c) => [c.entryId, c.isNew]), [["b", true], ["c", true], ["a", false]]);
    assert.deepEqual(round.waiting.map((c) => c.entryId), ["d"]);
  });
  ```
  And, by name with these assertions:
  - "earlier words fill the gap": 1 new candidate and 3 due → `[new, earlier, earlier]`.
  - "nothing to show": no candidates, nothing due → `null`.
  - "earlier words in order": a hard-again word, then missed words (the older stop first), then waiting words, then right-once words.
  - "a missed word comes back until right first time; a right word comes back once": after showings missed → missed → right, it is no longer due; after one right showing it is due once, then not again.
  - "skipped cards wait": a round with `skipped: true` and an unanswered card puts that word in `dueWords` as waiting.
  - "taps": a wrong tap is kept once even if tapped twice; the right tap sets `answeredAt`; taps after that change nothing; `rightFirstTry` false after a wrong tap; `roundFinished` and `firstOpenCard` (first unanswered; the last card when all are answered).
  - "practiceOrder": with a review, its `words` order; without, the hard words sorted by `index`.
  - "cardCandidates": with a deck whose entries have forms `eule`, `zittert`, text `"Die kleine Eule zittert. Flocke sieht die Eule."` and hard words "Eule" (index 2), "zittert" (3), "Flocke" (4), "Eule" (7), "die" (6) and `ordered = practiceOrder(null, hardWords)`: candidates are `eule` then `zittert`, `eule`'s sentence is `"Die kleine Eule zittert."`; with `canShow: (e) => e.id !== "eule"` only `zittert`.
- [ ] **Step 2: Run** `node --test lib/word-card-round.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** `lib/word-card-round.ts` with the interfaces above.
- [ ] **Step 4: Run** `node --test lib/word-card-round.test.ts`, then add it to `package.json` and run `npm test` — Expected: PASS.
- [ ] **Step 5: Finish** — commit "Word cards: choosing a round".

---

### Task 4: Rounds in the journey

**Files:**
- Modify: `lib/journey-progress.ts`
- Create: `lib/journey-cards.ts`
- Test: `lib/journey-progress.test.ts`, `lib/journey-cards.test.ts`; `package.json`

**Interfaces:**
- Consumes: Tasks 2–3; `analyseReading`, `understandingOf`, `stopStory` (existing).
- Produces:
  ```ts
  // lib/journey-progress.ts
  export type StopRun = { reading: Attempt | null; voice?: VoiceResult; questionsSkipped?: boolean; cards?: CardRound; finishedAt: string | null };
  export function stopPhase(run: JourneyRun, index: number): "reading" | "questions" | "cards" | "done"; // "cards": answered or skipped questions, not finished
  export function withQuestionsDone(run: JourneyRun, index: number, voice: VoiceResult | null): JourneyRun; // voice, or questionsSkipped: true; finishedAt stays null
  export function withCards(run: JourneyRun, index: number, round: CardRound): JourneyRun;
  export function withStopFinished(run: JourneyRun, index: number, now: Date): JourneyRun;
  export function earlierRounds(run: JourneyRun, index: number): CardRound[]; // rounds of stops before index, in order
  // withStopDone keeps its behaviour: withStopFinished(withQuestionsDone(...)). withReading still resets the stop to { reading, finishedAt: null }.

  // lib/journey-cards.ts
  /** The round for a stop whose questions are done or skipped; null when there is no deck, no reading or nothing to show. */
  export function chooseStopRound(run: JourneyRun, index: number, settings: Settings, now: Date,
    random: () => number, canShow?: (e: CardEntry) => boolean): CardRound | null;
  ```
  `chooseStopRound`: `deckFor(run.journeyId, run.version)`, `stopStory(run, index)`, hard words from `analyseReading`, review from `understandingOf(...).review` when the stop has `voice`, `practiceOrder` → `cardCandidates` → `chooseRound` with `earlierRounds(run, index)`.

- [ ] **Step 1: Write the failing tests.** In `lib/journey-cards.test.ts`, build readings like `lib/journey-csv.test.ts` does, but with chosen words slow: each word lasts 0.4 s with 0.1 s between words, a slow word (the first occurrence of each chosen word) lasts 2.4 s; Scribe hears every word, with and without hints.

  ```ts
  test("questions skipped: the stop's slow words become cards in story order, the rest wait", () => {
    let run = newJourneyRun(FLOCKE, "S", "de", "r", now);
    run = withQuestionsDone(withReading(run, 0, slowReading(run, 0, ["Sturm", "Äste", "zittert", "Rücken", "Flocke"])), 0, null);
    const round = chooseStopRound(run, 0, SETTINGS, now, () => 0)!;
    assert.deepEqual(round.cards.map((c) => c.entryId), ["sturm", "ast", "zittern"]);
    assert.deepEqual(round.waiting.map((c) => c.entryId), ["ruecken"]);
    assert.equal(round.cards[1].word, "Äste");
  });
  ```
  And, by name with these assertions:
  - "the English journey uses English words": an `en` run with "storm" slow → first card `sturm`.
  - "a word missed at stop 1 comes back at stop 2": stop 1's round answered with `sturm` missed and saved with `withCards`/`withStopFinished`; stop 2 with three slow words → 3 cards, the last `{ entryId: "sturm", isNew: false }`.
  - "pictures not drawn yet are left out": `canShow: (e) => e.id !== "sturm"` → cards start with `ast`.
  - "no hard words: no round": a reading with no slow words → `null`.

  In `lib/journey-progress.test.ts`:
  - "phases": reading → questions → (`withQuestionsDone`) cards → (`withStopFinished`) done; `withQuestionsDone(run, i, null)` sets `questionsSkipped`; with a round saved and none answered, the phase is still `cards` (resume).
  - "re-recording clears the answers and the round": `withReading` on a stop with `voice` and `cards` → no `voice`, no `cards`, phase `questions`.
  - "journeys saved before the cards": a stop finished with `withStopDone` has no `cards` and `earlierRounds` skips it; the existing tests still pass.
- [ ] **Step 2: Run** `node --test lib/journey-cards.test.ts lib/journey-progress.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** the changes and `lib/journey-cards.ts`.
- [ ] **Step 4: Run** `npm test` (with the new file added to `package.json`) — Expected: PASS.
- [ ] **Step 5: Finish** — changelog: groundwork, nothing visible yet; commit "Word cards: rounds in the journey".

---

### Task 5: Word sounds

**Files:**
- Create: `scripts/make-word-sounds.mjs`, `public/word-sounds/de/*.mp3`, `public/word-sounds/en/*.mp3`
- Test: `lib/word-sounds.test.ts`; `package.json`
- Modify: `README.md` (how to make the sounds again)

**Interfaces:**
- Consumes: `FLOCKE_CARDS` (imported from `../lib/word-cards.ts`; Node 22 strips the types).
- Produces: one mp3 per entry and per language whose `forms` are non-empty, at `public/word-sounds/<lang>/<id>.mp3`, saying `display[lang]`.

Script behaviour: needs `ELEVENLABS_API_KEY` (in a Claude Code cloud session the proxy adds the real key, so `ELEVENLABS_API_KEY=placeholder` works); voice from `ELEVENLABS_VOICE_ID`, else the agent's voice (`GET /v1/convai/agents/${ELEVENLABS_AGENT_ID || "agent_3801m8ep0vmnf13ry09tgevgkf8p"}` → `conversation_config.tts.voice_id`, as `scripts/setup-agent.mjs` uses the agent); `POST /v1/text-to-speech/<voice>?output_format=mp3_44100_64` with `{ text, model_id: "eleven_multilingual_v2", language_code: lang, voice_settings: { speed: 0.85 } }`; skips files that exist unless `--force`; prints what it made.

- [ ] **Step 1: Write the failing test** `lib/word-sounds.test.ts`: for every entry and each language with forms, `statSync("public/word-sounds/<lang>/<id>.mp3").size` is between 1 000 and 100 000 bytes.
- [ ] **Step 2: Run** `node --test lib/word-sounds.test.ts` — Expected: FAIL (no files).
- [ ] **Step 3: Write the script and run it:** `ELEVENLABS_API_KEY=placeholder node scripts/make-word-sounds.mjs`. Listen to three files (or check sizes and durations with `ffprobe` if present) to be sure they are the word, not silence.
- [ ] **Step 4: Run** `npm test` (file added to `package.json`) — Expected: PASS. Add a README section: what the sounds are, when to re-run the script, `--force`.
- [ ] **Step 5: Finish** — changelog: the word sounds were made in the buddy's voice (a few thousand characters of ElevenLabs use, once); commit "Word cards: word sounds".

---

### Task 6: Picture registry, the sample pictures and the cards page

**Files:**
- Create: `app/card-pictures/index.tsx`, `app/card-pictures/parts.tsx`, `app/card-pictures/samples.tsx`, `app/word-cards/page.tsx`
- Modify: `app/page.tsx` (a link under "For grown-ups"), `app/globals.css`

**Interfaces:**
- Consumes: `PICTURES`, `PictureId` (Task 1), `FLOCKE_CARDS`, `entriesByFirstStop`, `choicesOf` (Tasks 1–2), `FLOCKE`.
- Produces:
  ```tsx
  // app/card-pictures/index.tsx
  export type Drawing = () => ReactElement; // the inside of a 200×200 viewBox
  export const DRAWINGS: Partial<Record<PictureId, Drawing>>; // merged from samples.tsx and the batch files (Tasks 10–12)
  export function isDrawn(id: PictureId): boolean;
  export function canShowEntry(e: CardEntry): boolean; // Italian cards always; picture cards when all 3 pictures are drawn
  export function CardPicture({ id, size }: { id: PictureId; size?: number }): ReactElement;
  // <svg viewBox="0 0 200 200" aria-hidden="true">; not drawn yet: a grey box with PICTURES[id] written on it

  // app/card-pictures/parts.tsx — the characters, drawn the same everywhere
  export function Owl(props: { x: number; y: number; eyes: "open" | "happy" | "asleep" | "worried"; wings: "folded" | "raised" | "hugging"; beak?: "closed" | "open"; feet?: boolean }): ReactElement;
  export function Flocke(props: { x: number; y: number; scale?: number }): ReactElement; // as FlockeAndOwl in app/story-map.tsx
  ```
  `samples.tsx` exports the nine pictures from `docs/superpowers/specs/2026-12-03-word-card-samples/*.svg` (ids `berg`, `hund`, `fluss`, `eichhoernchen`, `fisch`, `schnecke`, `singen`, `schlafen`, `zittern`), same shapes and colours, the owl scenes using `Owl`.

The cards page (`/word-cards`, metadata title "Word cards", `TopBar` with `PageNav current="map"`): for grown-ups, in English. One section per stop ("Stop n · <place name>") listing the entries first met there (`entriesByFirstStop`): German · English · Italian, then the three choices (`CardPicture` at 120 px with the right one marked "right", or the three Italian words). At the top: how many cards, how many with pictures, how many pictures drawn, how many Italian. Under "For grown-ups" on the map (`app/page.tsx`), a line with a `next/link` link "See all word cards".

- [ ] **Step 1: Write the registry, parts and samples**, then the page and the link.
- [ ] **Step 2: Run** `npm run lint` and `npm run build` — Expected: pass; `/word-cards` is a static route.
- [ ] **Step 3: Look at it:** `npm run dev`, then a Playwright screenshot of `http://localhost:3000/word-cards` at 1280×900 (scratchpad script). Expected: the nine sample pictures look like the canvas samples; every other picture shows its placeholder.
- [ ] **Step 4: Finish** — changelog: a grown-ups' page lists every word card (pictures still being drawn); commit "Word cards: picture registry and the cards page".

---

### Task 7: The card screen

**Files:**
- Create: `app/card-round.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `CardRound`, `CardShown`, `firstOpenCard`, `rightFirstTry` (Task 3), `entryById` (Task 1), `CardPicture` (Task 6).
- Produces:
  ```tsx
  export function CardRoundScreen(props: {
    round: CardRound; deck: CardDeck; language: Language;
    onTap: (cardIndex: number, choice: string) => void; // the parent saves it; the screen follows `round`
    onFinish: () => void;                               // "Weiter" on the last card
    footer?: ReactNode;                                 // the grown-ups' "Skip the cards"
  }): ReactElement;
  export function playWordSound(language: Language, entryId: string): void; // new Audio(`/word-sounds/${language}/${entryId}.mp3`).play(), errors ignored
  ```

Behaviour (texts and look: Global Constraints):
- Shows one card at a time, starting at `firstOpenCard(round)` (kept in component state); the question line, the word (`display[language]` of the entry, else the saved `word`), the three choices from `card.choices` in a row (`grid-template-columns: repeat(3, minmax(0, 1fr))`, so they shrink on a phone), and a feedback area of fixed height so nothing jumps.
- A choice in `card.wrongTaps` is faded; the card then shows "Schau noch mal!". Tapping a faded choice does nothing.
- Right tap: `onTap`, then `playWordSound` in the same click handler (browsers allow sound only from a tap). The answered card shows the right choice green with the tick, the others faded, "Super!", the speaker button (plays the sound again), the saved `sentence` with the saved `word` in bold, and "Weiter". "Weiter" goes to the next card, or calls `onFinish` after the last one.
- A card whose entry is missing from the deck shows its saved word, its sentence and "Weiter".
- Italian cards show the three Italian words as large text buttons instead of pictures.

- [ ] **Step 1: Write the component and its styles.**
- [ ] **Step 2: Run** `npm run lint` and `npm run build` — Expected: pass. (It is seen in the app in Task 8.)
- [ ] **Step 3: Finish** — changelog: groundwork, nothing visible yet; commit "Word cards: the card screen".

---

### Task 8: Cards in the stop flow

**Files:**
- Modify: `app/page.tsx`, `SPEC.md`, `README.md`

**Interfaces:**
- Consumes: Tasks 4, 6, 7: `stopPhase`, `withQuestionsDone`, `withCards`, `withStopFinished`, `chooseStopRound`, `withCardTap`, `canShowEntry`, `CardRoundScreen`, `deckFor`.

Changes in `app/page.tsx`:
- `CHILD.steps`: `["Lesen", "Fragen", "Wörter", "Fertig"]` / `["Read", "Questions", "Words", "Done"]`; the stop's step bar is at 3 on the stars screen, 2 on the cards, 1 on the questions, else 0. The final buddy's step bar shows `[steps[1], steps[3]]`.
- The buddy's `onDone` and "Skip the questions" call a new `finishQuestions(index, voice | null, visit)` instead of `finishStop`: within one `updateRun`, `withQuestionsDone`, then `chooseStopRound(run, index, SETTINGS, new Date(), Math.random, canShowEntry)`; a round → `withCards`; none → `withStopFinished` and the stars screen. The visit check stays as in `finishStop`.
- The stop screen shows `CardRoundScreen` when the phase is `cards` and the stop has a round: `onTap` saves `withCardTap` through `updateRun`; `onFinish` finishes the stop (`withStopFinished`) and shows the stars screen; the footer is a grown-ups' "Skip the cards" link that saves the round with `skipped: true`, finishes the stop and shows the stars screen.
- Opening today's stop in the `cards` phase goes straight to the cards (resume); "Back to the map" works on the cards as on the questions.
- `SPEC.md`: describe the word cards in the story map paragraph of the Voice section and in the Help system section, linking the design; `README.md`: the cards page and the sounds.

- [ ] **Step 1: Make the changes.**
- [ ] **Step 2: Run** `npm test`, `npm run lint`, `npm run build` — Expected: pass.
- [ ] **Step 3: Check the flow in the browser:** `npm run dev`; in a Playwright script, seed `localStorage["journey-runs-v1"]` with a run (reader "Test") whose stop 1 has a reading with slow words whose pictures are among the nine samples or are Italian entries (build it with the Task 4 helpers in a small Node script that prints the JSON), `questionsSkipped`, and a round from `chooseStopRound`; type "Test" in the Reader box, press "Weiterlesen". Expected: the cards screen; a wrong tap fades that picture and shows "Schau noch mal!"; the right tap shows the tick, "Super!", the sentence and "Weiter"; after the last card, the stars screen; the map then opens stop 2. Reload mid-round: the same card comes back. Screenshots at 1280×800 and 390×844 (scratchpad).
- [ ] **Step 4: Finish** — changelog: after the buddy, up to 3 word cards with her hard words (only words whose pictures are drawn so far, plus Italian ones); commit "Word cards: cards after the buddy".

---

### Task 9: Results for grown-ups

**Files:**
- Modify: `lib/word-card-round.ts`, `lib/journey-csv.ts`, `app/feedback.tsx`, `app/attempt-feedback.tsx`, `app/journey-results.tsx`
- Create: `app/card-results.tsx`
- Test: `lib/word-card-round.test.ts`, `lib/journey-csv.test.ts`

**Interfaces:**
- Consumes: Tasks 1, 3, 4.
- Produces:
  ```ts
  // lib/word-card-round.ts
  /** For the CSV: "der Berg (new, picture, right first time) | plötzlich (earlier, Italian, 3 tries) | …" and "2 of 3". */
  export function describeRound(round: CardRound | undefined, deck: CardDeck | undefined, language: Language): { cards: string; rightFirstTry: string };
  // tries = wrongTaps.length + 1; an unanswered card is "not answered"; the word is display[language], else the saved word; no round → both ""
  ```
  ```tsx
  // app/card-results.tsx — a table: Word · New or earlier · Picture or Italian · Result ("Right first time" / "n tries" / "Not answered");
  // "The cards were skipped by a grown-up." when round.skipped
  export function CardResults(props: { round: CardRound; deck: CardDeck | undefined; language: Language }): ReactElement;
  ```
  `Feedback` and `AttemptFeedback` gain `workExtra?: ReactNode`, shown in the "What to work on" tab under the words and areas (also when there is no review, e.g. questions skipped). `JourneyResults` passes `<CardResults>` for a stop with `cards`. `JOURNEY_CSV_HEADER` gains `"cards"` and `"cards_right_first_try"` right after `"questions_skipped"`, filled by `describeRound`.

- [ ] **Step 1: Write the failing tests:** `describeRound` for a round with one card right first time, one with 2 wrong taps, one unanswered, an Italian card, and `undefined` → `{ cards: "", rightFirstTry: "" }`; in `lib/journey-csv.test.ts`, the header has the two columns after `questions_skipped`, a stop with a round fills them, and a stop finished before the cards leaves them empty.
- [ ] **Step 2: Run** `node --test lib/word-card-round.test.ts lib/journey-csv.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** `describeRound`, the CSV columns, `CardResults` and the `workExtra` props.
- [ ] **Step 4: Run** `npm test`, `npm run lint`, `npm run build` — Expected: pass. Check in the browser with the Task 8 seed: the stop's results show the cards under "What to work on".
- [ ] **Step 5: Finish** — changelog: each stop's results and the CSV show the word cards; commit "Word cards: results for grown-ups".

---

### Tasks 10–12: The pictures, in three batches

Task 10: stops 1–2 · Task 11: stops 3–5 · Task 12: stops 6–7 and the complete set.

**Files:**
- Create: `app/card-pictures/stops-1-2.tsx` (Task 10), `stops-3-5.tsx` (Task 11), `stops-6-7.tsx` (Task 12)
- Modify: `app/card-pictures/index.tsx` (merge each file into `DRAWINGS`), `app/card-pictures/parts.tsx` (new shared characters as they are needed: the squirrel, the glow-worms, Mama Eule)

**Interfaces:**
- Consumes: Task 6 (`Drawing`, `DRAWINGS`, `Owl`, `Flocke`), `PICTURES`.
- Produces: a drawing for every picture id used (as `picture` or as one of `others`) by the entries first met in the batch's stops and not drawn yet. List them with:
  ```bash
  node -e 'Promise.all([import("./lib/word-cards.ts"), import("./lib/journeys.ts")]).then(([c, j]) => { const by = c.entriesByFirstStop(c.FLOCKE_CARDS, j.FLOCKE); for (const s of [0, 1]) console.log(s + 1, [...new Set(by[s].flatMap((e) => e.kind === "picture" ? [e.picture, ...e.others] : []))].join(" ")); })'
  ```
  (change `[0, 1]` to the batch's 0-based stops; skip ids already in `DRAWINGS`).

Drawing rules (spec): flat shapes in the map's colours on a light background per picture, like the samples; the same characters drawn the same way; feelings and actions as a moment from the story; the meaning must be clear at 120 px; on each card the right picture never stands out by style, and the two others are clearly different in meaning.

- [ ] **Step 1: Draw the batch's pictures** and merge them into `DRAWINGS`.
- [ ] **Step 2: Run** `npm run lint` and `npm run build` — Expected: pass.
- [ ] **Step 3: Look at every card of the batch:** Playwright screenshots of `/word-cards` (1280 px wide, deviceScaleFactor 1). For each card check the three rules above; redraw what fails. Expected: no placeholder left for the batch's entries.
- [ ] **Step 4 (Task 12 only): Make the set complete:** type `DRAWINGS` as `Record<PictureId, Drawing>`; `npm run build` must pass, proving every picture is drawn; the cards page shows no placeholder.
- [ ] **Step 5: Finish** — changelog: the pictures for stops n–m are drawn; check them on the cards page (for Task 12: every card can now come up); commit "Word cards: pictures for stops n–m".
