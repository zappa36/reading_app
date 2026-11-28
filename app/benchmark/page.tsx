"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BENCHMARKS,
  fillHero,
  seasonFor,
  summariseRun,
  type Benchmark,
  type BenchmarkRun,
} from "@/lib/benchmarks";
import { deleteRun, getRuns, getServerRuns, saveRun, subscribeRuns } from "@/lib/benchmark-runs";
import { describeHardWord, keytermsFor, normalizeWord, toCsv, type Attempt } from "@/lib/compare";
import { startRecording, type Recording } from "@/lib/recorder";
import { LANGUAGES, SETTINGS } from "@/lib/sentences";
import { transcribe } from "@/lib/transcribe-client";
import { Timeline, TimelineLegend } from "../timeline";

type Phase = "idle" | "recording" | "checking";
type View = "setup" | "reading" | "questions" | "done";

const SEASON_LABEL = { autumn: "Autumn", winter: "Winter", spring: "Spring" } as const;
const noSubscribe = () => () => {};

function fmt(n: number | null | undefined, digits = 1): string {
  return n == null ? "–" : n.toFixed(digits);
}
function benchmarkOf(run: BenchmarkRun): Benchmark | undefined {
  return BENCHMARKS.find((b) => b.id === run.benchmarkId && b.version === run.version);
}
function label(b: Benchmark): string {
  return `${SEASON_LABEL[b.season]}: ${b.title} (year ${b.schoolYear}, v${b.version})`;
}

export default function ReadingCheckPage() {
  const runs = useSyncExternalStore(subscribeRuns, getRuns, getServerRuns);
  // The current season is only known in the browser (not when the page is built).
  const season = useSyncExternalStore(
    noSubscribe,
    () => seasonFor(new Date()),
    () => null,
  );

  const [view, setView] = useState<View>("setup");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [heroName, setHeroName] = useState("Luna");
  const [note, setNote] = useState("");
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<number[][]>([]);
  // English for the parent is hidden at the start of every reading check: she
  // speaks English, so seeing it could help her understand the German.
  const [showEnglish, setShowEnglish] = useState(false);
  const recordingRef = useRef<Recording | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => recordingRef.current?.cancel(), []);

  const seasonal = BENCHMARKS.find((b) => b.season === season) ?? BENCHMARKS[0];
  const chosen = BENCHMARKS.find((b) => b.id === pickedId) ?? seasonal;
  const run = runs.find((r) => r.id === activeRunId) ?? null;
  const bench = run ? benchmarkOf(run) : undefined;

  function startRun() {
    const hero = heroName.trim().split(/\s+/)[0] || "Luna";
    const newRun: BenchmarkRun = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      benchmarkId: chosen.id,
      version: chosen.version,
      heroName: hero,
      note,
      pages: chosen.pages.map(() => null),
      answers: chosen.questions.map(() => null),
      finishedAt: null,
    };
    saveRun(newRun);
    openRun(newRun);
  }

  function openRun(r: BenchmarkRun) {
    setActiveRunId(r.id);
    setSelectedId(r.id);
    setError(null);
    setShowEnglish(false);
    setPicked(r.answers.map(() => []));
    const firstUnread = r.pages.findIndex((p) => p === null);
    if (firstUnread >= 0) {
      setPageIndex(firstUnread);
      setView("reading");
    } else {
      setView("questions");
    }
  }

  async function startRecordingPage() {
    if (!bench) return;
    setError(null);
    setElapsed(0);
    try {
      recordingRef.current = await startRecording(
        (lvl, secs) => {
          setLevel(lvl);
          setElapsed(secs);
        },
        LANGUAGES[bench.language].browserLang,
        { browserRecognition: false },
      );
    } catch {
      setError("Could not use the microphone. Allow microphone access in the browser and try again.");
      return;
    }
    setPhase("recording");
    maxTimerRef.current = setTimeout(stopRecordingPage, SETTINGS.maxRecordingSeconds * 1000);
  }

  async function stopRecordingPage() {
    const rec = recordingRef.current;
    if (!rec || !run || !bench) return;
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    setPhase("checking");
    setLevel(0);

    const result = await rec.stop();
    const text = fillHero(bench.pages[pageIndex].text, run.heroName);
    const [scribeHints, scribePlain] = await Promise.all([
      transcribe(result.audio, keytermsFor(text), bench.language),
      transcribe(result.audio, [], bench.language),
    ]);
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      language: bench.language,
      sentenceIndex: pageIndex,
      sentence: text,
      note: "",
      recordingSeconds: result.recordingSeconds,
      loudnessSpokenSeconds: result.loudnessSpokenSeconds,
      scribeHints,
      scribePlain,
      browser: result.browser,
    };
    const latest = getRuns().find((r) => r.id === run.id) ?? run;
    saveRun({ ...latest, pages: latest.pages.map((p, i) => (i === pageIndex ? attempt : p)) });
    if (!scribeHints.ok) setError(`Scribe could not check this page: ${scribeHints.error}`);
    setPhase("idle");
  }

  function choose(q: number, option: number) {
    if (!run || !bench) return;
    const already = picked[q] ?? [];
    if (already.includes(bench.questions[q].answer) || already.includes(option)) return;
    const next = [...already, option];
    setPicked(picked.map((p, i) => (i === q ? next : p)));
    if (option === bench.questions[q].answer) {
      saveRun({
        ...run,
        answers: run.answers.map((a, i) => (i === q ? { firstTryRight: next.length === 1, tries: next.length } : a)),
      });
    }
  }

  function finishRun() {
    if (!run) return;
    saveRun({ ...run, finishedAt: new Date().toISOString() });
    setView("done");
  }

  function leaveRun() {
    recordingRef.current?.cancel();
    recordingRef.current = null;
    setPhase("idle");
    setActiveRunId(null);
    setView("setup");
  }

  function exportCsv() {
    const header = [
      "reading", "date", "text", "version", "hero_name", "note", "finished", "pages_read",
      "reading_s_without_hero", "words", "syllables", "wpm", "syllables_per_s", "paused_pct",
      "longest_pause_s", "longest_pause_before", "possible_hard_words",
      "questions_right_first_try", "questions_answered",
      "page_1_timings", "page_2_timings", "page_3_timings", "page_4_timings",
    ];
    const rows = runs.map((r, i) => {
      const b = benchmarkOf(r);
      const s = summariseRun(r, SETTINGS);
      const timings = [0, 1, 2, 3].map(
        (p) =>
          s.pages[p]?.fluency?.timeline
            .map((w) => (w.start === null || w.end === null ? `${w.word} ?` : `${w.word} ${fmt(w.end - w.start)}`))
            .join(" | ") ?? "",
      );
      return [
        i + 1, new Date(r.createdAt).toLocaleString(), b ? `${SEASON_LABEL[b.season]}: ${b.title}` : r.benchmarkId,
        r.version, r.heroName, r.note, r.finishedAt ? "yes" : "no", s.pagesRead,
        fmt(s.readingSeconds), s.words, s.syllables, fmt(s.wpm, 0), fmt(s.syllablesPerSecond),
        s.pausedShare === null ? "" : Math.round(s.pausedShare * 100),
        fmt(s.longestPause?.seconds), s.longestPause?.before ?? "",
        s.hardWords.map((h) => `p${h.page + 1} ${describeHardWord(h)}`).join(" | "),
        s.questionsRightFirstTry, s.questionsAnswered, ...timings,
      ];
    });
    const blob = new Blob(["﻿" + toCsv([header, ...rows])], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `reading-check-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // ---------- Child-facing views: reading and questions ----------

  if (view === "reading" && run && bench) {
    const done = run.pages[pageIndex] !== null;
    const last = pageIndex === bench.pages.length - 1;
    return (
      <main>
        <section className="card reader">
          <div className="nav">
            <span className="muted">
              Seite {pageIndex + 1} von {bench.pages.length}
            </span>
          </div>
          <p className="page-text" lang={bench.language}>
            {fillHero(bench.pages[pageIndex].text, run.heroName)}
          </p>
          {!done || phase !== "idle" ? (
            <button
              className={`record ${phase}`}
              onClick={phase === "recording" ? stopRecordingPage : startRecordingPage}
              disabled={phase === "checking"}
            >
              {phase === "recording" ? "■ Stop" : phase === "checking" ? "Checking…" : "● Record"}
            </button>
          ) : (
            <div className="row gap center">
              <button className="record" onClick={() => (last ? setView("questions") : setPageIndex(pageIndex + 1))}>
                {last ? "Fragen →" : "Weiter →"}
              </button>
            </div>
          )}
          <div className="meter" aria-hidden>
            <div style={{ width: `${phase === "recording" ? level * 100 : 0}%` }} />
          </div>
          <p className="muted small">{phase === "recording" ? `Recording… ${elapsed.toFixed(0)} s` : " "}</p>
          {error && <p className="error">{error}</p>}
          <div className="row gap center small">
            {done && phase === "idle" && (
              <button onClick={() => saveRun({ ...run, pages: run.pages.map((p, i) => (i === pageIndex ? null : p)) })}>
                Record this page again
              </button>
            )}
            <button onClick={leaveRun} disabled={phase === "checking"}>
              Stop the reading check
            </button>
          </div>
        </section>
        <ParentEnglish show={showEnglish} onToggle={() => setShowEnglish(!showEnglish)}>
          <p>
            <span className="muted">Page {pageIndex + 1}:</span>{" "}
            {fillHero(bench.pages[pageIndex].english, run.heroName)}
          </p>
        </ParentEnglish>
      </main>
    );
  }

  if (view === "questions" && run && bench) {
    const allSolved = run.answers.every((a) => a !== null);
    return (
      <main>
        <section className="card">
          <h2 lang="de">Fragen</h2>
          <ol className="quiz" lang={bench.language}>
            {bench.questions.map((q, qi) => {
              const tries = picked[qi] ?? [];
              const solved = run.answers[qi] !== null;
              const lastWrong = !solved && tries.length > 0;
              return (
                <li key={qi}>
                  <p className="quiz-q">{fillHero(q.question, run.heroName)}</p>
                  {showEnglish && (
                    <p className="quiz-en" lang="en">
                      {fillHero(q.english, run.heroName)}
                    </p>
                  )}
                  <div className="quiz-options">
                    {q.options.map((o, oi) => {
                      const right = solved && oi === q.answer;
                      const tried = tries.includes(oi) && oi !== q.answer;
                      return (
                        <button
                          key={oi}
                          className={`quiz-opt${right ? " right" : ""}${tried ? " tried" : ""}`}
                          onClick={() => choose(qi, oi)}
                          disabled={solved || tried}
                        >
                          {o}
                        </button>
                      );
                    })}
                  </div>
                  {showEnglish && (
                    <p className="quiz-en" lang="en">
                      {q.optionsEnglish.join(" · ")}
                    </p>
                  )}
                  <p className="quiz-feedback" aria-live="polite">
                    {solved ? "Richtig!" : lastWrong ? "Schau noch einmal!" : " "}
                  </p>
                </li>
              );
            })}
          </ol>
          <div className="row gap">
            <button className="record" onClick={finishRun} disabled={!allSolved}>
              Fertig
            </button>
            <button onClick={leaveRun}>Stop the reading check</button>
          </div>
        </section>
        <ParentEnglish show={showEnglish} onToggle={() => setShowEnglish(!showEnglish)} />
      </main>
    );
  }

  // ---------- Setup, results and list (for parents) ----------

  const selected = runs.find((r) => r.id === selectedId) ?? runs[runs.length - 1];

  return (
    <main>
      <header className="top">
        <div className="row title">
          <h1>Reading check</h1>
          <nav className="row gap">
            <Link href="/">← Speech test</Link>
            <Link href="/changelog">What&apos;s new →</Link>
          </nav>
        </div>
        <p className="muted">
          She reads a fixed benchmark text aloud, one page at a time, then answers three questions. The
          same text each season shows whether her reading is getting more fluent.
        </p>
      </header>

      {view === "done" && (
        <section className="card reader">
          <p className="page-text" lang="de">
            Super gemacht!
          </p>
          <p className="muted">The results are below.</p>
        </section>
      )}

      <section className="card setup">
        <h2>Start a reading check</h2>
        <label>
          Text
          <select id="benchmark" value={chosen.id} onChange={(e) => setPickedId(e.target.value)}>
            {BENCHMARKS.map((b) => (
              <option key={b.id} value={b.id}>
                {label(b)}
                {b.id === seasonal.id && season ? " · this season" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          Hero&apos;s name in the story
          <input id="hero" value={heroName} onChange={(e) => setHeroName(e.target.value)} maxLength={20} />
        </label>
        <label>
          Note
          <input id="run-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. PC mic, after school" />
        </label>
        <details className="preview">
          <summary>Read the text in English first</summary>
          <EnglishCopy benchmark={chosen} hero={heroName.trim().split(/\s+/)[0] || "Luna"} />
        </details>
        <p className="muted small">
          While she reads, a <b>Show English for me</b> button lets you follow along. It starts hidden
          each time: she speaks English, so seeing it could help her understand the German.
        </p>
        <p className="muted small">
          Use the same hero name every time. It&apos;s left out of the timing. The texts are draft v
          {chosen.version} until her teacher has checked them; a corrected text becomes a new version, and
          readings of this version stay comparable with each other.
        </p>
        <div>
          <button className="record" onClick={startRun}>
            Start
          </button>
        </div>
      </section>

      {selected && <RunResults key={selected.id} run={selected} onContinue={() => openRun(selected)} />}

      <section className="card">
        <div className="row">
          <h2>All reading checks</h2>
          <button onClick={exportCsv} disabled={runs.length === 0}>
            Export CSV
          </button>
        </div>
        {runs.length === 0 ? (
          <p className="muted">No reading checks yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Text</th>
                  <th>Pages</th>
                  <th>wpm</th>
                  <th>Syll/s</th>
                  <th>Paused</th>
                  <th>Longest pause</th>
                  <th>Hard words</th>
                  <th>Questions</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r, i) => {
                  const b = benchmarkOf(r);
                  const s = summariseRun(r, SETTINGS);
                  return (
                    <tr key={r.id} className={r.id === selected?.id ? "selected" : ""} onClick={() => setSelectedId(r.id)}>
                      <td>{i + 1}</td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        {b ? `${SEASON_LABEL[b.season]} v${r.version}` : r.benchmarkId}
                        {!r.finishedAt && <span className="muted"> · unfinished</span>}
                      </td>
                      <td>
                        {s.pagesRead}/{r.pages.length}
                      </td>
                      <td>{fmt(s.wpm, 0)}</td>
                      <td>{fmt(s.syllablesPerSecond)}</td>
                      <td>{s.pausedShare === null ? "–" : `${Math.round(s.pausedShare * 100)}%`}</td>
                      <td>{s.longestPause ? `${fmt(s.longestPause.seconds)} s` : "–"}</td>
                      <td>{s.hardWords.length}</td>
                      <td>
                        {s.questionsRightFirstTry}/{r.answers.length} first try
                      </td>
                      <td>{r.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small">
          Click a row to see its details. Results are kept in this browser only; audio is never saved.
        </p>
      </section>
    </main>
  );
}

function RunResults({ run, onContinue }: { run: BenchmarkRun; onContinue: () => void }) {
  const b = benchmarkOf(run);
  const s = summariseRun(run, SETTINGS);
  if (!b) return null;
  const hero = normalizeWord(run.heroName);

  return (
    <section className="card">
      <div className="row">
        <h2>
          {SEASON_LABEL[b.season]}: <span lang="de">{b.title}</span> · v{run.version}
        </h2>
        <span className="muted small">{new Date(run.createdAt).toLocaleString()}</span>
      </div>
      <p className="muted small">
        Hero&apos;s name: {run.heroName}
        {run.finishedAt ? "" : " · unfinished"}
      </p>
      <label className="note">
        Note
        <input
          id={`note-${run.id}`}
          defaultValue={run.note}
          placeholder="e.g. PC mic, after school"
          onChange={(e) => saveRun({ ...run, note: e.target.value })}
        />
      </label>

      <h3>Whole text</h3>
      <ul>
        <li>
          Pages read: <b>{s.pagesRead}</b> of {run.pages.length}
        </li>
        <li>
          Reading time (first to last word of each page, without the hero&apos;s name):{" "}
          <b>{fmt(s.readingSeconds)} s</b> → <b>{fmt(s.wpm, 0)} words per minute</b>,{" "}
          <b>{fmt(s.syllablesPerSecond)} syllables per second</b>
        </li>
        <li>
          Time spent in pauses over {SETTINGS.pauseSeconds} s:{" "}
          <b>{s.pausedShare === null ? "–" : `${Math.round(s.pausedShare * 100)}%`}</b>
        </li>
        <li>
          Longest pause:{" "}
          {s.longestPause ? (
            <>
              <b>{fmt(s.longestPause.seconds)} s</b>, before “{s.longestPause.before}” (page {s.longestPause.page + 1})
            </>
          ) : (
            "–"
          )}
        </li>
        <li>
          Questions right on the first try: <b>{s.questionsRightFirstTry}</b> of {run.answers.length}
          {s.questionsAnswered < run.answers.length && ` (${run.answers.length - s.questionsAnswered} not answered)`}
        </li>
      </ul>

      <h3>Possible hard words</h3>
      {s.hardWords.length === 0 ? (
        <p className="muted">{s.pagesRead === 0 ? "No pages read yet." : "None found."}</p>
      ) : (
        <ul className="hard-list" lang={b.language}>
          {s.hardWords.map((h, i) => (
            <li key={i}>
              <b>{h.word}</b>{" "}
              <span className="muted">
                page {h.page + 1} ·{" "}
                {[
                  h.slowSeconds !== null && `slow (${fmt(h.slowSeconds)} s)`,
                  h.pauseBeforeSeconds !== null && `pause before (${fmt(h.pauseBeforeSeconds)} s)`,
                  h.notRecognised && "not recognised by Scribe without hints",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3>Questions</h3>
      <ol className="run-questions">
        {b.questions.map((q, qi) => {
          const ans = run.answers[qi];
          return (
            <li key={qi}>
              <p lang={b.language}>{fillHero(q.question, run.heroName)}</p>
              <p className="muted small">
                {fillHero(q.english, run.heroName)} Right answer: <span lang={b.language}>{q.options[q.answer]}</span>{" "}
                ({q.optionsEnglish[q.answer]})
              </p>
              <p className="small">
                <b>
                  {ans === null
                    ? "Not answered"
                    : ans.firstTryRight
                      ? "Right on the first try"
                      : `Right after ${ans.tries} tries`}
                </b>
              </p>
            </li>
          );
        })}
      </ol>

      <h3>Page by page</h3>
      <TimelineLegend />
      <ol className="run-pages">
        {b.pages.map((p, i) => {
          const a = s.pages[i];
          return (
            <li key={i}>
              <p lang={b.language}>{fillHero(p.text, run.heroName)}</p>
              <p className="muted small">{fillHero(p.english, run.heroName)}</p>
              {a?.fluency ? (
                <>
                  <Timeline
                    fluency={a.fluency}
                    hardWords={a.hardWords?.filter((h) => normalizeWord(h.word) !== hero) ?? null}
                    lang={b.language}
                  />
                  <p className="muted small">
                    {fmt(a.fluency.readingSeconds)} s · {fmt(a.fluency.wpm, 0)} words per minute
                  </p>
                </>
              ) : (
                <p className="muted small">
                  {run.pages[i] === null
                    ? "Not read yet."
                    : run.pages[i]!.scribeHints.ok
                      ? "No word timings."
                      : `Scribe failed: ${(run.pages[i]!.scribeHints as { error: string }).error}`}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="row gap">
        {!run.finishedAt && <button onClick={onContinue}>Continue this reading check</button>}
        <button
          onClick={() => {
            if (confirm("Delete this reading check from this browser?")) deleteRun(run.id);
          }}
        >
          Delete this reading check
        </button>
      </div>
    </section>
  );
}

/** English for the parent, below the child's German screen. Hidden until the parent opens it. */
function ParentEnglish({
  show,
  onToggle,
  children,
}: {
  show: boolean;
  onToggle: () => void;
  children?: ReactNode;
}) {
  return (
    <section className="parent-english" aria-label="English for the parent">
      <button onClick={onToggle} aria-expanded={show}>
        {show ? "Hide English" : "Show English for me"}
      </button>
      {show && children && (
        <div className="parent-english-text" lang="en">
          {children}
        </div>
      )}
    </section>
  );
}

/** The whole text and questions in English, for the parent to read before starting. */
function EnglishCopy({ benchmark: b, hero }: { benchmark: Benchmark; hero: string }) {
  return (
    <div className="english-copy" lang="en">
      <ol>
        {b.pages.map((p, i) => (
          <li key={i}>{fillHero(p.english, hero)}</li>
        ))}
      </ol>
      <p>
        <b>Questions</b> (✓ = right answer)
      </p>
      <ol>
        {b.questions.map((q, i) => (
          <li key={i}>
            {fillHero(q.english, hero)}{" "}
            <span className="muted">
              {q.optionsEnglish.map((o, oi) => (oi === q.answer ? `${o} ✓` : o)).join(" · ")}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
