"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BENCHMARKS,
  fillHero,
  paragraphRanges,
  passageText,
  seasonFor,
  summariseRun,
  type Benchmark,
  type BenchmarkRun,
} from "@/lib/benchmarks";
import { deleteRun, getRuns, getServerRuns, saveRun, subscribeRuns } from "@/lib/benchmark-runs";
import { getAttempts, getServerAttempts, subscribe as subscribeAttempts } from "@/lib/attempts";
import { describeHardWord, keytermsFor, toCsv, type Attempt, type HardWord } from "@/lib/compare";
import { startRecording, type Recording } from "@/lib/recorder";
import { LANGUAGES, SETTINGS } from "@/lib/sentences";
import { transcribe } from "@/lib/transcribe-client";
import {
  describeVoiceAnswers,
  midSentencePausedShare,
  pickHardSpots,
  readingProfile,
  readingWasSmooth,
  summariseVoice,
  type VoiceResult,
} from "@/lib/voice-questions";
import { Timeline, TimelineLegend } from "../timeline";
import { describeReview, reviewAfterQuestions } from "@/lib/review";
import { meaningOf, VoiceQuestions, VoiceResults, WorkOn } from "../voice-questions";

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
function heroOf(name: string): string {
  return name.trim().split(/\s+/)[0] || "Luna";
}
/** Reading flow and understanding of a reading check, for the table, the CSV and the results. */
function understandingOf(run: BenchmarkRun, b: Benchmark | undefined) {
  const s = summariseRun(run, SETTINGS);
  const f = s.read ? (s.analysis?.fluency ?? null) : null;
  const smooth = f ? readingWasSmooth(s.words, s.hardWords, midSentencePausedShare(f, SETTINGS), SETTINGS) : null;
  const voice = run.voice ? summariseVoice(run.voice, SETTINGS, b?.spokenQuestions.length) : null;
  const profile = voice && smooth !== null ? readingProfile(smooth, voice.understanding) : null;
  // After the questions: the hard words revised with the answers, and what to work on.
  const review =
    run.voice && b
      ? reviewAfterQuestions({
          text: passageText(b, run.heroName),
          hardWords: s.hardWords,
          names: [run.heroName],
          voice: run.voice,
          timeline: f?.timeline ?? null,
          readingSeconds: f?.readingSeconds ?? null,
          smooth,
          settings: SETTINGS,
        })
      : null;
  return { s, smooth, voice, profile, review };
}
const UNDERSTOOD_SHORT = { understood: "yes", partly: "partly", not_yet: "not yet" } as const;

/** Which paragraph (1-based) a word in the passage belongs to. */
function paragraphOf(index: number, ranges: { start: number; end: number }[]): number {
  return ranges.findIndex((r) => index >= r.start && index < r.end) + 1;
}

export default function ReadingCheckPage() {
  const runs = useSyncExternalStore(subscribeRuns, getRuns, getServerRuns);
  const attempts = useSyncExternalStore(subscribeAttempts, getAttempts, getServerAttempts);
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
  // The reader box starts with the last reader's name (here or on the speech test), until it's changed.
  const [readerInput, setReaderInput] = useState<string | null>(null);
  const [readerFilter, setReaderFilter] = useState("all");
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<number[][]>([]);
  // Questions by voice (the buddy) or by clicking (multiple choice, the fallback).
  const [askBy, setAskBy] = useState<"voice" | "click">("voice");
  // English for the parent is hidden at the start of every reading check: she
  // speaks English, so seeing it could help her understand the German.
  const [showEnglish, setShowEnglish] = useState(false);
  const recordingRef = useRef<Recording | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => recordingRef.current?.cancel(), []);

  const lastReader =
    (runs.length ? runs[runs.length - 1].reader : undefined) ??
    (attempts.length ? attempts[attempts.length - 1].reader : undefined) ??
    "";
  const reader = readerInput ?? lastReader;
  const readers = [...new Set(runs.map((r) => r.reader ?? "").filter(Boolean))];
  const shown = readerFilter === "all" ? runs : runs.filter((r) => (r.reader ?? "") === readerFilter);
  const seasonal = BENCHMARKS.find((b) => b.season === season) ?? BENCHMARKS[0];
  const chosen = BENCHMARKS.find((b) => b.id === pickedId) ?? seasonal;
  const run = runs.find((r) => r.id === activeRunId) ?? null;
  const bench = run ? benchmarkOf(run) : undefined;

  function startRun() {
    const newRun: BenchmarkRun = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      benchmarkId: chosen.id,
      version: chosen.version,
      reader: reader.trim(),
      heroName: heroOf(heroName),
      note,
      reading: null,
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
    setAskBy(!r.voice && r.answers.some((a) => a !== null) ? "click" : "voice");
    setView(r.reading ? "questions" : "reading");
  }

  async function startReading() {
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
    maxTimerRef.current = setTimeout(stopReading, SETTINGS.benchmarkMaxRecordingSeconds * 1000);
  }

  async function stopReading() {
    const rec = recordingRef.current;
    if (!rec || !run || !bench) return;
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    setPhase("checking");
    setLevel(0);

    const result = await rec.stop();
    const text = passageText(bench, run.heroName);
    const [scribeHints, scribePlain] = await Promise.all([
      transcribe(result.audio, keytermsFor(text), bench.language),
      transcribe(result.audio, [], bench.language),
    ]);
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      language: bench.language,
      sentenceIndex: 0,
      sentence: text,
      note: "",
      recordingSeconds: result.recordingSeconds,
      loudnessSpokenSeconds: result.loudnessSpokenSeconds,
      scribeHints,
      scribePlain,
      browser: result.browser,
    };
    const latest = getRuns().find((r) => r.id === run.id) ?? run;
    saveRun({ ...latest, reading: attempt });
    if (!scribeHints.ok) setError(`Scribe could not check the reading: ${scribeHints.error}`);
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

  function saveVoice(id: string, voice: VoiceResult | undefined) {
    const latest = getRuns().find((r) => r.id === id);
    if (latest) saveRun({ ...latest, voice });
  }

  function finishRun() {
    if (!run) return;
    saveRun({ ...run, finishedAt: new Date().toISOString() });
    setView("done");
  }

  function leaveRun() {
    recordingRef.current?.cancel();
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    setPhase("idle");
    setActiveRunId(null);
    setView("setup");
  }

  function exportCsv() {
    const header = [
      "reading", "date", "reader", "text", "version", "hero_name", "note", "finished", "read",
      "reading_s_without_hero", "words", "syllables", "wpm", "syllables_per_s", "paused_pct",
      "longest_pause_s", "longest_pause_before", "possible_hard_words",
      "understood", "story_questions_pct", "hard_place_questions_pct", "reading_profile", "voice_answers",
      "words_to_practise", "areas_to_improve",
      "click_questions_right_first_try", "click_questions_answered", "word_timings_s",
    ];
    const rows = shown.map((r) => {
      const b = benchmarkOf(r);
      const { s, voice, profile, review } = understandingOf(r, b);
      const ranges = b ? paragraphRanges(b, r.heroName) : [];
      return [
        runs.indexOf(r) + 1, new Date(r.createdAt).toLocaleString(), r.reader ?? "",
        b ? `${SEASON_LABEL[b.season]}: ${b.title}` : r.benchmarkId,
        r.version, r.heroName, r.note, r.finishedAt ? "yes" : "no", s.read ? "yes" : "no",
        fmt(s.readingSeconds), s.words, s.syllables, fmt(s.wpm, 0), fmt(s.syllablesPerSecond),
        s.pausedShare === null ? "" : Math.round(s.pausedShare * 100),
        fmt(s.longestPause?.seconds), s.longestPause?.before ?? "",
        s.hardWords.map((h) => `paragraph ${paragraphOf(h.index, ranges)}: ${describeHardWord(h)}`).join(" | "),
        voice?.understanding ? UNDERSTOOD_SHORT[voice.understanding] : "",
        voice?.overallScore == null ? "" : Math.round(voice.overallScore * 100),
        voice?.spotScore == null ? "" : Math.round(voice.spotScore * 100),
        profile ?? "", r.voice ? describeVoiceAnswers(r.voice) : "",
        review ? describeReview(review).words : "", review ? describeReview(review).areas : "",
        s.questionsAnswered ? s.questionsRightFirstTry : "", s.questionsAnswered || "",
        s.analysis?.fluency?.timeline
          .map((w) => (w.start === null || w.end === null ? `${w.word} ?` : `${w.word} ${fmt(w.end - w.start)}`))
          .join(" | ") ?? "",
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
    const read = run.reading !== null;
    return (
      <main>
        <section className="card reader">
          <div className="passage" lang={bench.language}>
            {bench.paragraphs.map((p, i) => (
              <p key={i}>{fillHero(p.text, run.heroName)}</p>
            ))}
          </div>
          {/* On phones these controls stay at the bottom of the screen while she reads. */}
          <div className="reading-controls">
            {!read || phase !== "idle" ? (
              <button
                className={`record ${phase}`}
                onClick={phase === "recording" ? stopReading : startReading}
                disabled={phase === "checking"}
              >
                {phase === "recording" ? "■ Stop" : phase === "checking" ? "Checking…" : "● Record"}
              </button>
            ) : (
              <button className="record" onClick={() => setView("questions")}>
                Fragen →
              </button>
            )}
            <div className="meter" aria-hidden>
              <div style={{ width: `${phase === "recording" ? level * 100 : 0}%` }} />
            </div>
            <p className="muted small">{phase === "recording" ? `Recording… ${elapsed.toFixed(0)} s` : " "}</p>
            {error && <p className="error">{error}</p>}
          </div>
          <div className="row gap center small">
            {read && phase === "idle" && (
              <button onClick={() => saveRun({ ...run, reading: null })}>Record the reading again</button>
            )}
            <button onClick={leaveRun} disabled={phase === "checking"}>
              Stop the reading check
            </button>
          </div>
        </section>
        <ParentEnglish show={showEnglish} onToggle={() => setShowEnglish(!showEnglish)}>
          {bench.paragraphs.map((p, i) => (
            <p key={i}>{fillHero(p.english, run.heroName)}</p>
          ))}
        </ParentEnglish>
      </main>
    );
  }

  if (view === "questions" && run && bench && askBy === "voice") {
    const text = passageText(bench, run.heroName);
    return (
      <main>
        <section className="card reader">
          <h2 lang="de">Fragen</h2>
          {run.voice ? (
            <>
              <p className="page-text" lang="de">
                Super gemacht!
              </p>
              <p className="muted small">All questions are done. Press Fertig to see the results.</p>
            </>
          ) : (
            <VoiceQuestions
              language={bench.language}
              story={text}
              questions={bench.spokenQuestions}
              hardSpots={pickHardSpots(text, summariseRun(run, SETTINGS).hardWords, 3, [run.heroName])}
              onDone={(voice) => saveVoice(run.id, voice)}
            />
          )}
          <div className="row gap center">
            <button className="record" onClick={finishRun} disabled={!run.voice}>
              Fertig
            </button>
            <button onClick={leaveRun}>Stop the reading check</button>
          </div>
          {!run.voice && (
            <p className="small center">
              <button className="link" onClick={() => setAskBy("click")}>
                Use the click questions instead
              </button>
            </p>
          )}
        </section>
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
          {!run.voice && (
            <p className="small">
              <button className="link" onClick={() => setAskBy("voice")}>
                Use the voice questions instead
              </button>
            </p>
          )}
        </section>
        <ParentEnglish show={showEnglish} onToggle={() => setShowEnglish(!showEnglish)} />
      </main>
    );
  }

  // ---------- Setup, results and list (for parents) ----------

  const selected = runs.find((r) => r.id === selectedId) ?? shown[shown.length - 1];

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
          The child reads a fixed benchmark text aloud in one go, then a voice buddy asks questions about
          it. The same text each season shows whether their reading is getting more fluent, and whether
          they understand what they read.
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
          Reader
          <input
            id="reader"
            value={reader}
            onChange={(e) => setReaderInput(e.target.value)}
            placeholder="First name or nickname"
            maxLength={30}
          />
        </label>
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
          <EnglishCopy benchmark={chosen} hero={heroOf(heroName)} />
        </details>
        <p className="muted small">
          The child reads the whole text in one recording (up to {SETTINGS.benchmarkMaxRecordingSeconds / 60}{" "}
          minutes). While they read, a <b>Show English for me</b> button lets you follow along. It starts
          hidden each time, because a child who knows English could use it to understand the German.
        </p>
        <p className="muted small">
          Use the same hero name every time. It&apos;s left out of the timing. The texts are draft v
          {chosen.version} until a teacher has checked them; a corrected text becomes a new version, and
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
          </div>
        </div>
        {runs.length === 0 ? (
          <p className="muted">No reading checks yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reader</th>
                  <th>Date</th>
                  <th>Text</th>
                  <th>Reading s</th>
                  <th>wpm</th>
                  <th>Syll/s</th>
                  <th>Paused</th>
                  <th>Longest pause</th>
                  <th>Hard words</th>
                  <th>Understood?</th>
                  <th>Click questions</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const b = benchmarkOf(r);
                  const { s, voice } = understandingOf(r, b);
                  return (
                    <tr key={r.id} className={r.id === selected?.id ? "selected" : ""} onClick={() => setSelectedId(r.id)}>
                      <td>{runs.indexOf(r) + 1}</td>
                      <td>{r.reader || "–"}</td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        {b ? `${SEASON_LABEL[b.season]} v${r.version}` : r.benchmarkId}
                        {!r.finishedAt && <span className="muted"> · unfinished</span>}
                      </td>
                      <td>{fmt(s.readingSeconds)}</td>
                      <td>{fmt(s.wpm, 0)}</td>
                      <td>{fmt(s.syllablesPerSecond)}</td>
                      <td>{s.pausedShare === null ? "–" : `${Math.round(s.pausedShare * 100)}%`}</td>
                      <td>{s.longestPause ? `${fmt(s.longestPause.seconds)} s` : "–"}</td>
                      <td>{s.read ? s.hardWords.length : "–"}</td>
                      <td>
                        {voice?.understanding
                          ? `${UNDERSTOOD_SHORT[voice.understanding]} (${Math.round((voice.overallScore ?? 0) * 100)}%)`
                          : "–"}
                      </td>
                      <td>{s.questionsAnswered ? `${s.questionsRightFirstTry}/${r.answers.length} first try` : "–"}</td>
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

function HardWordReasons({ h }: { h: HardWord }) {
  return (
    <>
      {[
        h.slowSeconds !== null && `slow (${fmt(h.slowSeconds)} s)`,
        h.pauseBeforeSeconds !== null && `pause before (${fmt(h.pauseBeforeSeconds)} s)`,
        h.notRecognised && "not recognised by Scribe without hints",
      ]
        .filter(Boolean)
        .join(" · ")}
    </>
  );
}

function RunResults({ run, onContinue }: { run: BenchmarkRun; onContinue: () => void }) {
  const b = benchmarkOf(run);
  const { s, smooth, review } = understandingOf(run, b);
  if (!b) return null;
  const ranges = paragraphRanges(b, run.heroName);
  const f = s.analysis?.fluency ?? null;

  return (
    <section className="card">
      <div className="row">
        <h2>
          {run.reader ? `${run.reader} · ` : ""}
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
      {s.read ? (
        <ul>
          <li>
            Reading time (first to last word, without the hero&apos;s name): <b>{fmt(s.readingSeconds)} s</b> →{" "}
            <b>{fmt(s.wpm, 0)} words per minute</b>, <b>{fmt(s.syllablesPerSecond)} syllables per second</b>
          </li>
          <li>
            Time spent in pauses over {SETTINGS.pauseSeconds} s:{" "}
            <b>{s.pausedShare === null ? "–" : `${Math.round(s.pausedShare * 100)}%`}</b>
          </li>
          <li>
            Longest pause:{" "}
            {s.longestPause ? (
              <>
                <b>{fmt(s.longestPause.seconds)} s</b>, before “{s.longestPause.before}”
              </>
            ) : (
              "–"
            )}
          </li>
          {smooth !== null && (
            <li>
              The reading <b>{smooth ? "flowed" : "didn't flow yet"}</b>
              <span className="muted small">
                {" "}
                (flows = at most {SETTINGS.smoothHardWordsPer100} slow words or stops before a word per 100 words, and at most{" "}
                {Math.round(SETTINGS.smoothPausedShare * 100)}% of the time in pauses inside sentences)
              </span>
            </li>
          )}
          {run.reading && !run.reading.scribeHints.ok && (
            <li className="error">Scribe failed: {run.reading.scribeHints.error}</li>
          )}
        </ul>
      ) : (
        <p className="muted">Not read yet.</p>
      )}

      {s.read && (
        <>
          <h3>Possible hard words</h3>
          {s.hardWords.length === 0 ? (
            <p className="muted">None found.</p>
          ) : (
            <ul className="hard-list" lang={b.language}>
              {s.hardWords.map((h, i) => (
                <li key={i}>
                  <b>{h.word}</b>{" "}
                  <span className="muted">
                    paragraph {paragraphOf(h.index, ranges)} · <HardWordReasons h={h} />
                    {meaningOf(run.voice, h.word) && ` · ${meaningOf(run.voice, h.word)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <h3>Understanding: questions by voice</h3>
      {run.voice ? (
        <VoiceResults
          voice={run.voice}
          overallQuestions={b.spokenQuestions.length}
          smooth={smooth}
          onChange={(voice) => saveRun({ ...run, voice })}
        />
      ) : (
        <p className="muted">Not asked{s.questionsAnswered ? " (the click questions were used)" : ""}.</p>
      )}

      {review && (
        <>
          <h3>What to work on</h3>
          <p className="muted small">The hard words from the reading, revised with the answers to the questions.</p>
          <WorkOn review={review} lang={b.language} />
        </>
      )}

      {s.questionsAnswered > 0 && (
        <>
          <h3>Click questions</h3>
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
        </>
      )}

      {f && (
        <>
          <h3>The reading, paragraph by paragraph</h3>
          <TimelineLegend />
          <ol className="run-pages">
            {b.paragraphs.map((p, i) => (
              <li key={i}>
                <p lang={b.language}>{fillHero(p.text, run.heroName)}</p>
                <p className="muted small">{fillHero(p.english, run.heroName)}</p>
                <Timeline fluency={f} hardWords={s.hardWords} lang={b.language} range={ranges[i]} />
              </li>
            ))}
          </ol>
        </>
      )}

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
      {b.paragraphs.map((p, i) => (
        <p key={i}>{fillHero(p.english, hero)}</p>
      ))}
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
