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
 * Marks each expected word as heard or missed. Uses the longest common
 * subsequence, so words must be heard in order and each heard word counts once.
 */
export function matchWords(
  expected: string,
  heard: string,
): { words: WordMatch[]; percent: number } {
  const display = splitWords(expected);
  const exp = display.map(normalizeWord);
  const hrd = splitWords(heard).map(normalizeWord).filter(Boolean);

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

  const matched = new Array<boolean>(exp.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < exp.length && j < hrd.length) {
    if (exp[i] !== "" && exp[i] === hrd[j]) {
      matched[i] = true;
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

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
  const timed = words.filter(
    (w): w is { text: string; start: number; end: number } =>
      typeof w.start === "number" && typeof w.end === "number",
  );
  if (timed.length === 0) return null;

  const readingSeconds = timed[timed.length - 1].end - timed[0].start;
  const pauses: Pause[] = [];
  for (let k = 1; k < timed.length; k++) {
    const gap = timed[k].start - timed[k - 1].end;
    if (gap > settings.pauseSeconds) pauses.push({ after: timed[k - 1].text, seconds: gap });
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
