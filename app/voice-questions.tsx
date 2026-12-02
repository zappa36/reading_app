"use client";

// Spoken questions after reading: an ElevenLabs voice agent asks them and
// reports each result through the record_answer tool. The conversation runs
// between the browser and ElevenLabs; our server only hands out a short-lived
// signed link (app/api/agent-session). Nothing is recorded by the app.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SETTINGS, type Language } from "@/lib/sentences";
import { normalizeWord } from "@/lib/compare";
import { PRACTICE_GROUPS, type PracticeGroup, type Review } from "@/lib/review";
import {
  addAnswer,
  agentFirstMessage,
  buildAgentPrompt,
  cleanAgentText,
  summariseVoice,
  toVoiceAnswer,
  type HardSpot,
  type OverallQuestion,
  type VoiceAnswer,
  type VoiceAnswerResult,
  type VoiceResult,
} from "@/lib/voice-questions";
import { Buddy, CheckIcon, MicIcon, NotYetIcon, PartlyIcon, PlayIcon, StopIcon, VoiceBars } from "./ui";

type Status = "idle" | "connecting" | "talking";
type Session = { endSession(): Promise<void> };

const SAY: Record<
  Language,
  {
    title: string;
    sub: string;
    start: string;
    speaking: string;
    listening: string;
    answer: string;
    connecting: string;
    question: (n: number, of: number) => string;
  }
> = {
  de: {
    title: "Jetzt kommen ein paar Fragen!",
    sub: "Ich frage dich etwas zur Geschichte. Du antwortest einfach laut.",
    start: "Fragen starten",
    speaking: "Hör gut zu …",
    listening: "Jetzt bist du dran!",
    answer: "Sag deine Antwort laut.",
    connecting: "Einen Moment …",
    question: (n, of) => `Frage ${n} von ${of}`,
  },
  en: {
    title: "Now a few questions!",
    sub: "I'll ask you about the story. Just answer out loud.",
    start: "Start the questions",
    speaking: "Listen …",
    listening: "Your turn!",
    answer: "Say your answer out loud.",
    connecting: "One moment …",
    question: (n, of) => `Question ${n} of ${of}`,
  },
};

function describeSpot(s: HardSpot): string {
  return s.kind === "word" ? `the word “${s.word}” (${s.why})` : `the sentence “${s.sentence}” (${s.why})`;
}

function problemText(e: unknown): string {
  const name = e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "NotFoundError")
    return "Could not use the microphone. Allow microphone access in the browser and try again.";
  return `The questions could not start: ${e instanceof Error ? e.message : String(e)}`;
}

/** Dots for the questions: done, current, still to come. */
function ProgressDots({ done, total, language }: { done: number; total: number; language: Language }) {
  const current = Math.min(done + 1, total);
  return (
    <div className="progress-dots">
      <span aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < done ? "done" : i === done ? "now" : ""} />
        ))}
      </span>
      <span lang={language}>{SAY[language].question(current, total)}</span>
    </div>
  );
}

export function VoiceQuestions({
  language,
  story,
  questions,
  hardSpots,
  storySoFar,
  questionsAbout = "the whole story",
  onDone,
  footer,
}: {
  language: Language;
  story: string;
  questions: OverallQuestion[];
  hardSpots: HardSpot[];
  storySoFar?: string;
  questionsAbout?: string; // what the questions are about, for the grown-ups' note (a journey stop: "this part of the story")
  onDone: (result: VoiceResult) => void;
  footer?: ReactNode; // extra links for the grown-ups' note
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [mode, setMode] = useState<"speaking" | "listening">("speaking");
  const [answers, setAnswers] = useState<VoiceAnswer[]>([]);
  const [transcript, setTranscript] = useState<VoiceResult["transcript"]>([]);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const dataRef = useRef({
    conversationId: null as string | null,
    startedAt: "",
    answers: [] as VoiceAnswer[],
    transcript: [] as VoiceResult["transcript"],
    finished: true,
  });
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  // Leaving the page ends the conversation (what was answered so far is kept).
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      void sessionRef.current?.endSession();
    };
  }, []);

  const total = questions.length + hardSpots.length;
  const say = SAY[language];

  function finish(problem: string | null) {
    const d = dataRef.current;
    if (d.finished) return;
    d.finished = true;
    sessionRef.current = null;
    setStatus("idle");
    if (d.answers.length === 0) {
      setError(problem ? `The conversation stopped: ${problem}` : "The conversation ended before any answer. Try again.");
      return;
    }
    if (problem) setError(`The conversation stopped early: ${problem}`);
    onDoneRef.current({
      conversationId: d.conversationId,
      startedAt: d.startedAt,
      endedAt: new Date().toISOString(),
      language,
      hardSpots,
      answers: d.answers,
      transcript: d.transcript,
    });
  }

  async function start() {
    setError(null);
    setAnswers([]);
    setTranscript([]);
    setMode("speaking");
    setStatus("connecting");
    dataRef.current = { conversationId: null, startedAt: new Date().toISOString(), answers: [], transcript: [], finished: false };
    try {
      const res = await fetch("/api/agent-session", { method: "POST" });
      const body = (await res.json().catch(() => ({}))) as { signedUrl?: string; error?: string };
      if (!res.ok || !body.signedUrl) throw new Error(body.error ?? `the server answered ${res.status}`);
      const { Conversation } = await import("@elevenlabs/client");
      const d = dataRef.current;
      sessionRef.current = await Conversation.startSession({
        signedUrl: body.signedUrl,
        connectionType: "websocket",
        dynamicVariables: {
          instructions: buildAgentPrompt({ language, story, questions, hardSpots, storySoFar }),
          first_message: agentFirstMessage(language, questions),
        },
        overrides: { agent: { language } },
        stripAudioTags: true,
        clientTools: {
          record_answer: (params: unknown) => {
            const a = toVoiceAnswer(params);
            if (a) {
              d.answers = addAnswer(d.answers, a);
              setAnswers(d.answers);
            }
            return "recorded";
          },
        },
        onConnect: ({ conversationId }) => {
          d.conversationId = conversationId;
          setStatus("talking");
        },
        onModeChange: ({ mode }) => setMode(mode),
        onMessage: ({ message, role }) => {
          const text = role === "agent" ? cleanAgentText(message) : message.trim();
          if (!text || text === "...") return;
          d.transcript = [...d.transcript, { from: role === "agent" ? "agent" : "child", text }];
          setTranscript(d.transcript);
        },
        onDisconnect: (details) => finish(details.reason === "error" ? details.message : null),
        onError: (message) => setError(message),
      });
      // If the page was left while connecting, end the conversation straight away.
      if (!aliveRef.current) void sessionRef.current?.endSession();
    } catch (e) {
      dataRef.current.finished = true;
      sessionRef.current = null;
      setStatus("idle");
      setError(problemText(e));
    }
  }

  function stop() {
    void sessionRef.current?.endSession();
  }

  if (status === "idle") {
    return (
      <div className="voice-wrap">
        <section className="voice card">
          <Buddy size={120} />
          <h2 className="voice-title" lang={language}>
            {say.title}
          </h2>
          <p className="voice-sub" lang={language}>
            {say.sub}
          </p>
          <button className="record" onClick={start} lang={language}>
            <PlayIcon />
            {say.start}
          </button>
          {error && <p className="error">{error}</p>}
        </section>
        <aside className="grownups-note" lang="en" aria-label="For grown-ups">
          <p className="grownups-title">For grown-ups</p>
          <p>
            A voice buddy asks {total} short questions out loud: {questions.length} about {questionsAbout}
            {hardSpots.length > 0 ? `, then ${hardSpots.length} about places where the reading was hard` : ""}. The child
            answers by talking. It takes about two minutes; a quiet room helps.
          </p>
          <p>
            The conversation runs on ElevenLabs. No audio is kept; the written conversation is deleted there after 30
            days. Results stay in this browser.
          </p>
          {(hardSpots.length > 0 || footer) && (
            <div className="grownups-links">
              {hardSpots.length > 0 && (
                <details>
                  <summary>Which hard places it will ask about</summary>
                  <ul>
                    {hardSpots.map((s, i) => (
                      <li key={i}>{describeSpot(s)}</li>
                    ))}
                  </ul>
                </details>
              )}
              {footer}
            </div>
          )}
        </aside>
      </div>
    );
  }

  const connecting = status === "connecting";
  const listening = !connecting && mode === "listening";
  return (
    <div className="voice-wrap">
      <section className={`voice card${listening ? " listening" : ""}`} aria-live="polite">
        <div className={`buddy-rings ${connecting ? "connecting" : listening ? "listening" : "speaking"}`}>
          <span className="ring outer" aria-hidden="true" />
          <span className="ring inner" aria-hidden="true" />
          <Buddy mood={listening ? "listening" : connecting ? "happy" : "talking"} size={150} />
          {listening && (
            <span className="mic-badge" aria-hidden="true">
              <MicIcon size={26} />
            </span>
          )}
        </div>
        <h2 className="voice-title" lang={language}>
          {connecting ? say.connecting : listening ? say.listening : say.speaking}
        </h2>
        {listening && (
          <>
            <p className="voice-sub" lang={language}>
              {say.answer}
            </p>
            <VoiceBars />
          </>
        )}
        {!connecting && <ProgressDots done={Math.min(answers.length, total)} total={total} language={language} />}
      </section>
      <div className="grownups-row" lang="en">
        <span>
          For grown-ups:{" "}
          {connecting
            ? "connecting… allow the microphone if the browser asks."
            : `${listening ? "listening, the child can answer now." : "the buddy is talking."} ${Math.min(answers.length, total)} of ${total} questions done.`}
        </span>
        <span className="row gap">
          {transcript.length > 0 && (
            <details className="voice-transcript">
              <summary>What was said</summary>
              <Transcript lines={transcript} language={language} />
            </details>
          )}
          <button onClick={stop} disabled={connecting}>
            <StopIcon size={12} /> Stop the questions
          </button>
        </span>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function Transcript({ lines, language }: { lines: VoiceResult["transcript"]; language: Language }) {
  return (
    <ul className="transcript" lang={language}>
      {lines.map((l, i) => (
        <li key={i} className={l.from}>
          <b>{l.from === "agent" ? "Buddy" : "Child"}:</b> {l.text}
        </li>
      ))}
    </ul>
  );
}

const KIND_LABEL: Record<VoiceAnswer["kind"], string> = {
  overall: "Whole story",
  word: "Hard word",
  sentence: "Hard sentence",
};
export const RESULT_LABEL: Record<VoiceAnswerResult, string> = { right: "right", partly: "partly", not_yet: "not yet" };
const RESULT_CHIP: Record<VoiceAnswerResult, { label: string; icon: ReactNode }> = {
  right: { label: "Right", icon: <CheckIcon size={14} /> },
  partly: { label: "Partly", icon: <PartlyIcon size={14} /> },
  not_yet: { label: "Not yet", icon: <NotYetIcon size={14} /> },
};

export function ResultChip({ result }: { result: VoiceAnswerResult }) {
  return (
    <span className={`chip ${result}`}>
      {RESULT_CHIP[result].icon}
      {RESULT_CHIP[result].label}
    </span>
  );
}

/** Each spoken answer with the buddy's result, which the parent can change (read-only without `onChange`). */
export function VoiceAnswers({
  voice,
  overallQuestions,
  onChange,
  onRedo,
}: {
  voice: VoiceResult;
  overallQuestions: number;
  onChange?: (v: VoiceResult) => void;
  onRedo?: () => void;
}) {
  const s = summariseVoice(voice, SETTINGS, overallQuestions);
  const english = voice.language === "en";

  function setResult(i: number, result: VoiceAnswerResult) {
    onChange?.({
      ...voice,
      answers: voice.answers.map((a, j) => (j === i ? { ...a, result, changedByParent: true } : a)),
    });
  }

  return (
    <div className="voice-results">
      <p className="muted">
        The buddy judged each answer.{onChange ? " If you disagree, change the result: the scores update." : ""}
      </p>
      <ol className="voice-answers">
        {voice.answers.map((a, i) => (
          <li key={i}>
            <div className="answer-head">
              <span className="answer-tags">
                <span className="tag">{KIND_LABEL[a.kind]}</span>
                <ResultChip result={a.result} />
              </span>
              {onChange && (
                <label className="small muted change">
                  Change
                  <select value={a.result} onChange={(e) => setResult(i, e.target.value as VoiceAnswerResult)}>
                    {(Object.keys(RESULT_LABEL) as VoiceAnswerResult[]).map((r) => (
                      <option key={r} value={r}>
                        {RESULT_LABEL[r]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <p>
              <span className="muted">Asked:</span> <span lang={voice.language}>{a.question || a.target}</span>
              {!english && a.questionEnglish && <span className="muted"> ({a.questionEnglish})</span>}
            </p>
            <p>
              <span className="muted">Answer:</span> <span lang={voice.language}>“{a.answer}”</span>
              {!english && a.answerEnglish && <span className="muted"> (“{a.answerEnglish}”)</span>}
            </p>
            <p className="muted small">
              {a.reason}
              {a.changedByParent && (onChange ? " · Result changed by you." : " · Result changed by a grown-up.")}
            </p>
          </li>
        ))}
      </ol>
      {s.notAnswered > 0 && (
        <p className="muted small">
          {s.notAnswered} {s.notAnswered === 1 ? "question wasn't" : "questions weren't"} answered (the conversation ended
          early).
        </p>
      )}
      {voice.transcript.length > 0 && (
        <details className="voice-transcript">
          <summary>The whole conversation</summary>
          <Transcript lines={voice.transcript} language={voice.language} />
        </details>
      )}
      {onRedo && (
        <button
          onClick={() => {
            if (confirm("Ask the questions again? These results will be replaced.")) onRedo();
          }}
        >
          Ask the questions again
        </button>
      )}
    </div>
  );
}

/** How the buddy judged a word's meaning, for the hard words list. */
export function meaningOf(voice: VoiceResult | undefined, word: string): string | null {
  if (!voice) return null;
  const r = summariseVoice(voice, SETTINGS).wordMeaning.get(normalizeWord(word));
  return r ? `meaning: ${RESULT_LABEL[r]}` : null;
}

const GROUP_LABEL: Record<PracticeGroup, string> = {
  meaning: "Didn't know the meaning",
  sentence: "In sentences that weren't understood",
  reading: "Understood, but reading it was hard",
  not_asked: "Not asked about",
};

/** The hard words revised with the answers, and the areas to improve. */
export function WordsAndAreas({ review, lang }: { review: Review; lang: Language }) {
  return (
    <div className="work-on">
      <p className="muted">The hard words from the reading, checked against the answers.</p>
      <h3>Words to practise</h3>
      {review.words.length === 0 ? (
        <p className="muted">None this time.</p>
      ) : (
        PRACTICE_GROUPS.map((g) => {
          const words = review.words.filter((w) => w.group === g);
          if (words.length === 0) return null;
          return (
            <div key={g} className="practice-group">
              <p className="tag">{GROUP_LABEL[g]}</p>
              <ul className={`word-cards ${g}`}>
                {words.map((w) => (
                  <li key={w.word}>
                    <b lang={lang}>{w.word}</b>
                    <span className="muted small">{w.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
      {review.leftOut.length > 0 && (
        <p className="muted small">
          Left out: <span lang={lang}>{review.leftOut.join(", ")}</span>. Small words like these were only flagged because
          of a stop or the speech recognition; when they matter, their sentence is listed below.
        </p>
      )}

      <h3>Areas to improve</h3>
      {review.areas.length === 0 ? (
        <p className="muted">Nothing stood out this time.</p>
      ) : (
        <ol className="areas">
          {review.areas.map((a, n) => (
            <li key={a.title}>
              <span className="area-no" aria-hidden="true">
                {n + 1}
              </span>
              <div>
                <b>{a.title}</b>
                {a.details.map((d, i) => (
                  <p key={i}>{d}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** What went well, for the overview. */
export function WentWell({ strengths }: { strengths: string[] }) {
  return strengths.length === 0 ? (
    <p className="muted">Nothing to show yet.</p>
  ) : (
    <ul className="strengths">
      {strengths.map((s, i) => (
        <li key={i}>
          <CheckIcon size={18} />
          {s}
        </li>
      ))}
    </ul>
  );
}
