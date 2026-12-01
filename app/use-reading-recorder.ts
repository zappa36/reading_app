"use client";

import { useEffect, useRef, useState } from "react";
import { keytermsFor, type Attempt } from "@/lib/compare";
import { startRecording, type Recording } from "@/lib/recorder";
import { LANGUAGES, type Language } from "@/lib/sentences";
import { transcribe } from "@/lib/transcribe-client";

type Phase = "idle" | "recording" | "checking";

/**
 * Records a child reading a text aloud, has Scribe check it (with and without
 * key terms) and hands the finished Attempt to `onRecorded`.
 */
export function useReadingRecorder(opts: {
  lang: Language;
  maxSeconds: number;
  onRecorded: (a: Attempt) => void;
}): {
  phase: Phase;
  level: number;
  elapsed: number;
  error: string | null;
  start(text?: string): Promise<void>;
  stop(text: string): Promise<void>;
  cancel(): void;
} {
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recordingRef = useRef<Recording | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The latest options and text, so the max-time timer never uses stale values.
  const optsRef = useRef(opts);
  const textRef = useRef("");
  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(
    () => () => {
      recordingRef.current?.cancel();
      recordingRef.current = null;
      if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    },
    [],
  );

  async function stop(text: string) {
    const rec = recordingRef.current;
    if (!rec) return;
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    const { lang, onRecorded } = optsRef.current;
    setPhase("checking");
    setLevel(0);

    const result = await rec.stop();
    const [scribeHints, scribePlain] = await Promise.all([
      transcribe(result.audio, keytermsFor(text), lang),
      transcribe(result.audio, [], lang),
    ]);
    const attempt: Attempt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      language: lang,
      sentenceIndex: 0,
      sentence: text,
      note: "",
      recordingSeconds: result.recordingSeconds,
      loudnessSpokenSeconds: result.loudnessSpokenSeconds,
      scribeHints,
      scribePlain,
      browser: result.browser,
    };
    onRecorded(attempt);
    if (!scribeHints.ok) setError(`Scribe could not check the reading: ${scribeHints.error}`);
    setPhase("idle");
  }

  /** `text` is what the max-time timer will check the reading against. */
  async function start(text?: string) {
    if (text !== undefined) textRef.current = text;
    setError(null);
    setElapsed(0);
    try {
      recordingRef.current = await startRecording(
        (lvl, secs) => {
          setLevel(lvl);
          setElapsed(secs);
        },
        LANGUAGES[optsRef.current.lang].browserLang,
        { browserRecognition: false },
      );
    } catch {
      setError("Could not use the microphone. Allow microphone access in the browser and try again.");
      return;
    }
    setPhase("recording");
    // Without text there is nothing to check against, so no automatic stop.
    if (textRef.current) {
      maxTimerRef.current = setTimeout(() => stop(textRef.current), optsRef.current.maxSeconds * 1000);
    }
  }

  function cancel() {
    recordingRef.current?.cancel();
    recordingRef.current = null;
    if (maxTimerRef.current) clearTimeout(maxTimerRef.current);
    setPhase("idle");
    setError(null);
  }

  return { phase, level, elapsed, error, start, stop, cancel };
}
