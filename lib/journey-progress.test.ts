// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOCKE } from "./journeys.ts";
import {
  earlierRounds,
  latestRun,
  newJourneyRun,
  nextStep,
  savedJourneys,
  stopNote,
  stopPhase,
  withCards,
  withFinal,
  withQuestionsDone,
  withReading,
  withStopDone,
  withStopFinished,
} from "./journey-progress.ts";
import type { Attempt } from "./compare.ts";
import type { VoiceResult } from "./voice-questions.ts";
import type { CardRound } from "./word-card-round.ts";

const now = new Date("2026-12-01T10:00:00Z");
const attempt = { id: "a1", createdAt: now.toISOString(), language: "de", sentence: "x" } as Attempt;
const attempt2 = { ...attempt, id: "a2" } as Attempt;
const voice = {
  conversationId: null,
  startedAt: now.toISOString(),
  endedAt: null,
  language: "de",
  hardSpots: [],
  answers: [],
  transcript: [],
} as VoiceResult;

test("a new run starts at stop 1 and walks through the stops, then the final buddy", () => {
  let run = newJourneyRun(FLOCKE, "Sofia", "de", "r1", new Date("2026-12-01T10:00:00Z"));
  assert.equal(run.stops.length, 7);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 0 });
  assert.equal(stopPhase(run, 0), "reading");
  run = withReading(run, 0, attempt);
  assert.equal(stopPhase(run, 0), "questions"); // refresh mid-stop resumes at the questions
  run = withStopDone(run, 0, voice, now);
  assert.equal(stopPhase(run, 0), "done");
  assert.deepEqual(nextStep(run), { kind: "stop", index: 1 });
  for (let i = 1; i < 7; i++) run = withStopDone(withReading(run, i, attempt), i, voice, now);
  assert.deepEqual(nextStep(run), { kind: "final" });
  run = withFinal(run, voice, now);
  assert.deepEqual(nextStep(run), { kind: "finished" });
  assert.ok(run.finishedAt);
});
test("skipping the final questions finishes the journey without final answers", () => {
  let run = newJourneyRun(FLOCKE, "", "de", "r", now);
  for (let i = 0; i < 7; i++) run = withStopDone(withReading(run, i, attempt), i, voice, now);
  run = withFinal(run, null, now);
  assert.equal(run.final, undefined);
  assert.equal(run.finishedAt, now.toISOString());
  assert.deepEqual(nextStep(run), { kind: "finished" });
});
test("skipping the questions finishes the stop and unlocks the next", () => {
  const run = withStopDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, null, now);
  assert.equal(run.stops[0].questionsSkipped, true);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 1 });
});
test("re-recording a stop clears its answers and done state", () => {
  const done = withStopDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, voice, now);
  const again = withReading(done, 0, attempt2);
  assert.equal(again.stops[0].voice, undefined);
  assert.equal(again.stops[0].finishedAt, null);
  assert.deepEqual(nextStep(again), { kind: "stop", index: 0 });
});
test("each reader and language has their own journey, including an empty name", () => {
  const runs = [
    newJourneyRun(FLOCKE, "Sofia", "de", "a", new Date("2026-12-01T10:00:00Z")),
    newJourneyRun(FLOCKE, "", "de", "b", new Date("2026-12-01T11:00:00Z")),
    newJourneyRun(FLOCKE, "Sofia", "en", "c", new Date("2026-12-01T12:00:00Z")),
    newJourneyRun(FLOCKE, "Sofia", "de", "d", new Date("2026-12-02T10:00:00Z")),
  ];
  assert.equal(latestRun(runs, "Sofia", "de")?.id, "d");
  assert.equal(latestRun(runs, " Sofia ", "de")?.id, "d");
  assert.equal(latestRun(runs, "", "de")?.id, "b");
  assert.equal(latestRun(runs, "Sofia", "en")?.id, "c");
  assert.equal(latestRun(runs, "Leo", "de"), undefined);
});
test("a run of a story version that no longer exists can't be continued", () => {
  const old = { ...newJourneyRun(FLOCKE, "", "de", "r", now), version: "0" };
  assert.deepEqual(nextStep(old), { kind: "unavailable" });
});
test("updates never change the run they started from", () => {
  const run = newJourneyRun(FLOCKE, "  Sofia ", "de", "r", now);
  assert.equal(run.reader, "Sofia");
  withReading(run, 0, attempt);
  assert.equal(run.stops[0].reading, null);
});

test("saved journeys: each reader and language's latest run, most recently used first, empty names included", () => {
  const later = new Date("2026-12-02T10:00:00Z");
  const sofiaOld = newJourneyRun(FLOCKE, "Sofia", "de", "s1", now);
  const sofiaNew = newJourneyRun(FLOCKE, "Sofia ", "de", "s2", new Date("2026-12-01T11:00:00Z"));
  const sofiaEn = newJourneyRun(FLOCKE, "Sofia", "en", "s3", now);
  const noName = withReading(newJourneyRun(FLOCKE, "", "de", "n1", now), 0, { ...attempt, createdAt: later.toISOString() });
  const list = savedJourneys([sofiaOld, sofiaEn, noName, sofiaNew]);
  assert.deepEqual(list.map((r) => r.id), ["n1", "s2", "s3"]);
});

const cardRound: CardRound = {
  chosenAt: now.toISOString(),
  cards: [
    { entryId: "sturm", word: "Sturm", sentence: "In der Nacht war ein großer Sturm.", stop: 0, isNew: true, right: "sturm", choices: ["sonne", "sturm", "nacht"], wrongTaps: [], answeredAt: null },
  ],
  waiting: [],
};

test("phases with the cards: reading, questions, cards, done", () => {
  let run = withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt);
  assert.equal(stopPhase(run, 0), "questions");
  run = withQuestionsDone(run, 0, voice);
  assert.equal(stopPhase(run, 0), "cards");
  assert.equal(run.stops[0].voice, voice);
  assert.equal(run.stops[0].finishedAt, null);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 0 });
  run = withCards(run, 0, cardRound);
  assert.equal(stopPhase(run, 0), "cards"); // a round saved and none answered: leaving and coming back resumes the cards
  assert.equal(run.stops[0].cards, cardRound);
  run = withStopFinished(run, 0, now);
  assert.equal(stopPhase(run, 0), "done");
  assert.equal(run.stops[0].cards, cardRound);
  assert.deepEqual(nextStep(run), { kind: "stop", index: 1 });
  const skipped = withQuestionsDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, null);
  assert.equal(skipped.stops[0].questionsSkipped, true);
  assert.equal(stopPhase(skipped, 0), "cards");
});

test("the grown-ups' note on a stop: questions not asked yet, cards not finished, questions skipped", () => {
  const read = withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt);
  assert.match(stopNote(read, 0)!, /questions haven't been asked yet/);
  // Left during the cards: the questions were asked, the cards wait.
  const atCards = withCards(withQuestionsDone(read, 0, voice), 0, cardRound);
  assert.match(stopNote(atCards, 0)!, /word cards aren't finished yet/);
  assert.doesNotMatch(stopNote(atCards, 0)!, /questions/);
  assert.equal(stopNote(withStopFinished(atCards, 0, now), 0), null);
  const skipped = withQuestionsDone(read, 0, null);
  assert.match(stopNote(skipped, 0)!, /^The questions were skipped at this stop\. The word cards aren't finished yet/);
  assert.equal(stopNote(withStopFinished(skipped, 0, now), 0), "The questions were skipped at this stop.");
});

test("re-recording a stop clears its answers and its round", () => {
  const atCards = withCards(withQuestionsDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, voice), 0, cardRound);
  const again = withReading(atCards, 0, attempt2);
  assert.equal(again.stops[0].voice, undefined);
  assert.equal(again.stops[0].cards, undefined);
  assert.equal(stopPhase(again, 0), "questions");
});

test("journeys saved before the cards: finished stops have no round and add nothing to the history", () => {
  let run = withStopDone(withReading(newJourneyRun(FLOCKE, "", "de", "r", now), 0, attempt), 0, voice, now);
  assert.equal(run.stops[0].cards, undefined);
  run = withStopFinished(withCards(withQuestionsDone(withReading(run, 1, attempt), 1, null), 1, cardRound), 1, now);
  run = withReading(run, 2, attempt);
  assert.deepEqual(earlierRounds(run, 2), [cardRound]);
  assert.deepEqual(earlierRounds(run, 1), []);
  assert.equal(stopPhase(run, 2), "questions"); // a stop waiting at its questions still gets cards
});
