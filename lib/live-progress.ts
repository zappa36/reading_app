// Follows a child reading a passage aloud from live speech recognition, so the reading screen can
// colour the words she has already read. Only moves forward: repeating, going back or a stray word
// never moves the place backwards or far ahead.

import { normalizeWord } from "./compare.ts";

/** How many words ahead a single heard word may move the place (covers a skipped or misread word). */
const LOOK_AHEAD = 3;
/** How far ahead two heard words in a row that fit may move the place (she skipped a line). */
const RESYNC_AHEAD = 15;

/** The passage's words, lowercase and without punctuation, in reading order. */
export function passageWords(text: string): string[] {
  return text.split(/\s+/).map(normalizeWord).filter(Boolean);
}

/** The recognised words, normalised the same way as the passage. */
export const heardWords = passageWords;

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

/** The same word, allowing a small slip in longer words (one letter from 4 letters, two from 8). */
export function wordsMatch(expected: string, heard: string): boolean {
  if (expected === heard) return true;
  const shorter = Math.min(expected.length, heard.length);
  if (shorter < 4) return false;
  return editDistance(expected, heard) <= (shorter >= 8 ? 2 : 1);
}

/** How many of the passage's words have been read, given everything heard so far. */
export function wordsRead(expected: string[], heard: string[]): number {
  let pos = 0;
  for (let i = 0; i < heard.length && pos < expected.length; i++) {
    let next = -1;
    for (let j = pos; j < Math.min(expected.length, pos + LOOK_AHEAD); j++) {
      if (wordsMatch(expected[j], heard[i])) {
        next = j + 1;
        break;
      }
    }
    if (next < 0 && i + 1 < heard.length) {
      for (let j = pos + LOOK_AHEAD; j + 1 < Math.min(expected.length, pos + RESYNC_AHEAD); j++) {
        if (wordsMatch(expected[j], heard[i]) && wordsMatch(expected[j + 1], heard[i + 1])) {
          next = j + 1;
          break;
        }
      }
    }
    if (next >= 0) pos = next;
  }
  return pos;
}
