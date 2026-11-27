// Receives one recording from the page, forwards it to ElevenLabs Scribe and
// returns the transcript. The audio is only held in memory for this request:
// it is never written to disk or logged.

const ELEVENLABS_URL = "https://api.elevenlabs.io/v1/speech-to-text";
const MODEL_ID = "scribe_v3"; // current batch model (docs checked Nov 2026)
const MAX_BYTES = 4 * 1024 * 1024; // under Vercel's 4.5 MB upload limit; 2 min of audio is ~0.5 MB
const MAX_KEYTERMS = 100;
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
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) {
    return fail(403, "Forbidden");
  }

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
    });
  } catch {
    console.error("transcribe: could not reach ElevenLabs");
    return fail(502, "Could not reach ElevenLabs");
  }

  if (!res.ok) {
    // ElevenLabs' error message helps with setup problems (bad key, bad field).
    const detail = (await res.text()).slice(0, 500);
    console.error(`transcribe: ElevenLabs returned ${res.status}`);
    return fail(502, `ElevenLabs error ${res.status}: ${detail}`);
  }

  const data = (await res.json()) as { text?: string; words?: ElevenLabsWord[] };
  return Response.json({
    text: data.text ?? "",
    words: (data.words ?? [])
      .filter((w) => w.type === "word")
      .map((w) => ({ text: w.text, start: w.start ?? null, end: w.end ?? null })),
  });
}
