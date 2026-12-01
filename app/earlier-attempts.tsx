"use client";

// The Speech test before the story map (the Mia story, read in one go), kept
// to look back on: the list of attempts, its CSV and each attempt's results.
// Read-only: nothing is recorded or asked here any more.

import { useState, useSyncExternalStore } from "react";
import { LANGUAGES, SETTINGS } from "@/lib/sentences";
import { analyse, describeHardWord, toCsv, type Attempt } from "@/lib/compare";
import { fmt, pct, understandingOf, UNDERSTOOD_SHORT, yesNo, type StoryInfo } from "@/lib/reading-results";
import { describeVoiceAnswers } from "@/lib/voice-questions";
import { describeReview } from "@/lib/review";
import { getAttempts, getServerAttempts, subscribe } from "@/lib/attempts";
import { AttemptFeedback } from "./attempt-feedback";

/** What an attempt is checked against: the Mia story in its language. */
function storyOf(a: Attempt): StoryInfo {
  const story = LANGUAGES[a.language];
  return { text: story.text, names: story.names, questions: story.questions.length };
}

/** The earlier Speech test attempts in a collapsed section; nothing at all when there are none. */
export function EarlierSpeechTests() {
  const attempts = useSyncExternalStore(subscribe, getAttempts, getServerAttempts);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [readerFilter, setReaderFilter] = useState("all");
  if (attempts.length === 0) return null;

  const readers = [...new Set(attempts.map((a) => a.reader ?? "").filter(Boolean))];
  const shown = readerFilter === "all" ? attempts : attempts.filter((a) => (a.reader ?? "") === readerFilter);
  const selected = attempts.find((a) => a.id === selectedId) ?? shown[shown.length - 1];
  const selectedNo = selected ? attempts.indexOf(selected) + 1 : 0;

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
      const u = understandingOf(a, r, a.voice, storyOf(a), SETTINGS);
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

  return (
    <details className="card earlier-tests" lang="en">
      <summary>Earlier speech tests</summary>
      <p className="muted small">
        The Speech test before the story map: the Mia story, read in one go. These attempts are kept here to look
        back on; new readings happen on the map.
      </p>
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
        </div>
      </div>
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
              const u = understandingOf(a, r, a.voice, storyOf(a), SETTINGS);
              return (
                <tr key={a.id} className={a.id === selected?.id ? "selected" : ""} onClick={() => setSelectedId(a.id)}>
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
      <p className="muted small">
        Click a row to see its details. Understood = the questions about the whole story. Paused = share of reading
        time spent in pauses over {SETTINGS.pauseSeconds} s. Heard = how many of the story&apos;s words the speech
        recognition heard: it shows the words were said, not that they were understood. Results are kept in this
        browser only; audio is never saved.
      </p>
      {selected && <AttemptDetails key={selected.id} attempt={selected} number={selectedNo} />}
    </details>
  );
}

function AttemptDetails({ attempt: a, number }: { attempt: Attempt; number: number }) {
  const story = LANGUAGES[a.language];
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
      <AttemptFeedback
        idPrefix={`attempt-${a.id}`}
        attempt={a}
        voice={a.voice}
        story={storyOf(a)}
        browserLang={story.browserLang}
      />
    </section>
  );
}
