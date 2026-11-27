// Pure comparison and timing logic. No browser or server APIs here, so it can
// be tested with plain Node (npm test).

import type { Language, Settings } from "./sentences";

export type ScribeWord = { text: string; start: number | null; end: number | null };

export type ScribeResult =
  | { ok: true; text: string; words: ScribeWord[] }
  | { ok: false; error: string };

export type BrowserResult = { ok: true; text: string } | { ok: false; error: string };

export type Attempt = {
  id: string;
  createdAt: string; // ISO time
  language: Language;
  sentenceIndex: number;
  sentence: string;
  note: string;
  recordingSeconds: number;
  loudnessSpokenSeconds: number;
  scribeHints: ScribeResult; // Scribe with the sentence's words as key terms
  scribePlain: ScribeResult; // Scribe without key terms
  browser: BrowserResult; // browser's built-in recognition (de-DE)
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
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .map((w) => w.replace(/[<>{}[\]\\]/g, "").slice(0, 50))
    .filter(Boolean);
  return [...new Set(terms)];
}

export function wordCount(sentence: string): number {
  return splitWords(sentence).map(normalizeWord).filter(Boolean).length;
}

export type HardWord = {
  word: string;
  notRecognised: boolean; // Scribe without hints didn't hear this word
  slowSeconds: number | null; // the word took much longer than her other words
  pauseBeforeSeconds: number | null; // she stopped before this word
};

function timed(w: ScribeWord): w is { text: string; start: number; end: number } {
  return typeof w.start === "number" && typeof w.end === "number";
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Words she may find hard, from the strict Scribe run (no hints): words it
 * didn't recognise, words that took much longer than her other words
 * (allowing for word length), and words she paused before.
 * Returns null if that Scribe run failed.
 */
export function findHardWords(
  sentence: string,
  scribe: ScribeResult,
  settings: Settings,
): HardWord[] | null {
  if (!scribe.ok) return null;
  const display = splitWords(sentence);
  const exp = display.map(normalizeWord);
  const heard = scribe.words
    .map((w) => ({ w, norm: normalizeWord(w.text) }))
    .filter((h) => h.norm !== "");
  const map = align(
    exp,
    heard.map((h) => h.norm),
  );

  // Her usual pace in this sentence: median seconds per letter.
  const perLetter: number[] = [];
  map.forEach((j, i) => {
    const w = j >= 0 ? heard[j].w : null;
    if (w && timed(w)) perLetter.push((w.end - w.start) / exp[i].length);
  });
  const usual = median(perLetter);

  const hard: HardWord[] = [];
  exp.forEach((norm, i) => {
    if (norm === "") return;
    const j = map[i];
    let slowSeconds: number | null = null;
    let pauseBeforeSeconds: number | null = null;
    if (j >= 0) {
      const w = heard[j].w;
      if (timed(w)) {
        const seconds = w.end - w.start;
        const expected = usual === null ? Infinity : usual * norm.length;
        if (seconds >= 0.7 && seconds > settings.slowWordFactor * expected) slowSeconds = seconds;
        const prev = j > 0 ? heard[j - 1].w : null;
        if (prev && timed(prev) && w.start - prev.end > settings.pauseSeconds) {
          pauseBeforeSeconds = w.start - prev.end;
        }
      }
    }
    if (j < 0 || slowSeconds !== null || pauseBeforeSeconds !== null) {
      hard.push({
        word: display[i].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""),
        notRecognised: j < 0,
        slowSeconds,
        pauseBeforeSeconds,
      });
    }
  });
  return hard;
}

export function describeHardWord(h: HardWord): string {
  const reasons: string[] = [];
  if (h.notRecognised) reasons.push("not recognised");
  if (h.slowSeconds !== null) reasons.push(`slow, ${h.slowSeconds.toFixed(1)} s`);
  if (h.pauseBeforeSeconds !== null) reasons.push(`pause before, ${h.pauseBeforeSeconds.toFixed(1)} s`);
  return `${h.word} (${reasons.join("; ")})`;
}

export type Pause = { after: string; seconds: number };

export type Timing = {
  source: "Scribe" | "Scribe with hints";
  readingSeconds: number; // first word start → last word end
  wpm: number | null; // sentence words ÷ reading minutes
  pauses: Pause[];
  scribeSpokenSeconds: number; // reading time minus long pauses
};

function timingFrom(
  words: ScribeWord[],
  sentenceWords: number,
  settings: Settings,
  source: Timing["source"],
): Timing | null {
  const t = words.filter(timed);
  if (t.length === 0) return null;

  const readingSeconds = t[t.length - 1].end - t[0].start;
  const pauses: Pause[] = [];
  for (let k = 1; k < t.length; k++) {
    const gap = t[k].start - t[k - 1].end;
    if (gap > settings.pauseSeconds) pauses.push({ after: t[k - 1].text, seconds: gap });
  }
  const pauseTotal = pauses.reduce((sum, p) => sum + p.seconds, 0);

  return {
    source,
    readingSeconds,
    wpm: readingSeconds > 0 ? (sentenceWords / readingSeconds) * 60 : null,
    pauses,
    scribeSpokenSeconds: Math.max(0, readingSeconds - pauseTotal),
  };
}

export type Analysis = {
  scribeHints: ReturnType<typeof matchWords> | null;
  scribePlain: ReturnType<typeof matchWords> | null;
  browser: ReturnType<typeof matchWords> | null;
  timing: Timing | null;
  hardWords: HardWord[] | null;
  expectedSeconds: number;
  readCheckScribe: boolean | null;
  readCheckLoudness: boolean;
};

export function analyse(a: Attempt, settings: Settings): Analysis {
  const words = wordCount(a.sentence);
  const expectedSeconds = (words / settings.expectedWordsPerMinute) * 60;
  const needed = expectedSeconds * settings.readCheckShare;

  // Timing comes from the run without hints (unbiased); the hinted run is a fallback.
  const timing =
    (a.scribePlain.ok ? timingFrom(a.scribePlain.words, words, settings, "Scribe") : null) ??
    (a.scribeHints.ok
      ? timingFrom(a.scribeHints.words, words, settings, "Scribe with hints")
      : null);

  return {
    scribeHints: a.scribeHints.ok ? matchWords(a.sentence, a.scribeHints.text) : null,
    scribePlain: a.scribePlain.ok ? matchWords(a.sentence, a.scribePlain.text) : null,
    browser: a.browser.ok ? matchWords(a.sentence, a.browser.text) : null,
    timing,
    hardWords: findHardWords(a.sentence, a.scribePlain, settings),
    expectedSeconds,
    readCheckScribe: timing ? timing.scribeSpokenSeconds >= needed : null,
    readCheckLoudness: a.loudnessSpokenSeconds >= needed,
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
