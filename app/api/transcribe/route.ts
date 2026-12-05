// Receives one recording from the page, forwards it to ElevenLabs Scribe and
// returns the transcript. The audio is only held in memory for this request:
// it is never written to disk or logged.

import { errorDetail, fromThisSite, jsonOrNull, timedOut } from "../../../lib/route-helpers.ts";

const ELEVENLABS_URL = "https://api.elevenlabs.io/v1/speech-to-text";
const MODEL_ID = "scribe_v3"; // current batch model (docs checked Nov 2026)
const MAX_BYTES = 4 * 1024 * 1024; // under Vercel's 4.5 MB upload limit; the longest reading (4 min) is about 1 MB
const MAX_KEYTERMS = 100;
const TIMEOUT_MS = 45_000; // a check takes about 2 s; the page itself gives up after 60 s
const LANGUAGE_CODES = new Set(["de", "en"]); // keep in step with lib/sentences.ts

type ElevenLabsWord = {
  text: string;
  start?: number | null;
  end?: number | null;
  type: "word" | "spacing" | "audio_event";
};

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  // Only accept calls from this app's own page, not from other websites.
  if (!fromThisSite(request)) return fail(403, "Forbidden");

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return fail(500, "ELEVENLABS_API_KEY is not set in .env.local");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Expected a form upload");
  }

  const audio = form.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0) return fail(400, "No audio received");
  if (audio.size > MAX_BYTES) return fail(413, "Recording is too large");

  const language = form.get("language") ?? "de";
  if (typeof language !== "string" || !LANGUAGE_CODES.has(language)) {
    return fail(400, "Unsupported language");
  }

  const keyterms = form
    .getAll("keyterms")
    .filter((k): k is string => typeof k === "string" && k.length > 0 && k.length <= 50)
    .slice(0, MAX_KEYTERMS);

  const upstream = new FormData();
  upstream.append("model_id", MODEL_ID);
  upstream.append("file", audio, audio instanceof File ? audio.name : "recording.webm");
  upstream.append("language_code", language);
  upstream.append("secondary_language_codes", "it"); // readers are native Italian speakers
  upstream.append("timestamps_granularity", "word");
  upstream.append("tag_audio_events", "false");
  upstream.append("diarize", "false");
  // List fields are sent as one form field per item, like the official SDK does.
  for (const term of keyterms) upstream.append("keyterms", term);

  let res: Response;
  try {
    res = await fetch(ELEVENLABS_URL, {
      method: "POST",
      headers: { "xi-api-key": apiKey },
      body: upstream,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    if (timedOut(e)) {
      console.error("transcribe: ElevenLabs took too long");
      return fail(504, "ElevenLabs took too long to answer");
    }
    console.error("transcribe: could not reach ElevenLabs");
    return fail(503, "Could not reach ElevenLabs"); // 503: the page tries again
  }

  if (!res.ok) {
    // ElevenLabs' error message helps with setup problems (bad key, bad field).
    const detail = await errorDetail(res);
    console.error(`transcribe: ElevenLabs returned ${res.status}`);
    // Busy, or a hiccup on their side: 503, so the page tries again. A bad key or field won't fix itself.
    const status = res.status === 429 || res.status >= 500 ? 503 : 502;
    return fail(status, `ElevenLabs error ${res.status}: ${detail}`);
  }

  const data = await jsonOrNull<{ text?: string; words?: ElevenLabsWord[] }>(res);
  if (!data) {
    console.error("transcribe: ElevenLabs sent an answer that isn't JSON");
    return fail(502, "ElevenLabs sent an answer that isn't a transcript");
  }
  return Response.json({
    text: typeof data.text === "string" ? data.text : "",
    words: (Array.isArray(data.words) ? data.words : [])
      .filter((w) => w.type === "word")
      .map((w) => ({ text: w.text, start: w.start ?? null, end: w.end ?? null })),
  });
}
