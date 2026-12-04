"use client";

// The tabbed feedback page for one reading recorded in one go (an Attempt) and
// the spoken answers after it: an earlier Speech test attempt, or a stop of the
// story journey. Overview tiles, What to work on, Answers, and the Reading tab
// with the timings, the possible hard words and the words heard.

import type { ReactNode } from "react";
import { sentenceRanges, type Attempt, type WordMatch } from "@/lib/compare";
import { analyseReading, fmt, pct, understandingOf, yesNo, type StoryInfo } from "@/lib/reading-results";
import { hardPlaceResults } from "@/lib/review";
import { SETTINGS, type Language } from "@/lib/sentences";
import { readingOnlyLine, type VoiceResult } from "@/lib/voice-questions";
import { Feedback, resultTiles } from "./feedback";
import { Timeline, TimelineLegend } from "./timeline";
import { meaningOf, VoiceAnswers } from "./voice-questions";

function Words({ words, lang }: { words: WordMatch[]; lang: Language }) {
  return (
    <span lang={lang}>
      {words.map((w, i) => (
        <span key={i} className={`w ${w.matched ? "hit" : "miss"}`}>
          {w.text}
        </span>
      ))}
    </span>
  );
}

export function AttemptFeedback({
  idPrefix,
  attempt: a,
  voice,
  story,
  onVoiceChange,
  before,
  browserLang,
  workExtra,
}: {
  idPrefix: string;
  attempt: Attempt;
  voice: VoiceResult | undefined; // the spoken answers after the reading
  story: StoryInfo; // what the reading is checked against
  onVoiceChange?: (v: VoiceResult) => void; // lets the grown-up change the buddy's results
  before?: ReactNode; // shown at the top of the overview
  browserLang?: string; // the browser's own speech recognition listened too (the earlier Speech test)
  workExtra?: ReactNode; // shown under "What to work on", e.g. the story map's word cards
}) {
  const r = analyseReading(a, story, SETTINGS); // names (Flocke) are left out of the hard words
  const f = r.fluency;
  const u = understandingOf(a, r, voice, story, SETTINGS);
  const needed = r.expectedSeconds * SETTINGS.readCheckShare;
  const lastWordHeard = r.scribeHints?.words.filter((w) => w.text.replace(/[^\p{L}\p{N}]/gu, "")).at(-1)?.matched;
  const canAsk = a.sentence === story.text;
  const services = [
    { label: "Scribe with hints", result: a.scribeHints, match: r.scribeHints },
    { label: "Scribe, no hints", result: a.scribePlain, match: r.scribePlain },
    ...(browserLang ? [{ label: `Browser (${browserLang})`, result: a.browser, match: r.browser }] : []),
  ];

  const reading = (
    <div className="reading-tab">
      <div className="overview-row">
        <section className="card">
          <h3>The reading</h3>
          {f ? (
            <dl className="facts">
              <dt>Reading time</dt>
              <dd>{fmt(f.readingSeconds)} s</dd>
              <dt>Words per minute</dt>
              <dd>{fmt(f.wpm, 0)}</dd>
              <dt>Syllables per second</dt>
              <dd>{fmt(f.syllablesPerSecond)}</dd>
              <dt>Time in pauses over {SETTINGS.pauseSeconds} s</dt>
              <dd>{Math.round(f.pausedShare * 100)}%</dd>
              <dt>Longest pause</dt>
              <dd>{f.longestPause ? `${fmt(f.longestPause.seconds)} s, before “${f.longestPause.before}”` : "–"}</dd>
              <dt>Finished reading</dt>
              <dd>
                {yesNo(r.finished)} ({pct(r.scribeHints)} heard)
              </dd>
            </dl>
          ) : (
            <p className="muted">No word timings (Scribe heard no words or failed).</p>
          )}
          {u.smooth !== null && (
            <p className="muted small">
              The reading {u.smooth ? "flowed" : "didn't flow yet"}: flowing means at most {SETTINGS.smoothHardWordsPer100}{" "}
              slow words or stops before a word per 100 words, and at most {Math.round(SETTINGS.smoothPausedShare * 100)}% of
              the time in pauses inside sentences.
            </p>
          )}
        </section>
        <section className="card">
          <h3>About this recording</h3>
          <dl className="facts">
            {a.note && (
              <>
                <dt>Note</dt>
                <dd>{a.note}</dd>
              </>
            )}
            <dt>Recording length</dt>
            <dd>{fmt(a.recordingSeconds)} s</dd>
          </dl>
          <p className="muted small">Audio is never saved.</p>
        </section>
      </div>

      <section className="card">
        <h3>Word by word</h3>
        {f ? (
          <>
            <div className="timeline-rows">
              {sentenceRanges(a.sentence).map((range, i) => (
                <Timeline key={i} fluency={f} hardWords={r.hardWords} lang={a.language} range={range} />
              ))}
            </div>
            <TimelineLegend />
            {f.pauses.length > 0 && (
              <p className="muted small">
                Pauses over {SETTINGS.pauseSeconds} s:{" "}
                {f.pauses.map((p) => `before “${p.before}” ${fmt(p.seconds)} s`).join(", ")}. Timings from {f.source};
                recording length {fmt(a.recordingSeconds)} s.
              </p>
            )}
          </>
        ) : (
          <p className="muted">No word timings.</p>
        )}

        <h3>Possible hard words from the reading</h3>
        {r.hardWords === null ? (
          <p className="muted">Not available: Scribe failed.</p>
        ) : r.hardWords.length === 0 ? (
          <p className="muted">None found: every word was read smoothly.</p>
        ) : (
          <ul className="hard-list" lang={a.language}>
            {r.hardWords.map((h, i) => (
              <li key={i}>
                <b>{h.word}</b>
                <span className="muted">
                  {" "}
                  {[
                    h.slowSeconds !== null && `slow (${fmt(h.slowSeconds)} s)`,
                    h.pauseBeforeSeconds !== null && `pause before (${fmt(h.pauseBeforeSeconds)} s)`,
                    h.notRecognised && "not recognised by Scribe without hints",
                    meaningOf(voice, h.word),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">
          Before the questions. {u.review ? "The list checked against the answers is under What to work on." : ""}
        </p>
      </section>

      <section className="card folds">
        <details>
          <summary>Finished reading?</summary>
          <ul>
            <li>
              Scribe with hints heard <b>{pct(r.scribeHints)}</b> of the words
              {lastWordHeard === undefined ? "" : lastWordHeard ? ", including the last one" : ", but not the last one"} →{" "}
              <b>{yesNo(r.finished)}</b>
              <span className="muted small"> (needs {Math.round(SETTINGS.finishedShare * 100)}% and the last word)</span>
            </li>
            <li className="muted">
              Backup if Scribe fails, the loudness timer: spoke {fmt(a.loudnessSpokenSeconds)} s of the {fmt(needed)} s
              needed → {yesNo(r.readCheckLoudness)}
            </li>
          </ul>
        </details>
        <details>
          <summary>Words heard by the speech recognition (not a reading score)</summary>
          <p className="muted small">
            This only shows whether each word was said: someone who doesn&apos;t speak German can still get a high number
            by sounding the words out.
          </p>
          <table className="compare">
            <tbody>
              {services.map((s) => (
                <tr key={s.label}>
                  <th>{s.label}</th>
                  <td className="big">{pct(s.match)}</td>
                  <td>
                    {s.match ? <Words words={s.match.words} lang={a.language} /> : null}
                    <div className="muted small">
                      {s.result.ok ? `Heard: “${s.result.text}”` : <span className="error">{s.result.error}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">
            <span className="w hit">green</span> = heard, <span className="w miss">red</span> = missed (case and
            punctuation ignored).
          </p>
        </details>
      </section>
    </div>
  );

  return (
    <Feedback
      idPrefix={idPrefix}
      summary={u.profile ?? readingOnlyLine(u.smooth)}
      tiles={resultTiles({
        voice: u.voice,
        hardSpotsPlanned: voice?.hardSpots.length ?? 0,
        wpm: f?.wpm ?? null,
        syllablesPerSecond: f?.syllablesPerSecond ?? null,
        smooth: u.smooth,
        finished: r.finished,
        heardPercent: r.scribeHints?.percent ?? null,
      })}
      before={before}
      review={u.review}
      lang={a.language}
      answers={voice ? <VoiceAnswers voice={voice} overallQuestions={story.questions} onChange={onVoiceChange} /> : null}
      answersCount={voice?.answers.length ?? 0}
      reading={reading}
      readingBadge={f?.wpm ? `${Math.round(f.wpm)} wpm` : undefined}
      hardPlaces={voice && canAsk ? hardPlaceResults(a.sentence, voice) : []}
      hardPlacesAsked={Boolean(voice)}
      workExtra={workExtra}
    />
  );
}
