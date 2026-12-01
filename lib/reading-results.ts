// How one recorded reading went, with the spoken answers after it: the flow,
// the understanding, the one-line profile and what to work on. Shared by the
// earlier Speech test attempts and the stops of the story journey (their
// tables, CSVs and feedback pages). Pure functions, tested with plain Node.

import type { Analysis, Attempt } from "./compare.ts";
import type { Settings } from "./sentences.ts";
import { reviewAfterQuestions } from "./review.ts";
import {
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

/** Reading flow and understanding of a reading (`r` is its `analyse`), with the answers given after it. */
export function understandingOf(
  a: Attempt,
  r: Analysis,
  answers: VoiceResult | undefined,
  story: StoryInfo,
  settings: Settings,
) {
  const f = r.fluency;
  const smooth = f
    ? readingWasSmooth(f.timeline.length, r.hardWords ?? [], midSentencePausedShare(f, settings), settings)
    : null;
  const voice = answers ? summariseVoice(answers, settings, story.questions) : null;
  const profile = voice && smooth !== null ? readingProfile(smooth, voice.understanding, voice.spotScore) : null;
  // After the questions: the hard words revised with the answers, and what to work on.
  const review =
    answers && a.sentence === story.text
      ? reviewAfterQuestions({
          text: a.sentence,
          hardWords: r.hardWords ?? [],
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
