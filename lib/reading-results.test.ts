// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse, type Attempt, type ScribeWord } from "./compare.ts";
import { FLOCKE, stopText } from "./journeys.ts";
import { newJourneyRun, stopStory, withReading } from "./journey-progress.ts";
import { JOURNEY_CSV_HEADER, journeyCsvRows } from "./journey-csv.ts";
import { analyseReading, readingCsvCells, readingCsvHeader, understandingOf, withoutNames } from "./reading-results.ts";
import { SETTINGS } from "./sentences.ts";
import { midSentencePausedShare, readingWasSmooth } from "./voice-questions.ts";

const now = new Date("2026-12-01T10:00:00Z");
const bare = (w: string) => w.replace(/[^\p{L}]/gu, "");

/** Stop 1 read word by word, 0.4 s a word; the words in `slow` take 1.6 s each (slow words, so hard words). */
function readingWithSlow(slow: string[]): Attempt {
  const text = stopText(FLOCKE, 0, "de");
  let t = 0;
  const words: ScribeWord[] = text.split(/\s+/).map((w) => {
    const d = slow.includes(bare(w)) ? 1.6 : 0.4;
    const word = { text: w, start: t, end: t + d };
    t += d + 0.1;
    return word;
  });
  return {
    id: "a1",
    createdAt: now.toISOString(),
    reader: "Sofia",
    language: "de",
    sentenceIndex: 0,
    sentence: text,
    note: "",
    recordingSeconds: t + 1,
    loudnessSpokenSeconds: t,
    scribeHints: { ok: true, text, words },
    scribePlain: { ok: true, text, words },
    browser: { ok: false, error: "Not used on this page" },
  };
}

const story = stopStory(newJourneyRun(FLOCKE, "Sofia", "de", "r1", now), 0);
const hardIn = (words: { word: string }[] | null) => (words ?? []).map((h) => h.word);

test("the story's names are never hard words: Flocke read slowly is left out, other slow words stay", () => {
  const a = readingWithSlow(["Flocke", "Einhorn", "Piepen"]);
  const raw = analyse(a, SETTINGS);
  // The reading itself does find Flocke slow (4 times at stop 1)…
  assert.equal(hardIn(raw.hardWords).filter((w) => w === "Flocke").length, 4);
  // …but it isn't counted.
  const r = analyseReading(a, story, SETTINGS);
  assert.deepEqual(hardIn(r.hardWords), ["Einhorn", "Piepen"]);
  assert.deepEqual(hardIn(withoutNames(raw.hardWords!, ["Flocke"])), ["Einhorn", "Piepen"]);
  // Names are matched without case or punctuation ("Flocke," at the start of a sentence too).
  assert.deepEqual(hardIn(withoutNames(raw.hardWords!, ["flocke"])), ["Einhorn", "Piepen"]);
});

test("names don't make a reading count as not flowing", () => {
  const a = readingWithSlow(["Flocke", "Einhorn", "Piepen"]);
  const raw = analyse(a, SETTINGS);
  const f = raw.fluency!;
  // Counting Flocke, 6 slow words in about 100 is over the limit (5 per 100) …
  assert.equal(readingWasSmooth(f.timeline.length, raw.hardWords!, midSentencePausedShare(f, SETTINGS), SETTINGS), false);
  // … without the name, 2 slow words: the reading flowed. Even when given the unfiltered analysis.
  assert.equal(understandingOf(a, raw, undefined, story, SETTINGS).smooth, true);
  assert.equal(understandingOf(a, analyseReading(a, story, SETTINGS), undefined, story, SETTINGS).smooth, true);
});

test("the CSV's hard words leave out Flocke, in the journey's CSV too", () => {
  const a = readingWithSlow(["Flocke", "Einhorn"]);
  const header = readingCsvHeader(false);
  const cells = readingCsvCells(a, undefined, story, SETTINGS, false);
  const hard = String(cells[header.indexOf("possible_hard_words")]);
  assert.match(hard, /^Einhorn \(slow/);
  assert.doesNotMatch(hard, /Flocke/);

  const run = withReading(newJourneyRun(FLOCKE, "Sofia", "de", "r1", now), 0, a);
  const [row] = journeyCsvRows([run], SETTINGS);
  const journeyHard = String(row[JOURNEY_CSV_HEADER.indexOf("possible_hard_words")]);
  assert.equal(journeyHard, hard);
});

test("the earlier Speech test's CSV keeps its columns, with the browser's recognition", () => {
  assert.deepEqual(
    ["attempt", "time", "reader", "language", ...readingCsvHeader(true)],
    [
      "attempt", "time", "reader", "language", "text", "note", "recording_s",
      "understood", "story_questions_pct", "hard_place_questions_pct", "reading_profile", "voice_answers",
      "words_to_practise", "areas_to_improve",
      "heard_scribe_hints_pct", "heard_scribe_plain_pct", "heard_browser_pct",
      "reading_s", "wpm", "syllables_per_s", "paused_pct", "longest_pause_s", "longest_pause_before",
      "pauses_over_1s", "word_timings_s", "possible_hard_words",
      "finished", "finished_backup_loudness", "expected_s", "spoke_loudness_s",
      "scribe_hints_text", "scribe_plain_text", "browser_text",
    ],
  );
  const a = readingWithSlow([]);
  assert.equal(readingCsvCells(a, undefined, story, SETTINGS, true).length, readingCsvHeader(true).length);
  assert.equal(readingCsvCells(a, undefined, story, SETTINGS, false).length, readingCsvHeader(false).length);
  const withBrowser = readingCsvCells(a, undefined, story, SETTINGS, true);
  assert.equal(withBrowser[readingCsvHeader(true).indexOf("browser_text")], "ERROR: Not used on this page");
});
