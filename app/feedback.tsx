"use client";

// The feedback page for grown-ups, shared by the speech test and the reading
// check: a one-line summary, then tabs (Overview, What to work on, Answers,
// Reading).

import { useState, type ReactNode } from "react";
import type { Language } from "@/lib/sentences";
import type { HardPlaceResult, Review } from "@/lib/review";
import type { VoiceSummary } from "@/lib/voice-questions";
import { Buddy, FeedbackTabs, Tiles, type TabDef, type Tile } from "./ui";
import { ResultChip, WentWell, WordsAndAreas } from "./voice-questions";

const UNDERSTOOD_NOTE = {
  understood: "Understood",
  partly: "Partly understood",
  not_yet: "Not understood yet",
} as const;

/** The four result tiles at the top of the overview. */
export function resultTiles(o: {
  voice: VoiceSummary | null;
  hardSpotsPlanned: number;
  wpm: number | null;
  syllablesPerSecond: number | null;
  smooth: boolean | null;
  finished: boolean | null;
  heardPercent: number | null;
}): Tile[] {
  const v = o.voice;
  const questions = (n: number) => `${n} ${n === 1 ? "question" : "questions"}`;
  const story: Tile = v?.understanding
    ? {
        id: "story",
        label: "Whole story",
        value: `${Math.round((v.overallScore ?? 0) * 100)}%`,
        status: v.understanding === "understood" ? "good" : v.understanding === "partly" ? "warn" : "bad",
        note: `${UNDERSTOOD_NOTE[v.understanding]} · ${questions(v.overallAnswered)}`,
      }
    : { id: "story", label: "Whole story", value: "–", status: "none", note: "Not asked yet" };
  const spots: Tile = !v
    ? { id: "spots", label: "Hard places", value: "–", status: "none", note: "Not asked yet" }
    : v.spotsAnswered === 0
      ? o.hardSpotsPlanned === 0
        ? { id: "spots", label: "Hard places", value: "None", status: "good", note: "No hard places found" }
        : { id: "spots", label: "Hard places", value: "–", status: "none", note: "Not answered" }
      : {
          id: "spots",
          label: "Hard places",
          value: `${v.spotsRight} of ${v.spotsAnswered}`,
          status: v.spotScore === 1 ? "good" : (v.spotScore ?? 0) === 0 ? "bad" : "warn",
          note: v.spotScore === 1 ? "Understood" : (v.spotScore ?? 0) === 0 ? "Not understood yet" : "Partly understood",
        };
  const sps = o.syllablesPerSecond === null ? "" : ` · ${o.syllablesPerSecond.toFixed(1)} syllables/s`;
  const speed: Tile =
    o.wpm === null
      ? { id: "speed", label: "Reading speed", value: "–", status: "none", note: "No word timings" }
      : {
          id: "speed",
          label: "Reading speed",
          value: `${Math.round(o.wpm)} wpm`,
          status: o.smooth ? "good" : "warn",
          note: `${o.smooth ? "Flowed" : "Didn't flow yet"}${sps}`,
        };
  const heard = o.heardPercent === null ? "" : `${o.heardPercent}% of the words heard`;
  const finished: Tile =
    o.finished === null
      ? { id: "finished", label: "Finished reading", value: "–", status: "none", note: "Not read yet" }
      : {
          id: "finished",
          label: "Finished reading",
          value: o.finished ? "Yes" : "No",
          status: o.finished ? "good" : "bad",
          note: heard,
        };
  return [story, spots, speed, finished];
}

/** The hard places, opened from the Hard places tile: why each was flagged and what was answered. */
function HardPlaces({
  places,
  storyLang,
  answersLang,
  asked,
  onClose,
}: {
  places: HardPlaceResult[];
  storyLang: Language;
  answersLang: Language;
  asked: boolean;
  onClose: () => void;
}) {
  const english = answersLang === "en";
  return (
    <section className="card hard-places" aria-label="Hard places">
      <div className="row">
        <h3>Hard places</h3>
        <button onClick={onClose}>Close</button>
      </div>
      <p className="muted small">
        {asked
          ? "The places where the reading was hard, and what the buddy asked about them."
          : "The places where the reading was hard. The buddy will ask about these."}
      </p>
      <ol className="places">
        {places.map(({ spot, answer }, i) => (
          <li key={i}>
            <div className="answer-head">
              <span className="answer-tags">
                <span className="tag">{spot.kind === "word" ? "Word" : "Sentence"}</span>
                {answer ? <ResultChip result={answer.result} /> : asked && <span className="chip none">Not asked</span>}
              </span>
            </div>
            <p className="place-text" lang={storyLang}>
              {spot.kind === "word" ? <b>{spot.word}</b> : `“${spot.sentence}”`}
            </p>
            {spot.kind === "word" && spot.sentence && (
              <p className="muted small" lang={storyLang}>
                In: “{spot.sentence}”
              </p>
            )}
            {spot.why && <p className="muted small">Why it was hard: {spot.why}</p>}
            {answer && (
              <>
                <p>
                  <span className="muted">Asked:</span> <span lang={answersLang}>{answer.question || answer.target}</span>
                  {!english && answer.questionEnglish && <span className="muted"> ({answer.questionEnglish})</span>}
                </p>
                <p>
                  <span className="muted">Answer:</span> <span lang={answersLang}>“{answer.answer}”</span>
                  {!english && answer.answerEnglish && <span className="muted"> (“{answer.answerEnglish}”)</span>}
                </p>
                <p className="muted small">{answer.reason}</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function list(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function Feedback({
  idPrefix,
  summary,
  tiles,
  before,
  review,
  lang,
  answers,
  answersCount,
  reading,
  readingBadge,
  hardPlaces,
  hardPlacesAsked,
  workExtra,
}: {
  idPrefix: string;
  summary: string | null;
  tiles: Tile[];
  before?: ReactNode; // shown at the top of the overview, e.g. the button to start the questions
  review: Review | null;
  lang: Language;
  answers: ReactNode | null;
  answersCount: number;
  reading: ReactNode;
  readingBadge?: string;
  hardPlaces: HardPlaceResult[]; // with answers once asked, else the places the buddy will ask about
  hardPlacesAsked: boolean;
  workExtra?: ReactNode; // shown under "What to work on", e.g. the story map's word cards
}) {
  const [placesOpen, setPlacesOpen] = useState(false);
  const answersLang = lang;
  const tabs: TabDef[] = [
    {
      id: "overview",
      label: "Overview",
      render: (go) => (
        <div className="overview">
          {before}
          <Tiles
            tiles={tiles.map((t) =>
              t.id === "spots"
                ? hardPlaces.length
                  ? {
                      ...t,
                      action: placesOpen ? "Hide the hard places" : "Show the hard places",
                      expanded: placesOpen,
                      onClick: () => setPlacesOpen(!placesOpen),
                    }
                  : t
                : t.id === "story"
                  ? answers
                    ? { ...t, action: "See the answers", onClick: () => go("answers") }
                    : t
                  : t.value !== "–"
                    ? { ...t, action: "See the reading", onClick: () => go("reading") }
                    : t,
            )}
          />
          {placesOpen && hardPlaces.length > 0 && (
            <HardPlaces
              places={hardPlaces}
              storyLang={lang}
              answersLang={answersLang}
              asked={hardPlacesAsked}
              onClose={() => setPlacesOpen(false)}
            />
          )}
          <div className="overview-row">
            <section className="card">
              <h3>What went well</h3>
              <WentWell strengths={review?.strengths ?? []} />
            </section>
            <section className="card wide">
              <h3>Next steps</h3>
              {review ? (
                <>
                  <p>
                    {review.words.length} {review.words.length === 1 ? "word" : "words"} to practise and{" "}
                    {review.areas.length} {review.areas.length === 1 ? "area" : "areas"} to improve
                    {review.areas.length > 0 ? `: ${list(review.areas.map((a) => a.title.toLowerCase()))}` : ""}.
                  </p>
                  <div className="row gap">
                    <button className="primary" onClick={() => go("work")}>
                      See what to work on
                    </button>
                    <button onClick={() => go("answers")}>See the answers</button>
                  </div>
                </>
              ) : (
                <p className="muted">After the spoken questions, this shows the words to practise and what to work on.</p>
              )}
            </section>
          </div>
        </div>
      ),
    },
    {
      id: "work",
      label: "What to work on",
      badge: review ? `${review.words.length} ${review.words.length === 1 ? "word" : "words"}` : undefined,
      render: () => (
        <>
          {review ? (
            <section className="card">
              <WordsAndAreas review={review} lang={lang} />
            </section>
          ) : (
            <p className="muted card">
              Shown after the spoken questions: the hard words from the reading are checked against the answers.
            </p>
          )}
          {workExtra}
        </>
      ),
    },
    {
      id: "answers",
      label: "Answers",
      badge: answersCount ? String(answersCount) : undefined,
      render: () =>
        answers ? <section className="card">{answers}</section> : <p className="muted card">No answers yet.</p>,
    },
    { id: "reading", label: "Reading", badge: readingBadge, render: () => reading },
  ];

  return (
    <>
      {summary && (
        <div className="summary card">
          <Buddy size={44} />
          <div>
            <p className="summary-line">{summary}</p>
            <p className="muted small">From the reading{review ? " and the spoken questions afterwards" : ""}.</p>
          </div>
        </div>
      )}
      <FeedbackTabs tabs={tabs} idPrefix={idPrefix} />
    </>
  );
}
