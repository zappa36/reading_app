// The story journey's results as a spreadsheet (CSV): one row per stop the child has read.
// Pure, tested with plain Node (npm test).

import { analyse, describeHardWord } from "./compare.ts";
import { journeyById } from "./journeys.ts";
import { stopStory, type JourneyRun } from "./journey-progress.ts";
import { fmt, understandingOf, UNDERSTOOD_SHORT } from "./reading-results.ts";
import { describeReview } from "./review.ts";
import type { Settings } from "./sentences.ts";
import { describeVoiceAnswers } from "./voice-questions.ts";

export const JOURNEY_CSV_HEADER: string[] = [
  "reader", "language", "journey_version", "stop", "place", "date", "reading_s", "wpm",
  "syllables_per_s", "paused_pct", "longest_pause_s", "hard_words", "understood", "story_questions_pct",
  "hard_place_questions_pct", "questions_skipped", "words_to_practise", "areas_to_improve", "voice_answers",
];

/** One row per stop with a reading, run by run and stop by stop, in the columns of JOURNEY_CSV_HEADER. */
export function journeyCsvRows(runs: JourneyRun[], settings: Settings): (string | number)[][] {
  const rows: (string | number)[][] = [];
  for (const run of runs) {
    const journey = journeyById(run.journeyId, run.version);
    run.stops.forEach((stop, i) => {
      const a = stop.reading;
      if (!a) return;
      const r = analyse(a, settings);
      const f = r.fluency;
      const u = understandingOf(a, r, stop.voice, stopStory(run, i), settings);
      const review = u.review ? describeReview(u.review) : null;
      rows.push([
        run.reader, run.language, run.version, i + 1, journey?.stops[i]?.place ?? "",
        new Date(a.createdAt).toLocaleString(),
        fmt(f?.readingSeconds), fmt(f?.wpm, 0), fmt(f?.syllablesPerSecond),
        f ? Math.round(f.pausedShare * 100) : "", fmt(f?.longestPause?.seconds),
        r.hardWords?.map(describeHardWord).join(" | ") ?? "",
        u.voice?.understanding ? UNDERSTOOD_SHORT[u.voice.understanding] : "",
        u.voice?.overallScore == null ? "" : Math.round(u.voice.overallScore * 100),
        u.voice?.spotScore == null ? "" : Math.round(u.voice.spotScore * 100),
        stop.questionsSkipped ? "yes" : "no",
        review?.words ?? "", review?.areas ?? "",
        stop.voice ? describeVoiceAnswers(stop.voice) : "",
      ]);
    });
  }
  return rows;
}
