// Benchmark texts (fixed texts for the reading check) and the summary of one reading.
// The human-readable copy for the teacher is content/benchmarks/year-2.md: keep both the same.
// Once a child has read a version, never edit it: add a new version instead.

import {
  analyse,
  normalizeWord,
  wordCount,
  type Analysis,
  type Attempt,
  type HardWord,
  type Pause,
} from "./compare.ts";
import type { Language, Settings } from "./sentences.ts";
import type { VoiceResult } from "./voice-questions.ts";

export type Season = "autumn" | "winter" | "spring";

export type Benchmark = {
  id: string; // stays the same across versions
  version: string;
  schoolYear: number;
  curriculum: "partner-language" | "first-language";
  season: Season;
  title: string;
  language: Language;
  // One passage, read in one go. Paragraphs are only line breaks for easier reading.
  paragraphs: { text: string; english: string }[];
  questions: { question: string; english: string; options: string[]; optionsEnglish: string[]; answer: number }[];
  // Asked by voice after reading; `expected` says what a right answer must contain.
  spokenQuestions: { question: string; english: string; expected: string }[];
};

export const HERO_SLOT = "{hero}";

export const BENCHMARKS: Benchmark[] = [
  {
    id: "y2-partner-autumn",
    version: "0.1",
    schoolYear: 2,
    curriculum: "partner-language",
    season: "autumn",
    title: "Der kleine Igel",
    language: "de",
    paragraphs: [
      {
        text: "Es ist Herbst. Die Blätter sind rot und gelb. {hero} spielt im Park.",
        english: "It is autumn. The leaves are red and yellow. {hero} is playing in the park.",
      },
      {
        text: "Unter einem Baum liegt ein Berg aus Blättern. Plötzlich raschelt es.",
        english: "Under a tree there is a mountain of leaves. Suddenly something rustles.",
      },
      {
        text: "Ein kleiner Igel schaut heraus. Er sucht ein warmes Haus für den Winter, weil es nachts schon sehr kalt ist.",
        english:
          "A little hedgehog looks out. He is looking for a warm house for the winter, because it is already very cold at night.",
      },
      {
        text: "{hero} legt Äste und viele Blätter zusammen. Jetzt hat der Igel ein warmes Haus. Er kann bis zum Frühling schlafen.",
        english:
          "{hero} puts branches and lots of leaves together. Now the hedgehog has a warm house. He can sleep until spring.",
      },
    ],
    spokenQuestions: [
      {
        question: "Erzähl mir kurz: Was passiert in der Geschichte?",
        english: "Tell me briefly: what happens in the story?",
        expected: "A little hedgehog looks out of a pile of leaves; it needs a warm house for the winter because the nights are cold; the hero puts branches and leaves together into a warm house, so it can sleep until spring.",
      },
      {
        question: "Warum sucht der Igel ein Haus?",
        english: "Why is the hedgehog looking for a house?",
        expected: "Because it is (already very) cold at night / for the winter.",
      },
    ],
    questions: [
      {
        question: "Wo spielt {hero}?",
        english: "Where is {hero} playing?",
        options: ["im Garten", "im Park", "am Teich"],
        optionsEnglish: ["in the garden", "in the park", "at the pond"],
        answer: 1,
      },
      {
        question: "Wer schaut aus den Blättern heraus?",
        english: "Who looks out of the leaves?",
        options: ["ein Vogel", "eine Katze", "ein Igel"],
        optionsEnglish: ["a bird", "a cat", "a hedgehog"],
        answer: 2,
      },
      {
        question: "Warum sucht der Igel ein Haus?",
        english: "Why is the hedgehog looking for a house?",
        options: ["Weil es nachts kalt ist.", "Weil er Hunger hat.", "Weil er spielen will."],
        optionsEnglish: ["Because it is cold at night.", "Because he is hungry.", "Because he wants to play."],
        answer: 0,
      },
    ],
  },
  {
    id: "y2-partner-winter",
    version: "0.1",
    schoolYear: 2,
    curriculum: "partner-language",
    season: "winter",
    title: "Der Vogel im Schnee",
    language: "de",
    paragraphs: [
      {
        text: "Es ist Winter. Überall liegt weißer Schnee. {hero} baut einen großen Schneemann.",
        english: "It is winter. There is white snow everywhere. {hero} is building a big snowman.",
      },
      {
        text: "Auf dem Zaun sitzt ein kleiner Vogel. Er ist ganz still und friert.",
        english: "A little bird is sitting on the fence. He is very quiet and cold.",
      },
      {
        text: "Der Vogel findet kein Futter, weil der Boden unter dem Schnee hart und kalt ist. Er hat großen Hunger.",
        english:
          "The bird can't find any food, because the ground under the snow is hard and cold. He is very hungry.",
      },
      {
        text: "{hero} holt Körner und Wasser aus dem Haus. Der Vogel pickt und pickt. Dann singt er ein fröhliches Lied.",
        english: "{hero} brings seeds and water from the house. The bird pecks and pecks. Then he sings a happy song.",
      },
    ],
    spokenQuestions: [
      {
        question: "Erzähl mir kurz: Was passiert in der Geschichte?",
        english: "Tell me briefly: what happens in the story?",
        expected: "A little bird on the fence is cold and hungry because it can't find food under the snow; the hero brings seeds and water; the bird eats and sings a happy song.",
      },
      {
        question: "Warum findet der Vogel kein Futter?",
        english: "Why can't the bird find any food?",
        expected: "Because the ground under the snow is hard and cold (the food is under the snow).",
      },
    ],
    questions: [
      {
        question: "Was baut {hero}?",
        english: "What is {hero} building?",
        options: ["ein Haus", "einen Zaun", "einen Schneemann"],
        optionsEnglish: ["a house", "a fence", "a snowman"],
        answer: 2,
      },
      {
        question: "Wo sitzt der kleine Vogel?",
        english: "Where is the little bird sitting?",
        options: ["auf dem Zaun", "auf dem Baum", "auf dem Schneemann"],
        optionsEnglish: ["on the fence", "on the tree", "on the snowman"],
        answer: 0,
      },
      {
        question: "Warum findet der Vogel kein Futter?",
        english: "Why can't the bird find food?",
        options: ["Weil er müde ist.", "Weil der Boden hart und kalt ist.", "Weil er singt."],
        optionsEnglish: ["Because he is tired.", "Because the ground is hard and cold.", "Because he is singing."],
        answer: 1,
      },
    ],
  },
  {
    id: "y2-partner-spring",
    version: "0.1",
    schoolYear: 2,
    curriculum: "partner-language",
    season: "spring",
    title: "Die kleine Ente",
    language: "de",
    paragraphs: [
      {
        text: "Es ist Frühling. Die Sonne ist warm. {hero} geht zum Teich.",
        english: "It is spring. The sun is warm. {hero} goes to the pond.",
      },
      {
        text: "Im Gras sitzt eine kleine Ente. Sie piept laut und sucht ihre Mama.",
        english: "A little duck is sitting in the grass. She is peeping loudly and looking for her mum.",
      },
      {
        text: "Die anderen Enten schwimmen schon auf dem Teich. Die kleine Ente findet den Weg nicht, weil das Gras so hoch ist.",
        english:
          "The other ducks are already swimming on the pond. The little duck can't find the way, because the grass is so tall.",
      },
      {
        text: "{hero} macht einen Weg durch das Gras. Die kleine Ente läuft zum Wasser. Endlich ist sie wieder bei ihrer Mama.",
        english: "{hero} makes a path through the grass. The little duck runs to the water. At last she is back with her mum.",
      },
    ],
    spokenQuestions: [
      {
        question: "Erzähl mir kurz: Was passiert in der Geschichte?",
        english: "Tell me briefly: what happens in the story?",
        expected: "A little duck sits in the tall grass looking for its mum; the other ducks are already on the pond; it can't find the way because the grass is so tall; the hero makes a path, and the duck gets back to its mum.",
      },
      {
        question: "Warum findet die kleine Ente den Weg nicht?",
        english: "Why can't the little duck find the way?",
        expected: "Because the grass is so tall.",
      },
    ],
    questions: [
      {
        question: "Wohin geht {hero}?",
        english: "Where does {hero} go?",
        options: ["in den Park", "zum Teich", "nach Hause"],
        optionsEnglish: ["to the park", "to the pond", "home"],
        answer: 1,
      },
      {
        question: "Wer piept im Gras?",
        english: "Who is peeping in the grass?",
        options: ["ein Igel", "ein Vogel", "eine kleine Ente"],
        optionsEnglish: ["a hedgehog", "a bird", "a little duck"],
        answer: 2,
      },
      {
        question: "Warum findet die kleine Ente den Weg nicht?",
        english: "Why can't the little duck find the way?",
        options: ["Weil das Gras so hoch ist.", "Weil es regnet.", "Weil sie schläft."],
        optionsEnglish: ["Because the grass is so tall.", "Because it is raining.", "Because she is asleep."],
        answer: 0,
      },
    ],
  },
];

export function fillHero(text: string, hero: string): string {
  return text.split(HERO_SLOT).join(hero);
}

/** Which text fits a date: autumn Sep–Nov, winter Dec–Feb, spring Mar–Aug. */
export function seasonFor(date: Date): Season {
  const m = date.getMonth();
  if (m >= 8 && m <= 10) return "autumn";
  if (m === 11 || m <= 1) return "winter";
  return "spring";
}

export type BenchmarkRun = {
  id: string;
  createdAt: string;
  benchmarkId: string;
  version: string;
  reader?: string; // who read it (first name or nickname)
  heroName: string;
  note: string;
  language?: Language; // what was read: German (the benchmark) or English (for parents to try); missing = German
  reading: Attempt | null; // the whole passage, one recording
  answers: ({ firstTryRight: boolean; tries: number } | null)[]; // the click questions
  voice?: VoiceResult; // the spoken questions, if asked
  finishedAt: string | null;
};

export function runLanguage(run: BenchmarkRun): Language {
  return run.language ?? "de";
}

/** The paragraphs as read: the benchmark's own text, or its English version. */
export function paragraphsIn(b: Benchmark, language: Language): string[] {
  return b.paragraphs.map((p) => (language === b.language ? p.text : p.english));
}

/** The spoken questions in the language of the reading. */
export function spokenQuestionsIn(b: Benchmark, language: Language): { question: string; expected: string }[] {
  return b.spokenQuestions.map((q) => ({ question: language === b.language ? q.question : q.english, expected: q.expected }));
}

/** The click questions in the language of the reading (the right answer stays at the same place). */
export function clickQuestionsIn(b: Benchmark, language: Language): { question: string; options: string[]; answer: number }[] {
  return b.questions.map((q) =>
    language === b.language
      ? { question: q.question, options: q.options, answer: q.answer }
      : { question: q.english, options: q.optionsEnglish, answer: q.answer },
  );
}

/** The passage as one text (for Scribe and the analysis), with the hero's name filled in. */
export function passageText(b: Benchmark, hero: string, language: Language = b.language): string {
  return paragraphsIn(b, language)
    .map((p) => fillHero(p, hero))
    .join(" ");
}

/** Where each paragraph starts and ends in the word timeline, for drawing one row per paragraph. */
export function paragraphRanges(
  b: Benchmark,
  hero: string,
  language: Language = b.language,
): { start: number; end: number }[] {
  let start = 0;
  return paragraphsIn(b, language).map((p) => {
    const end = start + wordCount(fillHero(p, hero));
    const range = { start, end };
    start = end;
    return range;
  });
}

export type BenchmarkSummary = {
  read: boolean;
  readingSeconds: number | null; // first to last word, without the time spent on the hero's name
  words: number;
  syllables: number;
  wpm: number | null;
  syllablesPerSecond: number | null;
  pausedShare: number | null;
  longestPause: Pause | null;
  hardWords: HardWord[];
  questionsAnswered: number;
  questionsRightFirstTry: number;
  analysis: Analysis | null;
};

/** The result of one reading check. The hero's name is left out of the timing. */
export function summariseRun(run: BenchmarkRun, settings: Settings): BenchmarkSummary {
  const hero = normalizeWord(run.heroName);
  const isHero = (word: string) => hero !== "" && normalizeWord(word) === hero;
  const analysis = run.reading ? analyse(run.reading, settings) : null;
  const f = analysis?.fluency ?? null;

  let words = 0;
  let syllables = 0;
  let heroSeconds = 0;
  for (const w of f?.timeline ?? []) {
    if (isHero(w.word)) {
      if (w.start !== null && w.end !== null) heroSeconds += w.end - w.start;
      continue;
    }
    words++;
    syllables += w.syllables;
  }
  const reading = f ? Math.max(0, f.readingSeconds - heroSeconds) : 0;
  const answered = run.answers.filter((x) => x !== null);

  return {
    read: run.reading !== null,
    readingSeconds: f ? reading : null,
    words,
    syllables,
    wpm: reading > 0 ? (words / reading) * 60 : null,
    syllablesPerSecond: reading > 0 ? syllables / reading : null,
    pausedShare: f && f.readingSeconds > 0 ? f.pauses.reduce((sum, p) => sum + p.seconds, 0) / f.readingSeconds : null,
    longestPause: f?.longestPause ?? null,
    hardWords: (analysis?.hardWords ?? []).filter((h) => !isHero(h.word)),
    questionsAnswered: answered.length,
    questionsRightFirstTry: answered.filter((x) => x.firstTryRight).length,
    analysis,
  };
}
