// ✏️  Edit this file to change the test sentences and the check settings.

export const SENTENCES: string[] = [
  "Der Hund spielt im Garten.",
  "Oma backt einen großen Kuchen.",
  "Die kleine Katze schläft auf dem warmen Sofa.",
  "Nach der Schule geht Lena mit ihrem Bruder in den Park.",
];

export const SETTINGS = {
  // How fast a sentence "should" be read, used for the expected reading time.
  expectedWordsPerMinute: 60,
  // The "she has read" check passes when she spoke for at least this share
  // of the expected reading time (0.6 = 60%).
  readCheckShare: 0.6,
  // Gaps between words longer than this count as pauses.
  pauseSeconds: 1.0,
  // Recording stops by itself after this long.
  maxRecordingSeconds: 120,
};

export type Settings = typeof SETTINGS;
