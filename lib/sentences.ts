// ✏️  Edit this file to change the test sentences and the check settings.

export type Language = "de" | "en";

export const LANGUAGES: Record<
  Language,
  { label: string; browserLang: string; sentences: string[] }
> = {
  de: {
    label: "Deutsch",
    browserLang: "de-DE",
    sentences: [
      "Der Hund spielt im Garten.",
      "Oma backt einen großen Kuchen.",
      "Die kleine Katze schläft auf dem warmen Sofa.",
      "Nach der Schule geht Lena mit ihrem Bruder in den Park.",
    ],
  },
  // English, so a parent who doesn't read German can try the page too.
  en: {
    label: "English",
    browserLang: "en-US",
    sentences: [
      "The dog is playing in the garden.",
      "Grandma is baking a big cake.",
      "The little cat is sleeping on the warm sofa.",
      "After school, Lena goes to the park with her brother.",
    ],
  },
};

export const SETTINGS = {
  // How fast a sentence "should" be read, used for the expected reading time.
  expectedWordsPerMinute: 60,
  // The "she has read" check passes when she spoke for at least this share
  // of the expected reading time (0.6 = 60%).
  readCheckShare: 0.6,
  // Gaps between words longer than this count as pauses.
  pauseSeconds: 1.0,
  // A word counts as slow if it took this many times longer than her usual
  // pace in the sentence (allowing for word length).
  slowWordFactor: 2,
  // Recording stops by itself after this long.
  maxRecordingSeconds: 120,
};

export type Settings = typeof SETTINGS;
