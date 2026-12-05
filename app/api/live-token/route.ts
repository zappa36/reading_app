// Gives the reading screen a single-use token (valid 15 minutes, one connection) for ElevenLabs'
// live speech recognition, which colours the words as the child reads them. The API key stays on
// the server. The audio goes to ElevenLabs only for recognition; the app keeps no audio.

import { timedOut } from "../../../lib/route-helpers.ts";

const TIMEOUT_MS = 10_000; // a token comes back in well under a second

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
  if (!apiKey) return fail(500, "ELEVENLABS_API_KEY is not set");

  let res: Response;
  try {
    res = await fetch("https://api.elevenlabs.io/v1/single-use-token/realtime_scribe", {
      method: "POST",
      headers: { "xi-api-key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    if (timedOut(e)) {
      console.error("live-token: ElevenLabs took too long");
      return fail(504, "ElevenLabs took too long to answer");
    }
    console.error("live-token: could not reach ElevenLabs");
    return fail(502, "Could not reach ElevenLabs");
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    console.error(`live-token: ElevenLabs returned ${res.status}`);
    return fail(502, `ElevenLabs error ${res.status}: ${detail}`);
  }
  const data = (await res.json()) as { token?: string };
  if (!data.token) return fail(502, "ElevenLabs sent no token");
  return Response.json({ token: data.token });
}
