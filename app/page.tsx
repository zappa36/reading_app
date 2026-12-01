"use client";

// The story journey "Flocke und die kleine Eule": a map of 7 stops. At each
// stop the child reads one passage aloud (one recording), the voice buddy asks
// about it, a stars screen, then back to the map. After the last stop the final
// buddy asks about the whole story, then a celebration. Progress is saved per
// reader and language in this browser (lib/journey-runs.ts).

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { analyse, type Attempt } from "@/lib/compare";
import { FLOCKE, journeyById, stopText } from "@/lib/journeys";
import {
  latestRun,
  newJourneyRun,
  nextStep,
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
      current = newJourneyRun(FLOCKE, reader, language, crypto.randomUUID(), new Date());
      saveJourneyRun(current);
    }
    newVisit();
    setShowEnglish(false);
    setAtQuestions(stopPhase(current, step.index) === "questions");
    setView("stop");
  }

  function finishStop(index: number, voice: VoiceResult | null, fromVisit: number) {
    if (!run || fromVisit !== visitOnScreen.current) return;
    updateRun(run.id, (r) => (r.stops[index].finishedAt ? r : withStopDone(r, index, voice, new Date())));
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
    saveJourneyRun(newJourneyRun(FLOCKE, reader, language, crypto.randomUUID(), new Date()));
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
      screen = <DoneCard lang={language} title={say.doneTitle} sub={say.doneSub} button={say.toMap} onButton={backToMap} />;
    } else if (onQuestions && stop.reading) {
      const buddy = stopBuddy(journey, index, language, analyse(stop.reading, SETTINGS).hardWords ?? []);
      screen = (
        <VoiceQuestions
          key={`${run.id}-${index}-${visit}`}
          language={language}
          story={buddy.story}
          storySoFar={buddy.storySoFar}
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
                <PlacePicture place={journey.stops[index].place} size={64} />
              </div>
            }
            recorder={recorder}
            text={text}
            read={stop.reading !== null}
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
                value={reader}
                onChange={(e) => setReaderInput(e.target.value)}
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
          <p className="muted small">
            The map shows this reader&apos;s journey; each reader and language has their own, saved in this browser. At
            each stop the child reads the passage aloud in one recording (up to{" "}
            {SETTINGS.benchmarkMaxRecordingSeconds / 60} minutes), then the voice buddy asks a few questions about it.
            After the last stop, the buddy asks {journey.finalQuestions.length} questions about the whole story at the
            big tree, and the journey is done. If the buddy can&apos;t run, &ldquo;Skip the questions&rdquo; on the
            questions screen goes on without them. Audio is never saved.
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
          {(step.kind === "finished" || step.kind === "unavailable") && (
            <div>
              <button onClick={startAgain}>Start the journey again</button>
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
