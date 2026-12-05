// Browser side of /api/transcribe: sends one recording, returns Scribe's result.
// A dropped connection or a busy server is tried again with the same recording (kept in
// memory only for this), so a short Wi-Fi drop doesn't cost her the reading. A check that
// takes too long gives up, so the screen never stays on "checking".

import type { ScribeResult, ScribeWord } from "./compare";
import type { Language } from "./sentences";

/** Far longer than a check takes (about 2 s for a minute of reading), but never forever. */
const TIMEOUT_MS = 60_000;
/** Waits before trying again: 2 more tries. */
const RETRY_DELAYS_MS = [1500, 4000];
/** The server's answer when ElevenLabs couldn't be reached or was busy: worth another try. */
const TRY_AGAIN = 503;

export async function transcribe(
  audio: Blob,
  keyterms: string[],
  language: Language,
  opts: { timeoutMs?: number; retryDelaysMs?: number[] } = {},
): Promise<ScribeResult> {
  const { timeoutMs = TIMEOUT_MS, retryDelaysMs = RETRY_DELAYS_MS } = opts;
  const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : "webm";
  const body = new FormData();
  body.append("audio", audio, `recording.${ext}`);
  body.append("language", language);
  keyterms.forEach((k) => body.append("keyterms", k));

  for (let attempt = 0; ; attempt++) {
    const timeUp = new AbortController();
    const timer = setTimeout(() => timeUp.abort(), timeoutMs);
    let res: Response | null = null;
    let data: { text?: string; words?: ScribeWord[]; error?: string } = {};
    try {
      res = await fetch("/api/transcribe", { method: "POST", body, signal: timeUp.signal });
      data = await res.json().catch(() => ({}));
    } catch {
      res = null; // no answer: the connection dropped (or the time ran out)
    } finally {
      clearTimeout(timer);
    }
    // A slow check isn't started again: she would wait twice as long.
    if (timeUp.signal.aborted) return { ok: false, error: "The check took too long" };
    if (res?.ok) return { ok: true, text: data.text ?? "", words: data.words ?? [] };
    const failed: ScribeResult = res
      ? { ok: false, error: data.error ?? `Error ${res.status}` }
      : { ok: false, error: "Could not reach the server" };
    const worthAnotherTry = !res || res.status === TRY_AGAIN;
    if (!worthAnotherTry || attempt >= retryDelaysMs.length) return failed;
    await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
  }
}
