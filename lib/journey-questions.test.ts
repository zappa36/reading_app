// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import type { HardWord } from "./compare.ts";
import { FLOCKE, storyText } from "./journeys.ts";
import { finalBuddy, stopBuddy } from "./journey-questions.ts";

const hw = (index: number, word: string): HardWord => ({
  index,
  word,
  slowSeconds: 2,
  pauseBeforeSeconds: null,
  notRecognised: false,
});

test("a stop's buddy gets that stop, the summaries before it, 2 questions and at most 2 hard places", () => {
  const words = FLOCKE.stops[2].text.de.split(/\s+/).filter(Boolean);
  const at = (w: string) => words.findIndex((x) => x.replace(/[^\p{L}]/gu, "") === w);
  const flocke = at("Flocke");
  assert.ok(flocke >= 0, "stop 3 mentions Flocke");
  const hard = [hw(flocke, "Flocke"), hw(1, words[1]), hw(Math.floor(words.length / 2), words[Math.floor(words.length / 2)]), hw(words.length - 1, words[words.length - 1])];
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
