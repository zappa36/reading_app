"use client";

// The story journey "Flocke und die kleine Eule": a map of 7 stops. At each
// stop the child reads one passage aloud (one recording), the voice buddy asks
// about it, a stars screen, then back to the map. After the last stop the final
// buddy asks about the whole story, then a celebration. Progress is saved per
// reader and language in this browser (lib/journey-runs.ts).

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { analyse, type Attempt } from "@/lib/compare";
import { FLOCKE, journeyById, stopText } from "@/lib/journeys";
import {
  latestRun,
  newJourneyRun,
  nextStep,
  savedJourneys,
  stopPhase,
  withFinal,
  withReading,
  withStopDone,
  type JourneyRun,
  type NextStep,
} from "@/lib/journey-progress";
import { getJourneyRuns, getServerJourneyRuns, saveJourneyRun, subscribeJourneyRuns } from "@/lib/journey-runs";
import { finalBuddy, stopBuddy } from "@/lib/journey-questions";
import { getAttempts, getServerAttempts, subscribe as subscribeAttempts } from "@/lib/attempts";
import { getRuns, getServerRuns, subscribeRuns } from "@/lib/benchmark-runs";
import type { BenchmarkRun } from "@/lib/benchmarks";
import { LANGUAGES, SETTINGS, type Language } from "@/lib/sentences";
import type { VoiceResult } from "@/lib/voice-questions";
import { VoiceQuestions } from "./voice-questions";
import { PageNav, Steps, TopBar } from "./ui";
import { DoneCard, ReadingCard } from "./child-screens";
import { PlacePicture, StoryMap } from "./story-map";
import { EarlierSpeechTests } from "./earlier-attempts";
import { JourneyResults } from "./journey-results";
import { useReadingRecorder } from "./use-reading-recorder";

// "final" is the final buddy after the last stop, then the celebration.
type View = "map" | "stop" | "final";

// What the child sees, in the language of the journey.
const CHILD: Record<
  Language,
  {
    steps: string[];
    next: string;
    doneTitle: string;
    doneSub: string;
    lastDoneSub: string;
    toMap: string;
    endTitle: string;
    endSub: string;
    stopOf: (n: number, of: number) => string;
    allStops: (of: number) => string;
  }
> = {
  de: {
    steps: ["Lesen", "Fragen", "Fertig"],
    next: "Weiter zu den Fragen →",
    doneTitle: "Super gemacht!",
    doneSub: "Flocke und die kleine Eule gehen weiter.",
    lastDoneSub: "Die kleine Eule ist bei ihrer Mama. Zum Schluss kommen noch ein paar Fragen.",
    toMap: "Zur Karte",
    endTitle: "Ihr habt es geschafft!",
    endSub: "Die kleine Eule ist wieder zu Hause.",
    stopOf: (n, of) => `Stopp ${n} von ${of}`,
    allStops: (of) => `Alle ${of} Stopps geschafft`,
  },
  en: {
    steps: ["Read", "Questions", "Done"],
    next: "On to the questions →",
    doneTitle: "Well done!",
    doneSub: "Flocke and the little owl walk on.",
    lastDoneSub: "The little owl is with her mama. Last of all, a few more questions.",
    toMap: "Back to the map",
    endTitle: "You made it!",
    endSub: "The little owl is home again.",
    stopOf: (n, of) => `Stop ${n} of ${of}`,
    allStops: (of) => `All ${of} stops done`,
  },
};

/** The reader who last read on any page (the journey, the Reading check or the old Speech test). */
function lastReaderOf(journeyRuns: JourneyRun[], checks: BenchmarkRun[], attempts: Attempt[]): string {
  let last = { at: "", name: "" };
  const seen = (name: string | undefined, at: string) => {
    if (name?.trim() && at > last.at) last = { at, name: name.trim() };
  };
  for (const r of journeyRuns) {
    seen(r.reader, r.startedAt);
    for (const s of r.stops) if (s.reading) seen(r.reader, s.reading.createdAt);
  }
  for (const r of checks) seen(r.reader, r.createdAt);
  for (const a of attempts) seen(a.reader, a.createdAt);
  return last.name;
}

/** Changes the saved run with this id, starting from its latest saved state. */
function updateRun(id: string, change: (run: JourneyRun) => JourneyRun) {
  const latest = getJourneyRuns().find((r) => r.id === id);
  if (latest) saveJourneyRun(change(latest));
}

/** How far a saved journey got, for the grown-ups' list. */
function howFar(run: JourneyRun): string {
  const next = nextStep(run);
  if (next.kind === "stop") return `Stop ${next.index + 1} of ${run.stops.length}`;
  if (next.kind === "final") return "Final questions";
  if (next.kind === "finished") return "Finished";
  return "Old story version";
}

export default function JourneyPage() {
  const runs = useSyncExternalStore(subscribeJourneyRuns, getJourneyRuns, getServerJourneyRuns);
  const checks = useSyncExternalStore(subscribeRuns, getRuns, getServerRuns);
  const attempts = useSyncExternalStore(subscribeAttempts, getAttempts, getServerAttempts);

  // The reader box starts with the last reader's name, until it's changed.
  const [readerInput, setReaderInput] = useState<string | null>(null);
  // German is the real journey; English lets a parent try it.
  const [language, setLanguage] = useState<Language>("de");
  const [view, setView] = useState<View>("map");
  // Inside a stop: the reading stays on screen after recording until "Weiter zu den Fragen".
  const [atQuestions, setAtQuestions] = useState(false);
  // The stars screen after a stop, or the celebration after the final buddy (the run has already moved on).
  const [showDone, setShowDone] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  // Each opening of a stop or the final buddy is a visit. Leaving is a pause: an answer that arrives after
  // leaving (the buddy ends when its screen closes) belongs to an old visit and doesn't finish the stop.
  const [visit, setVisit] = useState(0);
  const visitOnScreen = useRef(0); // 0 = on the map
  // The Reader box was empty when a journey was to start: a note for the grown-up next to it.
  const [needReader, setNeedReader] = useState(false);
  const readerRef = useRef<HTMLInputElement>(null);
  // The stop the stars screen is for (the run has already moved on to the next one).
  const [doneIndex, setDoneIndex] = useState(-1);

  const reader = readerInput ?? lastReaderOf(runs, checks, attempts);
  const run = latestRun(runs, reader, language) ?? null;
  // No run yet: the map shows stop 1, and the run starts with the first button.
  const step: NextStep = run ? nextStep(run) : { kind: "stop", index: 0 };
  const journey = (run && journeyById(run.journeyId, run.version)) ?? FLOCKE;
  const say = CHILD[language];

  const recorder = useReadingRecorder({
    lang: language,
    maxSeconds: SETTINGS.benchmarkMaxRecordingSeconds,
    onRecorded: (attempt) => {
      if (!run || step.kind !== "stop") return;
      const index = step.index;
      updateRun(run.id, (r) => withReading(r, index, { ...attempt, reader: r.reader }));
    },
  });

  function newVisit() {
    recorder.cancel();
    visitOnScreen.current = visit + 1;
    setVisit(visit + 1);
    setShowDone(false);
  }

  function openToday() {
    if (step.kind === "final" && run) {
      newVisit();
      setView("final");
      return;
    }
    if (step.kind !== "stop") return;
    let current = run;
    if (!current) {
      // A journey belongs to a reader: without a name it would be saved where nobody finds it again.
      if (!askForReader()) return;
      current = newJourneyRun(FLOCKE, reader, language, crypto.randomUUID(), new Date());
      saveJourneyRun(current);
    }
    newVisit();
    setShowEnglish(false);
    setAtQuestions(stopPhase(current, step.index) === "questions");
    setView("stop");
  }

  /** True when the Reader box has a name; otherwise shows the note next to it and puts the cursor there. */
  function askForReader(): boolean {
    if (reader.trim()) return true;
    setNeedReader(true);
    readerRef.current?.focus();
    return false;
  }

  function finishStop(index: number, voice: VoiceResult | null, fromVisit: number) {
    if (!run || fromVisit !== visitOnScreen.current) return;
    updateRun(run.id, (r) => (r.stops[index].finishedAt ? r : withStopDone(r, index, voice, new Date())));
    setDoneIndex(index);
    setShowDone(true);
  }

  /** The end of the journey: the final buddy's answers, or null when a grown-up skipped them. */
  function finishJourney(voice: VoiceResult | null, fromVisit: number) {
    if (!run || fromVisit !== visitOnScreen.current) return;
    updateRun(run.id, (r) => (r.finishedAt ? r : withFinal(r, voice, new Date())));
    setShowDone(true);
  }

  function backToMap() {
    visitOnScreen.current = 0;
    recorder.cancel();
    setShowDone(false);
    setAtQuestions(false);
    setView("map");
  }

  function startAgain() {
    if (!askForReader()) return;
    const unfinished = step.kind === "stop" || step.kind === "final";
    if (unfinished && !window.confirm("Start this reader's journey again from stop 1? The results so far stay in the list.")) return;
    saveJourneyRun(newJourneyRun(FLOCKE, reader, language, crypto.randomUUID(), new Date()));
  }

  /** Shows a saved journey: its reader in the Reader box and its language. */
  function showJourney(r: JourneyRun) {
    setReaderInput(r.reader);
    setLanguage(r.language);
    setNeedReader(false);
  }

  // ---------- A stop: reading, questions, stars ----------

  if (view === "stop" && run && (showDone || step.kind === "stop")) {
    const index = step.kind === "stop" ? step.index : -1;
    const stop = run.stops[index];
    const onQuestions = !showDone && atQuestions && stopPhase(run, index) === "questions";
    const grownUps = (
      <div className="grownups" role="group" aria-label="For grown-ups" lang="en">
        <span className="muted">For grown-ups:</span>
        {language !== "en" && !showDone && !onQuestions && (
          <button onClick={() => setShowEnglish(!showEnglish)} aria-pressed={showEnglish}>
            {showEnglish ? "Hide English" : "Show English"}
          </button>
        )}
        <button onClick={backToMap} disabled={recorder.phase === "checking"}>
          Back to the map
        </button>
      </div>
    );
    let screen: ReactNode;
    if (showDone) {
      // After the last stop the owl is home; the final questions come next.
      const sub = doneIndex === journey.stops.length - 1 ? say.lastDoneSub : say.doneSub;
      screen = <DoneCard lang={language} title={say.doneTitle} sub={sub} button={say.toMap} onButton={backToMap} />;
    } else if (onQuestions && stop.reading) {
      const buddy = stopBuddy(journey, index, language, analyse(stop.reading, SETTINGS).hardWords ?? []);
      screen = (
        <VoiceQuestions
          key={`${run.id}-${index}-${visit}`}
          language={language}
          story={buddy.story}
          storySoFar={buddy.storySoFar}
          questionsAbout="this part of the story"
          questions={buddy.questions}
          hardSpots={buddy.hardSpots}
          onDone={(voice) => finishStop(index, voice, visit)}
          footer={
            <button className="link" onClick={() => finishStop(index, null, visit)}>
              Skip the questions
            </button>
          }
        />
      );
    } else {
      const text = stopText(journey, index, language);
      screen = (
        <>
          <ReadingCard
            paragraphs={text.split("\n\n")}
            lang={language}
            picture={
              <div className="story-card-picture" aria-hidden="true">
                <PlacePicture place={journey.stops[index].place} size={56} />
              </div>
            }
            recorder={recorder}
            text={text}
            read={stop.reading !== null}
            trackWords
            nextLabel={say.next}
            onNext={() => setAtQuestions(true)}
            onRedo={() =>
              updateRun(run.id, (r) => ({
                ...r,
                stops: r.stops.map((s, i) => (i === index ? { reading: null, finishedAt: null } : s)),
              }))
            }
          />
          {showEnglish && language !== "en" && (
            <section className="parent-english-text" lang="en" aria-label="English for the grown-up">
              {stopText(journey, index, "en")
                .split("\n\n")
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </section>
          )}
        </>
      );
    }
    return (
      <>
        <TopBar middle={<Steps steps={say.steps} current={showDone ? 2 : onQuestions ? 1 : 0} lang={language} />}>
          {grownUps}
        </TopBar>
        <main className="child">{screen}</main>
      </>
    );
  }

  // ---------- The final buddy about the whole story, then the celebration ----------

  if (view === "final" && run && (showDone || step.kind === "final")) {
    let screen: ReactNode;
    if (showDone) {
      screen = <DoneCard lang={language} title={say.endTitle} sub={say.endSub} button={say.toMap} onButton={backToMap} />;
    } else {
      const buddy = finalBuddy(journey, language);
      screen = (
        <VoiceQuestions
          key={`${run.id}-final-${visit}`}
          language={language}
          story={buddy.story}
          questions={buddy.questions}
          hardSpots={buddy.hardSpots}
          onDone={(voice) => finishJourney(voice, visit)}
          footer={
            <button className="link" onClick={() => finishJourney(null, visit)}>
              Skip the questions
            </button>
          }
        />
      );
    }
    return (
      <>
        <TopBar middle={<Steps steps={say.steps.slice(1)} current={showDone ? 1 : 0} lang={language} />}>
          <div className="grownups" role="group" aria-label="For grown-ups" lang="en">
            <span className="muted">For grown-ups:</span>
            <button onClick={backToMap}>Back to the map</button>
          </div>
        </TopBar>
        <main className="child">{screen}</main>
      </>
    );
  }

  // ---------- The map, and the grown-ups' area under it ----------

  const count = journey.stops.length;
  const saved = savedJourneys(runs);
  const counter =
    step.kind === "stop" ? say.stopOf(step.index + 1, count) : step.kind === "unavailable" ? null : say.allStops(count);

  return (
    <>
      <TopBar
        middle={
          <div className="journey-head" lang={language}>
            <h1>{journey.title[language]}</h1>
            {counter && <span className="journey-count">{counter}</span>}
          </div>
        }
      >
        <PageNav current="map" />
      </TopBar>
      <main className="journey">
        <StoryMap journey={journey} run={run} language={language} step={step} onOpen={openToday} />

        <section className="card journey-grownups" lang="en" aria-labelledby="grownups-title">
          <h2 id="grownups-title">For grown-ups</h2>
          <div className="reader-row">
            <label className="reader-field">
              Reader
              <input
                id="reader"
                ref={readerRef}
                value={reader}
                aria-describedby={needReader ? "reader-needed" : undefined}
                onChange={(e) => {
                  setReaderInput(e.target.value);
                  if (e.target.value.trim()) setNeedReader(false);
                }}
                placeholder="First name or nickname"
                maxLength={30}
              />
            </label>
            <div className="langs" role="group" aria-label="Language">
              {(Object.keys(LANGUAGES) as Language[]).map((l) => (
                <button key={l} className={l === language ? "on" : ""} aria-pressed={l === language} onClick={() => setLanguage(l)}>
                  {LANGUAGES[l].label}
                </button>
              ))}
            </div>
          </div>
          {needReader && !reader.trim() && (
            <p id="reader-needed" className="error" role="alert">
              Type the reader&apos;s name first, then press the button on the map again.
            </p>
          )}
          <p className="muted small">
            The map shows this reader&apos;s journey; each reader and language has their own, saved in this browser. At
            each stop the child reads the passage aloud in one recording (up to{" "}
            {SETTINGS.benchmarkMaxRecordingSeconds / 60} minutes), then the voice buddy asks a few questions about it.
            After the last stop, the buddy asks {journey.finalQuestions.length} questions about the whole story at the
            big tree, and the journey is done. If the buddy can&apos;t run, &ldquo;Skip the questions&rdquo; on the
            questions screen goes on without them. Audio is never saved.
          </p>
          <p className="muted small">
            After the questions, up to 3 word cards help her remember what her hard words mean: <Link href="/word-cards">see
            all word cards</Link>.
          </p>
          {language === "en" && (
            <p className="muted small">
              English is for trying the journey yourself: the story and the buddy are in English. The child&apos;s
              journey in Deutsch is saved separately.
            </p>
          )}
          {step.kind === "unavailable" && (
            <p className="small">
              This journey&apos;s story has changed since it was started, so it can&apos;t go on. Start it again to read
              the current story.
            </p>
          )}
          {step.kind === "finished" && (
            <p className="small">
              This journey is finished. Start it again to read the story from the beginning; this journey&apos;s results
              stay in the list below.
            </p>
          )}
          {run && (step.kind !== "stop" || run.stops.some((s) => s.reading || s.finishedAt)) && (
            <div>
              <button onClick={startAgain}>Start the journey again</button>
            </div>
          )}
          {saved.length > 0 && (
            <div className="saved-journeys">
              <h3 id="saved-title">Journeys in this browser</h3>
              <ul aria-labelledby="saved-title">
                {saved.map((r) => {
                  const on = r.reader.trim() === reader.trim() && r.language === language;
                  return (
                    <li key={r.id}>
                      <button className={on ? "on" : ""} aria-pressed={on} onClick={() => showJourney(r)}>
                        <b>{r.reader.trim() || "(no name)"}</b> · {LANGUAGES[r.language].label} · {howFar(r)}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="muted small">Click one to show that journey on the map.</p>
            </div>
          )}
        </section>

        <JourneyResults
          runs={runs.filter((r) => r.reader.trim() === reader.trim() && r.language === language)}
          onChange={saveJourneyRun}
        />

        <EarlierSpeechTests />
      </main>
    </>
  );
}
