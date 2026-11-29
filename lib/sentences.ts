// ✏️  Edit this file to change the speech test text and the check settings.

export type Language = "de" | "en";

// The speech test text: read in one go, as one recording.
export const LANGUAGES: Record<Language, { label: string; browserLang: string; text: string }> = {
  de: {
    label: "Deutsch",
    browserLang: "de-DE",
    text:
      "Der Hund spielt im Garten. Oma backt einen großen Kuchen. " +
      "Die kleine Katze schläft auf dem warmen Sofa. " +
      "Nach der Schule geht Lena mit ihrem Bruder in den Park.",
  },
  // English, so a parent who doesn't read German can try the page too.
  en: {
    label: "English",
    browserLang: "en-US",
    text:
      "The dog is playing in the garden. Grandma is baking a big cake. " +
      "The little cat is sleeping on the warm sofa. " +
      "After school, Lena goes to the park with her brother.",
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
