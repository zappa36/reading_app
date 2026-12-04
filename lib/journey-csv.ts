// The story journey's results as a spreadsheet (CSV): one row per stop the child has read, with the same
// reading columns as the earlier Speech test (lib/reading-results.ts) after the stop's own columns.
// The journey doesn't use the browser's own speech recognition, so those columns are left out.
// Pure, tested with plain Node (npm test).

import { journeyById } from "./journeys.ts";
import { stopStory, type JourneyRun } from "./journey-progress.ts";
import { readingCsvCells, readingCsvHeader } from "./reading-results.ts";
import type { Settings } from "./sentences.ts";
import { describeRound } from "./word-card-round.ts";
import { deckFor } from "./word-cards.ts";

export const JOURNEY_CSV_HEADER: string[] = [
  "reader", "language", "journey_version", "stop", "place", "time", "questions_skipped",
  "cards", "cards_right_first_try", // the word cards after the questions, if there were any
  ...readingCsvHeader(false),
];

/** One row per stop with a reading, run by run and stop by stop, in the columns of JOURNEY_CSV_HEADER. */
export function journeyCsvRows(runs: JourneyRun[], settings: Settings): (string | number)[][] {
  const rows: (string | number)[][] = [];
  for (const run of runs) {
    const journey = journeyById(run.journeyId, run.version);
    const deck = deckFor(run.journeyId, run.version);
    run.stops.forEach((stop, i) => {
      const a = stop.reading;
      if (!a) return;
      const cards = describeRound(stop.cards, deck, run.language);
      rows.push([
        run.reader, run.language, run.version, i + 1, journey?.stops[i]?.place ?? "",
        new Date(a.createdAt).toLocaleString(), stop.questionsSkipped ? "yes" : "no",
        cards.cards, cards.rightFirstTry,
        ...readingCsvCells(a, stop.voice, stopStory(run, i), settings, false),
      ]);
    });
  }
  return rows;
}
