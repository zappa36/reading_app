// What to work on after the spoken questions: the possible hard words from the
// reading, revised with the answers, plus areas to improve and what went well.
// Pure functions, tested with plain Node (npm test).

import { normalizeWord, sentenceRanges, splitSentences, type HardWord, type TimelineWord } from "./compare.ts";
import type { Settings } from "./sentences.ts";
import { isAskableWord, midSentencePausedShare, type HardSpot, type VoiceAnswer, type VoiceResult } from "./voice-questions.ts";

/** Why a word is on the practice list, most important first. */
export type PracticeGroup = "meaning" | "sentence" | "reading" | "not_asked";
export const PRACTICE_GROUPS: PracticeGroup[] = ["meaning", "sentence", "reading", "not_asked"];

export type PracticeWord = { word: string; group: PracticeGroup; detail: string };

export type Review = {
  words: PracticeWord[]; // by group, then in story order
  leftOut: string[]; // small words that only tripped the speech recognition
  areas: { title: string; details: string[] }[];
  strengths: string[];
};

function plain(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** The sentence answers, by the sentence (index in the story) they were about. */
function answersBySentence(sentences: string[], voice: VoiceResult): Map<number, VoiceAnswer> {
  const plainSentences = sentences.map(plain);
  const found = new Map<number, VoiceAnswer>();
  const unmatched: VoiceAnswer[] = [];
  for (const a of voice.answers.filter((x) => x.kind === "sentence")) {
    const t = plain(a.target);
    const at = plainSentences.findIndex((s) => s === t || (t.length >= 12 && (s.includes(t) || t.includes(s))));
    if (at >= 0) found.set(at, a);
    else unmatched.push(a);
  }
  // If the agent described a sentence in its own words, pair it with the planned sentences in order.
  const open = voice.hardSpots
    .filter((s) => s.kind === "sentence")
    .map((s) => plainSentences.indexOf(plain(s.sentence)))
    .filter((i) => i >= 0 && !found.has(i));
  unmatched.forEach((a, i) => {
    if (open[i] !== undefined) found.set(open[i], a);
  });
  return found;
}

/** Why the reading flagged the word. */
function howRead(h: HardWord): string {
  const timing = [h.slowSeconds !== null && "read slowly", h.pauseBeforeSeconds !== null && "a stop before it"]
    .filter(Boolean)
    .join(" and ");
  return timing || "the speech recognition wasn't sure about it";
}

function asked(a: VoiceAnswer): string {
  return a.questionEnglish || a.question || a.target;
}

export function reviewAfterQuestions(opts: {
  text: string;
  hardWords: HardWord[];
  names: string[]; // never practice words
  voice: VoiceResult;
  timeline: TimelineWord[] | null;
  readingSeconds: number | null;
  smooth: boolean | null;
  settings: Settings;
}): Review {
  const { text, voice, settings } = opts;
  const sentences = splitSentences(text);
  const ranges = sentenceRanges(text);
  const names = new Set(opts.names.map(normalizeWord));
  const bySentence = answersBySentence(sentences, voice);
  const byWord = new Map<string, VoiceAnswer>();
  for (const a of voice.answers) if (a.kind === "word") byWord.set(normalizeWord(a.target), a);

  // ---- The words, revised with the answers ----
  const words: PracticeWord[] = [];
  const leftOut: string[] = [];
  for (const h of [...opts.hardWords].sort((a, b) => a.index - b.index)) {
    const norm = normalizeWord(h.word);
    if (names.has(norm) || words.some((w) => normalizeWord(w.word) === norm)) continue;
    const wordAnswer = byWord.get(norm);
    const sentenceAnswer = bySentence.get(ranges.findIndex((r) => h.index >= r.start && h.index < r.end));
    const timing = h.slowSeconds !== null || h.pauseBeforeSeconds !== null;
    const askable = isAskableWord(h.word);
    const add = (group: PracticeGroup, detail: string) => words.push({ word: h.word, group, detail });

    if (wordAnswer && wordAnswer.result !== "right") {
      add("meaning", wordAnswer.result === "not_yet" ? "didn't know what it means" : "only partly knew what it means");
    } else if (askable && sentenceAnswer && sentenceAnswer.result !== "right") {
      add("sentence", `${howRead(h)}${sentenceAnswer.result === "partly" ? "; the sentence was only partly understood" : ""}`);
    } else if (wordAnswer) {
      if (timing) add("reading", `knew what it means; ${howRead(h)}`);
    } else if (askable && timing) {
      if (sentenceAnswer) add("reading", `the sentence was understood; ${howRead(h)}`);
      else add("not_asked", howRead(h));
    } else if (askable && !sentenceAnswer) {
      add("not_asked", howRead(h));
    } else if (!askable && !leftOut.includes(h.word.toLowerCase())) {
      leftOut.push(h.word.toLowerCase());
    }
  }
  words.sort((a, b) => PRACTICE_GROUPS.indexOf(a.group) - PRACTICE_GROUPS.indexOf(b.group));

  // ---- Areas to improve and what went well ----
  const areas: Review["areas"] = [];
  const strengths: string[] = [];

  const overall = voice.answers.filter((a) => a.kind === "overall");
  const missed = overall.filter((a) => a.result !== "right");
  if (missed.length) {
    areas.push({
      title: "Understanding the whole story",
      details: missed.map((a) => `“${asked(a)}”${a.result === "partly" ? " (partly right)" : ""}: ${a.reason}`),
    });
  }
  for (const a of overall.filter((x) => x.result === "right")) strengths.push(`Understood: “${asked(a)}”`);

  const sentenceList = [...bySentence.entries()].sort(([a], [b]) => a - b);
  const unclear = sentenceList.filter(([, a]) => a.result !== "right");
  if (unclear.length) {
    areas.push({
      title: "Sentences to read again together",
      details: unclear.map(([i, a]) => `“${sentences[i]}”${a.result === "partly" ? " (partly understood)" : ""}: ${a.reason}`),
    });
  }
  for (const [i, a] of sentenceList) if (a.result === "right") strengths.push(`Understood the sentence “${sentences[i]}”`);

  const meaning = words.filter((w) => w.group === "meaning").map((w) => w.word);
  if (meaning.length) {
    areas.push({
      title: "Words to explain",
      details: [`${meaning.map((w) => `“${w}”`).join(", ")}: explain ${meaning.length === 1 ? "it" : "them"}, then read the sentence again.`],
    });
  }
  for (const a of voice.answers.filter((x) => x.kind === "word" && x.result === "right")) {
    strengths.push(`Knew what “${a.target}” means`);
  }

  if (opts.smooth === false && opts.timeline) {
    const details: string[] = [];
    const t = opts.timeline;
    const share = opts.readingSeconds ? midSentencePausedShare({ timeline: t, readingSeconds: opts.readingSeconds }, settings) : 0;
    const stops = t
      .filter((w) => !w.afterSentenceEnd && w.gapBefore !== null && w.gapBefore > settings.pauseSeconds)
      .sort((a, b) => b.gapBefore! - a.gapBefore!);
    if (share > settings.smoothPausedShare) {
      details.push(
        `${Math.round(share * 100)}% of the reading time went into long stops in the middle of sentences (flowing reading: at most ${Math.round(settings.smoothPausedShare * 100)}%).`,
      );
    }
    if (stops.length) {
      details.push(`Longest stops: ${stops.slice(0, 3).map((w) => `before “${w.word}” (${w.gapBefore!.toFixed(1)} s)`).join(", ")}.`);
    }
    const slow = t.filter((w) => w.slow).map((w) => `“${w.word}”`);
    if (slow.length) details.push(`Read much more slowly than the other words: ${slow.slice(0, 6).join(", ")}.`);
    if (details.length) areas.push({ title: "Reading flow", details });
  }
  if (opts.smooth === true) strengths.push("The reading flowed");

  return { words, leftOut, areas, strengths };
}

const GROUP_SHORT: Record<PracticeGroup, string> = {
  meaning: "meaning not known",
  sentence: "sentence not understood",
  reading: "understood, hard to read",
  not_asked: "not asked",
};

/** The review as two lines of text, for the CSV export. */
export function describeReview(r: Review): { words: string; areas: string } {
  return {
    words: r.words.map((w) => `${w.word} (${GROUP_SHORT[w.group]}: ${w.detail})`).join(" | "),
    areas: r.areas.map((a) => `${a.title}: ${a.details.join(" ")}`).join(" | "),
  };
}

export type HardPlaceResult = { spot: HardSpot; answer: VoiceAnswer | null };

/**
 * Each hard place the buddy planned to ask about, with the answer about it (or
 * null if it wasn't asked). Answers about places the agent chose itself come last.
 */
export function hardPlaceResults(text: string, voice: VoiceResult): HardPlaceResult[] {
  const sentences = splitSentences(text);
  const bySentence = answersBySentence(sentences, voice);
  const plainSentences = sentences.map(plain);
  const used = new Set<VoiceAnswer>();
  const results: HardPlaceResult[] = voice.hardSpots.map((spot) => {
    let answer: VoiceAnswer | undefined;
    if (spot.kind === "word") {
      const w = normalizeWord(spot.word);
      answer = [...voice.answers].reverse().find((a) => a.kind === "word" && normalizeWord(a.target) === w);
    } else {
      answer = bySentence.get(plainSentences.indexOf(plain(spot.sentence)));
    }
    if (answer) used.add(answer);
    return { spot, answer: answer ?? null };
  });
  for (const a of voice.answers) {
    if (a.kind === "overall" || used.has(a)) continue;
    const spot: HardSpot =
      a.kind === "word" ? { kind: "word", word: a.target, sentence: "", why: "" } : { kind: "sentence", sentence: a.target, why: "" };
    results.push({ spot, answer: a });
  }
  return results;
}
