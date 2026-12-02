"use client";

import { useEffect, useMemo, useState } from "react";
import { heardWords, passageWords, wordsRead } from "@/lib/live-progress";
import type { Language } from "@/lib/sentences";

/** After Stopp, how long to keep listening for the last words still being recognised. */
const FINISH_MS = 1200;

/**
 * While `active` (the child is recording), listens with ElevenLabs' live speech recognition and returns how
 * many of the text's words she has read so far, so the screen can colour them. The count only grows, and
 * stays after she stops; it starts again from 0 with the next recording. If live recognition can't start
 * (no token, no connection), the count just stays 0: the recording and its check don't depend on it.
 * No audio is kept: the browser streams it to ElevenLabs for recognition only.
 */
export function useLiveProgress({ text, lang, active }: { text: string; lang: Language; active: boolean }): number {
  const expected = useMemo(() => passageWords(text), [text]);
  const [count, setCount] = useState(0);
  // A new recording starts the count again (adjusted while rendering, React's pattern for a changed prop).
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setCount(0);
  }

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let connection: { close(): void; commit(): void } | null = null;
    const committed: string[] = [];
    let partial = "";

    const update = () => {
      if (stopped && !connection) return;
      const n = wordsRead(expected, heardWords(`${committed.join(" ")} ${partial}`));
      setCount((c) => Math.max(c, n));
    };

    (async () => {
      try {
        const res = await fetch("/api/live-token", { method: "POST" });
        if (!res.ok) throw new Error(`token: ${res.status}`);
        const { token } = (await res.json()) as { token: string };
        const { Scribe, CommitStrategy, RealtimeEvents } = await import("@elevenlabs/client");
        if (stopped) return;
        const conn = Scribe.connect({
          token,
          modelId: "scribe_v3_live",
          languageCode: lang,
          commitStrategy: CommitStrategy.VAD,
          microphone: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        connection = conn;
        conn.on(RealtimeEvents.PARTIAL_TRANSCRIPT, (data) => {
          partial = data.text;
          update();
        });
        conn.on(RealtimeEvents.COMMITTED_TRANSCRIPT, (data) => {
          committed.push(data.text);
          partial = "";
          update();
        });
        conn.on(RealtimeEvents.ERROR, (e) => console.warn("Live word tracking:", e));
      } catch (e) {
        console.warn("Live word tracking is not available:", e);
      }
    })();

    return () => {
      stopped = true;
      const conn = connection;
      if (!conn) return;
      // Ask for the last words, then close (this also turns off its microphone).
      try {
        conn.commit();
      } catch {
        // already closed
      }
      setTimeout(() => {
        conn.close();
        connection = null;
      }, FINISH_MS);
    };
  }, [active, expected, lang]);

  return count;
}
