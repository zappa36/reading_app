// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyse,
  describeHardWord,
  findHardWords,
  keytermsFor,
  matchWords,
  normalizeWord,
  toCsv,
  type Attempt,
} from "./compare.ts";

const settings = {
  expectedWordsPerMinute: 60,
  readCheckShare: 0.6,
  pauseSeconds: 1.0,
  slowWordFactor: 2,
  maxRecordingSeconds: 120,
};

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

function attempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: "a1",
    createdAt: "2026-11-27T10:00:00.000Z",
    language: "de",
    sentenceIndex: 0,
    sentence: "Der Hund spielt im Garten.",
    note: "PC mic",
    recordingSeconds: 8,
    loudnessSpokenSeconds: 4,
    scribeHints: { ok: true, text: "Der Hund spielt im Garten.", words: [] },
    scribePlain: {
      ok: true,
      text: "Der Hund spielt im Garten.",
      words: [
        { text: "Der", start: 1.0, end: 1.4 },
        { text: "Hund", start: 1.5, end: 2.0 },
        { text: "spielt", start: 3.5, end: 4.0 },
        { text: "im", start: 4.1, end: 4.3 },
        { text: "Garten.", start: 4.4, end: 5.0 },
      ],
    },
    browser: { ok: true, text: "der Hund spielt im Garten" },
    ...overrides,
  };
}

test("analyse computes reading time, wpm, pauses and the read check", () => {
  const a = analyse(attempt(), settings);
  assert.equal(a.scribeHints?.percent, 100);
  assert.equal(a.browser?.percent, 100);
  assert.ok(a.timing);
  assert.equal(a.timing.readingSeconds, 4); // 1.0 → 5.0
  assert.equal(a.timing.wpm, 75); // 5 words in 4 s
  assert.equal(a.timing.pauses.length, 1);
  assert.equal(a.timing.pauses[0].after, "Hund");
  assert.equal(a.timing.pauses[0].seconds, 1.5);
  // spoke = reading time minus pauses over 1 s = 4 − 1.5
  assert.ok(Math.abs(a.timing.scribeSpokenSeconds - 2.5) < 1e-9);
  assert.equal(a.expectedSeconds, 5); // 5 words at 60 wpm
  assert.equal(a.readCheckScribe, false); // 2.5 s < 60% of 5 s
  assert.equal(a.readCheckLoudness, true); // 4 s ≥ 3 s
});

test("analyse falls back to the hinted Scribe run for timing", () => {
  const a = analyse(
    attempt({
      scribePlain: { ok: false, error: "boom" },
      scribeHints: {
        ok: true,
        text: "Der Hund",
        words: [
          { text: "Der", start: 0.5, end: 0.9 },
          { text: "Hund", start: 1.0, end: 1.5 },
        ],
      },
    }),
    settings,
  );
  assert.equal(a.scribePlain, null);
  assert.equal(a.timing?.readingSeconds, 1);
  assert.equal(a.timing?.source, "Scribe with hints");
});

test("findHardWords flags words not recognised, slow words and pauses before words", () => {
  const hard = findHardWords(
    "Oma backt einen großen Kuchen.",
    {
      ok: true,
      text: "Oma backt ein groben Kuchen.",
      words: [
        { text: "Oma", start: 0.5, end: 0.8 }, // 0.1 s per letter: her usual pace
        { text: "backt", start: 0.9, end: 1.4 },
        { text: "ein", start: 1.5, end: 1.7 },
        { text: "groben", start: 1.8, end: 2.4 },
        { text: "Kuchen.", start: 4.0, end: 6.0 }, // 1.6 s pause, then 2 s for 6 letters
      ],
    },
    settings,
  );
  assert.ok(hard);
  assert.deepEqual(
    hard.map(describeHardWord),
    ["einen (not recognised)", "großen (not recognised)", "Kuchen (slow, 2.0 s; pause before, 1.6 s)"],
  );
});

test("findHardWords finds nothing in smooth reading, and null when Scribe failed", () => {
  const smooth = findHardWords(
    "Der Hund spielt.",
    {
      ok: true,
      text: "Der Hund spielt.",
      words: [
        { text: "Der", start: 0.5, end: 0.8 },
        { text: "Hund", start: 0.9, end: 1.3 },
        { text: "spielt.", start: 1.4, end: 2.0 },
      ],
    },
    settings,
  );
  assert.deepEqual(smooth, []);
  assert.equal(findHardWords("Der Hund", { ok: false, error: "boom" }, settings), null);
});

test("toCsv escapes quotes, commas and newlines", () => {
  const csv = toCsv([
    ["a", "b"],
    ['say "hi"', "x,y\nz"],
  ]);
  assert.equal(csv, 'a,b\r\n"say ""hi""","x,y\nz"');
});
