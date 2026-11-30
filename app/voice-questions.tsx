"use client";

// Spoken questions after reading: an ElevenLabs voice agent asks them and
// reports each result through the record_answer tool. The conversation runs
// between the browser and ElevenLabs; our server only hands out a short-lived
// signed link (app/api/agent-session). Nothing is recorded by the app.

import { useEffect, useRef, useState } from "react";
import { SETTINGS, type Language } from "@/lib/sentences";
import { normalizeWord } from "@/lib/compare";
import { PRACTICE_GROUPS, type PracticeGroup, type Review } from "@/lib/review";
import {
  addAnswer,
  agentFirstMessage,
  buildAgentPrompt,
  cleanAgentText,
  readingProfile,
  summariseVoice,
  toVoiceAnswer,
  type HardSpot,
  type OverallQuestion,
  type VoiceAnswer,
  type VoiceAnswerResult,
  type VoiceResult,
} from "@/lib/voice-questions";

type Status = "idle" | "connecting" | "talking";
type Session = { endSession(): Promise<void> };

const SAY: Record<Language, { start: string; speaking: string; listening: string; connecting: string }> = {
  de: { start: "▶ Fragen starten", speaking: "Hör gut zu …", listening: "Jetzt bist du dran!", connecting: "Einen Moment …" },
  en: { start: "▶ Start the questions", speaking: "Listen …", listening: "Your turn!", connecting: "One moment …" },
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

export function VoiceQuestions({
  language,
  story,
  questions,
  hardSpots,
  onDone,
}: {
  language: Language;
  story: string;
  questions: OverallQuestion[];
  hardSpots: HardSpot[];
  onDone: (result: VoiceResult) => void;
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
          instructions: buildAgentPrompt({ language, story, questions, hardSpots }),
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
      <div className="voice">
        <p className="muted small" lang="en">
          A voice buddy asks {total} short questions out loud: {questions.length} about the whole story
          {hardSpots.length > 0 ? `, then ${hardSpots.length} about places where the reading was hard` : ""}. The child
          answers by talking. It takes about two minutes; a quiet room helps.
        </p>
        {hardSpots.length > 0 && (
          <details className="small" lang="en">
            <summary>Which hard places it will ask about</summary>
            <ul>
              {hardSpots.map((s, i) => (
                <li key={i}>{describeSpot(s)}</li>
              ))}
            </ul>
          </details>
        )}
        <button className="record" onClick={start}>
          {SAY[language].start}
        </button>
        {error && <p className="error">{error}</p>}
        <p className="muted small" lang="en">
          The conversation runs on ElevenLabs. No audio is kept; the written conversation is deleted there after
          30 days. Results stay in this browser.
        </p>
      </div>
    );
  }

  return (
    <div className="voice">
      <div className="voice-live" aria-live="polite">
        <div className={`voice-orb ${status === "connecting" ? "connecting" : mode}`} aria-hidden />
        <p className="voice-status" lang={language}>
          {status === "connecting" ? SAY[language].connecting : mode === "speaking" ? SAY[language].speaking : SAY[language].listening}
        </p>
        <p className="muted small" lang="en">
          {status === "connecting"
            ? "Connecting… allow the microphone if the browser asks."
            : `${mode === "speaking" ? "The buddy is talking." : "Listening: the child can answer now."} ${Math.min(answers.length, total)} of ${total} questions done.`}
        </p>
        <button onClick={stop} disabled={status === "connecting"}>
          ■ Stop the questions
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {transcript.length > 0 && (
        <details className="voice-transcript">
          <summary>What was said</summary>
          <Transcript lines={transcript} language={language} />
        </details>
      )}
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
const RESULT_LABEL: Record<VoiceAnswerResult, string> = { right: "right", partly: "partly", not_yet: "not yet" };
const UNDERSTANDING_LABEL = {
  understood: "understood the story",
  partly: "understood part of the story",
  not_yet: "didn't understand the story yet",
} as const;

/** The results of the spoken questions, for the parent. Results can be corrected. */
export function VoiceResults({
  voice,
  overallQuestions,
  smooth,
  onChange,
  onRedo,
}: {
  voice: VoiceResult;
  overallQuestions: number;
  smooth: boolean | null; // whether the reading flowed, if known
  onChange: (v: VoiceResult) => void;
  onRedo?: () => void;
}) {
  const s = summariseVoice(voice, SETTINGS, overallQuestions);
  const profile = smooth === null ? null : readingProfile(smooth, s.understanding);
  const english = voice.language === "en";

  function setResult(i: number, result: VoiceAnswerResult) {
    onChange({
      ...voice,
      answers: voice.answers.map((a, j) => (j === i ? { ...a, result, changedByParent: true } : a)),
    });
  }

  return (
    <div className="voice-results">
      {profile && <p className="profile">{profile}</p>}
      <ul>
        <li>
          Questions about the whole story:{" "}
          {s.understanding ? (
            <>
              <b>{UNDERSTANDING_LABEL[s.understanding]}</b> ({Math.round((s.overallScore ?? 0) * 100)}% of{" "}
              {s.overallAnswered} {s.overallAnswered === 1 ? "answer" : "answers"}; right = 1, partly = ½)
            </>
          ) : (
            "not answered"
          )}
        </li>
        {(voice.hardSpots.length > 0 || s.spotsAnswered > 0) && (
          <li>
            Questions about the hard places:{" "}
            {s.spotScore === null ? "not answered" : <b>{Math.round(s.spotScore * 100)}%</b>}
            {s.spotsAnswered > 0 && ` of ${s.spotsAnswered} ${s.spotsAnswered === 1 ? "answer" : "answers"}`}
          </li>
        )}
        {s.notAnswered > 0 && (
          <li className="muted">
            {s.notAnswered} {s.notAnswered === 1 ? "question wasn't" : "questions weren't"} answered (the conversation
            ended early).
          </li>
        )}
      </ul>

      <ol className="voice-answers">
        {voice.answers.map((a, i) => (
          <li key={i} className={a.result}>
            <div className="row">
              <span className="tag">{KIND_LABEL[a.kind]}</span>
              <label className="small">
                Result{" "}
                <select value={a.result} onChange={(e) => setResult(i, e.target.value as VoiceAnswerResult)}>
                  {(Object.keys(RESULT_LABEL) as VoiceAnswerResult[]).map((r) => (
                    <option key={r} value={r}>
                      {RESULT_LABEL[r]}
                    </option>
                  ))}
                </select>
              </label>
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
              {a.changedByParent && " · Result changed by you."}
            </p>
          </li>
        ))}
      </ol>
      <p className="muted small">
        The buddy judges each answer. If you disagree, change the result: the scores update.
      </p>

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

/** The hard words revised with the answers, areas to improve and what went well. */
export function WorkOn({ review, lang }: { review: Review; lang: Language }) {
  return (
    <div className="work-on">
      <h4>Words to practise</h4>
      {review.words.length === 0 ? (
        <p className="muted">None this time.</p>
      ) : (
        PRACTICE_GROUPS.map((g) => {
          const words = review.words.filter((w) => w.group === g);
          if (words.length === 0) return null;
          return (
            <div key={g} className="practice-group">
              <p className="tag">{GROUP_LABEL[g]}</p>
              <ul className="hard-list">
                {words.map((w) => (
                  <li key={w.word}>
                    <b lang={lang}>{w.word}</b> <span className="muted">{w.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
      {review.leftOut.length > 0 && (
        <p className="muted small">
          Left out: <span lang={lang}>{review.leftOut.join(", ")}</span>. Small words like these were only flagged
          because of a stop or the speech recognition; when they matter, their sentence is listed below.
        </p>
      )}

      <h4>Areas to improve</h4>
      {review.areas.length === 0 ? (
        <p className="muted">Nothing stood out this time.</p>
      ) : (
        <ul className="areas">
          {review.areas.map((a) => (
            <li key={a.title}>
              <b>{a.title}</b>
              <ul>
                {a.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {review.strengths.length > 0 && (
        <>
          <h4>What went well</h4>
          <ul className="strengths">
            {review.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
