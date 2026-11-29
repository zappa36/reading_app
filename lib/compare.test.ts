// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyse,
  countSyllables,
  describeHardWord,
  findHardWords,
  keytermsFor,
  matchWords,
  normalizeWord,
  sentenceRanges,
  toCsv,
  type Attempt,
} from "./compare.ts";
import type { Settings } from "./sentences.ts";

const settings: Settings = {
  finishedShare: 0.8,
  pauseSeconds: 1.0,
  slowWordFactor: 2,
  expectedWordsPerMinute: 60,
  readCheckShare: 0.6,
  maxRecordingSeconds: 120,
  benchmarkMaxRecordingSeconds: 240,
  understoodShare: 0.75,
  smoothHardWordsPer100: 5,
  smoothPausedShare: 0.15,
};

const close = (actual: number | null | undefined, expected: number) =>
  assert.ok(actual != null && Math.abs(actual - expected) < 0.01, `${actual} ≈ ${expected}`);

test("normalizeWord ignores case and punctuation, keeps umlauts", () => {
  assert.equal(normalizeWord("Garten."), "garten");
  assert.equal(normalizeWord("„Schläft!“"), "schläft");
  assert.equal(normalizeWord("großen"), normalizeWord("grossen"));
  assert.equal(normalizeWord("–"), "");
});

test("matchWords marks expected words found in order", () => {
  const r = matchWords("Der Hund spielt im Garten.", "der hund spielt garten");
  assert.deepEqual(
    r.words.map((w) => [w.text, w.matched]),
    [
      ["Der", true],
      ["Hund", true],
      ["spielt", true],
      ["im", false],
      ["Garten.", true],
    ],
  );
  assert.equal(r.percent, 80);
});

test("matchWords does not reuse a heard word twice and ignores extras", () => {
  const r = matchWords("Die Katze und die Maus", "äh die Katze Maus");
  assert.deepEqual(
    r.words.map((w) => w.matched),
    [true, true, false, false, true],
  );
  assert.equal(r.percent, 60);
});

test("matchWords on empty transcript is 0%", () => {
  assert.equal(matchWords("Der Hund", "").percent, 0);
});

test("keytermsFor gives unique words without punctuation", () => {
  assert.deepEqual(keytermsFor("Die Katze, die Katze schläft."), [
    "Die",
    "Katze",
    "die",
    "schläft",
  ]);
});

test("countSyllables counts vowel groups (German) and handles silent e (English)", () => {
  const de = ["Oma", "backt", "einen", "großen", "Kuchen.", "spielt", "Schule", "schläft"];
  assert.deepEqual(de.map((w) => countSyllables(w, "de")), [2, 1, 2, 2, 2, 1, 2, 1]);
  const en = ["the", "cake", "little", "playing", "sleeping", "goes", "brother", "sofa"];
  assert.deepEqual(en.map((w) => countSyllables(w, "en")), [1, 1, 2, 2, 2, 1, 2, 2]);
});

// Oma, backt, einen, großen at 0.2 s per syllable; a 1.6 s pause; then
// "Kuchen" takes 2 s for 2 syllables.
const timedWords = [
  { text: "Oma", start: 0.5, end: 0.9 },
  { text: "backt", start: 1.0, end: 1.2 },
  { text: "einen", start: 1.3, end: 1.7 },
  { text: "großen", start: 1.8, end: 2.2 },
  { text: "Kuchen.", start: 3.8, end: 5.8 },
];

function attempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: "a1",
    createdAt: "2026-11-27T10:00:00.000Z",
    language: "de",
    sentenceIndex: 1,
    sentence: "Oma backt einen großen Kuchen.",
    note: "PC mic",
    recordingSeconds: 7,
    loudnessSpokenSeconds: 4,
    scribeHints: { ok: true, text: "Oma backt einen großen Kuchen.", words: timedWords },
    scribePlain: { ok: true, text: "Oma backt ein groben Kuchen.", words: [] },
    browser: { ok: true, text: "Oma backt einen großen Kuchen" },
    ...overrides,
  };
}

test("analyse measures sentence fluency from Scribe with hints", () => {
  const f = analyse(attempt(), settings).fluency;
  assert.ok(f);
  assert.equal(f.source, "Scribe with hints");
  close(f.readingSeconds, 5.3); // 0.5 → 5.8
  close(f.wpm, (5 / 5.3) * 60);
  close(f.syllablesPerSecond, 9 / 5.3);
  assert.deepEqual(f.pauses, [{ before: "Kuchen", seconds: f.pauses[0].seconds }]);
  close(f.pauses[0].seconds, 1.6);
  close(f.pausedShare, 1.6 / 5.3);
  assert.equal(f.longestPause?.before, "Kuchen");
});

test("analyse builds a word timeline and marks slow words per syllable", () => {
  const t = analyse(attempt(), settings).fluency!.timeline;
  assert.deepEqual(
    t.map((w) => [w.word, w.syllables, w.slow]),
    [
      ["Oma", 2, false],
      ["backt", 1, false],
      ["einen", 2, false],
      ["großen", 2, false],
      ["Kuchen", 2, true],
    ],
  );
  assert.equal(t[0].gapBefore, null);
  close(t[4].gapBefore, 1.6);
});

test("analyse lists hard words: slow, pause before, and not recognised by strict Scribe", () => {
  const hard = analyse(attempt(), settings).hardWords;
  assert.deepEqual(hard?.map(describeHardWord), [
    "einen (not recognised)",
    "großen (not recognised)",
    "Kuchen (slow, 2.0 s; pause before, 1.6 s)",
  ]);
  assert.deepEqual(
    hard?.map((h) => h.index),
    [2, 3, 4], // positions in the sentence, matching the timeline
  );
});

test("a pause at the end of a sentence doesn't make the next word hard", () => {
  const sentence = "Der Hund spielt. Die Katze schläft.";
  const a = analyse(
    attempt({
      sentence,
      scribeHints: {
        ok: true,
        text: sentence,
        words: [
          { text: "Der", start: 0.5, end: 0.8 },
          { text: "Hund", start: 0.9, end: 1.2 },
          { text: "spielt.", start: 1.3, end: 1.7 },
          { text: "Die", start: 3.2, end: 3.5 }, // 1.5 s pause after the full stop
          { text: "Katze", start: 3.6, end: 4.0 },
          { text: "schläft.", start: 4.1, end: 4.5 },
        ],
      },
      scribePlain: { ok: true, text: sentence, words: [] },
    }),
    settings,
  );
  assert.equal(a.fluency?.timeline[3].afterSentenceEnd, true);
  assert.equal(a.fluency?.pauses.length, 1); // still counted as pause time
  assert.deepEqual(a.hardWords, []); // but "Die" is not a hard word
});

test("finished needs most words including the last one", () => {
  assert.equal(analyse(attempt(), settings).finished, true);
  const stoppedEarly = attempt({
    scribeHints: { ok: true, text: "Oma backt einen großen", words: timedWords.slice(0, 4) },
  });
  assert.equal(analyse(stoppedEarly, settings).finished, false); // 80% but no "Kuchen"
});

test("analyse falls back to strict Scribe for timing when the hinted run failed", () => {
  const a = analyse(
    attempt({
      scribeHints: { ok: false, error: "boom" },
      scribePlain: { ok: true, text: "Oma backt einen großen Kuchen.", words: timedWords },
    }),
    settings,
  );
  assert.equal(a.fluency?.source, "Scribe");
  assert.equal(a.finished, null);
  assert.equal(a.readCheckLoudness, true); // 4 s ≥ 60% of 5 s
});

test("findHardWords finds nothing in smooth reading, and null without any Scribe result", () => {
  const smooth = analyse(
    attempt({ scribePlain: { ok: true, text: "Oma backt einen großen Kuchen.", words: [] } }),
    {
      ...settings,
      slowWordFactor: 100, // nothing counts as slow
      pauseSeconds: 5, // nothing counts as a pause
    },
  );
  assert.deepEqual(smooth.hardWords, []);
  assert.equal(findHardWords(null, null, settings), null);
});

test("sentenceRanges finds each sentence's words in a text", () => {
  assert.deepEqual(sentenceRanges("Der Hund spielt im Garten. Oma backt einen großen Kuchen. Nach der Schule!"), [
    { start: 0, end: 5 },
    { start: 5, end: 10 },
    { start: 10, end: 13 },
  ]);
  assert.deepEqual(sentenceRanges("Ein Satz ohne Punkt"), [{ start: 0, end: 4 }]);
});

test("toCsv escapes quotes, commas and newlines", () => {
  const csv = toCsv([
    ["a", "b"],
    ['say "hi"', "x,y\nz"],
  ]);
  assert.equal(csv, 'a,b\r\n"say ""hi""","x,y\nz"');
});
