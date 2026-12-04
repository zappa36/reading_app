// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOCKE, stopText } from "./journeys.ts";
import {
  newJourneyRun,
  withCards,
  withQuestionsDone,
  withReading,
  withStopDone,
  withStopFinished,
  type JourneyRun,
} from "./journey-progress.ts";
import type { CardShown } from "./word-card-round.ts";
import { JOURNEY_CSV_HEADER, journeyCsvRows } from "./journey-csv.ts";
import { SETTINGS } from "./sentences.ts";
import type { Attempt, ScribeWord } from "./compare.ts";
import type { VoiceResult } from "./voice-questions.ts";

const now = new Date("2026-12-01T10:00:00Z");

/** A reading of one stop where Scribe heard every word, a word every half second. */
function readingOf(run: JourneyRun, index: number): Attempt {
  const text = stopText(FLOCKE, index, run.language);
  const words: ScribeWord[] = text.split(/\s+/).map((w, i) => ({ text: w, start: i * 0.5, end: i * 0.5 + 0.4 }));
  return {
    id: `a${index}`,
    createdAt: now.toISOString(),
    reader: run.reader,
    language: run.language,
    sentenceIndex: 0,
    sentence: text,
    note: "",
    recordingSeconds: words.length * 0.5 + 1,
    loudnessSpokenSeconds: words.length * 0.4,
    scribeHints: { ok: true, text, words },
    scribePlain: { ok: true, text, words },
    browser: { ok: false, error: "Not used on this page" },
  };
}

const [q1, q2] = FLOCKE.stops[0].questions;
const voice: VoiceResult = {
  conversationId: "c1",
  startedAt: now.toISOString(),
  endedAt: now.toISOString(),
  language: "de",
  hardSpots: [],
  transcript: [],
  answers: [
    { kind: "overall", target: q1.de, question: q1.de, answer: "Eine kleine Eule", result: "right", reason: "Named the owl." },
    { kind: "overall", target: q2.de, question: q2.de, answer: "Weiß ich nicht", result: "not_yet", reason: "No reason given." },
  ],
};

/** Stop 1 read and answered, stop 2 read with the questions skipped, stop 3 not read yet. */
function runWithTwoStops(): JourneyRun {
  let run = newJourneyRun(FLOCKE, "Sofia", "de", "r1", now);
  run = withStopDone(withReading(run, 0, readingOf(run, 0)), 0, voice, now);
  run = withStopDone(withReading(run, 1, readingOf(run, 1)), 1, null, now);
  return run;
}

test("the CSV columns: the stop's own, then the earlier Speech test's (without the browser's recognition)", () => {
  assert.deepEqual(JOURNEY_CSV_HEADER, [
    "reader", "language", "journey_version", "stop", "place", "time", "questions_skipped",
    "cards", "cards_right_first_try",
    "text", "note", "recording_s",
    "understood", "story_questions_pct", "hard_place_questions_pct", "reading_profile", "voice_answers",
    "words_to_practise", "areas_to_improve",
    "heard_scribe_hints_pct", "heard_scribe_plain_pct",
    "reading_s", "wpm", "syllables_per_s", "paused_pct", "longest_pause_s", "longest_pause_before",
    "pauses_over_1s", "word_timings_s", "possible_hard_words",
    "finished", "finished_backup_loudness", "expected_s", "spoke_loudness_s",
    "scribe_hints_text", "scribe_plain_text",
  ]);
  assert.ok(!JOURNEY_CSV_HEADER.some((c) => c.includes("browser")));
});

test("one CSV row per stop with a reading, with the stop's place and the skipped flag", () => {
  const rows = journeyCsvRows([runWithTwoStops()], SETTINGS);
  assert.equal(rows.length, 2);
  const at = (name: string) => JOURNEY_CSV_HEADER.indexOf(name);
  assert.equal(rows[0][at("place")], "meadow");
  assert.equal(rows[1][at("stop")], 2);
  assert.equal(rows[1][at("questions_skipped")], "yes");
  assert.equal(rows[0][at("questions_skipped")], "no");
});

test("a stop's row has the reader, the reading's timings and what the buddy found", () => {
  const rows = journeyCsvRows([runWithTwoStops()], SETTINGS);
  const at = (name: string) => JOURNEY_CSV_HEADER.indexOf(name);
  for (const row of rows) assert.equal(row.length, JOURNEY_CSV_HEADER.length);
  const [stop1, stop2] = rows;
  assert.equal(stop1[at("reader")], "Sofia");
  assert.equal(stop1[at("language")], "de");
  assert.equal(stop1[at("journey_version")], "1");
  assert.equal(stop1[at("stop")], 1);
  assert.equal(stop2[at("place")], "forest");
  // A word every half second: about 120 words per minute, no pauses, no hard words.
  assert.match(String(stop1[at("wpm")]), /^1[12]\d$/);
  assert.equal(stop1[at("paused_pct")], 0);
  assert.equal(stop1[at("possible_hard_words")], "");
  assert.equal(stop1[at("text")], stopText(FLOCKE, 0, "de"));
  assert.equal(stop1[at("finished")], "yes");
  assert.equal(stop1[at("heard_scribe_hints_pct")], 100);
  // One of the two questions right: partly understood.
  assert.equal(stop1[at("understood")], "partly");
  assert.equal(stop1[at("story_questions_pct")], 50);
  assert.match(String(stop1[at("voice_answers")]), /overall "Was findet Flocke auf der Wiese\?": right/);
  assert.notEqual(stop1[at("areas_to_improve")], ""); // a question not understood is an area to improve
  // Skipped questions: nothing understood or answered.
  assert.equal(stop2[at("understood")], "");
  assert.equal(stop2[at("story_questions_pct")], "");
  assert.equal(stop2[at("voice_answers")], "");
});

test("rows follow the runs and their stops in order; a run of an old journey version still exports", () => {
  const leo = newJourneyRun(FLOCKE, "Leo", "en", "r2", now);
  const leoRead = withReading(leo, 0, readingOf(leo, 0)); // read, questions not answered yet
  const old: JourneyRun = { ...runWithTwoStops(), id: "r3", version: "0" };
  const rows = journeyCsvRows([leoRead, old], SETTINGS);
  const at = (name: string) => JOURNEY_CSV_HEADER.indexOf(name);
  assert.deepEqual(
    rows.map((r) => [r[at("reader")], r[at("language")], r[at("stop")], r[at("questions_skipped")]]),
    [
      ["Leo", "en", 1, "no"],
      ["Sofia", "de", 1, "no"],
      ["Sofia", "de", 2, "yes"],
    ],
  );
  // The old version's place isn't known any more; its readings are still measured.
  assert.equal(rows[1][at("place")], "");
  assert.equal(rows[1][at("journey_version")], "0");
  assert.equal(rows[1][at("understood")], "partly");
  assert.match(String(rows[1][at("wpm")]), /^1[12]\d$/);
});

test("a stop's word cards fill two columns; a stop finished before the cards leaves them empty", () => {
  const card = (entryId: string, word: string, choices: string[], wrongTaps: string[], isNew: boolean): CardShown => ({
    entryId, word, sentence: "", stop: 0, isNew, right: choices[0], choices, wrongTaps, answeredAt: now.toISOString(),
  });
  let run = newJourneyRun(FLOCKE, "Sofia", "de", "r4", now);
  run = withQuestionsDone(withReading(run, 0, readingOf(run, 0)), 0, voice);
  run = withCards(run, 0, {
    chosenAt: now.toISOString(),
    waiting: [],
    cards: [
      card("zittern", "zittert", ["zittern", "schlafen", "singen"], [], true),
      card("jetzt", "Jetzt", ["adesso", "sotto", "tanto"], ["sotto"], true),
    ],
  });
  run = withStopFinished(run, 0, now);
  const at = (name: string) => JOURNEY_CSV_HEADER.indexOf(name);
  const [row] = journeyCsvRows([run], SETTINGS);
  assert.equal(row.length, JOURNEY_CSV_HEADER.length);
  assert.equal(row[at("cards")], "zittert (new, picture, right first time) | jetzt (new, Italian, 2 tries)");
  assert.equal(row[at("cards_right_first_try")], "1 of 2");
  for (const before of journeyCsvRows([runWithTwoStops()], SETTINGS)) {
    assert.equal(before[at("cards")], "");
    assert.equal(before[at("cards_right_first_try")], "");
  }
});
