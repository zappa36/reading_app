// Saved progress through a story journey. Pure logic (no browser APIs), so it can be tested in Node.

import type { Attempt } from "./compare.ts";
import { journeyById, stopText, type Journey } from "./journeys.ts";
import type { StoryInfo } from "./reading-results.ts";
import type { Language } from "./sentences.ts";
import type { VoiceResult } from "./voice-questions.ts";

export type StopRun = {
  reading: Attempt | null;
  voice?: VoiceResult;
  questionsSkipped?: boolean;
  finishedAt: string | null;
};

export type JourneyRun = {
  id: string;
  journeyId: string;
  version: string;
  reader: string;
  language: Language;
  startedAt: string;
  stops: StopRun[];
  final?: VoiceResult;
  finishedAt: string | null;
};

export type NextStep =
  | { kind: "stop"; index: number }
  | { kind: "final" }
  | { kind: "finished" }
  | { kind: "unavailable" };

export function newJourneyRun(j: Journey, reader: string, language: Language, id: string, now: Date): JourneyRun {
  return {
    id,
    journeyId: j.id,
    version: j.version,
    reader: reader.trim(),
    language,
    startedAt: now.toISOString(),
    stops: j.stops.map(() => ({ reading: null, finishedAt: null })),
    finishedAt: null,
  };
}

export function nextStep(run: JourneyRun): NextStep {
  if (!journeyById(run.journeyId, run.version)) return { kind: "unavailable" };
  const index = run.stops.findIndex((s) => s.finishedAt === null);
  if (index >= 0) return { kind: "stop", index };
  return run.finishedAt === null ? { kind: "final" } : { kind: "finished" };
}

export function stopPhase(run: JourneyRun, index: number): "reading" | "questions" | "done" {
  const s = run.stops[index];
  if (s.finishedAt !== null) return "done";
  return s.reading ? "questions" : "reading";
}

/**
 * What a stop's reading is checked against: the stop's passage, the story's names and its questions.
 * For a journey version that no longer exists, the text the child read (from the reading itself).
 */
export function stopStory(run: JourneyRun, index: number): StoryInfo {
  const j = journeyById(run.journeyId, run.version);
  return j
    ? { text: stopText(j, index, run.language), names: j.names, questions: j.stops[index]?.questions.length ?? 0 }
    : { text: run.stops[index]?.reading?.sentence ?? "", names: [], questions: 2 };
}

function withStop(run: JourneyRun, index: number, stop: StopRun): JourneyRun {
  return { ...run, stops: run.stops.map((s, i) => (i === index ? stop : s)) };
}

export function withReading(run: JourneyRun, index: number, reading: Attempt): JourneyRun {
  return withStop(run, index, { reading, finishedAt: null });
}

export function withStopDone(run: JourneyRun, index: number, voice: VoiceResult | null, now: Date): JourneyRun {
  const stop = run.stops[index];
  const done: StopRun = { reading: stop.reading, finishedAt: now.toISOString() };
  if (voice) done.voice = voice;
  else done.questionsSkipped = true;
  return withStop(run, index, done);
}

/** Finishes the journey: the final buddy's answers, or null when a grown-up skipped the final questions. */
export function withFinal(run: JourneyRun, voice: VoiceResult | null, now: Date): JourneyRun {
  const done: JourneyRun = { ...run, finishedAt: now.toISOString() };
  if (voice) done.final = voice;
  else delete done.final;
  return done;
}

export function latestRun(runs: JourneyRun[], reader: string, language: Language): JourneyRun | undefined {
  const name = reader.trim();
  let best: JourneyRun | undefined;
  for (const r of runs) {
    if (r.language !== language || r.reader.trim() !== name) continue;
    if (!best || r.startedAt > best.startedAt) best = r;
  }
  return best;
}

/** When anything last happened in a run: started, a stop read or finished, or the journey finished. */
export function lastActivity(run: JourneyRun): string {
  let last = run.startedAt;
  for (const s of run.stops) {
    for (const t of [s.reading?.createdAt, s.finishedAt]) if (t && t > last) last = t;
  }
  return run.finishedAt && run.finishedAt > last ? run.finishedAt : last;
}

/**
 * The journeys saved in this browser: each reader and language's latest run (the one its map shows),
 * most recently used first. Runs saved under an empty reader name are included.
 */
export function savedJourneys(runs: JourneyRun[]): JourneyRun[] {
  const latest = new Map<string, JourneyRun>();
  for (const r of runs) {
    const key = `${r.reader.trim()}\u0000${r.language}`;
    const best = latest.get(key);
    if (!best || r.startedAt > best.startedAt) latest.set(key, r);
  }
  return [...latest.values()].sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
}
