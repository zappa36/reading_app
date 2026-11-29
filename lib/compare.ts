// Pure comparison and timing logic. No browser or server APIs here, so it can
// be tested with plain Node (npm test).

import type { Language, Settings } from "./sentences";
import type { VoiceResult } from "./voice-questions";

export type ScribeWord = { text: string; start: number | null; end: number | null };

export type ScribeResult =
  | { ok: true; text: string; words: ScribeWord[] }
  | { ok: false; error: string };

export type BrowserResult = { ok: true; text: string } | { ok: false; error: string };

export type Attempt = {
  id: string;
  createdAt: string; // ISO time
  reader?: string; // who read it (first name or nickname); missing in older attempts
  language: Language;
  sentenceIndex: number;
  sentence: string;
  note: string;
  recordingSeconds: number;
  loudnessSpokenSeconds: number;
  scribeHints: ScribeResult; // Scribe with the sentence's words as key terms
  scribePlain: ScribeResult; // Scribe without key terms
  browser: BrowserResult; // browser's built-in recognition
  voice?: VoiceResult; // the spoken questions after reading, if asked
};

/** Lowercase, drop punctuation, treat ß as ss. Umlauts are kept. */
export function normalizeWord(word: string): string {
  return word
    .normalize("NFC")
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/** A word without the punctuation around it. */
function bare(word: string): string {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

export type WordMatch = { text: string; matched: boolean };

/**
 * Lines up expected and heard words (both already normalised) using the
 * longest common subsequence, so words must be heard in order and each heard
 * word counts once. Returns, for each expected word, the index of the heard
 * word it matches, or -1 if it was missed.
 */
function align(exp: string[], hrd: string[]): number[] {
  // lcs[i][j] = LCS length of exp[i..] and hrd[j..]
  const lcs = Array.from({ length: exp.length + 1 }, () =>
    new Array<number>(hrd.length + 1).fill(0),
  );
  for (let i = exp.length - 1; i >= 0; i--) {
    for (let j = hrd.length - 1; j >= 0; j--) {
      lcs[i][j] =
        exp[i] !== "" && exp[i] === hrd[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const map = new Array<number>(exp.length).fill(-1);
  let i = 0;
  let j = 0;
  while (i < exp.length && j < hrd.length) {
    if (exp[i] !== "" && exp[i] === hrd[j]) {
      map[i] = j;
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return map;
}

/** Marks each expected word as heard or missed, and the share heard. */
export function matchWords(
  expected: string,
  heard: string,
): { words: WordMatch[]; percent: number } {
  const display = splitWords(expected);
  const exp = display.map(normalizeWord);
  const hrd = splitWords(heard).map(normalizeWord).filter(Boolean);
  const matched = align(exp, hrd).map((j) => j >= 0);

  const counted = exp.filter((w) => w !== "").length;
  const hits = matched.filter(Boolean).length;
  return {
    words: display.map((text, k) => ({ text, matched: matched[k] })),
    percent: counted === 0 ? 0 : Math.round((hits / counted) * 100),
  };
}

/** The sentence's words, without punctuation and duplicates, for Scribe's key terms. */
export function keytermsFor(sentence: string): string[] {
  const terms = splitWords(sentence)
    .map(bare)
    .map((w) => w.replace(/[<>{}[\]\\]/g, "").slice(0, 50))
    .filter(Boolean);
  return [...new Set(terms)];
}

export function wordCount(sentence: string): number {
  return splitWords(sentence).map(normalizeWord).filter(Boolean).length;
}

/** The sentences of a text, in order. */
export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?…]+(?:[.!?…]+["'»«“”„]*|$)/g) ?? [])
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => wordCount(s) > 0);
}

/** Where each sentence of a text starts and ends in the word timeline (for one row per sentence). */
export function sentenceRanges(text: string): { start: number; end: number }[] {
  const sentences = splitSentences(text);
  let start = 0;
  return sentences.map((s) => {
    const end = start + wordCount(s);
    const range = { start, end };
    start = end;
    return range;
  });
}

/**
 * Rough syllable count from groups of vowels. Good enough for German. For
 * English, a final silent "e" is dropped and "y" before a vowel counts as a
 * consonant.
 */
export function countSyllables(word: string, language: Language): number {
  let w = normalizeWord(word);
  if (!w) return 0;
  if (language === "en") {
    w = w.replace(/y(?=[aeiou])/g, "j");
    if (/[^aeiouy]e$/.test(w) && !/[^aeiouy]le$/.test(w)) w = w.slice(0, -1);
  }
  return Math.max(1, w.match(/[aeiouyäöü]+/g)?.length ?? 0);
}

function timed(w: ScribeWord): w is { text: string; start: number; end: number } {
  return typeof w.start === "number" && typeof w.end === "number";
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export type TimelineWord = {
  word: string; // without punctuation
  syllables: number;
  start: number | null; // null when Scribe didn't find the word
  end: number | null;
  gapBefore: number | null; // silence between the previous word and this one
  afterSentenceEnd: boolean; // the previous word ends a sentence (. ! ?), where a pause is normal
  slow: boolean; // much slower per syllable than her usual pace in this sentence
};

/** Each word of the sentence with when she started and finished saying it. */
export function wordTimeline(
  sentence: string,
  words: ScribeWord[],
  language: Language,
  settings: Settings,
): TimelineWord[] {
  const display = splitWords(sentence).filter((w) => normalizeWord(w) !== "");
  const heard = words
    .map((w) => ({ w, norm: normalizeWord(w.text) }))
    .filter((h) => h.norm !== "");
  const map = align(
    display.map(normalizeWord),
    heard.map((h) => h.norm),
  );

  const timeline: TimelineWord[] = display.map((d, i) => {
    const j = map[i];
    const w = j >= 0 && timed(heard[j].w) ? (heard[j].w as { start: number; end: number }) : null;
    const prev = w && j > 0 ? heard[j - 1].w : null;
    return {
      word: bare(d),
      syllables: countSyllables(d, language),
      start: w?.start ?? null,
      end: w?.end ?? null,
      gapBefore: w && prev && timed(prev) ? Math.max(0, w.start - prev.end) : null,
      afterSentenceEnd: i > 0 && /[.!?…]["'»«“”„]*$/.test(display[i - 1]),
      slow: false,
    };
  });

  const perSyllable = (t: TimelineWord) => (t.end! - t.start!) / t.syllables;
  const found = timeline.filter((t) => t.start !== null && t.end !== null);
  const usual = median(found.map(perSyllable));
  if (usual !== null) {
    for (const t of found) {
      t.slow = t.end! - t.start! >= 0.5 && perSyllable(t) > settings.slowWordFactor * usual;
    }
  }
  return timeline;
}

export type Pause = { before: string; seconds: number };

export type Fluency = {
  source: "Scribe with hints" | "Scribe";
  readingSeconds: number; // first word start → last word end
  wpm: number | null;
  syllablesPerSecond: number | null;
  pauses: Pause[]; // pauses over settings.pauseSeconds, with the word that came after
  pausedShare: number; // share of the reading time spent in those pauses
  longestPause: Pause | null; // the longest gap between two words, any length
  timeline: TimelineWord[];
};

function fluencyFrom(
  a: Attempt,
  words: ScribeWord[],
  settings: Settings,
  source: Fluency["source"],
): Fluency | null {
  const t = words.filter(timed);
  if (t.length === 0) return null;
  const readingSeconds = t[t.length - 1].end - t[0].start;
  const timeline = wordTimeline(a.sentence, words, a.language, settings);

  const gaps: Pause[] = timeline
    .filter((w) => w.gapBefore !== null)
    .map((w) => ({ before: w.word, seconds: w.gapBefore! }));
  const pauses = gaps.filter((g) => g.seconds > settings.pauseSeconds);
  const pausedTotal = pauses.reduce((sum, p) => sum + p.seconds, 0);
  const longestPause = gaps.reduce<Pause | null>(
    (best, g) => (best === null || g.seconds > best.seconds ? g : best),
    null,
  );
  const syllables = timeline.reduce((sum, w) => sum + w.syllables, 0);

  return {
    source,
    readingSeconds,
    wpm: readingSeconds > 0 ? (timeline.length / readingSeconds) * 60 : null,
    syllablesPerSecond: readingSeconds > 0 ? syllables / readingSeconds : null,
    pauses,
    pausedShare: readingSeconds > 0 ? pausedTotal / readingSeconds : 0,
    longestPause,
    timeline,
  };
}

export type HardWord = {
  index: number; // position in the sentence (same as the timeline)
  word: string;
  slowSeconds: number | null; // the word took much longer than her other words
  pauseBeforeSeconds: number | null; // she stopped before this word
  notRecognised: boolean; // Scribe without hints didn't hear it (a minor clue)
};

/**
 * Words she may find hard: slow words and words she paused before (from the
 * timeline, not counting pauses at the end of a sentence), plus words the
 * strict Scribe run didn't recognise.
 */
export function findHardWords(
  fluency: Fluency | null,
  strict: ReturnType<typeof matchWords> | null,
  settings: Settings,
): HardWord[] | null {
  const strictWords = strict?.words.filter((w) => normalizeWord(w.text) !== "") ?? null;
  const count = fluency?.timeline.length ?? strictWords?.length;
  if (count === undefined) return null;

  const hard: HardWord[] = [];
  for (let i = 0; i < count; i++) {
    const t = fluency?.timeline[i];
    const slowSeconds = t?.slow ? t.end! - t.start! : null;
    // A pause at the end of a sentence is normal reading, so it doesn't make the next word hard.
    const pauseBeforeSeconds =
      t && !t.afterSentenceEnd && t.gapBefore !== null && t.gapBefore > settings.pauseSeconds
        ? t.gapBefore
        : null;
    const notRecognised = strictWords ? !strictWords[i].matched : false;
    if (slowSeconds !== null || pauseBeforeSeconds !== null || notRecognised) {
      hard.push({
        index: i,
        word: t?.word ?? bare(strictWords![i].text),
        slowSeconds,
        pauseBeforeSeconds,
        notRecognised,
      });
    }
  }
  return hard;
}

export function describeHardWord(h: HardWord): string {
  const reasons: string[] = [];
  if (h.slowSeconds !== null) reasons.push(`slow, ${h.slowSeconds.toFixed(1)} s`);
  if (h.pauseBeforeSeconds !== null) reasons.push(`pause before, ${h.pauseBeforeSeconds.toFixed(1)} s`);
  if (h.notRecognised) reasons.push("not recognised");
  return `${h.word} (${reasons.join("; ")})`;
}

export type Analysis = {
  scribeHints: ReturnType<typeof matchWords> | null;
  scribePlain: ReturnType<typeof matchWords> | null;
  browser: ReturnType<typeof matchWords> | null;
  fluency: Fluency | null;
  hardWords: HardWord[] | null;
  // Did she read to the end? Scribe with hints heard most words, including the last.
  finished: boolean | null;
  // Backup check if Scribe fails: the loudness timer heard enough speaking.
  expectedSeconds: number;
  readCheckLoudness: boolean;
};

export function analyse(a: Attempt, settings: Settings): Analysis {
  const scribeHints = a.scribeHints.ok ? matchWords(a.sentence, a.scribeHints.text) : null;
  const scribePlain = a.scribePlain.ok ? matchWords(a.sentence, a.scribePlain.text) : null;

  // Timings come from Scribe with hints, which finds more of the words; the
  // strict run is the fallback.
  const fluency =
    (a.scribeHints.ok ? fluencyFrom(a, a.scribeHints.words, settings, "Scribe with hints") : null) ??
    (a.scribePlain.ok ? fluencyFrom(a, a.scribePlain.words, settings, "Scribe") : null);

  let finished: boolean | null = null;
  if (scribeHints) {
    const counted = scribeHints.words.filter((w) => normalizeWord(w.text) !== "");
    const lastHeard = counted.length > 0 && counted[counted.length - 1].matched;
    finished = lastHeard && scribeHints.percent >= settings.finishedShare * 100;
  }

  const expectedSeconds = (wordCount(a.sentence) / settings.expectedWordsPerMinute) * 60;
  return {
    scribeHints,
    scribePlain,
    browser: a.browser.ok ? matchWords(a.sentence, a.browser.text) : null,
    fluency,
    hardWords: findHardWords(fluency, scribePlain, settings),
    finished,
    expectedSeconds,
    readCheckLoudness: a.loudnessSpokenSeconds >= expectedSeconds * settings.readCheckShare,
  };
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell);
          return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\r\n");
}
