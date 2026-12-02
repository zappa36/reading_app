// How one recorded reading went, with the spoken answers after it: the flow,
// the understanding, the one-line profile and what to work on, and its CSV
// columns. Shared by the earlier Speech test attempts and the stops of the story
// journey (their tables, CSVs and feedback pages). Pure functions, tested with
// plain Node.

import { analyse, describeHardWord, normalizeWord, type Analysis, type Attempt, type HardWord } from "./compare.ts";
import type { Settings } from "./sentences.ts";
import { describeReview, reviewAfterQuestions } from "./review.ts";
import {
  describeVoiceAnswers,
  midSentencePausedShare,
  readingProfile,
  readingWasSmooth,
  summariseVoice,
  type VoiceResult,
} from "./voice-questions.ts";

/** What a reading is checked against: the text, the names in it and how many questions about the whole text. */
export type StoryInfo = { text: string; names: string[]; questions: number };

export function fmt(n: number | null | undefined, digits = 1): string {
  return n == null ? "–" : n.toFixed(digits);
}
export function pct(m: { percent: number } | null): string {
  return m ? `${m.percent}%` : "–";
}
export function yesNo(b: boolean | null): string {
  return b == null ? "–" : b ? "yes" : "no";
}

export const UNDERSTOOD_SHORT = { understood: "yes", partly: "partly", not_yet: "not yet" } as const;

/** The possible hard words without the story's names: names (Flocke, Mia) are never hard words. */
export function withoutNames(hardWords: HardWord[], names: string[]): HardWord[] {
  const skip = new Set(names.map(normalizeWord));
  return hardWords.filter((h) => !skip.has(normalizeWord(h.word)));
}

/** `analyse` of a reading, with the story's names left out of the possible hard words. */
export function analyseReading(a: Attempt, story: StoryInfo, settings: Settings): Analysis {
  const r = analyse(a, settings);
  return r.hardWords ? { ...r, hardWords: withoutNames(r.hardWords, story.names) } : r;
}

/** Reading flow and understanding of a reading (`r` is its `analyse`), with the answers given after it. */
export function understandingOf(
  a: Attempt,
  r: Analysis,
  answers: VoiceResult | undefined,
  story: StoryInfo,
  settings: Settings,
) {
  const f = r.fluency;
  const hardWords = withoutNames(r.hardWords ?? [], story.names);
  const smooth = f ? readingWasSmooth(f.timeline.length, hardWords, midSentencePausedShare(f, settings), settings) : null;
  const voice = answers ? summariseVoice(answers, settings, story.questions) : null;
  const profile = voice && smooth !== null ? readingProfile(smooth, voice.understanding, voice.spotScore) : null;
  // After the questions: the hard words revised with the answers, and what to work on.
  const review =
    answers && a.sentence === story.text
      ? reviewAfterQuestions({
          text: a.sentence,
          hardWords,
          names: story.names,
          voice: answers,
          timeline: f?.timeline ?? null,
          readingSeconds: f?.readingSeconds ?? null,
          smooth,
          settings,
        })
      : null;
  return { smooth, voice, profile, review };
}

// ---------- CSV ----------

type Cell = string | number;

/**
 * The CSV columns of one reading, after the columns that say which reading it is (who, when, which stop).
 * `browser`: the browser's own speech recognition listened too (the earlier Speech test only).
 */
export function readingCsvHeader(browser: boolean): string[] {
  return [
    "text", "note", "recording_s",
    "understood", "story_questions_pct", "hard_place_questions_pct", "reading_profile", "voice_answers",
    "words_to_practise", "areas_to_improve",
    "heard_scribe_hints_pct", "heard_scribe_plain_pct", ...(browser ? ["heard_browser_pct"] : []),
    "reading_s", "wpm", "syllables_per_s", "paused_pct", "longest_pause_s", "longest_pause_before",
    "pauses_over_1s", "word_timings_s", "possible_hard_words",
    "finished", "finished_backup_loudness", "expected_s", "spoke_loudness_s",
    "scribe_hints_text", "scribe_plain_text", ...(browser ? ["browser_text"] : []),
  ];
}

/** One reading's cells, in the columns of `readingCsvHeader(browser)`. Names are left out of the hard words. */
export function readingCsvCells(
  a: Attempt,
  answers: VoiceResult | undefined,
  story: StoryInfo,
  settings: Settings,
  browser: boolean,
): Cell[] {
  const r = analyseReading(a, story, settings);
  const f = r.fluency;
  const u = understandingOf(a, r, answers, story, settings);
  const review = u.review ? describeReview(u.review) : null;
  const scribe = (s: Attempt["scribeHints"]) => (s.ok ? s.text : `ERROR: ${s.error}`);
  return [
    a.sentence, a.note, fmt(a.recordingSeconds),
    u.voice?.understanding ? UNDERSTOOD_SHORT[u.voice.understanding] : "",
    u.voice?.overallScore == null ? "" : Math.round(u.voice.overallScore * 100),
    u.voice?.spotScore == null ? "" : Math.round(u.voice.spotScore * 100),
    u.profile ?? "", answers ? describeVoiceAnswers(answers) : "",
    review?.words ?? "", review?.areas ?? "",
    r.scribeHints?.percent ?? "", r.scribePlain?.percent ?? "", ...(browser ? [r.browser?.percent ?? ""] : []),
    fmt(f?.readingSeconds), fmt(f?.wpm, 0), fmt(f?.syllablesPerSecond),
    f ? Math.round(f.pausedShare * 100) : "", fmt(f?.longestPause?.seconds), f?.longestPause?.before ?? "",
    f?.pauses.map((p) => `before ${p.before}: ${fmt(p.seconds)}s`).join("; ") ?? "",
    f?.timeline
      .map((w) => (w.start === null || w.end === null ? `${w.word} ?` : `${w.word} ${fmt(w.end - w.start)}${w.slow ? " (slow)" : ""}`))
      .join(" | ") ?? "",
    r.hardWords?.map(describeHardWord).join(" | ") ?? "",
    yesNo(r.finished), yesNo(r.readCheckLoudness), fmt(r.expectedSeconds), fmt(a.loudnessSpokenSeconds),
    scribe(a.scribeHints), scribe(a.scribePlain), ...(browser ? [a.browser.ok ? a.browser.text : `ERROR: ${a.browser.error}`] : []),
  ];
}
