"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGES, SETTINGS, type Language } from "@/lib/sentences";
import {
  analyse,
  describeHardWord,
  keytermsFor,
  sentenceRanges,
  toCsv,
  type Attempt,
  type WordMatch,
} from "@/lib/compare";
import { startRecording, type Recording } from "@/lib/recorder";
import { transcribe } from "@/lib/transcribe-client";
import {
  describeVoiceAnswers,
  midSentencePausedShare,
  pickHardSpots,
  readingOnlyLine,
  readingProfile,
  readingWasSmooth,
  summariseVoice,
} from "@/lib/voice-questions";
import { Timeline, TimelineLegend } from "./timeline";
import { describeReview, hardPlaceResults, reviewAfterQuestions } from "@/lib/review";
import { meaningOf, VoiceAnswers, VoiceQuestions } from "./voice-questions";
import { Feedback, resultTiles } from "./feedback";
import { PageNav, RecordBar, TopBar } from "./ui";
import {
  addAttempt,
  clearAttempts,
  getAttempts,
  getServerAttempts,
  subscribe,
  updateAttempt,
  updateNote,
} from "@/lib/attempts";

type Phase = "idle" | "recording" | "checking";

function fmt(n: number | null | undefined, digits = 1): string {
  return n == null ? "–" : n.toFixed(digits);
}
function pct(m: { percent: number } | null): string {
  return m ? `${m.percent}%` : "–";
}
function yesNo(b: boolean | null): string {
  return b == null ? "–" : b ? "yes" : "no";
}

/** Reading flow and understanding of an attempt, for the table, the CSV and the details. */
function understandingOf(a: Attempt, r: ReturnType<typeof analyse>) {
  const f = r.fluency;
  const smooth = f
    ? readingWasSmooth(f.timeline.length, r.hardWords ?? [], midSentencePausedShare(f, SETTINGS), SETTINGS)
    : null;
  const voice = a.voice ? summariseVoice(a.voice, SETTINGS, LANGUAGES[a.language].questions.length) : null;
  const profile = voice && smooth !== null ? readingProfile(smooth, voice.understanding, voice.spotScore) : null;
  const story = LANGUAGES[a.language];
  // After the questions: the hard words revised with the answers, and what to work on.
  const review =
    a.voice && a.sentence === story.text
      ? reviewAfterQuestions({
          text: a.sentence,
          hardWords: r.hardWords ?? [],
          names: story.names,
          voice: a.voice,
          timeline: f?.timeline ?? null,
          readingSeconds: f?.readingSeconds ?? null,
          smooth,
          settings: SETTINGS,
        })
      : null;
  return { smooth, voice, profile, review };
}
const UNDERSTOOD_SHORT = { understood: "yes", partly: "partly", not_yet: "not yet" } as const;

export default function SpeechTestPage() {
  const attempts = useSyncExternalStore(subscribe, getAttempts, getServerAttempts);
  const [language, setLanguage] = useState<Language>("de");
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playback, setPlayback] = useState<{ id: string; url: string } | null>(null);
  // The reader box starts with the last reader's name, until it's changed.
  const [readerInput, setReaderInput] = useState<string | null>(null);
  const [readerFilter, setReaderFilter] = useState("all");
  const recordingRef = useRef<Recording | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const text = LANGUAGES[language].text;

  useEffect(() => () => recordingRef.current?.cancel(), []);

  async function start() {
    setError(null);
    setElapsed(0);
    try {
      recordingRef.current = await startRecording((lvl, secs) => {
        setLevel(lvl);
        setElapsed(secs);
      }, LANGUAGES[language].browserLang);
    } catch {
      setError("Could not use the microphone. Allow microphone access in the browser and try again.");
      return;
    }
    setPhase("recording");
    maxTimerRef.current = setTimeout(finish, SETTINGS.maxRecordingSeconds * 1000);
  }

  async function finish() {
    const rec = recordingRef.current;
    if (!rec) return;
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    setPhase("checking");
    setLevel(0);

    const result = await rec.stop();
    const sentence = text;
    const [scribeHints, scribePlain] = await Promise.all([
      transcribe(result.audio, keytermsFor(sentence), language),
      transcribe(result.audio, [], language),
    ]);

    const previous = getAttempts();
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      language,
      sentenceIndex: 0,
      sentence,
      note: previous.length ? previous[previous.length - 1].note : "",
      reader: reader.trim(),
      recordingSeconds: result.recordingSeconds,
      loudnessSpokenSeconds: result.loudnessSpokenSeconds,
      scribeHints,
      scribePlain,
      browser: result.browser,
    };
    addAttempt(attempt);

    // Playback stays in browser memory only, replaced by the next recording.
    if (playback) URL.revokeObjectURL(playback.url);
    setPlayback({ id: attempt.id, url: URL.createObjectURL(result.audio) });
    setSelectedId(attempt.id);
    setPhase("idle");
  }

  function exportCsv() {
    const header = [
      "attempt", "time", "reader", "language", "text", "note", "recording_s",
      "understood", "story_questions_pct", "hard_place_questions_pct", "reading_profile", "voice_answers",
      "words_to_practise", "areas_to_improve",
      "heard_scribe_hints_pct", "heard_scribe_plain_pct", "heard_browser_pct",
      "reading_s", "wpm", "syllables_per_s", "paused_pct", "longest_pause_s", "longest_pause_before",
      "pauses_over_1s", "word_timings_s", "possible_hard_words",
      "finished", "finished_backup_loudness", "expected_s", "spoke_loudness_s",
      "scribe_hints_text", "scribe_plain_text", "browser_text",
    ];
    const rows = shown.map((a) => {
      const r = analyse(a, SETTINGS);
      const f = r.fluency;
      const u = understandingOf(a, r);
      return [
        attempts.indexOf(a) + 1, new Date(a.createdAt).toLocaleString(), a.reader ?? "", a.language, a.sentence, a.note,
        fmt(a.recordingSeconds),
        u.voice?.understanding ? UNDERSTOOD_SHORT[u.voice.understanding] : "",
        u.voice?.overallScore == null ? "" : Math.round(u.voice.overallScore * 100),
        u.voice?.spotScore == null ? "" : Math.round(u.voice.spotScore * 100),
        u.profile ?? "", a.voice ? describeVoiceAnswers(a.voice) : "",
        u.review ? describeReview(u.review).words : "", u.review ? describeReview(u.review).areas : "",
        r.scribeHints?.percent ?? "", r.scribePlain?.percent ?? "", r.browser?.percent ?? "",
        fmt(f?.readingSeconds), fmt(f?.wpm, 0), fmt(f?.syllablesPerSecond),
        f ? Math.round(f.pausedShare * 100) : "", fmt(f?.longestPause?.seconds), f?.longestPause?.before ?? "",
        f?.pauses.map((p) => `before ${p.before}: ${fmt(p.seconds)}s`).join("; ") ?? "",
        f?.timeline
          .map((w) =>
            w.start === null || w.end === null
              ? `${w.word} ?`
              : `${w.word} ${fmt(w.end - w.start)}${w.slow ? " (slow)" : ""}`,
          )
          .join(" | ") ?? "",
        r.hardWords?.map(describeHardWord).join(" | ") ?? "",
        yesNo(r.finished), yesNo(r.readCheckLoudness), fmt(r.expectedSeconds), fmt(a.loudnessSpokenSeconds),
        a.scribeHints.ok ? a.scribeHints.text : `ERROR: ${a.scribeHints.error}`,
        a.scribePlain.ok ? a.scribePlain.text : `ERROR: ${a.scribePlain.error}`,
        a.browser.ok ? a.browser.text : `ERROR: ${a.browser.error}`,
      ];
    });
    // The BOM makes Excel read umlauts correctly.
    const blob = new Blob(["﻿" + toCsv([header, ...rows])], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `speech-test-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function clearAll() {
    if (!confirm("Delete all attempts from this browser?")) return;
    clearAttempts();
    setSelectedId(null);
  }

  const busy = phase !== "idle";
  const lastReader = attempts.length ? (attempts[attempts.length - 1].reader ?? "") : "";
  const reader = readerInput ?? lastReader;
  const readers = [...new Set(attempts.map((a) => a.reader ?? "").filter(Boolean))];
  const shown = readerFilter === "all" ? attempts : attempts.filter((a) => (a.reader ?? "") === readerFilter);
  const selected = attempts.find((a) => a.id === selectedId) ?? shown[shown.length - 1];
  const selectedNo = selected ? attempts.indexOf(selected) + 1 : 0;

  return (
    <>
      <TopBar>
        <PageNav current="speech" />
      </TopBar>
      <main>
        <header className="top">
          <h1>Speech test</h1>
          <p className="muted">
            Read the story aloud in one go, then a voice buddy asks a few questions about it: about the whole story,
            and about the places where the reading was hard. That shows whether it was understood, not only read.
            Switch to English to try it yourself.
          </p>
        </header>

        <div className="reader-row">
          <label className="reader-field">
            Reader
            <input
              id="reader"
              value={reader}
              onChange={(e) => setReaderInput(e.target.value)}
              placeholder="First name or nickname"
              maxLength={30}
              disabled={busy}
            />
          </label>
          <div className="langs" role="group" aria-label="Language">
            {(Object.keys(LANGUAGES) as Language[]).map((l) => (
              <button
                key={l}
                className={l === language ? "on" : ""}
                aria-pressed={l === language}
                disabled={busy}
                onClick={() => setLanguage(l)}
              >
                {LANGUAGES[l].label}
              </button>
            ))}
          </div>
        </div>

        <section className={`story-card${phase === "recording" ? " recording" : ""}`}>
          <div className="passage" lang={language}>
            {text.split("\n\n").map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <RecordBar
            phase={phase}
            level={level}
            elapsed={elapsed}
            lang={language}
            onStart={start}
            onStop={finish}
            error={error}
          />
        </section>

        {selected && (
          <AttemptDetails
            key={selected.id}
            attempt={selected}
            number={selectedNo}
            audioUrl={playback?.id === selected.id ? playback.url : null}
          />
        )}

        <section className="card">
          <div className="row">
            <h2>All attempts</h2>
            <div className="row gap">
              {readers.length > 1 && (
                <label className="filter">
                  Show
                  <select id="reader-filter" value={readerFilter} onChange={(e) => setReaderFilter(e.target.value)}>
                    <option value="all">All readers</option>
                    {readers.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button onClick={exportCsv} disabled={shown.length === 0}>
                Export CSV
              </button>
              <button onClick={clearAll} disabled={attempts.length === 0 || busy}>
                Clear
              </button>
            </div>
          </div>
          {attempts.length === 0 ? (
            <p className="muted">No attempts yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Reader</th>
                    <th>Lang</th>
                    <th>Note</th>
                    <th>Understood?</th>
                    <th>Reading s</th>
                    <th>wpm</th>
                    <th>Syll/s</th>
                    <th>Paused</th>
                    <th>Longest pause</th>
                    <th>Hard words</th>
                    <th>Finished?</th>
                    <th>Heard (Scribe + hints)</th>
                    <th>Heard (Scribe)</th>
                    <th>Heard (browser)</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((a) => {
                    const r = analyse(a, SETTINGS);
                    const u = understandingOf(a, r);
                    return (
                      <tr
                        key={a.id}
                        className={a.id === selected?.id ? "selected" : ""}
                        onClick={() => setSelectedId(a.id)}
                      >
                        <td>{attempts.indexOf(a) + 1}</td>
                        <td>{a.reader || "–"}</td>
                        <td>{a.language.toUpperCase()}</td>
                        <td>{a.note}</td>
                        <td>
                          {u.voice?.understanding
                            ? `${UNDERSTOOD_SHORT[u.voice.understanding]} (${Math.round((u.voice.overallScore ?? 0) * 100)}%)`
                            : "–"}
                        </td>
                        <td>{fmt(r.fluency?.readingSeconds)}</td>
                        <td>{fmt(r.fluency?.wpm, 0)}</td>
                        <td>{fmt(r.fluency?.syllablesPerSecond)}</td>
                        <td>{r.fluency ? `${Math.round(r.fluency.pausedShare * 100)}%` : "–"}</td>
                        <td>{r.fluency?.longestPause ? `${fmt(r.fluency.longestPause.seconds)} s` : "–"}</td>
                        <td>{r.hardWords?.length ?? "–"}</td>
                        <td>{yesNo(r.finished)}</td>
                        <td>{pct(r.scribeHints)}</td>
                        <td>{pct(r.scribePlain)}</td>
                        <td>{pct(r.browser)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="muted small">
            Click a row to see its details. Understood = the questions about the whole story. Paused = share
            of reading time spent in pauses over {SETTINGS.pauseSeconds} s. Heard = how many of the
            story&apos;s words the speech recognition heard: it shows the words were said, not that they were
            understood. Results are kept in this browser only; audio is never saved.
          </p>
        </section>
      </main>
    </>
  );
}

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

function AttemptDetails({
  attempt: a,
  number,
  audioUrl,
}: {
  attempt: Attempt;
  number: number;
  audioUrl: string | null;
}) {
  const r = analyse(a, SETTINGS);
  const f = r.fluency;
  const u = understandingOf(a, r);
  const story = LANGUAGES[a.language];
  const needed = r.expectedSeconds * SETTINGS.readCheckShare;
  const lastWordHeard = r.scribeHints?.words.filter((w) => w.text.replace(/[^\p{L}\p{N}]/gu, "")).at(-1)?.matched;
  const canAsk = a.sentence === story.text;
  const plannedSpots = canAsk ? pickHardSpots(a.sentence, r.hardWords ?? [], 3, story.names) : [];
  const services = [
    { label: "Scribe with hints", result: a.scribeHints, match: r.scribeHints },
    { label: "Scribe, no hints", result: a.scribePlain, match: r.scribePlain },
    { label: `Browser (${story.browserLang})`, result: a.browser, match: r.browser },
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
          <h3>Listen again</h3>
          {audioUrl ? (
            <audio controls src={audioUrl} />
          ) : (
            <p className="muted small">Playback is only available for the latest recording.</p>
          )}
          <p className="muted small">Audio is never saved.</p>
          <label className="note">
            Note
            <input
              defaultValue={a.note}
              placeholder="e.g. PC mic, headset"
              onChange={(e) => updateNote(a.id, e.target.value)}
            />
          </label>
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
                    meaningOf(a.voice, h.word),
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
    <section className="feedback">
      <div className="feedback-head">
        <div>
          <p className="muted small">
            Speech test · attempt {number} · {new Date(a.createdAt).toLocaleString()}
          </p>
          <h2>
            {a.reader ? `${a.reader} · ` : ""}Mia the unicorn ({story.label})
          </h2>
        </div>
      </div>
      <Feedback
        idPrefix={`attempt-${a.id}`}
        summary={u.profile ?? readingOnlyLine(u.smooth)}
        tiles={resultTiles({
          voice: u.voice,
          hardSpotsPlanned: a.voice?.hardSpots.length ?? 0,
          wpm: f?.wpm ?? null,
          syllablesPerSecond: f?.syllablesPerSecond ?? null,
          smooth: u.smooth,
          finished: r.finished,
          heardPercent: r.scribeHints?.percent ?? null,
        })}
        before={
          !a.voice && canAsk ? (
            <VoiceQuestions
              language={a.language}
              story={a.sentence}
              questions={story.questions}
              hardSpots={plannedSpots}
              onDone={(voice) => updateAttempt(a.id, { voice })}
            />
          ) : !canAsk ? (
            <p className="muted">Spoken questions are only for readings of the current story.</p>
          ) : undefined
        }
        review={u.review}
        lang={a.language}
        answers={
          a.voice ? (
            <VoiceAnswers
              voice={a.voice}
              overallQuestions={story.questions.length}
              onChange={(voice) => updateAttempt(a.id, { voice })}
              onRedo={() => updateAttempt(a.id, { voice: undefined })}
            />
          ) : null
        }
        answersCount={a.voice?.answers.length ?? 0}
        reading={reading}
        readingBadge={f?.wpm ? `${Math.round(f.wpm)} wpm` : undefined}
        hardPlaces={
          a.voice && canAsk ? hardPlaceResults(a.sentence, a.voice) : plannedSpots.map((spot) => ({ spot, answer: null }))
        }
        hardPlacesAsked={Boolean(a.voice)}
      />
    </section>
  );
}
