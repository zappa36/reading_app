"use client";

// The grown-ups' results of the story journey, under the map: each stop the
// child has read and the final buddy's answers, each opening its results, and
// the CSV export.

import { useState } from "react";
import { toCsv } from "@/lib/compare";
import { journeyById } from "@/lib/journeys";
import { JOURNEY_CSV_HEADER, journeyCsvRows } from "@/lib/journey-csv";
import { earlierRounds, stopNote, stopPhase, stopStory, type JourneyRun } from "@/lib/journey-progress";
import { analyseReading, fmt, understandingOf, UNDERSTOOD_SHORT } from "@/lib/reading-results";
import { SETTINGS } from "@/lib/sentences";
import { summariseVoice, type VoiceSummary } from "@/lib/voice-questions";
import { deckFor } from "@/lib/word-cards";
import { AttemptFeedback } from "./attempt-feedback";
import { CardResults } from "./card-results";
import { LocalTime } from "./local-time";
import { VoiceAnswers } from "./voice-questions";

/** Which entry is open: a stop of a run (0-based) or the run's final questions. */
type Selected = { runId: string; entry: number | "final" };

function understood(v: VoiceSummary | null): string | null {
  return v?.understanding ? `${UNDERSTOOD_SHORT[v.understanding]} (${Math.round((v.overallScore ?? 0) * 100)}%)` : null;
}

/** The day, for the table (the time is in each entry's results). Shown only in the browser: saved results load there. */
function dateOf(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
}

const FINAL_LINE = {
  understood: "Understood the whole story",
  partly: "Understood part of the whole story",
  not_yet: "Didn't understand the whole story yet",
} as const;

export function JourneyResults({ runs, onChange }: { runs: JourneyRun[]; onChange: (run: JourneyRun) => void }) {
  const [selected, setSelected] = useState<Selected | null>(null);
  const shown = runs
    .filter((r) => r.final || r.stops.some((s) => s.reading))
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const anyReading = shown.some((r) => r.stops.some((s) => s.reading));
  const open = shown.find((r) => r.id === selected?.runId);

  function exportCsv() {
    const rows = journeyCsvRows(shown, SETTINGS);
    // The BOM makes Excel read umlauts correctly.
    const blob = new Blob(["﻿" + toCsv([JOURNEY_CSV_HEADER, ...rows])], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `story-map-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const isOpen = (run: JourneyRun, entry: number | "final") => selected?.runId === run.id && selected.entry === entry;

  return (
    <>
      <section className="card journey-results" lang="en" aria-labelledby="results-title">
        <div className="row">
          <h2 id="results-title">Results</h2>
          <button onClick={exportCsv} disabled={!anyReading}>
            Export CSV
          </button>
        </div>
        {shown.length === 0 ? (
          <p className="muted">No stops read yet: each stop&apos;s results appear here once the child has read it.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Stop</th>
                  <th>Date</th>
                  <th>wpm</th>
                  <th>Understood?</th>
                  <th>Hard words</th>
                </tr>
              </thead>
              {shown.map((run) => {
                const journey = journeyById(run.journeyId, run.version);
                const final = run.final ? summariseVoice(run.final, SETTINGS, journey?.finalQuestions.length) : null;
                return (
                  <tbody key={run.id}>
                    {shown.length > 1 && (
                      <tr className="run-row">
                        <th colSpan={5}>
                          Journey started <LocalTime iso={run.startedAt} />
                          {run.finishedAt ? " · finished" : ""}
                        </th>
                      </tr>
                    )}
                    {run.stops.map((stop, i) => {
                      if (!stop.reading) return null;
                      const story = stopStory(run, i);
                      const r = analyseReading(stop.reading, story, SETTINGS);
                      const u = understandingOf(stop.reading, r, stop.voice, story, SETTINGS);
                      return (
                        <tr
                          key={i}
                          className={isOpen(run, i) ? "selected" : ""}
                          onClick={() => setSelected({ runId: run.id, entry: i })}
                        >
                          <td>
                            <button className="link" aria-expanded={isOpen(run, i)}>
                              Stop&nbsp;{i + 1}
                              {journey && (
                                <>
                                  {" · "}
                                  <span lang={run.language}>{journey.stops[i].name[run.language]}</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td>{dateOf(stop.reading.createdAt)}</td>
                          <td>{fmt(r.fluency?.wpm, 0)}</td>
                          <td>
                            {stop.questionsSkipped
                              ? "skipped"
                              : (understood(u.voice) ?? (stopPhase(run, i) === "questions" ? "not asked yet" : "–"))}
                          </td>
                          <td>{r.hardWords?.length ?? "–"}</td>
                        </tr>
                      );
                    })}
                    {run.final && (
                      <tr className={isOpen(run, "final") ? "selected" : ""} onClick={() => setSelected({ runId: run.id, entry: "final" })}>
                        <td>
                          <button className="link" aria-expanded={isOpen(run, "final")}>
                            Final questions
                          </button>
                        </td>
                        <td>{dateOf(run.final.endedAt ?? run.final.startedAt)}</td>
                        <td>–</td>
                        <td>{understood(final) ?? "–"}</td>
                        <td>–</td>
                      </tr>
                    )}
                    {!run.final && run.finishedAt && (
                      <tr className="static-row">
                        <td>Final questions</td>
                        <td>{dateOf(run.finishedAt)}</td>
                        <td>–</td>
                        <td>skipped</td>
                        <td>–</td>
                      </tr>
                    )}
                  </tbody>
                );
              })}
            </table>
          </div>
        )}
        <p className="muted small">
          Click a stop to see its results. Understood = the buddy&apos;s questions about that stop (partly right counts
          half); skipped = the questions were skipped. Hard words = possible hard words from the reading (names like Flocke are never counted). Results are kept
          in this browser only; audio is never saved.
        </p>
      </section>

      {open && selected && selected.entry !== "final" && open.stops[selected.entry]?.reading && (
        <StopResults
          key={`${open.id}-${selected.entry}`}
          run={open}
          index={selected.entry}
          onChange={onChange}
          onClose={() => setSelected(null)}
        />
      )}
      {open && selected?.entry === "final" && open.final && (
        <FinalResults key={`${open.id}-final`} run={open} onChange={onChange} onClose={() => setSelected(null)} />
      )}
    </>
  );
}

/** One stop's tabbed results: the same feedback page as the other readings, with changeable answers. */
function StopResults({
  run,
  index,
  onChange,
  onClose,
}: {
  run: JourneyRun;
  index: number;
  onChange: (run: JourneyRun) => void;
  onClose: () => void;
}) {
  const stop = run.stops[index];
  const reading = stop.reading!;
  const journey = journeyById(run.journeyId, run.version);
  const noteText = stopNote(run, index);
  const note = noteText ? <p className="muted">{noteText}</p> : undefined;
  return (
    <section className="feedback" lang="en" aria-label={`Results of stop ${index + 1}`}>
      <div className="feedback-head row">
        <div>
          <p className="muted small">
            Story map · Stop {index + 1} of {run.stops.length} · <LocalTime iso={reading.createdAt} />
          </p>
          <h2>
            {run.reader ? `${run.reader} · ` : ""}
            {journey ? <span lang={run.language}>{journey.stops[index].name[run.language]}</span> : `Stop ${index + 1}`}
          </h2>
        </div>
        <button onClick={onClose}>Close</button>
      </div>
      <AttemptFeedback
        idPrefix={`stop-${run.id}-${index}`}
        attempt={reading}
        voice={stop.voice}
        story={stopStory(run, index)}
        onVoiceChange={(voice) =>
          onChange({ ...run, stops: run.stops.map((s, i) => (i === index ? { ...s, voice } : s)) })
        }
        before={note}
        workExtra={
          stop.cards && (
            <CardResults
              round={stop.cards}
              stop={index}
              earlier={earlierRounds(run, index)}
              deck={deckFor(run.journeyId, run.version)}
              language={run.language}
            />
          )
        }
      />
    </section>
  );
}

/** The final buddy's answers about the whole story, with changeable results. */
function FinalResults({
  run,
  onChange,
  onClose,
}: {
  run: JourneyRun;
  onChange: (run: JourneyRun) => void;
  onClose: () => void;
}) {
  const final = run.final!;
  const journey = journeyById(run.journeyId, run.version);
  const questions = journey?.finalQuestions.length ?? final.answers.filter((a) => a.kind === "overall").length;
  const s = summariseVoice(final, SETTINGS, questions);
  return (
    <section className="feedback" lang="en" aria-label="Results of the final questions">
      <div className="feedback-head row">
        <div>
          <p className="muted small">
            Story map · Final questions · <LocalTime iso={final.endedAt ?? final.startedAt} />
          </p>
          <h2>
            {run.reader ? `${run.reader} · ` : ""}
            {journey ? <span lang={run.language}>{journey.title[run.language]}</span> : "The whole story"}
          </h2>
        </div>
        <button onClick={onClose}>Close</button>
      </div>
      <section className="card">
        <p>
          {s.understanding
            ? `${FINAL_LINE[s.understanding]}: ${Math.round((s.overallScore ?? 0) * 100)}% of the questions about the whole story right (partly right counts half).`
            : "No answers about the whole story."}
        </p>
        <VoiceAnswers voice={final} overallQuestions={questions} onChange={(voice) => onChange({ ...run, final: voice })} />
      </section>
    </section>
  );
}
