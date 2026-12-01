// What the voice buddy gets: after one stop of the journey, and at the very end.

import type { HardWord } from "./compare.ts";
import { questionsIn, stopText, storyText, type Journey } from "./journeys.ts";
import type { Language } from "./sentences.ts";
import { pickHardSpots, type HardSpot, type OverallQuestion } from "./voice-questions.ts";

export type BuddyInputs = {
  story: string;
  storySoFar?: string;
  questions: OverallQuestion[];
  hardSpots: HardSpot[];
};

/** The stop just read, the summaries of the stops before it, its 2 questions and up to 2 hard places. */
export function stopBuddy(j: Journey, index: number, language: Language, hardWords: HardWord[]): BuddyInputs {
  const story = stopText(j, index, language);
  const before = j.stops.slice(0, index).map((s) => s.summary).join(" ");
  return {
    story,
    storySoFar: before || undefined,
    questions: questionsIn(j.stops[index].questions, language),
    hardSpots: pickHardSpots(story, hardWords, 2, j.names),
  };
}

/** The whole story and the final questions; no hard places. */
export function finalBuddy(j: Journey, language: Language): BuddyInputs {
  return { story: storyText(j, language), questions: questionsIn(j.finalQuestions, language), hardSpots: [] };
}
