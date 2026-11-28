// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BENCHMARKS, fillHero, seasonFor, summariseRun, type BenchmarkRun } from "./benchmarks.ts";
import { SETTINGS } from "./sentences.ts";

const close = (actual: number | null | undefined, expected: number) =>
  assert.ok(actual != null && Math.abs(actual - expected) < 0.01, `${actual} ≈ ${expected}`);

test("each benchmark has 4 pages, 2 hero slots and 3 questions with a valid answer", () => {
  for (const b of BENCHMARKS) {
    assert.equal(b.pages.length, 4, b.id);
    assert.equal(b.pages.map((p) => p.text).join(" ").split("{hero}").length - 1, 2, b.id);
    assert.equal(b.questions.length, 3, b.id);
    for (const q of b.questions) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length, b.id);
      assert.equal(q.optionsEnglish.length, q.options.length, `${b.id}: English for every choice`);
      assert.ok(q.english, `${b.id}: English question`);
    }
    for (const p of b.pages) assert.ok(p.english.length > 0, `${b.id}: English page`);
  }
});

test("benchmark texts keep the measured lengths (a change needs a new version)", () => {
  const words = (b: (typeof BENCHMARKS)[number]) =>
    b.pages
      .map((p) => p.text)
      .join(" ")
      .split(/\s+/)
      .filter((w) => w && !w.includes("{hero}")).length;
  assert.deepEqual(
    BENCHMARKS.map((b) => [b.id, b.version, words(b)]),
    [
      ["y2-partner-autumn", "0.1", 62],
      ["y2-partner-winter", "0.1", 61],
      ["y2-partner-spring", "0.1", 63],
    ],
  );
});

test("benchmark texts match the teacher's copy in content/benchmarks/year-2.md", () => {
  const doc = readFileSync(new URL("../content/benchmarks/year-2.md", import.meta.url), "utf8");
  for (const b of BENCHMARKS) {
    for (const p of b.pages) assert.ok(doc.includes(p.text), `missing in doc: ${p.text}`);
    for (const q of b.questions) {
      assert.ok(doc.includes(q.question), `missing in doc: ${q.question}`);
      for (const o of q.options) assert.ok(doc.includes(o), `missing in doc: ${o}`);
    }
  }
});

test("seasonFor picks autumn Sep–Nov, winter Dec–Feb, spring Mar–Aug", () => {
  const at = (month: number) => seasonFor(new Date(2026, month - 1, 15));
  assert.deepEqual(
    [9, 10, 11, 12, 1, 2, 3, 5, 8].map(at),
    ["autumn", "autumn", "autumn", "winter", "winter", "winter", "spring", "spring", "spring"],
  );
});

test("summariseRun leaves the hero's name out of the timing and counts first-try answers", () => {
  const autumn = BENCHMARKS[0];
  const text = fillHero(autumn.pages[0].text, "Luna");
  const timed: [string, number, number][] = [
    ["Es", 0.5, 0.7], ["ist", 0.8, 1.0], ["Herbst.", 1.1, 1.5], ["Die", 1.6, 1.8],
    ["Blätter", 1.9, 2.3], ["sind", 2.4, 2.6], ["rot", 2.7, 2.9], ["und", 3.0, 3.2],
    ["gelb.", 3.3, 3.6], ["Luna", 3.7, 4.7], ["spielt", 4.8, 5.1], ["im", 5.2, 5.3], ["Park.", 5.4, 5.8],
  ];
  const run: BenchmarkRun = {
    id: "r1",
    createdAt: "2026-11-28T16:00:00.000Z",
    benchmarkId: autumn.id,
    version: autumn.version,
    heroName: "Luna",
    note: "",
    pages: [
      {
        id: "p1",
        createdAt: "2026-11-28T16:00:00.000Z",
        language: "de",
        sentenceIndex: 0,
        sentence: text,
        note: "",
        recordingSeconds: 7,
        loudnessSpokenSeconds: 4,
        scribeHints: { ok: true, text, words: timed.map(([t, start, end]) => ({ text: t, start, end })) },
        scribePlain: { ok: true, text, words: [] },
        browser: { ok: false, error: "Not used on this page" },
      },
      null,
      null,
      null,
    ],
    answers: [{ firstTryRight: true, tries: 1 }, { firstTryRight: false, tries: 2 }, null],
    finishedAt: null,
  };

  const s = summariseRun(run, SETTINGS);
  assert.equal(s.pagesRead, 1);
  assert.equal(s.words, 12); // 13 words minus "Luna"
  assert.equal(s.syllables, 13);
  close(s.readingSeconds, 5.3 - 1.0); // 0.5 → 5.8, minus the 1 s spent on "Luna"
  close(s.wpm, (12 / 4.3) * 60);
  assert.ok(!s.hardWords.some((h) => h.word === "Luna"), "the hero's name is never a hard word");
  assert.equal(s.questionsAnswered, 2);
  assert.equal(s.questionsRightFirstTry, 1);
});
