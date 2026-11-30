// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import type { HardWord, TimelineWord } from "./compare.ts";
import { LANGUAGES, SETTINGS } from "./sentences.ts";
import { hardPlaceResults, reviewAfterQuestions } from "./review.ts";
import type { VoiceAnswer, VoiceResult } from "./voice-questions.ts";

const story = LANGUAGES.en.text;
const hw = (index: number, word: string, r: Partial<HardWord> = {}): HardWord => ({
  index,
  word,
  slowSeconds: null,
  pauseBeforeSeconds: null,
  notRecognised: false,
  ...r,
});
const answer = (kind: VoiceAnswer["kind"], target: string, result: VoiceAnswer["result"], reason = "r"): VoiceAnswer => ({
  kind,
  target,
  question: target,
  answer: "",
  result,
  reason,
});

// A parent's English test reading (Nov 30): many possible hard words, and wrong answers about the hard sentences.
const hardWords = [
  hw(8, "pink", { notRecognised: true }),
  hw(9, "mane", { slowSeconds: 0.6 }),
  hw(11, "a", { notRecognised: true }),
  hw(12, "golden", { notRecognised: true }),
  hw(18, "looks", { pauseBeforeSeconds: 2.7 }),
  hw(21, "friend", { pauseBeforeSeconds: 1.5 }),
  hw(22, "Hoppel", { notRecognised: true }),
  hw(23, "the", { pauseBeforeSeconds: 2.0 }),
  hw(25, "He", { notRecognised: true }),
  hw(28, "sadly", { slowSeconds: 1.1 }),
  hw(32, "because", { pauseBeforeSeconds: 1.5 }),
  hw(38, "stream", { slowSeconds: 1.3 }),
  hw(49, "horn", { slowSeconds: 0.5, pauseBeforeSeconds: 1.8 }),
  hw(51, "laughs", { slowSeconds: 0.5 }),
  hw(53, "the", { notRecognised: true }),
];
const voice: VoiceResult = {
  conversationId: "c",
  startedAt: "",
  endedAt: "",
  language: "en",
  hardSpots: [],
  transcript: [],
  answers: [
    answer("overall", "Tell me briefly: what happens in the story?", "partly", "Missed the main plot."),
    answer("overall", "Why is Hoppel sad?", "right"),
    answer("sentence", "She has a pink mane and a golden horn.", "not_yet", "Guessed a hat."),
    answer("sentence", "In the morning, Mia looks for her friend, Hoppel the bunny.", "not_yet"),
    answer("sentence", "He is sitting sadly under a tree, because his ball is in the stream.", "not_yet"),
  ],
};

test("the hard words are revised with the answers", () => {
  const r = reviewAfterQuestions({
    text: story,
    hardWords,
    names: LANGUAGES.en.names,
    voice,
    timeline: null,
    readingSeconds: null,
    smooth: null,
    settings: SETTINGS,
  });
  assert.deepEqual(
    r.words.map((w) => `${w.group}: ${w.word}`),
    [
      "sentence: pink",
      "sentence: mane",
      "sentence: golden",
      "sentence: looks",
      "sentence: friend",
      "sentence: sadly",
      "sentence: stream",
      "not_asked: horn",
      "not_asked: laughs",
    ],
  );
  assert.equal(r.words.find((w) => w.word === "horn")?.detail, "read slowly and a stop before it");
  assert.equal(r.words.find((w) => w.word === "pink")?.detail, "the speech recognition wasn't sure about it");
  assert.deepEqual(r.leftOut, ["a", "the", "he", "because"]);
  assert.deepEqual(
    r.areas.map((a) => `${a.title} (${a.details.length})`),
    ["Understanding the whole story (1)", "Sentences to read again together (3)"],
  );
  assert.equal(r.areas[0].details[0], "“Tell me briefly: what happens in the story?” (partly right): Missed the main plot.");
  assert.equal(r.areas[1].details[0], "“She has a pink mane and a golden horn.”: Guessed a hat.");
  assert.deepEqual(r.strengths, ["Understood: “Why is Hoppel sad?”"]);
});

test("a word whose meaning is known moves to reading practice, an unknown one to the top", () => {
  const de = LANGUAGES.de.text;
  const v: VoiceResult = {
    ...voice,
    language: "de",
    answers: [answer("word", "Mähne", "right"), answer("word", "traurig", "not_yet")],
  };
  const r = reviewAfterQuestions({
    text: de,
    hardWords: [hw(9, "Mähne", { pauseBeforeSeconds: 1.6 }), hw(25, "traurig", { slowSeconds: 1.4 })],
    names: LANGUAGES.de.names,
    voice: v,
    timeline: null,
    readingSeconds: null,
    smooth: true,
    settings: SETTINGS,
  });
  assert.deepEqual(
    r.words.map((w) => `${w.group}: ${w.word} (${w.detail})`),
    ["meaning: traurig (didn't know what it means)", "reading: Mähne (knew what it means; a stop before it)"],
  );
  assert.deepEqual(r.areas.map((a) => a.title), ["Words to explain"]);
  assert.deepEqual(r.strengths, ["Knew what “Mähne” means", "The reading flowed"]);
});

test("a sentence the agent described in its own words is matched to the planned sentence", () => {
  const v: VoiceResult = {
    ...voice,
    hardSpots: [{ kind: "sentence", sentence: "He is sitting sadly under a tree, because his ball is in the stream.", why: "" }],
    answers: [answer("sentence", "Where Hoppel sits", "partly")],
  };
  const r = reviewAfterQuestions({
    text: story,
    hardWords: [hw(28, "sadly", { slowSeconds: 1.1 })],
    names: [],
    voice: v,
    timeline: null,
    readingSeconds: null,
    smooth: null,
    settings: SETTINGS,
  });
  assert.deepEqual(r.words.map((w) => w.detail), ["read slowly; the sentence was only partly understood"]);
  assert.match(r.areas[0].details[0], /^“He is sitting sadly .*” \(partly understood\)/);
});

test("reading flow: long stops inside sentences and slow words, not stops after a full stop", () => {
  const tw = (word: string, gapBefore: number | null, extra: Partial<TimelineWord> = {}): TimelineWord => ({
    word,
    syllables: 1,
    start: 0,
    end: 0,
    gapBefore,
    afterSentenceEnd: false,
    slow: false,
    ...extra,
  });
  const timeline = [
    tw("Mia", null),
    tw("looks", 2.7),
    tw("for", 0.1, { slow: true }),
    tw("He", 2.1, { afterSentenceEnd: true }),
    tw("sadly", 1.5, { slow: true }),
  ];
  const r = reviewAfterQuestions({
    text: story,
    hardWords: [],
    names: [],
    voice: { ...voice, answers: [] },
    timeline,
    readingSeconds: 20,
    smooth: false,
    settings: SETTINGS,
  });
  assert.deepEqual(r.areas, [
    {
      title: "Reading flow",
      details: [
        "21% of the reading time went into long stops in the middle of sentences (flowing reading: at most 15%).",
        "Longest stops: before “looks” (2.7 s), before “sadly” (1.5 s).",
        "Read much more slowly than the other words: “for”, “sadly”.",
      ],
    },
  ]);
});

test("hardPlaceResults pairs each planned hard place with its answer", () => {
  const de = LANGUAGES.de.text;
  const v: VoiceResult = {
    ...voice,
    language: "de",
    hardSpots: [
      { kind: "word", word: "Mähne", sentence: "Sie hat eine rosa Mähne und ein goldenes Horn.", why: "a stop before it" },
      { kind: "word", word: "Freund", sentence: "", why: "a stop before it" },
      { kind: "sentence", sentence: "Er sitzt traurig unter einem Baum, weil sein Ball im Bach liegt.", why: "" },
    ],
    answers: [
      answer("overall", "Warum ist Hoppel traurig?", "right"),
      answer("word", "Mähne", "right"),
      answer("sentence", "Wo der Hase sitzt", "partly"),
      answer("word", "Horn", "not_yet"),
    ],
  };
  const r = hardPlaceResults(de, v);
  assert.deepEqual(
    r.map((x) => `${x.spot.kind === "word" ? x.spot.word : x.spot.sentence.slice(0, 9)}: ${x.answer?.result ?? "not asked"}`),
    ["Mähne: right", "Freund: not asked", "Er sitzt : partly", "Horn: not_yet"],
  );
});
