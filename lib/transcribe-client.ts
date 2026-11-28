// Browser side of /api/transcribe: sends one recording, returns Scribe's result.

import type { ScribeResult } from "./compare";
import type { Language } from "./sentences";

export async function transcribe(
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
