// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { heardWords, passageWords, wordsMatch, wordsRead } from "./live-progress.ts";

const text = "Flocke läuft über die Blumenwiese. Die kleine Eule sitzt im Gras und weint.";
const expected = passageWords(text);
const read = (heard: string) => wordsRead(expected, heardWords(heard));

test("passageWords: lowercase words without punctuation, in order", () => {
  assert.deepEqual(passageWords("Die Eule — sie weint!"), ["die", "eule", "sie", "weint"]);
});

test("wordsMatch: same word, small misreadings of longer words, not different short words", () => {
  assert.ok(wordsMatch("blumenwiese", "blumenwiese"));
  assert.ok(wordsMatch("blumenwiese", "blumenwiesen"));
  assert.ok(wordsMatch("kleine", "kleinen"));
  assert.ok(!wordsMatch("die", "der"));
  assert.ok(!wordsMatch("eule", "weint"));
});

test("wordsRead: counts the words read so far, in order", () => {
  assert.equal(read(""), 0);
  assert.equal(read("Flocke läuft"), 2);
  assert.equal(read("Flocke läuft über die Blumenwiese die kleine Eule"), 8);
  assert.equal(read(text), expected.length);
});

test("wordsRead: repeating a word or going back doesn't move backwards or jump", () => {
  assert.equal(read("Flocke läuft läuft über"), 3);
  assert.equal(read("Flocke läuft über Flocke läuft über die"), 4);
});

test("wordsRead: a misread or skipped word is passed once the next words fit", () => {
  assert.equal(read("Flocke lauft über"), 3); // misread
  assert.equal(read("Flocke über die"), 4); // skipped läuft
  assert.equal(read("Flocke läuft über die Blumen Wiese die kleine"), 7); // split into two words
});

test("wordsRead: a stray word doesn't move ahead on its own", () => {
  assert.equal(read("Flocke ähm"), 1);
  assert.equal(read("Flocke und"), 1); // "und" comes much later in the text
});

test("wordsRead: finds the place again after skipping a line, when two words in a row fit", () => {
  assert.equal(read("Flocke läuft im Gras"), 11);
  assert.equal(read("Flocke läuft im"), 2); // one word alone is not enough to jump that far
});

test("wordsRead: reading a whole story stop gives every word", async () => {
  const { FLOCKE, stopText } = await import("./journeys.ts");
  for (let i = 0; i < FLOCKE.stops.length; i++) {
    for (const lang of ["de", "en"] as const) {
      const t = stopText(FLOCKE, i, lang);
      assert.equal(wordsRead(passageWords(t), heardWords(t)), passageWords(t).length, `stop ${i + 1} ${lang}`);
    }
  }
});
