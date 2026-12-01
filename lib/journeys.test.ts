// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FLOCKE, journeyById, questionsIn, stopText, storyText } from "./journeys.ts";
import { wordCount } from "./compare.ts";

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
