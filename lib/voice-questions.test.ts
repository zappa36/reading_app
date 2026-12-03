// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import type { HardWord } from "./compare.ts";
import { LANGUAGES, SETTINGS } from "./sentences.ts";
import {
  addAnswer,
  agentFirstMessage,
  cleanAgentText,
  describeVoiceAnswers,
  isAskableWord,
  midSentencePausedShare,
  toVoiceAnswer,
  buildAgentPrompt,
  pickHardSpots,
  readingProfile,
  readingWasSmooth,
  summariseVoice,
  type VoiceResult,
} from "./voice-questions.ts";

const story = LANGUAGES.de.text;
const hard = (index: number, word: string, r: Partial<HardWord> = {}): HardWord => ({
  index,
  word,
  slowSeconds: null,
  pauseBeforeSeconds: null,
  notRecognised: false,
  ...r,
});
// Word positions in the Mia story: Mähne = 9, ihren = 18, traurig = 25, Bach = 33, Mia = 35.
const hardWords = [
  hard(9, "Mähne", { pauseBeforeSeconds: 1.6 }),
  hard(18, "ihren", { slowSeconds: 1.1 }),
  hard(25, "traurig", { slowSeconds: 1.4 }),
  hard(33, "Bach", { notRecognised: true }),
  hard(35, "Mia", { slowSeconds: 1.2 }),
];

test("pickHardSpots asks about a single word, and about the sentence for grammar words or several hard words", () => {
  const spots = pickHardSpots(story, hardWords, 3, ["Mia"]);
  assert.deepEqual(
    spots.map((s) => (s.kind === "word" ? `word: ${s.word}` : `sentence: ${s.sentence.slice(0, 20)}`)),
    ["word: Mähne", "sentence: Am Morgen sucht Mia ", "sentence: Er sitzt traurig unt"],
  );
  assert.match(spots[2].why, /"traurig" \(read slowly\); "Bach" \(hard to understand\)/);
});

test("isAskableWord skips grammar words, including ones with umlauts", () => {
  // normalizeWord keeps umlauts, so the list needs "über", not only "ueber".
  assert.equal(isAskableWord("über"), false);
  assert.equal(isAskableWord("Über"), false);
  assert.equal(isAskableWord("für"), false);
  for (const w of ["mein", "meine", "meinem", "kann", "habe", "hast", "habt", "bist", "beim", "ihnen"]) {
    assert.equal(isAskableWord(w), false, w);
  }
  // Real words stay askable, also ones that start like a grammar word.
  for (const w of ["Mähne", "überall", "Brücke", "Flocke"]) assert.equal(isAskableWord(w), true, w);
});

test("pickHardSpots keeps the hardest spots when there are too many, in story order", () => {
  const spots = pickHardSpots(story, hardWords, 2, ["Mia"]);
  assert.deepEqual(
    spots.map((s) => s.kind),
    ["word", "sentence"],
  );
  assert.equal(spots[1].sentence.startsWith("Er sitzt"), true);
  assert.deepEqual(pickHardSpots(story, [], 3), []);
});

test("buildAgentPrompt contains the story, the questions, the hard spots and the rules", () => {
  const spots = pickHardSpots(story, hardWords, 3, ["Mia"]);
  const prompt = buildAgentPrompt({ language: "de", story, questions: LANGUAGES.de.questions, hardSpots: spots });
  assert.ok(prompt.includes("Speak only German"));
  assert.ok(prompt.includes("Mia ist ein kleines Einhorn."));
  assert.ok(prompt.includes('"Warum ist Hoppel traurig?"'));
  assert.ok(prompt.includes('The word "Mähne" (long pause before it)'));
  assert.ok(prompt.includes("Ask exactly these 5 questions"));
  assert.ok(prompt.includes("record_answer") && prompt.includes("end_call"));
  assert.ok(prompt.includes("Never say that an answer was wrong"));
  // Children can't define words: no "What is a …?" questions.
  assert.ok(prompt.includes('Never ask "What is a …?" or "What does … mean?"'));
  assert.ok(!prompt.includes("Was bedeutet"));
  const none = buildAgentPrompt({ language: "en", story: LANGUAGES.en.text, questions: LANGUAGES.en.questions, hardSpots: [] });
  assert.ok(none.includes("Speak only English") && none.includes("skip part 2") && none.includes("these 2 questions"));
});

test("agentFirstMessage says hello and asks the first question", () => {
  assert.equal(
    agentFirstMessage("de", LANGUAGES.de.questions),
    "Hallo! Toll, dass du die Geschichte gelesen hast. Ich habe ein paar Fragen dazu. Erzähl mir kurz: Was passiert in der Geschichte?",
  );
});

test("summariseVoice scores the overall questions and keeps word meanings", () => {
  const v: VoiceResult = {
    conversationId: "c1",
    startedAt: "2026-11-29T10:00:00.000Z",
    endedAt: "2026-11-29T10:03:00.000Z",
    language: "de",
    hardSpots: [],
    transcript: [],
    answers: [
      { kind: "overall", target: "q1", question: "", answer: "", result: "right", reason: "" },
      { kind: "overall", target: "q2", question: "", answer: "", result: "partly", reason: "" },
      { kind: "word", target: "Mähne", question: "", answer: "criniera", result: "right", reason: "" },
    ],
  };
  const s = summariseVoice(v, SETTINGS);
  assert.equal(s.overallScore, 0.75);
  assert.equal(s.understanding, "understood");
  assert.equal(s.wordMeaning.get("mähne"), "right");
  assert.equal(s.spotsAnswered, 1);
  assert.equal(s.spotScore, 1);
  // Two hard spots were planned but only one was answered; one story question too few.
  const early = summariseVoice({ ...v, hardSpots: [{ kind: "word", word: "Mähne", sentence: "", why: "" }, { kind: "sentence", sentence: "x", why: "" }] }, SETTINGS, 3);
  assert.equal(early.notAnswered, 2);
  assert.match(describeVoiceAnswers(v), /^overall "q1": right \| overall "q2": partly \| word "Mähne": right$/);
});

test("readingProfile combines reading flow and understanding", () => {
  const slow = (i: number) => hard(i, "Wort", { slowSeconds: 1 });
  const unclear = (i: number) => hard(i, "der", { notRecognised: true });
  assert.equal(readingWasSmooth(54, [slow(1), slow(2)], 0.1, SETTINGS), true);
  assert.equal(readingWasSmooth(54, [1, 2, 3, 4, 5, 6].map(slow), 0.1, SETTINGS), false); // 11 slow words per 100
  assert.equal(readingWasSmooth(54, [1, 2, 3, 4, 5, 6].map(unclear), 0.1, SETTINGS), true); // only unclear to Scribe
  assert.equal(readingWasSmooth(54, [slow(1)], 0.3, SETTINGS), false); // 30% of the time in pauses
  assert.match(readingProfile(true, "not_yet")!, /Read fluently but didn't understand/);
  assert.equal(readingProfile(false, "understood"), "Found the reading hard. Understood the story.");
  assert.equal(
    readingProfile(false, "understood", 0),
    "Found the reading hard. Understood the story overall, but not the hard places.",
  );
  assert.equal(readingProfile(true, "partly", 1), "Read fluently. Understood only part of the story.");
  assert.equal(readingProfile(true, null), null);
});

test("addAnswer keeps only the last result for a question, and toVoiceAnswer checks the agent's input", () => {
  const first = toVoiceAnswer({ kind: "sentence", target: "Er sitzt traurig.", question: "Wo?", answer: "Weil…", result: "not_yet", reason: "" })!;
  const second = toVoiceAnswer({ kind: "sentence", target: "Er sitzt traurig.", question: "Wo?", answer: "Unter dem Baum", result: "partly", reason: "" })!;
  const other = toVoiceAnswer({ kind: "word", target: "Mähne", question: "", answer: "", result: "right", reason: "" })!;
  const answers = addAnswer(addAnswer(addAnswer([], first), other), second);
  assert.deepEqual(answers.map((a) => `${a.kind}:${a.result}`), ["word:right", "sentence:partly"]);
  assert.equal(toVoiceAnswer({ kind: "overall", result: "maybe" }), null);
  assert.equal(toVoiceAnswer(null), null);
});

test("cleanAgentText removes voice directions", () => {
  assert.equal(cleanAgentText("[happy] Super! [excited]  Danke."), "Super! Danke.");
});

test("midSentencePausedShare ignores pauses after a full stop", () => {
  const timeline = [
    { gapBefore: null, afterSentenceEnd: false },
    { gapBefore: 1.5, afterSentenceEnd: false }, // counts
    { gapBefore: 2, afterSentenceEnd: true }, // normal
    { gapBefore: 0.4, afterSentenceEnd: false }, // too short
  ];
  assert.equal(midSentencePausedShare({ timeline, readingSeconds: 10 }, SETTINGS), 0.15);
});

test("buildAgentPrompt adds the story so far, without asking about it", () => {
  const p = buildAgentPrompt({ language: "de", story: "Text.", questions: [], hardSpots: [], storySoFar: "Flocke found a baby owl." });
  assert.ok(p.includes("WHAT HAPPENED BEFORE") && p.includes("Flocke found a baby owl.") && p.includes("Don't ask about it"));
  assert.ok(!buildAgentPrompt({ language: "de", story: "Text.", questions: [], hardSpots: [] }).includes("WHAT HAPPENED BEFORE"));
});
