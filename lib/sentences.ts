// ✏️  Edit this file to change the speech test text and the check settings.

export type Language = "de" | "en";

// The speech test story: read in one go, as one recording. A blank line (\n\n)
// starts a new paragraph on screen. Keep it different from the benchmark texts
// (lib/benchmarks.ts), which she must not see before a reading check.
export const LANGUAGES: Record<Language, { label: string; browserLang: string; text: string }> = {
  de: {
    label: "Deutsch",
    browserLang: "de-DE",
    text:
      "Mia ist ein kleines Einhorn. Sie hat eine rosa Mähne und ein goldenes Horn.\n\n" +
      "Am Morgen sucht Mia ihren Freund, den Hasen Hoppel. " +
      "Er sitzt traurig unter einem Baum, weil sein Ball im Bach liegt.\n\n" +
      "Mia holt den Ball mit ihrem Horn aus dem Wasser. " +
      "Hoppel lacht, und die beiden spielen bis zum Abend.",
  },
  // English, so a parent who doesn't read German can try the page too.
  en: {
    label: "English",
    browserLang: "en-US",
    text:
      "Mia is a little unicorn. She has a pink mane and a golden horn.\n\n" +
      "In the morning, Mia looks for her friend, Hoppel the bunny. " +
      "He is sitting sadly under a tree, because his ball is in the stream.\n\n" +
      "Mia gets the ball out of the water with her horn. " +
      "Hoppel laughs, and the two of them play until evening.",
  },
};

export const SETTINGS = {
  // "Finished reading?": Scribe with hints must hear at least this share of
  // the words (0.8 = 80%), including the last word.
  finishedShare: 0.8,
  // Gaps between words longer than this count as pauses.
  pauseSeconds: 1.0,
  // A word counts as slow if it took this many times longer per syllable
  // than her usual pace in the sentence.
  slowWordFactor: 2,
  // Backup check if Scribe fails (loudness timer): she spoke for at least
  // readCheckShare of the time the sentence takes at expectedWordsPerMinute.
  expectedWordsPerMinute: 60,
  readCheckShare: 0.6,
  // Speech test: recording stops by itself after this long (the whole text is one recording).
  maxRecordingSeconds: 180,
  // On the Reading check the whole benchmark text is one recording, which a slow reader may need a while for.
  benchmarkMaxRecordingSeconds: 240,
};

export type Settings = typeof SETTINGS;
