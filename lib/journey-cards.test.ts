// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOCKE, stopText } from "./journeys.ts";
import { normalizeWord, type Attempt, type ScribeWord } from "./compare.ts";
import { newJourneyRun, withCards, withQuestionsDone, withReading, withStopFinished, type JourneyRun } from "./journey-progress.ts";
import { chooseStopRound } from "./journey-cards.ts";
import { withCardTap } from "./word-card-round.ts";
import { SETTINGS } from "./sentences.ts";

const now = new Date("2026-12-04T10:00:00Z");

/** A reading of one stop where Scribe heard every word: 0.4 s a word, 0.1 s between, 2.4 s for the first time of each slow word. */
function slowReading(run: JourneyRun, index: number, slow: string[]): Attempt {
  const text = stopText(FLOCKE, index, run.language);
  const left = new Set(slow.map(normalizeWord));
  let t = 0;
  const words: ScribeWord[] = text.split(/\s+/).map((w) => {
    const n = normalizeWord(w);
    const length = left.delete(n) ? 2.4 : 0.4;
    const word = { text: w, start: t, end: t + length };
    t += length + 0.1;
    return word;
  });
  return {
    id: `a${index}`,
    createdAt: now.toISOString(),
    reader: run.reader,
    language: run.language,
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

/** A stop read with these slow words, its questions skipped. */
function readSkipped(run: JourneyRun, index: number, slow: string[]): JourneyRun {
  return withQuestionsDone(withReading(run, index, slowReading(run, index, slow)), index, null);
}

test("questions skipped: the stop's slow words become cards in story order, the rest wait", () => {
  const run = readSkipped(newJourneyRun(FLOCKE, "S", "de", "r", now), 0, ["Sturm", "Äste", "zittert", "Rücken", "Flocke"]);
  const round = chooseStopRound(run, 0, SETTINGS, now, () => 0)!;
  assert.deepEqual(round.cards.map((c) => c.entryId), ["sturm", "ast", "zittern"]);
  assert.deepEqual(round.waiting.map((c) => c.entryId), ["ruecken"]);
  assert.equal(round.cards[1].word, "Äste");
  assert.equal(round.cards[1].sentence, "Überall liegen Äste und Blätter.");
  assert.ok(round.cards.every((c) => c.isNew && c.stop === 0));
});

test("the English journey uses English words", () => {
  const run = readSkipped(newJourneyRun(FLOCKE, "S", "en", "r", now), 0, ["storm"]);
  assert.equal(chooseStopRound(run, 0, SETTINGS, now, () => 0)!.cards[0].entryId, "sturm");
});

test("a word missed at stop 1 comes back at stop 2", () => {
  let run = readSkipped(newJourneyRun(FLOCKE, "S", "de", "r", now), 0, ["Sturm"]);
  let round = chooseStopRound(run, 0, SETTINGS, now, () => 0)!;
  round = withCardTap(round, 0, round.cards[0].choices.find((c) => c !== "sturm")!, now);
  round = withCardTap(round, 0, "sturm", now);
  run = withStopFinished(withCards(run, 0, round), 0, now);
  run = readSkipped(run, 1, ["Eichhörnchen", "Fluss", "springt"]);
  const next = chooseStopRound(run, 1, SETTINGS, now, () => 0)!;
  assert.equal(next.cards.length, 3);
  assert.deepEqual(
    next.cards.map((c) => [c.entryId, c.isNew]),
    [["springen", true], ["eichhoernchen", true], ["sturm", false]],
  );
  assert.deepEqual(next.waiting.map((c) => c.entryId), ["fluss"]);
});

test("pictures not drawn yet are left out", () => {
  const run = readSkipped(newJourneyRun(FLOCKE, "S", "de", "r", now), 0, ["Sturm", "Äste"]);
  assert.deepEqual(chooseStopRound(run, 0, SETTINGS, now, () => 0, (e) => e.id !== "sturm")!.cards.map((c) => c.entryId), ["ast"]);
});

test("no hard words: no round", () => {
  const run = readSkipped(newJourneyRun(FLOCKE, "S", "de", "r", now), 0, []);
  assert.equal(chooseStopRound(run, 0, SETTINGS, now, () => 0), null);
});

test("a stop not read yet, or a journey with no word cards: no round", () => {
  const run = newJourneyRun(FLOCKE, "S", "de", "r", now);
  assert.equal(chooseStopRound(run, 0, SETTINGS, now, () => 0), null);
  const other = { ...readSkipped(run, 0, ["Sturm"]), version: "0" };
  assert.equal(chooseStopRound(other, 0, SETTINGS, now, () => 0), null);
});
