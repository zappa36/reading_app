// The word cards of a stop of a story journey: chooses the stop's round from its
// reading, its answers and the earlier stops' rounds. Pure logic, tested with plain Node.

import { earlierRounds, stopStory, type JourneyRun } from "./journey-progress.ts";
import { analyseReading, understandingOf } from "./reading-results.ts";
import type { Settings } from "./sentences.ts";
import { cardCandidates, chooseRound, practiceOrder, type CardRound } from "./word-card-round.ts";
import { deckFor, type CardEntry } from "./word-cards.ts";

/** The round for a stop whose questions are done or skipped; null when there is no deck, no reading or nothing to show. */
export function chooseStopRound(
  run: JourneyRun,
  index: number,
  settings: Settings,
  now: Date,
  random: () => number,
  canShow?: (e: CardEntry) => boolean,
): CardRound | null {
  const deck = deckFor(run.journeyId, run.version);
  const stop = run.stops[index];
  if (!deck || !stop?.reading) return null;
  const story = stopStory(run, index);
  const analysis = analyseReading(stop.reading, story, settings);
  const hardWords = analysis.hardWords ?? [];
  const review = stop.voice ? understandingOf(stop.reading, analysis, stop.voice, story, settings).review : null;
  const candidates = cardCandidates({
    deck,
    language: run.language,
    stop: index,
    text: story.text,
    ordered: practiceOrder(review, hardWords),
    hardWords,
    names: story.names,
    canShow,
  });
  return chooseRound({ deck, candidates, earlier: earlierRounds(run, index), now, random });
}
