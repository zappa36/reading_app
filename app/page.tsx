"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGES, SETTINGS, type Language } from "@/lib/sentences";
import {
  analyse,
  describeHardWord,
  keytermsFor,
  toCsv,
  type Attempt,
  type ScribeResult,
  type WordMatch,
} from "@/lib/compare";
import { startRecording, type Recording } from "@/lib/recorder";
import {
  addAttempt,
  clearAttempts,
  getAttempts,
  getServerAttempts,
  subscribe,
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

async function transcribe(
  audio: Blob,
  keyterms: string[],
  language: Language,
): Promise<ScribeResult> {
  const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : "webm";
  const body = new FormData();
  body.append("audio", audio, `recording.${ext}`);
  body.append("language", language);
  keyterms.forEach((k) => body.append("keyterms", k));
  try {
    const res = await fetch("/api/transcribe", { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? `Error ${res.status}` };
    return { ok: true, text: data.text ?? "", words: data.words ?? [] };
  } catch {
    return { ok: false, error: "Could not reach the server" };
  }
}

export default function SpeechTestPage() {
  const attempts = useSyncExternalStore(subscribe, getAttempts, getServerAttempts);
  const [language, setLanguage] = useState<Language>("de");
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playback, setPlayback] = useState<{ id: string; url: string } | null>(null);
  const recordingRef = useRef<Recording | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentences = LANGUAGES[language].sentences;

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
    const sentence = sentences[index];
    const [scribeHints, scribePlain] = await Promise.all([
      transcribe(result.audio, keytermsFor(sentence), language),
      transcribe(result.audio, [], language),
    ]);

    const previous = getAttempts();
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      language,
      sentenceIndex: index,
      sentence,
      note: previous.length ? previous[previous.length - 1].note : "",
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
      "attempt", "time", "language", "sentence_no", "sentence", "note", "recording_s",
      "scribe_hints_pct", "scribe_plain_pct", "browser_pct",
      "reading_s", "wpm", "pauses_over_1s", "pause_details", "possible_hard_words",
      "expected_s", "spoke_scribe_s", "spoke_loudness_s",
      "read_check_scribe", "read_check_loudness",
      "scribe_hints_text", "scribe_plain_text", "browser_text",
    ];
    const rows = attempts.map((a, i) => {
      const r = analyse(a, SETTINGS);
      return [
        i + 1, new Date(a.createdAt).toLocaleString(), a.language, a.sentenceIndex + 1, a.sentence, a.note,
        fmt(a.recordingSeconds),
        r.scribeHints?.percent ?? "", r.scribePlain?.percent ?? "", r.browser?.percent ?? "",
        fmt(r.timing?.readingSeconds), fmt(r.timing?.wpm, 0), r.timing?.pauses.length ?? "",
        r.timing?.pauses.map((p) => `after ${p.after}: ${fmt(p.seconds)}s`).join("; ") ?? "",
        r.hardWords?.map(describeHardWord).join(" | ") ?? "",
        fmt(r.expectedSeconds), fmt(r.timing?.scribeSpokenSeconds), fmt(a.loudnessSpokenSeconds),
        yesNo(r.readCheckScribe), yesNo(r.readCheckLoudness),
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
  const selected = attempts.find((a) => a.id === selectedId) ?? attempts[attempts.length - 1];
  const selectedNo = selected ? attempts.indexOf(selected) + 1 : 0;

  return (
    <main>
      <header className="top">
        <h1>Speech test</h1>
        <p className="muted">
          Read the sentence aloud. Scribe (twice: with and without the sentence&apos;s words as
          hints) and the browser&apos;s own recognition show what they heard. Switch to English to
          try it yourself.
        </p>
      </header>

      <section className="card reader">
        <div className="langs" role="group" aria-label="Language">
          {(Object.keys(LANGUAGES) as Language[]).map((l) => (
            <button
              key={l}
              className={l === language ? "on" : ""}
              aria-pressed={l === language}
              disabled={busy}
              onClick={() => {
                setLanguage(l);
                setIndex(0);
              }}
            >
              {LANGUAGES[l].label}
            </button>
          ))}
        </div>

        <div className="nav">
          <button onClick={() => setIndex((i) => i - 1)} disabled={busy || index === 0}>
            ◀
          </button>
          <span className="muted">
            Sentence {index + 1} of {sentences.length}
          </span>
          <button onClick={() => setIndex((i) => i + 1)} disabled={busy || index === sentences.length - 1}>
            ▶
          </button>
        </div>

        <p className="sentence" lang={language}>
          {sentences[index]}
        </p>

        <button
          className={`record ${phase}`}
          onClick={phase === "recording" ? finish : start}
          disabled={phase === "checking"}
        >
          {phase === "recording" ? "■ Stop" : phase === "checking" ? "Checking…" : "● Record"}
        </button>

        <div className="meter" aria-hidden>
          <div style={{ width: `${phase === "recording" ? level * 100 : 0}%` }} />
        </div>
        <p className="muted small">
          {phase === "recording" ? `Recording… ${elapsed.toFixed(0)} s` : " "}
        </p>
        {error && <p className="error">{error}</p>}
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
            <button onClick={exportCsv} disabled={attempts.length === 0}>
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
                  <th>Lang</th>
                  <th>Sentence</th>
                  <th>Note</th>
                  <th>Scribe + hints</th>
                  <th>Scribe</th>
                  <th>Browser</th>
                  <th>Reading s</th>
                  <th>wpm</th>
                  <th>Pauses &gt;1s</th>
                  <th>Hard words</th>
                  <th>Expected s</th>
                  <th>Spoke s (Scribe)</th>
                  <th>Spoke s (loudness)</th>
                  <th>Has read?</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a, i) => {
                  const r = analyse(a, SETTINGS);
                  return (
                    <tr
                      key={a.id}
                      className={a.id === selected?.id ? "selected" : ""}
                      onClick={() => setSelectedId(a.id)}
                    >
                      <td>{i + 1}</td>
                      <td>{a.language.toUpperCase()}</td>
                      <td>{a.sentenceIndex + 1}</td>
                      <td>{a.note}</td>
                      <td>{pct(r.scribeHints)}</td>
                      <td>{pct(r.scribePlain)}</td>
                      <td>{pct(r.browser)}</td>
                      <td>{fmt(r.timing?.readingSeconds)}</td>
                      <td>{fmt(r.timing?.wpm, 0)}</td>
                      <td>{r.timing?.pauses.length ?? "–"}</td>
                      <td>{r.hardWords?.length ?? "–"}</td>
                      <td>{fmt(r.expectedSeconds)}</td>
                      <td>{fmt(r.timing?.scribeSpokenSeconds)}</td>
                      <td>{fmt(a.loudnessSpokenSeconds)}</td>
                      <td>
                        {yesNo(r.readCheckScribe)} / {yesNo(r.readCheckLoudness)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small">
          Click a row to see its details. &quot;Has read?&quot; is Scribe / loudness timer. Results are
          kept in this browser only; audio is never saved.
        </p>
      </section>
    </main>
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
  const needed = r.expectedSeconds * SETTINGS.readCheckShare;
  const services = [
    { label: "Scribe with hints", result: a.scribeHints, match: r.scribeHints },
    { label: "Scribe, no hints", result: a.scribePlain, match: r.scribePlain },
    { label: `Browser (${LANGUAGES[a.language].browserLang})`, result: a.browser, match: r.browser },
  ];

  return (
    <section className="card">
      <div className="row">
        <h2>
          Attempt {number} · {LANGUAGES[a.language].label} · sentence {a.sentenceIndex + 1}
        </h2>
        <span className="muted small">{new Date(a.createdAt).toLocaleString()}</span>
      </div>

      <label className="note">
        Note
        <input
          defaultValue={a.note}
          placeholder="e.g. PC mic, headset"
          onChange={(e) => updateNote(a.id, e.target.value)}
        />
      </label>

      {audioUrl ? (
        <audio controls src={audioUrl} />
      ) : (
        <p className="muted small">Playback is only available for the latest recording.</p>
      )}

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
        <span className="w hit">green</span> = recognised, <span className="w miss">red</span> = missed
        (case and punctuation ignored).
      </p>

      <h3>Possible hard words</h3>
      {r.hardWords === null ? (
        <p className="muted">Not available: Scribe without hints failed.</p>
      ) : r.hardWords.length === 0 ? (
        <p className="muted">None found: every word was read smoothly.</p>
      ) : (
        <ul className="hard" lang={a.language}>
          {r.hardWords.map((h, i) => (
            <li key={i}>
              <b>{h.word}</b>
              <span className="muted">
                {" "}
                {[
                  h.notRecognised && "not recognised",
                  h.slowSeconds !== null && `slow (${fmt(h.slowSeconds)} s)`,
                  h.pauseBeforeSeconds !== null && `pause before (${fmt(h.pauseBeforeSeconds)} s)`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="muted small">
        From Scribe without hints: words it didn&apos;t recognise, words that took much longer than the
        other words, and words the reader stopped before. These are only clues: ask her what the words
        mean and write it in the note.
      </p>

      <h3>Timing</h3>
      {r.timing ? (
        <ul>
          <li>
            Reading time (first to last word): <b>{fmt(r.timing.readingSeconds)} s</b> →{" "}
            <b>{fmt(r.timing.wpm, 0)} words per minute</b>
          </li>
          <li>
            Pauses over {SETTINGS.pauseSeconds} s:{" "}
            {r.timing.pauses.length === 0
              ? "none"
              : r.timing.pauses.map((p) => `after “${p.after}” ${fmt(p.seconds)} s`).join(", ")}
          </li>
          <li className="muted small">Timings from {r.timing.source}. Recording length {fmt(a.recordingSeconds)} s.</li>
        </ul>
      ) : (
        <p className="muted">No word timings (Scribe heard no words or failed).</p>
      )}

      <h3>Has she read? (version 1 check)</h3>
      <ul>
        <li>
          Expected reading time at {SETTINGS.expectedWordsPerMinute} wpm: <b>{fmt(r.expectedSeconds)} s</b>; the
          check needs {Math.round(SETTINGS.readCheckShare * 100)}% = {fmt(needed)} s of speaking.
        </li>
        <li>
          Spoke, from Scribe (reading time minus long pauses): <b>{fmt(r.timing?.scribeSpokenSeconds)} s</b> →{" "}
          <b>{yesNo(r.readCheckScribe)}</b>
        </li>
        <li>
          Spoke, from the loudness timer (no AI): <b>{fmt(a.loudnessSpokenSeconds)} s</b> →{" "}
          <b>{yesNo(r.readCheckLoudness)}</b>
        </li>
      </ul>
    </section>
  );
}
